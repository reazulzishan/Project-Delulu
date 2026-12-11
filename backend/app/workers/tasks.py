import asyncio
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

# Ensure repository root is importable for `ai` package
REPO_ROOT = str(Path(__file__).resolve().parents[3])
if REPO_ROOT not in sys.path:
    sys.path.insert(0, REPO_ROOT)

from ai.extraction.extractor import extract_entities_from_pages
from ai.ocr.engine import extract_pages_from_bytes
from ai.search.hybrid import generate_embedding
from app.core.database import get_session_factory
from app.core.storage import StorageService, get_storage
from app.models.documents import (
    Document,
    DocumentExtraction,
    DocumentFile,
    DocumentPage,
    DocumentProcessingJob,
    DocumentVersion,
)
from app.services.audit import log_activity, log_document_audit
from app.workers.celery_app import celery_app


async def process_document_bldi_async(
    db: AsyncSession,
    organization_id: str,
    document_id: str,
    version_id: str,
) -> dict:
    """Execute full BLDI pipeline: Preprocess -> Bangla/English OCR -> Embeddings -> Entity Extraction."""
    doc = (
        await db.execute(
            select(Document).where(Document.id == document_id, Document.organization_id == organization_id)
        )
    ).scalars().first()
    version = await db.get(DocumentVersion, version_id)
    if not doc or not version:
        return {"status": "NOT_FOUND"}

    job = (
        await db.execute(
            select(DocumentProcessingJob)
            .where(
                DocumentProcessingJob.document_id == document_id,
                DocumentProcessingJob.document_version_id == version_id,
            )
            .order_by(DocumentProcessingJob.created_at.desc())
        )
    ).scalars().first()
    if not job:
        job = DocumentProcessingJob(
            organization_id=organization_id,
            document_id=document_id,
            document_version_id=version_id,
            job_type="OCR_AND_EXTRACT",
            status="RUNNING",
        )
        db.add(job)

    doc.processing_status = "PROCESSING"
    job.status = "RUNNING"
    job.started_at = datetime.now(timezone.utc)
    await db.flush()

    storage = get_storage()
    try:
        raw_bytes = storage.get_bytes(version.storage_key)
        ocr_pages = extract_pages_from_bytes(raw_bytes, version.mime_type, doc.document_name)

        # Replace previous pages/extractions for this version idempotently
        await db.execute(
            delete(DocumentPage).where(DocumentPage.document_version_id == version.id)
        )
        await db.execute(
            delete(DocumentExtraction).where(DocumentExtraction.document_version_id == version.id)
        )

        page_tuples: list[tuple[int, str]] = []
        ocr_json_payload = []

        for p in ocr_pages:
            preview_key = None
            if p.preview_jpeg:
                preview_key = StorageService.build_preview_key(
                    organization_id, doc.case_id, doc.id, p.page_number
                )
                storage.put_bytes(preview_key, p.preview_jpeg, content_type="image/jpeg")
                existing_file = (
                    await db.execute(select(DocumentFile).where(DocumentFile.storage_key == preview_key))
                ).scalars().first()
                if not existing_file:
                    db.add(
                        DocumentFile(
                            organization_id=organization_id,
                            document_id=doc.id,
                            document_version_id=version.id,
                            file_role="PREVIEW",
                            storage_key=preview_key,
                            checksum_sha256=StorageService.compute_sha256(p.preview_jpeg),
                            file_size=len(p.preview_jpeg),
                            mime_type="image/jpeg",
                            malware_scan_status="CLEAN",
                        )
                    )

            emb = generate_embedding(f"{doc.document_name} {doc.category} {p.text}")
            db.add(
                DocumentPage(
                    organization_id=organization_id,
                    document_id=doc.id,
                    document_version_id=version.id,
                    page_number=p.page_number,
                    extracted_text=p.text,
                    language_detected=p.language_detected,
                    confidence_score=p.confidence,
                    preview_storage_key=preview_key,
                    embedding=emb,
                )
            )
            page_tuples.append((p.page_number, p.text))
            ocr_json_payload.append(
                {
                    "page_number": p.page_number,
                    "text": p.text,
                    "confidence": p.confidence,
                    "language": p.language_detected,
                    "engine": p.engine,
                    "bijoy_converted": p.bijoy_converted,
                }
            )

        # Persist extracted/ocr-result.json in exact object storage layout
        extracted_key = StorageService.build_extracted_key(organization_id, doc.case_id, doc.id)
        ocr_json_bytes = json.dumps(
            {"document_id": doc.id, "version_id": version.id, "pages": ocr_json_payload},
            ensure_ascii=False,
            indent=2,
        ).encode("utf-8")
        storage.put_bytes(extracted_key, ocr_json_bytes, content_type="application/json")

        existing_ocr_file = (
            await db.execute(select(DocumentFile).where(DocumentFile.storage_key == extracted_key))
        ).scalars().first()
        if not existing_ocr_file:
            db.add(
                DocumentFile(
                    organization_id=organization_id,
                    document_id=doc.id,
                    document_version_id=version.id,
                    file_role="OCR_JSON",
                    storage_key=extracted_key,
                    checksum_sha256=StorageService.compute_sha256(ocr_json_bytes),
                    file_size=len(ocr_json_bytes),
                    mime_type="application/json",
                    malware_scan_status="CLEAN",
                )
            )

        # Extract legal entities for Human-in-the-Loop approval (never auto-overwrite cases/hearings)
        fields = extract_entities_from_pages(page_tuples, doc.document_name)
        for f in fields:
            db.add(
                DocumentExtraction(
                    organization_id=organization_id,
                    document_id=doc.id,
                    document_version_id=version.id,
                    field_name=f.field_name,
                    extracted_value=f.extracted_value,
                    page_number=f.page_number,
                    bounding_box=f.bounding_box,
                    confidence_score=f.confidence_score,
                    model_version=f.model_version,
                    review_status="PENDING",
                )
            )

        doc.processing_status = "COMPLETED"
        job.status = "COMPLETED"
        job.completed_at = datetime.now(timezone.utc)

        await log_document_audit(
            db,
            organization_id=organization_id,
            document_id=doc.id,
            actor_id=None,
            action="OCR_COMPLETED",
            metadata_json={"pages": len(ocr_pages), "extractions": len(fields), "extracted_key": extracted_key},
        )
        await log_activity(
            db,
            organization_id=organization_id,
            case_id=doc.case_id,
            actor_id=None,
            action="AI_OCR_COMPLETED",
            entity_type="DOCUMENT",
            entity_id=doc.id,
            summary=f"BLDI OCR completed for '{doc.document_name}' ({len(ocr_pages)} page(s), {len(fields)} extracted field(s) awaiting review)",
        )
        await db.commit()
        return {"status": "COMPLETED", "pages": len(ocr_pages), "extractions": len(fields)}
    except Exception as exc:
        doc.processing_status = "FAILED"
        job.status = "FAILED"
        job.error_message = str(exc)
        job.completed_at = datetime.now(timezone.utc)
        await db.commit()
        return {"status": "FAILED", "error": str(exc)}


@celery_app.task(name="muhurios.process_document_bldi")
def celery_process_document_bldi(organization_id: str, document_id: str, version_id: str) -> dict:
    async def _run():
        factory = get_session_factory()
        async with factory() as db:
            return await process_document_bldi_async(db, organization_id, document_id, version_id)

    return asyncio.run(_run())
