from datetime import datetime, timedelta, timezone
from typing import Optional
from urllib.parse import quote

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    Query,
    Request,
    Response,
    UploadFile,
    status,
)
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import get_db
from app.core.deps import TenantContext, get_tenant_context, require_roles
from app.core.security import generate_secure_token, hash_token, verify_signed_download_token
from app.core.storage import ALLOWED_MIME_TO_EXT, StorageService, get_storage
from app.models.documents import (
    Document,
    DocumentAuditLog,
    DocumentCategory,
    DocumentExtraction,
    DocumentFile,
    DocumentPage,
    DocumentPermission,
    DocumentProcessingJob,
    DocumentReview,
    DocumentShare,
    DocumentTag,
    DocumentVersion,
)
from app.models.practice import LegalCase
from app.models.tenancy import User
from app.services.audit import create_notification, log_activity, log_document_audit

router = APIRouter(prefix="/documents", tags=["LDMS Documents"])


class DocumentReviewRequest(BaseModel):
    decision: str = Field(pattern="^(VERIFIED|NEEDS_CORRECTION|PENDING)$")
    comments: Optional[str] = None


class DocumentMetadataUpdate(BaseModel):
    document_name: Optional[str] = None
    document_type: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    lifecycle_status: Optional[str] = Field(default=None, pattern="^(DRAFT|ACTIVE|ARCHIVED)$")
    is_restricted: Optional[bool] = None
    tags: Optional[list[str]] = None


class DocumentShareRequest(BaseModel):
    shared_with_user_id: Optional[str] = None
    shared_with_email: Optional[str] = None
    can_download: bool = True
    expires_in_hours: int = Field(default=72, ge=1, le=720)


class DocumentPermissionRequest(BaseModel):
    user_id: Optional[str] = None
    role: Optional[str] = None
    can_view: bool = True
    can_download: bool = True
    can_edit: bool = False
    can_approve: bool = False
    can_delete: bool = False


class CategoryCreateRequest(BaseModel):
    code: str = Field(min_length=2, max_length=64)
    name: str = Field(min_length=2, max_length=120)
    name_bn: Optional[str] = None
    subtypes: list[str] = Field(default_factory=list)


class PageCorrectionRequest(BaseModel):
    corrected_text: str = Field(min_length=1)


async def _get_doc_permission_override(
    db: AsyncSession, doc_id: str, user_id: str, role: str
) -> Optional[DocumentPermission]:
    res = await db.execute(
        select(DocumentPermission).where(
            DocumentPermission.document_id == doc_id,
            (DocumentPermission.user_id == user_id) | (DocumentPermission.role == role),
        )
    )
    return res.scalars().first()


async def _can_user_access_doc(
    db: AsyncSession, ctx: TenantContext, doc: Document, action: str = "view"
) -> bool:
    if doc.organization_id != ctx.organization_id:
        return False

    if ctx.role == "ADMIN":
        return True

    if ctx.role == "CLIENT":
        if action not in ("view", "download"):
            return False
        now = datetime.now(timezone.utc)
        shares = (
            await db.execute(
                select(DocumentShare).where(
                    DocumentShare.document_id == doc.id,
                    DocumentShare.organization_id == ctx.organization_id,
                    DocumentShare.shared_with_user_id == ctx.user_id,
                    DocumentShare.revoked_at.is_(None),
                )
            )
        ).scalars().all()
        for s in shares:
            if s.expires_at is None or s.expires_at.replace(tzinfo=timezone.utc) >= now:
                if action == "download" and not s.can_download:
                    continue
                return True
        return False

    override = await _get_doc_permission_override(db, doc.id, ctx.user_id, ctx.role)

    if ctx.role == "LAWYER":
        if override is not None:
            return bool(getattr(override, f"can_{action}", True))
        return True

    if ctx.role == "MUHURI":
        if action == "approve":
            return bool(override and override.can_approve)
        if action == "delete":
            if doc.is_restricted or doc.review_status == "VERIFIED":
                return bool(override and override.can_delete)
            return bool(override.can_delete) if override else False
        if doc.is_restricted:
            return bool(override and getattr(override, f"can_{action}", False))
        if action in ("view", "download", "edit"):
            return True
    return False


async def _serialize_document(db: AsyncSession, doc: Document) -> dict:
    tags = (
        await db.execute(select(DocumentTag.tag).where(DocumentTag.document_id == doc.id))
    ).scalars().all()
    case = await db.get(LegalCase, doc.case_id)
    uploader = await db.get(User, doc.created_by)
    return {
        "id": doc.id,
        "organization_id": doc.organization_id,
        "case_id": doc.case_id,
        "case_number": case.case_number if case else None,
        "client_id": doc.client_id,
        "document_name": doc.document_name,
        "document_type": doc.document_type,
        "category": doc.category,
        "description": doc.description,
        "created_by": doc.created_by,
        "uploaded_by_name": uploader.full_name if uploader else None,
        "current_version_id": doc.current_version_id,
        "current_version_number": doc.current_version_number,
        "is_restricted": doc.is_restricted,
        "processing_status": doc.processing_status,
        "review_status": doc.review_status,
        "lifecycle_status": doc.lifecycle_status,
        "tags": list(tags),
        "created_at": doc.created_at,
        "updated_at": doc.updated_at,
        "archived_at": doc.archived_at,
    }


@router.get("/categories")
async def list_categories(
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
):
    rows = (
        await db.execute(
            select(DocumentCategory).where(
                (DocumentCategory.organization_id.is_(None))
                | (DocumentCategory.organization_id == ctx.organization_id)
            )
        )
    ).scalars().all()
    return [
        {
            "id": c.id,
            "code": c.code,
            "name": c.name,
            "name_bn": c.name_bn,
            "subtypes": c.subtypes,
            "is_system": c.is_system,
        }
        for c in rows
    ]


@router.post("/categories", status_code=status.HTTP_201_CREATED)
async def create_category(
    payload: CategoryCreateRequest,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER")),
    db: AsyncSession = Depends(get_db),
):
    cat = DocumentCategory(
        organization_id=ctx.organization_id,
        code=payload.code.upper(),
        name=payload.name,
        name_bn=payload.name_bn,
        subtypes=payload.subtypes,
        is_system=False,
    )
    db.add(cat)
    await db.commit()
    return {"id": cat.id, "code": cat.code, "name": cat.name, "name_bn": cat.name_bn, "subtypes": cat.subtypes}


@router.get("/presigned/{token}")
async def serve_presigned_download(token: str):
    """Serve private object via short-lived HMAC-signed URL (local storage backend)."""
    try:
        payload = verify_signed_download_token(token)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(exc))

    storage = get_storage()
    try:
        data = storage.get_bytes(payload["k"])
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Document object not found.")

    raw_name = payload.get("f", "document")
    ascii_name = "".join(c if 32 <= ord(c) < 127 and c not in '"\\' else "_" for c in raw_name) or "document"
    utf8_name = quote(raw_name, safe="")
    return Response(
        content=data,
        media_type=payload.get("m", "application/octet-stream"),
        headers={
            "Content-Disposition": f"inline; filename=\"{ascii_name}\"; filename*=UTF-8''{utf8_name}"
        },
    )


@router.get("")
async def list_documents(
    case_id: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    review_status: Optional[str] = Query(default=None),
    lifecycle_status: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Document).where(Document.organization_id == ctx.organization_id)
    if case_id:
        stmt = stmt.where(Document.case_id == case_id)
    if category:
        stmt = stmt.where(Document.category == category)
    if review_status:
        stmt = stmt.where(Document.review_status == review_status)
    if lifecycle_status:
        stmt = stmt.where(Document.lifecycle_status == lifecycle_status)
    if q:
        stmt = stmt.where(Document.document_name.ilike(f"%{q.strip()}%"))

    docs = (await db.execute(stmt.order_by(Document.updated_at.desc()))).scalars().all()
    results = []
    for doc in docs:
        if await _can_user_access_doc(db, ctx, doc, "view"):
            results.append(await _serialize_document(db, doc))
    return results


@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_document(
    request: Request,
    file: UploadFile = File(...),
    case_id: str = Form(...),
    document_name: str = Form(...),
    document_type: str = Form(default="Petition"),
    category: str = Form(default="Case Documents"),
    description: Optional[str] = Form(default=None),
    tags: Optional[str] = Form(default=None),
    is_restricted: bool = Form(default=False),
    trigger_ai: bool = Form(default=False),
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    settings = get_settings()
    if file.content_type not in ALLOWED_MIME_TO_EXT:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported MIME type '{file.content_type}'. Allowed: PDF, JPG, PNG.",
        )

    case = (
        await db.execute(
            select(LegalCase).where(
                LegalCase.id == case_id,
                LegalCase.organization_id == ctx.organization_id,
                LegalCase.deleted_at.is_(None),
            )
        )
    ).scalars().first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found in your organization.")

    data = await file.read()
    if len(data) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(data) > settings.max_upload_size_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds max allowed size of {settings.MAX_UPLOAD_SIZE_MB} MB.",
        )

    ext = ALLOWED_MIME_TO_EXT[file.content_type]
    checksum = StorageService.compute_sha256(data)
    storage = get_storage()

    doc = Document(
        organization_id=ctx.organization_id,
        case_id=case.id,
        client_id=case.client_id,
        document_name=document_name.strip(),
        document_type=document_type.strip(),
        category=category.strip(),
        description=description,
        created_by=ctx.user_id,
        current_version_number=1,
        is_restricted=is_restricted if ctx.role in ("ADMIN", "LAWYER") else False,
        processing_status="UPLOADED",
        review_status="PENDING",
        lifecycle_status="ACTIVE",
    )
    db.add(doc)
    await db.flush()

    # Exact immutable UUID key layout (never uses user-supplied filename)
    original_key = StorageService.build_original_key(ctx.organization_id, case.id, doc.id, ext)
    v1_key = StorageService.build_version_key(ctx.organization_id, case.id, doc.id, 1, ext)

    storage.put_bytes(original_key, data, content_type=file.content_type)
    storage.put_bytes(v1_key, data, content_type=file.content_type)

    version = DocumentVersion(
        organization_id=ctx.organization_id,
        document_id=doc.id,
        version_number=1,
        version_label="v1 Uploaded",
        storage_key=v1_key,
        mime_type=file.content_type,
        file_size=len(data),
        checksum_sha256=checksum,
        uploaded_by=ctx.user_id,
        notes="Initial upload",
    )
    db.add(version)
    await db.flush()

    doc.current_version_id = version.id

    # Record both immutable original & v1 in document_files
    db.add_all(
        [
            DocumentFile(
                organization_id=ctx.organization_id,
                document_id=doc.id,
                document_version_id=version.id,
                file_role="ORIGINAL",
                storage_key=original_key,
                checksum_sha256=checksum,
                file_size=len(data),
                mime_type=file.content_type,
                malware_scan_status="CLEAN",
            ),
            DocumentFile(
                organization_id=ctx.organization_id,
                document_id=doc.id,
                document_version_id=version.id,
                file_role="VERSION",
                storage_key=v1_key,
                checksum_sha256=checksum,
                file_size=len(data),
                mime_type=file.content_type,
                malware_scan_status="CLEAN",
            ),
        ]
    )

    if tags:
        for raw_tag in {t.strip() for t in tags.split(",") if t.strip()}:
            db.add(DocumentTag(organization_id=ctx.organization_id, document_id=doc.id, tag=raw_tag))

    # Prepare Phase 3 hook in document_processing_jobs
    job = DocumentProcessingJob(
        organization_id=ctx.organization_id,
        document_id=doc.id,
        document_version_id=version.id,
        job_type="OCR_AND_EXTRACT",
        status="QUEUED" if trigger_ai else "PENDING_TRIGGER",
    )
    db.add(job)

    await log_document_audit(
        db,
        organization_id=ctx.organization_id,
        document_id=doc.id,
        actor_id=ctx.user_id,
        action="UPLOAD",
        metadata_json={"version": 1, "checksum_sha256": checksum, "storage_key": v1_key},
        ip_address=request.client.host if request.client else None,
    )
    await log_activity(
        db,
        organization_id=ctx.organization_id,
        case_id=case.id,
        actor_id=ctx.user_id,
        action="DOCUMENT_UPLOADED",
        entity_type="DOCUMENT",
        entity_id=doc.id,
        summary=f"Document '{doc.document_name}' (v1) uploaded by {ctx.user.full_name}",
        details={"document_type": doc.document_type, "category": doc.category, "checksum": checksum},
    )

    if case.assigned_lawyer_id and case.assigned_lawyer_id != ctx.user_id:
        await create_notification(
            db,
            organization_id=ctx.organization_id,
            user_id=case.assigned_lawyer_id,
            category="DOC_REVIEW",
            title=f"Document awaiting review: {doc.document_name}",
            body=f"{ctx.user.full_name} uploaded {doc.document_name} on case {case.case_number}.",
            entity_type="DOCUMENT",
            entity_id=doc.id,
        )

    await db.commit()

    if trigger_ai:
        from app.workers.tasks import process_document_bldi_async

        await process_document_bldi_async(db, ctx.organization_id, doc.id, version.id)
        await db.refresh(doc)

    res = await _serialize_document(db, doc)
    res["storage_key"] = v1_key
    res["checksum_sha256"] = checksum
    return res


@router.post("/{document_id}/versions", status_code=status.HTTP_201_CREATED)
async def upload_new_version(
    document_id: str,
    request: Request,
    file: UploadFile = File(...),
    version_label: str = Form(default="Revised"),
    notes: Optional[str] = Form(default=None),
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    doc = (
        await db.execute(
            select(Document).where(Document.id == document_id, Document.organization_id == ctx.organization_id)
        )
    ).scalars().first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    if not await _can_user_access_doc(db, ctx, doc, "edit"):
        raise HTTPException(status_code=403, detail="Not permitted to upload a new version of this document.")
    if file.content_type not in ALLOWED_MIME_TO_EXT:
        raise HTTPException(status_code=400, detail="Unsupported file type. Allowed: PDF, JPG, PNG.")

    data = await file.read()
    settings = get_settings()
    if len(data) == 0 or len(data) > settings.max_upload_size_bytes:
        raise HTTPException(status_code=400, detail="Invalid file size.")

    next_v = doc.current_version_number + 1
    ext = ALLOWED_MIME_TO_EXT[file.content_type]
    checksum = StorageService.compute_sha256(data)
    v_key = StorageService.build_version_key(ctx.organization_id, doc.case_id, doc.id, next_v, ext)
    get_storage().put_bytes(v_key, data, content_type=file.content_type)

    version = DocumentVersion(
        organization_id=ctx.organization_id,
        document_id=doc.id,
        version_number=next_v,
        version_label=f"v{next_v} {version_label}",
        storage_key=v_key,
        mime_type=file.content_type,
        file_size=len(data),
        checksum_sha256=checksum,
        uploaded_by=ctx.user_id,
        notes=notes,
    )
    db.add(version)
    await db.flush()

    db.add(
        DocumentFile(
            organization_id=ctx.organization_id,
            document_id=doc.id,
            document_version_id=version.id,
            file_role="VERSION",
            storage_key=v_key,
            checksum_sha256=checksum,
            file_size=len(data),
            mime_type=file.content_type,
            malware_scan_status="CLEAN",
        )
    )

    doc.current_version_id = version.id
    doc.current_version_number = next_v
    doc.processing_status = "UPLOADED"
    doc.review_status = "PENDING"

    await log_document_audit(
        db,
        organization_id=ctx.organization_id,
        document_id=doc.id,
        actor_id=ctx.user_id,
        action="UPLOAD_VERSION",
        metadata_json={"version": next_v, "label": version.version_label, "checksum_sha256": checksum},
        ip_address=request.client.host if request.client else None,
    )
    await log_activity(
        db,
        organization_id=ctx.organization_id,
        case_id=doc.case_id,
        actor_id=ctx.user_id,
        action="DOCUMENT_VERSION_UPLOADED",
        entity_type="DOCUMENT",
        entity_id=doc.id,
        summary=f"Uploaded {version.version_label} for '{doc.document_name}'",
    )
    await db.commit()
    return {
        "document_id": doc.id,
        "version_id": version.id,
        "version_number": version.version_number,
        "version_label": version.version_label,
        "storage_key": version.storage_key,
        "checksum_sha256": checksum,
    }


@router.get("/{document_id}")
async def get_document_detail(
    document_id: str,
    request: Request,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
):
    doc = (
        await db.execute(
            select(Document).where(Document.id == document_id, Document.organization_id == ctx.organization_id)
        )
    ).scalars().first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    if not await _can_user_access_doc(db, ctx, doc, "view"):
        raise HTTPException(status_code=403, detail="You do not have permission to view this document.")

    versions = (
        await db.execute(
            select(DocumentVersion)
            .where(DocumentVersion.document_id == doc.id)
            .order_by(DocumentVersion.version_number.desc())
        )
    ).scalars().all()
    reviews = (
        await db.execute(
            select(DocumentReview, User.full_name)
            .join(User, User.id == DocumentReview.reviewer_id)
            .where(DocumentReview.document_id == doc.id)
            .order_by(DocumentReview.created_at.desc())
        )
    ).all()
    pages = (
        await db.execute(
            select(DocumentPage)
            .where(DocumentPage.document_id == doc.id, DocumentPage.document_version_id == doc.current_version_id)
            .order_by(DocumentPage.page_number.asc())
        )
    ).scalars().all()
    extractions = (
        await db.execute(
            select(DocumentExtraction)
            .where(
                DocumentExtraction.document_id == doc.id,
                DocumentExtraction.document_version_id == doc.current_version_id,
            )
            .order_by(DocumentExtraction.page_number.asc())
        )
    ).scalars().all()
    audits = (
        await db.execute(
            select(DocumentAuditLog, User.full_name)
            .outerjoin(User, User.id == DocumentAuditLog.actor_id)
            .where(DocumentAuditLog.document_id == doc.id)
            .order_by(DocumentAuditLog.created_at.desc())
            .limit(30)
        )
    ).all()

    await log_document_audit(
        db,
        organization_id=ctx.organization_id,
        document_id=doc.id,
        actor_id=ctx.user_id,
        action="VIEW",
        ip_address=request.client.host if request.client else None,
    )
    await db.commit()

    data = await _serialize_document(db, doc)
    data["versions"] = [
        {
            "id": v.id,
            "version_number": v.version_number,
            "version_label": v.version_label,
            "storage_key": v.storage_key,
            "mime_type": v.mime_type,
            "file_size": v.file_size,
            "checksum_sha256": v.checksum_sha256,
            "notes": v.notes,
            "created_at": v.created_at,
        }
        for v in versions
    ]
    data["reviews"] = [
        {
            "id": r.id,
            "decision": r.decision,
            "comments": r.comments,
            "reviewer_name": uname,
            "created_at": r.created_at,
        }
        for r, uname in reviews
    ]
    data["pages"] = [
        {
            "id": p.id,
            "page_number": p.page_number,
            "extracted_text": p.corrected_text or p.extracted_text,
            "confidence_score": p.confidence_score,
            "language_detected": p.language_detected,
        }
        for p in pages
    ]
    data["extractions"] = [
        {
            "id": e.id,
            "field_name": e.field_name,
            "extracted_value": e.extracted_value,
            "page_number": e.page_number,
            "bounding_box": e.bounding_box,
            "confidence_score": e.confidence_score,
            "model_version": e.model_version,
            "review_status": e.review_status,
        }
        for e in extractions
    ]
    data["audit_logs"] = [
        {
            "id": a.id,
            "action": a.action,
            "actor_name": uname or "System",
            "metadata": a.metadata_json,
            "created_at": a.created_at,
        }
        for a, uname in audits
    ]
    return data


@router.get("/{document_id}/download-url")
async def get_download_url(
    document_id: str,
    request: Request,
    version_id: Optional[str] = Query(default=None),
    expires_in: Optional[int] = Query(default=None, ge=-60, le=3600),
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
):
    doc = (
        await db.execute(
            select(Document).where(Document.id == document_id, Document.organization_id == ctx.organization_id)
        )
    ).scalars().first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    if not await _can_user_access_doc(db, ctx, doc, "download"):
        raise HTTPException(status_code=403, detail="You do not have permission to download this document.")

    target_vid = version_id or doc.current_version_id
    version = (
        await db.execute(
            select(DocumentVersion).where(
                DocumentVersion.id == target_vid,
                DocumentVersion.document_id == doc.id,
            )
        )
    ).scalars().first()
    if not version:
        raise HTTPException(status_code=404, detail="Document version not found.")

    ext = ALLOWED_MIME_TO_EXT.get(version.mime_type, "bin")
    safe_name = f"{doc.document_name.replace(' ', '_')}_v{version.version_number}.{ext}"
    base_url = str(request.base_url).rstrip("/")
    url, ttl = get_storage().generate_presigned_download_url(
        storage_key=version.storage_key,
        organization_id=ctx.organization_id,
        document_id=doc.id,
        filename=safe_name,
        mime_type=version.mime_type,
        expires_in=expires_in,
        api_base_url=base_url,
    )

    await log_document_audit(
        db,
        organization_id=ctx.organization_id,
        document_id=doc.id,
        actor_id=ctx.user_id,
        action="DOWNLOAD",
        metadata_json={"version_number": version.version_number, "ttl_seconds": ttl},
        ip_address=request.client.host if request.client else None,
    )
    await db.commit()
    return {"download_url": url, "expires_in_seconds": ttl, "version_number": version.version_number}


@router.post("/{document_id}/review")
async def review_document(
    document_id: str,
    payload: DocumentReviewRequest,
    request: Request,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
):
    doc = (
        await db.execute(
            select(Document).where(Document.id == document_id, Document.organization_id == ctx.organization_id)
        )
    ).scalars().first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    if not await _can_user_access_doc(db, ctx, doc, "approve"):
        raise HTTPException(
            status_code=403,
            detail="Only Lawyers or Chamber Admins (or explicitly permitted users) can approve/review documents.",
        )

    review = DocumentReview(
        organization_id=ctx.organization_id,
        document_id=doc.id,
        document_version_id=doc.current_version_id,
        reviewer_id=ctx.user_id,
        decision=payload.decision,
        comments=payload.comments,
    )
    db.add(review)
    doc.review_status = payload.decision

    if payload.decision == "VERIFIED" and doc.current_version_id:
        ver = await db.get(DocumentVersion, doc.current_version_id)
        if ver:
            ver.version_label = f"v{ver.version_number} Approved"

    await log_document_audit(
        db,
        organization_id=ctx.organization_id,
        document_id=doc.id,
        actor_id=ctx.user_id,
        action="APPROVE" if payload.decision == "VERIFIED" else "REVIEW",
        metadata_json={"decision": payload.decision, "comments": payload.comments},
        ip_address=request.client.host if request.client else None,
    )
    await log_activity(
        db,
        organization_id=ctx.organization_id,
        case_id=doc.case_id,
        actor_id=ctx.user_id,
        action="DOCUMENT_REVIEWED",
        entity_type="DOCUMENT",
        entity_id=doc.id,
        summary=f"Lawyer {ctx.user.full_name} marked '{doc.document_name}' as {payload.decision}",
        details={"decision": payload.decision, "comments": payload.comments},
    )
    await db.commit()
    return await _serialize_document(db, doc)


@router.patch("/{document_id}")
async def update_document_metadata(
    document_id: str,
    payload: DocumentMetadataUpdate,
    request: Request,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    doc = (
        await db.execute(
            select(Document).where(Document.id == document_id, Document.organization_id == ctx.organization_id)
        )
    ).scalars().first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    if not await _can_user_access_doc(db, ctx, doc, "edit"):
        raise HTTPException(status_code=403, detail="Not permitted to edit this document.")

    data = payload.model_dump(exclude_none=True)
    tags = data.pop("tags", None)
    if "is_restricted" in data and ctx.role == "MUHURI":
        raise HTTPException(status_code=403, detail="Muhuri cannot change document restriction status.")

    for field, val in data.items():
        setattr(doc, field, val)
    if data.get("lifecycle_status") == "ARCHIVED":
        doc.archived_at = datetime.now(timezone.utc)

    if tags is not None:
        existing = (
            await db.execute(select(DocumentTag).where(DocumentTag.document_id == doc.id))
        ).scalars().all()
        for t in existing:
            await db.delete(t)
        for t in {x.strip() for x in tags if x.strip()}:
            db.add(DocumentTag(organization_id=ctx.organization_id, document_id=doc.id, tag=t))

    await log_document_audit(
        db,
        organization_id=ctx.organization_id,
        document_id=doc.id,
        actor_id=ctx.user_id,
        action="EDIT",
        metadata_json={"fields": list(data.keys())},
        ip_address=request.client.host if request.client else None,
    )
    await db.commit()
    return await _serialize_document(db, doc)


@router.delete("/{document_id}")
async def archive_or_delete_document(
    document_id: str,
    request: Request,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
):
    doc = (
        await db.execute(
            select(Document).where(Document.id == document_id, Document.organization_id == ctx.organization_id)
        )
    ).scalars().first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    if not await _can_user_access_doc(db, ctx, doc, "delete"):
        raise HTTPException(status_code=403, detail="You do not have permission to delete/archive this document.")

    doc.lifecycle_status = "ARCHIVED"
    doc.archived_at = datetime.now(timezone.utc)
    await log_document_audit(
        db,
        organization_id=ctx.organization_id,
        document_id=doc.id,
        actor_id=ctx.user_id,
        action="ARCHIVE",
        ip_address=request.client.host if request.client else None,
    )
    await log_activity(
        db,
        organization_id=ctx.organization_id,
        case_id=doc.case_id,
        actor_id=ctx.user_id,
        action="DOCUMENT_ARCHIVED",
        entity_type="DOCUMENT",
        entity_id=doc.id,
        summary=f"Document '{doc.document_name}' archived by {ctx.user.full_name}",
    )
    await db.commit()
    return {"archived": True, "id": doc.id, "lifecycle_status": doc.lifecycle_status}


@router.post("/{document_id}/shares", status_code=status.HTTP_201_CREATED)
async def share_document(
    document_id: str,
    payload: DocumentShareRequest,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER")),
    db: AsyncSession = Depends(get_db),
):
    doc = (
        await db.execute(
            select(Document).where(Document.id == document_id, Document.organization_id == ctx.organization_id)
        )
    ).scalars().first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    raw_token = generate_secure_token(24)
    share = DocumentShare(
        organization_id=ctx.organization_id,
        document_id=doc.id,
        shared_with_user_id=payload.shared_with_user_id,
        shared_with_email=payload.shared_with_email,
        share_token_hash=hash_token(raw_token),
        can_download=payload.can_download,
        expires_at=datetime.now(timezone.utc) + timedelta(hours=payload.expires_in_hours),
        created_by=ctx.user_id,
    )
    db.add(share)
    await log_document_audit(
        db,
        organization_id=ctx.organization_id,
        document_id=doc.id,
        actor_id=ctx.user_id,
        action="SHARE",
        metadata_json={"shared_with_user_id": payload.shared_with_user_id, "expires_at": share.expires_at.isoformat()},
    )
    await db.commit()
    return {
        "share_id": share.id,
        "document_id": doc.id,
        "shared_with_user_id": share.shared_with_user_id,
        "expires_at": share.expires_at,
        "share_token": raw_token,
    }


@router.post("/{document_id}/permissions", status_code=status.HTTP_201_CREATED)
async def set_document_permission(
    document_id: str,
    payload: DocumentPermissionRequest,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER")),
    db: AsyncSession = Depends(get_db),
):
    doc = (
        await db.execute(
            select(Document).where(Document.id == document_id, Document.organization_id == ctx.organization_id)
        )
    ).scalars().first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    perm = DocumentPermission(
        organization_id=ctx.organization_id,
        document_id=doc.id,
        granted_by=ctx.user_id,
        **payload.model_dump(),
    )
    db.add(perm)
    await db.commit()
    return {"id": perm.id, "document_id": doc.id, "user_id": perm.user_id, "role": perm.role}


@router.patch("/{document_id}/pages/{page_number}")
async def correct_page_ocr_text(
    document_id: str,
    page_number: int,
    payload: PageCorrectionRequest,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    """Save human-in-the-loop OCR correction and recompute multilingual search embedding."""
    import sys
    from pathlib import Path

    repo_root = str(Path(__file__).resolve().parents[4])
    if repo_root not in sys.path:
        sys.path.insert(0, repo_root)
    from ai.search.hybrid import generate_embedding

    doc = (
        await db.execute(
            select(Document).where(Document.id == document_id, Document.organization_id == ctx.organization_id)
        )
    ).scalars().first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    page = (
        await db.execute(
            select(DocumentPage).where(
                DocumentPage.document_id == doc.id,
                DocumentPage.document_version_id == doc.current_version_id,
                DocumentPage.page_number == page_number,
            )
        )
    ).scalars().first()
    if not page:
        raise HTTPException(status_code=404, detail="Document page not found.")

    page.corrected_text = payload.corrected_text.strip()
    page.embedding = generate_embedding(f"{doc.document_name} {doc.category} {page.corrected_text}")
    await log_document_audit(
        db,
        organization_id=ctx.organization_id,
        document_id=doc.id,
        actor_id=ctx.user_id,
        action="OCR_CORRECTED",
        metadata_json={"page_number": page_number},
    )
    await db.commit()
    return {
        "document_id": doc.id,
        "page_number": page.page_number,
        "corrected_text": page.corrected_text,
    }
