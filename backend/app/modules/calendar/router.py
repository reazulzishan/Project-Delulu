from datetime import date, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import TenantContext, require_roles
from app.models.practice import Client, Hearing, LegalCase, Task
from app.services.audit import create_notification, log_activity

router = APIRouter(prefix="/hearings", tags=["Court Date Tracker & Cause List"])


class HearingCreate(BaseModel):
    case_id: str
    hearing_date: date
    court_room: Optional[str] = None
    serial_number: Optional[str] = None
    purpose: str = Field(min_length=2, max_length=255)
    create_prep_task: bool = False


class RecordOutcomeRequest(BaseModel):
    outcome_notes: str = Field(min_length=2, max_length=2000)
    next_date: Optional[date] = None
    next_purpose: Optional[str] = "Next Hearing / Order"
    next_court_room: Optional[str] = None


def _serialize_hearing(h: Hearing, case: Optional[LegalCase] = None, client_name: Optional[str] = None) -> dict:
    return {
        "id": h.id,
        "organization_id": h.organization_id,
        "case_id": h.case_id,
        "case_number": case.case_number if case else None,
        "case_title": case.title if case else None,
        "court_name": case.court_name if case else None,
        "client_name": client_name,
        "hearing_date": h.hearing_date,
        "court_room": h.court_room,
        "serial_number": h.serial_number,
        "purpose": h.purpose,
        "outcome_notes": h.outcome_notes,
        "next_date": h.next_date,
        "status": h.status,
        "reminder_sent": h.reminder_sent,
        "created_at": h.created_at,
    }


@router.get("/cause-list")
async def get_cause_list(
    bucket: str = Query(default="all", pattern="^(today|tomorrow|this_week|overdue|all)$"),
    case_id: Optional[str] = Query(default=None),
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    today = date.today()
    stmt = (
        select(Hearing, LegalCase, Client.full_name)
        .join(LegalCase, LegalCase.id == Hearing.case_id)
        .join(Client, Client.id == LegalCase.client_id)
        .where(Hearing.organization_id == ctx.organization_id, LegalCase.deleted_at.is_(None))
    )
    if case_id:
        stmt = stmt.where(Hearing.case_id == case_id)
    if bucket == "today":
        stmt = stmt.where(Hearing.hearing_date == today)
    elif bucket == "tomorrow":
        stmt = stmt.where(Hearing.hearing_date == today + timedelta(days=1))
    elif bucket == "this_week":
        stmt = stmt.where(Hearing.hearing_date >= today, Hearing.hearing_date <= today + timedelta(days=7))
    elif bucket == "overdue":
        stmt = stmt.where(Hearing.hearing_date < today, Hearing.status == "SCHEDULED")

    rows = (await db.execute(stmt.order_by(Hearing.hearing_date.asc()))).all()
    return [_serialize_hearing(h, cs, cname) for h, cs, cname in rows]


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_hearing(
    payload: HearingCreate,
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

    hearing = Hearing(
        organization_id=ctx.organization_id,
        case_id=case.id,
        hearing_date=payload.hearing_date,
        court_room=payload.court_room,
        serial_number=payload.serial_number,
        purpose=payload.purpose,
        status="SCHEDULED",
        recorded_by=ctx.user_id,
    )
    db.add(hearing)
    await db.flush()

    case.next_hearing_date = payload.hearing_date

    if payload.create_prep_task:
        db.add(
            Task(
                organization_id=ctx.organization_id,
                case_id=case.id,
                hearing_id=hearing.id,
                title=f"Hearing Prep: {case.case_number} ({payload.purpose})",
                priority="HIGH",
                due_date=payload.hearing_date - timedelta(days=1),
                assigned_to_id=case.assigned_muhuri_id or ctx.user_id,
                created_by=ctx.user_id,
            )
        )

    await log_activity(
        db,
        organization_id=ctx.organization_id,
        case_id=case.id,
        actor_id=ctx.user_id,
        action="COURT_DATE_UPDATED",
        entity_type="HEARING",
        entity_id=hearing.id,
        summary=f"Court date set to {payload.hearing_date.isoformat()} ({payload.purpose})",
        details={"hearing_date": payload.hearing_date.isoformat(), "court_room": payload.court_room},
    )

    for target_uid in {case.assigned_lawyer_id, case.assigned_muhuri_id} - {None}:
        await create_notification(
            db,
            organization_id=ctx.organization_id,
            user_id=target_uid,
            category="HEARING_REMINDER",
            title=f"Hearing Scheduled: {case.case_number}",
            body=f"{payload.hearing_date.isoformat()} at {case.court_name} — {payload.purpose}",
            entity_type="HEARING",
            entity_id=hearing.id,
        )

    await db.commit()
    client = await db.get(Client, case.client_id)
    return _serialize_hearing(hearing, case, client.full_name if client else None)


@router.post("/{hearing_id}/record-outcome")
async def record_hearing_outcome(
    hearing_id: str,
    payload: RecordOutcomeRequest,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    """One-step court-corridor flow: record outcome and atomically schedule next hearing date."""
    hearing = (
        await db.execute(
            select(Hearing).where(Hearing.id == hearing_id, Hearing.organization_id == ctx.organization_id)
        )
    ).scalars().first()
    if not hearing:
        raise HTTPException(status_code=404, detail="Hearing not found.")

    case = await db.get(LegalCase, hearing.case_id)
    hearing.outcome_notes = payload.outcome_notes
    hearing.next_date = payload.next_date
    hearing.status = "COMPLETED"

    next_hearing = None
    if payload.next_date:
        next_hearing = Hearing(
            organization_id=ctx.organization_id,
            case_id=hearing.case_id,
            hearing_date=payload.next_date,
            court_room=payload.next_court_room or hearing.court_room,
            purpose=payload.next_purpose or "Next Hearing",
            status="SCHEDULED",
            recorded_by=ctx.user_id,
        )
        db.add(next_hearing)
        case.next_hearing_date = payload.next_date

    await log_activity(
        db,
        organization_id=ctx.organization_id,
        case_id=hearing.case_id,
        actor_id=ctx.user_id,
        action="COURT_DATE_UPDATED",
        entity_type="HEARING",
        entity_id=hearing.id,
        summary=f"Hearing outcome recorded; next date: {payload.next_date.isoformat() if payload.next_date else 'None'}",
        details={"outcome_notes": payload.outcome_notes, "next_date": payload.next_date.isoformat() if payload.next_date else None},
    )
    await db.commit()
    return {
        "completed_hearing_id": hearing.id,
        "outcome_notes": hearing.outcome_notes,
        "next_hearing_id": next_hearing.id if next_hearing else None,
        "next_date": payload.next_date,
    }
