from datetime import date, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import TenantContext, require_roles
from app.models.documents import Document
from app.models.practice import ActivityLog, Client, Hearing, LegalCase, Notification, Task
from app.models.tenancy import User

router = APIRouter(prefix="/dashboard", tags=["Role-Specific Dashboards"])


@router.get("/overview")
async def get_dashboard_overview(
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    today = date.today()
    org_id = ctx.organization_id

    total_cases = (
        await db.execute(
            select(func.count(LegalCase.id)).where(
                LegalCase.organization_id == org_id, LegalCase.deleted_at.is_(None)
            )
        )
    ).scalar() or 0

    total_clients = (
        await db.execute(
            select(func.count(Client.id)).where(Client.organization_id == org_id, Client.deleted_at.is_(None))
        )
    ).scalar() or 0

    pending_review_docs = (
        await db.execute(
            select(Document, LegalCase.case_number)
            .join(LegalCase, LegalCase.id == Document.case_id)
            .where(
                Document.organization_id == org_id,
                Document.review_status == "PENDING",
                Document.lifecycle_status != "ARCHIVED",
            )
            .order_by(Document.created_at.desc())
            .limit(10)
        )
    ).all()

    todays_hearings = (
        await db.execute(
            select(Hearing, LegalCase.case_number, LegalCase.title, LegalCase.court_name)
            .join(LegalCase, LegalCase.id == Hearing.case_id)
            .where(Hearing.organization_id == org_id, Hearing.hearing_date == today)
            .order_by(Hearing.hearing_date.asc())
        )
    ).all()

    upcoming_hearings = (
        await db.execute(
            select(Hearing, LegalCase.case_number, LegalCase.title, LegalCase.court_name)
            .join(LegalCase, LegalCase.id == Hearing.case_id)
            .where(
                Hearing.organization_id == org_id,
                Hearing.hearing_date >= today,
                Hearing.hearing_date <= today + timedelta(days=14),
                Hearing.status == "SCHEDULED",
            )
            .order_by(Hearing.hearing_date.asc())
            .limit(10)
        )
    ).all()

    pending_tasks = (
        await db.execute(
            select(Task, LegalCase.case_number)
            .join(LegalCase, LegalCase.id == Task.case_id)
            .where(Task.organization_id == org_id, Task.status != "DONE")
            .order_by(Task.due_date.asc().nullslast())
            .limit(10)
        )
    ).all()

    recent_uploads = (
        await db.execute(
            select(Document, LegalCase.case_number)
            .join(LegalCase, LegalCase.id == Document.case_id)
            .where(Document.organization_id == org_id, Document.lifecycle_status != "ARCHIVED")
            .order_by(Document.created_at.desc())
            .limit(8)
        )
    ).all()

    recent_activity = (
        await db.execute(
            select(ActivityLog, User.full_name)
            .outerjoin(User, User.id == ActivityLog.actor_id)
            .where(ActivityLog.organization_id == org_id)
            .order_by(ActivityLog.created_at.desc())
            .limit(15)
        )
    ).all()

    unread_notifications = (
        await db.execute(
            select(func.count(Notification.id)).where(
                Notification.organization_id == org_id,
                Notification.user_id == ctx.user_id,
                Notification.is_read.is_(False),
            )
        )
    ).scalar() or 0

    assigned_cases = (
        await db.execute(
            select(LegalCase)
            .where(
                LegalCase.organization_id == org_id,
                LegalCase.deleted_at.is_(None),
                (LegalCase.assigned_lawyer_id == ctx.user_id)
                | (LegalCase.assigned_muhuri_id == ctx.user_id),
            )
            .order_by(LegalCase.next_hearing_date.asc().nullslast())
            .limit(10)
        )
    ).scalars().all()

    return {
        "role": ctx.role,
        "dashboard_mode": "LAWYER" if ctx.role == "LAWYER" else ("MUHURI" if ctx.role == "MUHURI" else "ADMIN"),
        "kpis": {
            "total_cases": total_cases,
            "total_clients": total_clients,
            "todays_hearings_count": len(todays_hearings),
            "pending_review_docs_count": len(pending_review_docs),
            "open_tasks_count": len(pending_tasks),
            "unread_notifications": unread_notifications,
        },
        "todays_hearings": [
            {
                "id": h.id,
                "case_id": h.case_id,
                "case_number": cnum,
                "case_title": ctitle,
                "court_name": cname,
                "court_room": h.court_room,
                "purpose": h.purpose,
                "hearing_date": h.hearing_date,
                "status": h.status,
            }
            for h, cnum, ctitle, cname in todays_hearings
        ],
        "upcoming_hearings": [
            {
                "id": h.id,
                "case_id": h.case_id,
                "case_number": cnum,
                "case_title": ctitle,
                "court_name": cname,
                "purpose": h.purpose,
                "hearing_date": h.hearing_date,
            }
            for h, cnum, ctitle, cname in upcoming_hearings
        ],
        "documents_awaiting_approval": [
            {
                "id": d.id,
                "case_id": d.case_id,
                "case_number": cnum,
                "document_name": d.document_name,
                "document_type": d.document_type,
                "category": d.category,
                "review_status": d.review_status,
                "processing_status": d.processing_status,
                "created_at": d.created_at,
            }
            for d, cnum in pending_review_docs
        ],
        "recent_uploads": [
            {
                "id": d.id,
                "case_id": d.case_id,
                "case_number": cnum,
                "document_name": d.document_name,
                "category": d.category,
                "review_status": d.review_status,
                "processing_status": d.processing_status,
                "created_at": d.created_at,
            }
            for d, cnum in recent_uploads
        ],
        "pending_tasks": [
            {
                "id": t.id,
                "case_id": t.case_id,
                "case_number": cnum,
                "title": t.title,
                "priority": t.priority,
                "status": t.status,
                "due_date": t.due_date,
            }
            for t, cnum in pending_tasks
        ],
        "assigned_cases": [
            {
                "id": c.id,
                "case_number": c.case_number,
                "title": c.title,
                "court_name": c.court_name,
                "status": c.status,
                "next_hearing_date": c.next_hearing_date,
            }
            for c in assigned_cases
        ],
        "recent_activity": [
            {
                "id": a.id,
                "case_id": a.case_id,
                "action": a.action,
                "summary": a.summary,
                "actor_name": uname or "System",
                "created_at": a.created_at,
            }
            for a, uname in recent_activity
        ],
    }
