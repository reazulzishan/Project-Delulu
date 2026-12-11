import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

REPO_ROOT = str(Path(__file__).resolve().parents[4])
if REPO_ROOT not in sys.path:
    sys.path.insert(0, REPO_ROOT)

from ai.assistant.workflow import analyze_case_workflow
from ai.generator.drafting import export_draft_to_docx_bytes, render_legal_template
from ai.search.hybrid import generate_embedding, hybrid_score, parse_nl_query_filters
from ai.summarization.summarizer import summarize_document_pages
from app.core.database import get_db
from app.core.deps import TenantContext, get_tenant_context, require_roles
from app.models.commercial import DocumentSummary, DocumentTemplate, GeneratedDocument
from app.models.documents import (
    Document,
    DocumentExtraction,
    DocumentPage,
    DocumentTag,
    DocumentVersion,
)
from app.models.practice import Client, Hearing, LegalCase, Task
from app.modules.documents.router import _can_user_access_doc
from app.services.audit import log_activity
from app.workers.tasks import process_document_bldi_async

router = APIRouter(prefix="/ai", tags=["Phase 3 — Bangla Legal Document Intelligence (BLDI)"])


class SmartSearchRequest(BaseModel):
    query: str = Field(min_length=2, max_length=500)
    case_id: Optional[str] = None
    limit: int = Field(default=15, ge=1, le=50)


class ExtractionReviewRequest(BaseModel):
    decision: str = Field(pattern="^(APPROVED|REJECTED)$")
    corrected_value: Optional[str] = None
    sync_to_case: bool = False


class SummarizeRequest(BaseModel):
    document_id: str
    compare_document_id: Optional[str] = None
    locale: str = Field(default="bn", pattern="^(bn|en)$")


class GenerateDraftRequest(BaseModel):
    case_id: str
    template_id: str
    title: Optional[str] = None
    custom_overrides: dict[str, str] = Field(default_factory=dict)


class UpdateDraftRequest(BaseModel):
    draft_content: str


@router.post("/documents/{document_id}/process")
async def trigger_bldi_processing(
    document_id: str,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    doc = (
        await db.execute(
            select(Document).where(Document.id == document_id, Document.organization_id == ctx.organization_id)
        )
    ).scalars().first()
    if not doc or not doc.current_version_id:
        raise HTTPException(status_code=404, detail="Document not found.")

    result = await process_document_bldi_async(db, ctx.organization_id, doc.id, doc.current_version_id)
    return {"document_id": doc.id, **result}


@router.post("/extractions/{extraction_id}/review")
async def review_extraction(
    extraction_id: str,
    payload: ExtractionReviewRequest,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    """Human-in-the-Loop approval of AI-extracted legal metadata before syncing to cases."""
    ext = (
        await db.execute(
            select(DocumentExtraction).where(
                DocumentExtraction.id == extraction_id,
                DocumentExtraction.organization_id == ctx.organization_id,
            )
        )
    ).scalars().first()
    if not ext:
        raise HTTPException(status_code=404, detail="Extraction record not found.")

    if payload.corrected_value is not None:
        ext.extracted_value = payload.corrected_value.strip()
    ext.review_status = payload.decision
    ext.reviewed_by = ctx.user_id
    ext.reviewed_at = datetime.now(timezone.utc)

    synced_field = None
    if payload.decision == "APPROVED" and payload.sync_to_case:
        doc = await db.get(Document, ext.document_id)
        case = await db.get(LegalCase, doc.case_id) if doc else None
        if case:
            if ext.field_name == "case_number":
                case.case_number = ext.extracted_value
                synced_field = "case_number"
            elif ext.field_name == "court_name":
                case.court_name = ext.extracted_value
                synced_field = "court_name"
            elif ext.field_name == "parties" and " vs " in ext.extracted_value:
                case.opposing_party = ext.extracted_value.split(" vs ", 1)[1].strip()
                synced_field = "opposing_party"
            if synced_field:
                await log_activity(
                    db,
                    organization_id=ctx.organization_id,
                    case_id=case.id,
                    actor_id=ctx.user_id,
                    action="EXTRACTION_SYNCED_TO_CASE",
                    entity_type="CASE",
                    entity_id=case.id,
                    summary=f"Confirmed AI extraction '{ext.field_name}' synced to case ({ext.extracted_value})",
                )

    await db.commit()
    return {
        "id": ext.id,
        "field_name": ext.field_name,
        "extracted_value": ext.extracted_value,
        "review_status": ext.review_status,
        "synced_field": synced_field,
    }


@router.post("/search")
async def smart_search(
    payload: SmartSearchRequest,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
):
    """Natural-language bilingual hybrid search strictly enforcing organization_id and user RBAC/share permissions."""
    filters = parse_nl_query_filters(payload.query)
    query_vec = generate_embedding(payload.query)

    stmt = (
        select(Document, LegalCase.case_number, LegalCase.title)
        .join(LegalCase, LegalCase.id == Document.case_id)
        .where(
            Document.organization_id == ctx.organization_id,
            Document.lifecycle_status != "ARCHIVED",
        )
    )
    if payload.case_id:
        stmt = stmt.where(Document.case_id == payload.case_id)
    if filters["uploaded_after"] is not None:
        stmt = stmt.where(Document.created_at >= filters["uploaded_after"])

    docs = (await db.execute(stmt)).all()
    results = []

    for doc, case_number, case_title in docs:
        # Strict RBAC & Client share enforcement (zero unauthorized leakage)
        if not await _can_user_access_doc(db, ctx, doc, "view"):
            continue

        tags = list(
            (await db.execute(select(DocumentTag.tag).where(DocumentTag.document_id == doc.id))).scalars().all()
        )
        pages = (
            await db.execute(
                select(DocumentPage)
                .where(
                    DocumentPage.document_id == doc.id,
                    DocumentPage.document_version_id == doc.current_version_id,
                )
                .order_by(DocumentPage.page_number.asc())
            )
        ).scalars().all()

        if pages:
            best_score = 0.0
            best_page = 1
            best_excerpt = ""
            for p in pages:
                txt = p.corrected_text or p.extracted_text
                sc, ex = hybrid_score(
                    payload.query,
                    query_vec,
                    txt,
                    p.embedding,
                    doc.document_name,
                    doc.category,
                    tags,
                    filters["inferred_category"],
                )
                if sc > best_score:
                    best_score = sc
                    best_page = p.page_number
                    best_excerpt = ex
        else:
            meta_text = f"{doc.document_name} {doc.category} {doc.document_type} {doc.description or ''} {' '.join(tags)}"
            best_score, best_excerpt = hybrid_score(
                payload.query,
                query_vec,
                meta_text,
                None,
                doc.document_name,
                doc.category,
                tags,
                filters["inferred_category"],
            )
            best_page = 1

        if best_score >= 0.12:
            results.append(
                {
                    "document_id": doc.id,
                    "document_name": doc.document_name,
                    "category": doc.category,
                    "document_type": doc.document_type,
                    "case_id": doc.case_id,
                    "case_number": case_number,
                    "case_title": case_title,
                    "page_number": best_page,
                    "score": best_score,
                    "excerpt": best_excerpt,
                    "review_status": doc.review_status,
                }
            )

    results.sort(key=lambda r: r["score"], reverse=True)
    return {
        "query": payload.query,
        "parsed_intent": {
            "inferred_category": filters["inferred_category"],
            "uploaded_after": filters["uploaded_after"].isoformat() if filters["uploaded_after"] else None,
        },
        "total": len(results),
        "results": results[: payload.limit],
    }


@router.post("/summarize")
async def summarize_document(
    payload: SummarizeRequest,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    doc = (
        await db.execute(
            select(Document).where(Document.id == payload.document_id, Document.organization_id == ctx.organization_id)
        )
    ).scalars().first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    if not await _can_user_access_doc(db, ctx, doc, "view"):
        raise HTTPException(status_code=403, detail="Access denied.")

    pages_rows = (
        await db.execute(
            select(DocumentPage)
            .where(DocumentPage.document_id == doc.id, DocumentPage.document_version_id == doc.current_version_id)
            .order_by(DocumentPage.page_number.asc())
        )
    ).scalars().all()
    if not pages_rows and doc.current_version_id:
        await process_document_bldi_async(db, ctx.organization_id, doc.id, doc.current_version_id)
        pages_rows = (
            await db.execute(
                select(DocumentPage)
                .where(DocumentPage.document_id == doc.id, DocumentPage.document_version_id == doc.current_version_id)
                .order_by(DocumentPage.page_number.asc())
            )
        ).scalars().all()

    pages = [(p.page_number, p.corrected_text or p.extracted_text) for p in pages_rows] or [
        (1, f"{doc.document_name} ({doc.category} - {doc.document_type})")
    ]

    compare_pages = None
    compare_name = None
    if payload.compare_document_id:
        cdoc = (
            await db.execute(
                select(Document).where(
                    Document.id == payload.compare_document_id,
                    Document.organization_id == ctx.organization_id,
                )
            )
        ).scalars().first()
        if cdoc and await _can_user_access_doc(db, ctx, cdoc, "view"):
            cp_rows = (
                await db.execute(
                    select(DocumentPage)
                    .where(
                        DocumentPage.document_id == cdoc.id,
                        DocumentPage.document_version_id == cdoc.current_version_id,
                    )
                    .order_by(DocumentPage.page_number.asc())
                )
            ).scalars().all()
            compare_pages = [(p.page_number, p.corrected_text or p.extracted_text) for p in cp_rows]
            compare_name = cdoc.document_name

    summary = summarize_document_pages(
        document_id=doc.id,
        document_name=doc.document_name,
        category=doc.category,
        document_type=doc.document_type,
        pages=pages,
        locale=payload.locale,
        compare_pages=compare_pages,
        compared_document_name=compare_name,
    )

    rec = DocumentSummary(
        organization_id=ctx.organization_id,
        case_id=doc.case_id,
        document_id=doc.id,
        compared_document_id=payload.compare_document_id,
        locale=payload.locale,
        summary_payload=summary,
        citations=summary["citations"],
        created_by=ctx.user_id,
    )
    db.add(rec)
    await db.commit()
    return {"summary_id": rec.id, "document_id": doc.id, **summary}


@router.get("/cases/{case_id}/workflow-assistant")
async def case_workflow_assistant(
    case_id: str,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    case = (
        await db.execute(
            select(LegalCase).where(LegalCase.id == case_id, LegalCase.organization_id == ctx.organization_id)
        )
    ).scalars().first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found.")

    docs = (
        await db.execute(
            select(Document).where(
                Document.case_id == case.id,
                Document.organization_id == ctx.organization_id,
                Document.lifecycle_status != "ARCHIVED",
            )
        )
    ).scalars().all()
    tasks = (
        await db.execute(
            select(Task).where(Task.case_id == case.id, Task.organization_id == ctx.organization_id)
        )
    ).scalars().all()
    hearings = (
        await db.execute(
            select(Hearing).where(Hearing.case_id == case.id, Hearing.organization_id == ctx.organization_id)
        )
    ).scalars().all()
    versions = (
        await db.execute(
            select(DocumentVersion.document_id, DocumentVersion.checksum_sha256)
            .join(Document, Document.id == DocumentVersion.document_id)
            .where(Document.case_id == case.id, Document.organization_id == ctx.organization_id)
        )
    ).all()

    return analyze_case_workflow(
        case={
            "id": case.id,
            "assigned_lawyer_id": case.assigned_lawyer_id,
            "assigned_muhuri_id": case.assigned_muhuri_id,
            "opposing_party": case.opposing_party,
            "next_hearing_date": case.next_hearing_date,
        },
        documents=[
            {
                "id": d.id,
                "document_type": d.document_type,
                "category": d.category,
                "review_status": d.review_status,
            }
            for d in docs
        ],
        tasks=[{"id": t.id, "status": t.status} for t in tasks],
        hearings=[{"id": h.id, "status": h.status, "hearing_date": h.hearing_date} for h in hearings],
        checksums=[(did, chk) for did, chk in versions],
    )


@router.get("/templates")
async def list_templates(
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    rows = (
        await db.execute(
            select(DocumentTemplate).where(
                (DocumentTemplate.organization_id.is_(None))
                | (DocumentTemplate.organization_id == ctx.organization_id)
            )
        )
    ).scalars().all()
    return [
        {
            "id": t.id,
            "code": t.code,
            "name": t.name,
            "name_bn": t.name_bn,
            "category": t.category,
            "locale": t.locale,
            "required_fields": t.required_fields,
        }
        for t in rows
    ]


@router.get("/drafts")
async def list_case_drafts(
    case_id: str,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    rows = (
        await db.execute(
            select(GeneratedDocument)
            .where(
                GeneratedDocument.organization_id == ctx.organization_id,
                GeneratedDocument.case_id == case_id,
            )
            .order_by(GeneratedDocument.updated_at.desc())
        )
    ).scalars().all()
    return [
        {
            "id": d.id,
            "title": d.title,
            "draft_content": d.draft_content,
            "missing_fields": d.missing_fields,
            "approval_status": d.approval_status,
            "approved_at": d.approved_at,
            "created_at": d.created_at,
        }
        for d in rows
    ]


@router.post("/drafts/generate", status_code=status.HTTP_201_CREATED)
async def generate_legal_draft(
    payload: GenerateDraftRequest,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    case = (
        await db.execute(
            select(LegalCase).where(LegalCase.id == payload.case_id, LegalCase.organization_id == ctx.organization_id)
        )
    ).scalars().first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found.")
    client = await db.get(Client, case.client_id)
    template = await db.get(DocumentTemplate, payload.template_id)
    if not template:
        raise HTTPException(status_code=404, detail="Template not found.")

    variables = {
        "court_name": case.court_name,
        "case_number": case.case_number,
        "case_title": case.title,
        "client_name": client.full_name if client else "",
        "client_address": client.address if client else "",
        "client_nid": client.nid_number if client else "",
        "opposing_party": case.opposing_party or "",
        "applicable_acts": case.applicable_acts or "",
        "next_hearing_date": case.next_hearing_date.isoformat() if case.next_hearing_date else "",
        "chamber_name": ctx.organization.name,
        **payload.custom_overrides,
    }
    rendered, missing = render_legal_template(template.body_template, variables)
    draft = GeneratedDocument(
        organization_id=ctx.organization_id,
        case_id=case.id,
        template_id=template.id,
        title=payload.title or f"{template.name} — {case.case_number}",
        draft_content=rendered,
        missing_fields=missing,
        approval_status="PENDING_LAWYER_APPROVAL",
        created_by=ctx.user_id,
    )
    db.add(draft)
    await db.commit()
    return {
        "id": draft.id,
        "title": draft.title,
        "draft_content": draft.draft_content,
        "missing_fields": draft.missing_fields,
        "approval_status": draft.approval_status,
        "guardrail": "Editable draft only. Requires Lawyer approval before final DOCX export.",
    }


@router.patch("/drafts/{draft_id}")
async def update_draft(
    draft_id: str,
    payload: UpdateDraftRequest,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    draft = (
        await db.execute(
            select(GeneratedDocument).where(
                GeneratedDocument.id == draft_id, GeneratedDocument.organization_id == ctx.organization_id
            )
        )
    ).scalars().first()
    if not draft:
        raise HTTPException(status_code=404, detail="Draft not found.")
    draft.draft_content = payload.draft_content
    draft.approval_status = "PENDING_LAWYER_APPROVAL"
    await db.commit()
    return {"id": draft.id, "approval_status": draft.approval_status, "draft_content": draft.draft_content}


@router.post("/drafts/{draft_id}/approve")
async def approve_draft(
    draft_id: str,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER")),
    db: AsyncSession = Depends(get_db),
):
    draft = (
        await db.execute(
            select(GeneratedDocument).where(
                GeneratedDocument.id == draft_id, GeneratedDocument.organization_id == ctx.organization_id
            )
        )
    ).scalars().first()
    if not draft:
        raise HTTPException(status_code=404, detail="Draft not found.")
    draft.approval_status = "APPROVED"
    draft.approved_by = ctx.user_id
    draft.approved_at = datetime.now(timezone.utc)
    await db.commit()
    return {"id": draft.id, "approval_status": draft.approval_status, "approved_by": ctx.user.full_name}


@router.get("/drafts/{draft_id}/export-docx")
async def export_approved_draft_docx(
    draft_id: str,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    draft = (
        await db.execute(
            select(GeneratedDocument).where(
                GeneratedDocument.id == draft_id, GeneratedDocument.organization_id == ctx.organization_id
            )
        )
    ).scalars().first()
    if not draft:
        raise HTTPException(status_code=404, detail="Draft not found.")
    if draft.approval_status != "APPROVED":
        raise HTTPException(
            status_code=403,
            detail="Draft must be approved by a Lawyer before final DOCX export.",
        )
    docx_bytes = export_draft_to_docx_bytes(draft.title, draft.draft_content, ctx.user.full_name)
    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="draft_{draft.id[:8]}.docx"'},
    )
