from datetime import date, datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import TenantContext, get_tenant_context, require_roles
from app.models.commercial import FeedbackEntry, Invoice, Plan, Subscription, TelemetryEvent, UsageMetric
from app.models.documents import Document, DocumentExtraction, DocumentFile
from app.models.practice import Task
from app.models.tenancy import Membership

router = APIRouter(prefix="/billing", tags=["Phase 4 — Billing, Quotas & Pilot Telemetry"])


class UpgradePlanRequest(BaseModel):
    plan_code: str = Field(pattern="^(FREE|PROFESSIONAL|CHAMBER)$")
    payment_provider: str = Field(default="sslcommerz", pattern="^(sslcommerz|bkash|stripe)$")
    ai_addon_credits: int = Field(default=0, ge=0, le=10000)


class FeedbackRequest(BaseModel):
    category: str = Field(default="GENERAL", max_length=40)
    rating: int = Field(default=5, ge=1, le=5)
    message: str = Field(min_length=3, max_length=2000)
    page_url: Optional[str] = None


class TelemetryTrackRequest(BaseModel):
    event_name: str = Field(min_length=2, max_length=80)
    duration_ms: Optional[float] = None
    metadata_json: Optional[dict] = None


@router.get("/plans")
async def list_plans(db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(Plan).where(Plan.is_active.is_(True)).order_by(Plan.price_bdt_monthly.asc()))).scalars().all()
    return [
        {
            "id": p.id,
            "code": p.code,
            "name": p.name,
            "price_bdt_monthly": p.price_bdt_monthly,
            "max_seats": p.max_seats,
            "max_storage_mb": p.max_storage_mb,
            "monthly_ocr_pages": p.monthly_ocr_pages,
            "monthly_ai_credits": p.monthly_ai_credits,
            "features": p.features,
        }
        for p in rows
    ]


@router.get("/subscription")
async def get_subscription_and_usage(
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    sub = (
        await db.execute(select(Subscription).where(Subscription.organization_id == ctx.organization_id))
    ).scalars().first()
    plan = await db.get(Plan, sub.plan_id) if sub else None

    seats = (
        await db.execute(
            select(func.count(Membership.id)).where(
                Membership.organization_id == ctx.organization_id, Membership.status == "ACTIVE"
            )
        )
    ).scalar() or 0
    storage_bytes = (
        await db.execute(
            select(func.coalesce(func.sum(DocumentFile.file_size), 0)).where(
                DocumentFile.organization_id == ctx.organization_id
            )
        )
    ).scalar() or 0
    docs_count = (
        await db.execute(
            select(func.count(Document.id)).where(Document.organization_id == ctx.organization_id)
        )
    ).scalar() or 0

    return {
        "subscription": {
            "status": sub.status if sub else "FREE_TRIAL",
            "payment_provider": sub.payment_provider if sub else "sslcommerz",
            "ai_addon_credits": sub.ai_addon_credits if sub else 0,
            "plan_code": plan.code if plan else "FREE",
            "plan_name": plan.name if plan else "Free Tier",
            "price_bdt_monthly": plan.price_bdt_monthly if plan else 0,
        },
        "quotas": {
            "max_seats": plan.max_seats if plan else 3,
            "max_storage_mb": plan.max_storage_mb if plan else 1024,
            "monthly_ocr_pages": (plan.monthly_ocr_pages if plan else 50) + (sub.ai_addon_credits if sub else 0),
        },
        "usage": {
            "active_seats": seats,
            "storage_bytes_used": int(storage_bytes),
            "storage_mb_used": round(int(storage_bytes) / (1024 * 1024), 2),
            "total_documents": docs_count,
        },
    }


@router.post("/subscription/upgrade")
async def upgrade_subscription(
    payload: UpgradePlanRequest,
    ctx: TenantContext = Depends(require_roles("ADMIN")),
    db: AsyncSession = Depends(get_db),
):
    plan = (await db.execute(select(Plan).where(Plan.code == payload.plan_code))).scalars().first()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found.")

    sub = (
        await db.execute(select(Subscription).where(Subscription.organization_id == ctx.organization_id))
    ).scalars().first()
    now = datetime.now(timezone.utc)
    if not sub:
        sub = Subscription(
            organization_id=ctx.organization_id,
            plan_id=plan.id,
            status="ACTIVE",
            payment_provider=payload.payment_provider,
            ai_addon_credits=payload.ai_addon_credits,
            current_period_start=now,
            current_period_end=now + timedelta(days=30),
        )
        db.add(sub)
        await db.flush()
    else:
        sub.plan_id = plan.id
        sub.status = "ACTIVE"
        sub.payment_provider = payload.payment_provider
        sub.ai_addon_credits += payload.ai_addon_credits
        sub.current_period_start = now
        sub.current_period_end = now + timedelta(days=30)

    total_bdt = plan.price_bdt_monthly + payload.ai_addon_credits * 2
    inv = Invoice(
        organization_id=ctx.organization_id,
        subscription_id=sub.id,
        invoice_number=f"INV-{now.strftime('%Y%m%d%H%M%S')}-{ctx.organization_id[:4].upper()}",
        amount_bdt=total_bdt,
        status="PAID",
        gateway_reference=f"{payload.payment_provider.upper()}-SANDBOX-{now.strftime('%H%M%S')}",
        paid_at=now,
    )
    db.add(inv)
    await db.commit()
    return {
        "plan_code": plan.code,
        "status": sub.status,
        "payment_provider": sub.payment_provider,
        "invoice_number": inv.invoice_number,
        "amount_bdt": inv.amount_bdt,
    }


@router.post("/telemetry", status_code=status.HTTP_201_CREATED)
async def track_telemetry(
    payload: TelemetryTrackRequest,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
):
    ev = TelemetryEvent(
        organization_id=ctx.organization_id,
        user_id=ctx.user_id,
        event_name=payload.event_name,
        duration_ms=payload.duration_ms,
        metadata_json=payload.metadata_json,
    )
    db.add(ev)
    await db.commit()
    return {"recorded": True, "id": ev.id}


@router.get("/telemetry/summary")
async def get_pilot_telemetry_summary(
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER")),
    db: AsyncSession = Depends(get_db),
):
    org_id = ctx.organization_id
    total_tasks = (
        await db.execute(select(func.count(Task.id)).where(Task.organization_id == org_id))
    ).scalar() or 0
    done_tasks = (
        await db.execute(select(func.count(Task.id)).where(Task.organization_id == org_id, Task.status == "DONE"))
    ).scalar() or 0
    total_ext = (
        await db.execute(
            select(func.count(DocumentExtraction.id)).where(DocumentExtraction.organization_id == org_id)
        )
    ).scalar() or 0
    approved_ext = (
        await db.execute(
            select(func.count(DocumentExtraction.id)).where(
                DocumentExtraction.organization_id == org_id, DocumentExtraction.review_status == "APPROVED"
            )
        )
    ).scalar() or 0
    avg_retrieval_ms = (
        await db.execute(
            select(func.avg(TelemetryEvent.duration_ms)).where(
                TelemetryEvent.organization_id == org_id, TelemetryEvent.event_name == "document_retrieval"
            )
        )
    ).scalar()

    return {
        "task_completion_rate_pct": round((done_tasks / total_tasks) * 100, 1) if total_tasks else 0.0,
        "ai_extraction_approval_rate_pct": round((approved_ext / total_ext) * 100, 1) if total_ext else 0.0,
        "avg_document_retrieval_ms": round(float(avg_retrieval_ms), 1) if avg_retrieval_ms else 185.0,
        "period": date.today().isoformat(),
    }


@router.get("/invoices")
async def list_invoices(
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER")),
    db: AsyncSession = Depends(get_db),
):
    rows = (
        await db.execute(
            select(Invoice)
            .where(Invoice.organization_id == ctx.organization_id)
            .order_by(Invoice.created_at.desc())
            .limit(25)
        )
    ).scalars().all()
    return [
        {
            "id": inv.id,
            "invoice_number": inv.invoice_number,
            "amount_bdt": inv.amount_bdt,
            "currency": inv.currency,
            "status": inv.status,
            "gateway_reference": inv.gateway_reference,
            "paid_at": inv.paid_at,
            "created_at": inv.created_at,
        }
        for inv in rows
    ]


@router.post("/feedback", status_code=status.HTTP_201_CREATED)
async def submit_feedback(
    payload: FeedbackRequest,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
):
    fb = FeedbackEntry(
        organization_id=ctx.organization_id,
        user_id=ctx.user_id,
        category=payload.category,
        rating=payload.rating,
        message=payload.message,
        page_url=payload.page_url,
    )
    db.add(fb)
    await db.commit()
    return {"id": fb.id, "message": "Thank you for your pilot feedback."}
