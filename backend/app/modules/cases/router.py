from datetime import date, datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import TenantContext, get_tenant_context, require_roles
from app.models.documents import Document, DocumentShare
from app.models.practice import ActivityLog, CaseParty, Client, LegalCase
from app.models.tenancy import Membership, User
from app.services.audit import create_notification, log_activity

router = APIRouter(prefix="/cases", tags=["Cases & Timeline"])


class CaseCreate(BaseModel):
    client_id: str
    case_number: str = Field(min_length=2, max_length=120)
    title: str = Field(min_length=2, max_length=300)
    title_bn: Optional[str] = None
    court_tier: str = "DISTRICT_JUDGE"
    court_name: str = Field(min_length=2, max_length=200)
    court_district: Optional[str] = "Dhaka"
    case_type: str = "CIVIL"
    opposing_party: Optional[str] = None
    opposing_counsel: Optional[str] = None
    applicable_acts: Optional[str] = None
    filing_date: Optional[date] = None
    stage: str = "FILING"
    status: str = "ACTIVE"
    assigned_lawyer_id: Optional[str] = None
    assigned_muhuri_id: Optional[str] = None
    next_hearing_date: Optional[date] = None
    description: Optional[str] = None


class CaseUpdate(BaseModel):
    case_number: Optional[str] = None
    title: Optional[str] = None
    title_bn: Optional[str] = None
    court_tier: Optional[str] = None
    court_name: Optional[str] = None
    court_district: Optional[str] = None
    case_type: Optional[str] = None
    opposing_party: Optional[str] = None
    opposing_counsel: Optional[str] = None
    applicable_acts: Optional[str] = None
    stage: Optional[str] = None
    status: Optional[str] = None
    assigned_lawyer_id: Optional[str] = None
    assigned_muhuri_id: Optional[str] = None
    next_hearing_date: Optional[date] = None
    description: Optional[str] = None


class PartyCreate(BaseModel):
    role: str = Field(pattern="^(PLAINTIFF|DEFENDANT|PETITIONER|RESPONDENT|WITNESS)$")
    name: str = Field(min_length=2, max_length=200)
    name_bn: Optional[str] = None
    contact_info: Optional[str] = None
    is_our_client: bool = False


def _serialize_case(c: LegalCase, client_name: Optional[str] = None) -> dict:
    return {
        "id": c.id,
        "organization_id": c.organization_id,
        "client_id": c.client_id,
        "client_name": client_name,
        "case_number": c.case_number,
        "title": c.title,
        "title_bn": c.title_bn,
        "court_tier": c.court_tier,
        "court_name": c.court_name,
        "court_district": c.court_district,
        "case_type": c.case_type,
        "opposing_party": c.opposing_party,
        "opposing_counsel": c.opposing_counsel,
        "applicable_acts": c.applicable_acts,
        "filing_date": c.filing_date,
        "stage": c.stage,
        "status": c.status,
        "assigned_lawyer_id": c.assigned_lawyer_id,
        "assigned_muhuri_id": c.assigned_muhuri_id,
        "next_hearing_date": c.next_hearing_date,
        "description": c.description,
        "created_at": c.created_at,
        "updated_at": c.updated_at,
    }


async def _client_shared_case_ids(db: AsyncSession, org_id: str, user_id: str) -> set[str]:
    """A CLIENT user can ONLY see cases explicitly shared with them via active document_shares."""
    now = datetime.now(timezone.utc)
    rows = (
        await db.execute(
            select(Document.case_id)
            .join(DocumentShare, DocumentShare.document_id == Document.id)
            .where(
                Document.organization_id == org_id,
                DocumentShare.shared_with_user_id == user_id,
                DocumentShare.revoked_at.is_(None),
            )
        )
    ).all()
    valid_ids: set[str] = set()
    # Filter expiry cleanly
    shares = (
        await db.execute(
            select(Document.case_id, DocumentShare.expires_at)
            .join(DocumentShare, DocumentShare.document_id == Document.id)
            .where(
                Document.organization_id == org_id,
                DocumentShare.shared_with_user_id == user_id,
                DocumentShare.revoked_at.is_(None),
            )
        )
    ).all()
    for cid, exp in shares:
        if exp is None or exp.replace(tzinfo=timezone.utc) >= now:
            valid_ids.add(cid)
    return valid_ids


@router.get("")
async def list_cases(
    q: Optional[str] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
    stage: Optional[str] = Query(default=None),
    assigned_lawyer_id: Optional[str] = Query(default=None),
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(LegalCase, Client.full_name)
        .join(Client, Client.id == LegalCase.client_id)
        .where(
            LegalCase.organization_id == ctx.organization_id,
            LegalCase.deleted_at.is_(None),
        )
    )
    if ctx.role == "CLIENT":
        shared_ids = await _client_shared_case_ids(db, ctx.organization_id, ctx.user_id)
        if not shared_ids:
            return []
        stmt = stmt.where(LegalCase.id.in_(shared_ids))

    if status_filter:
        stmt = stmt.where(LegalCase.status == status_filter)
    if stage:
        stmt = stmt.where(LegalCase.stage == stage)
    if assigned_lawyer_id:
        stmt = stmt.where(LegalCase.assigned_lawyer_id == assigned_lawyer_id)
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(
                LegalCase.case_number.ilike(like),
                LegalCase.title.ilike(like),
                LegalCase.title_bn.ilike(like),
                LegalCase.court_name.ilike(like),
                LegalCase.opposing_party.ilike(like),
                Client.full_name.ilike(like),
            )
        )
    rows = (await db.execute(stmt.order_by(LegalCase.updated_at.desc()))).all()
    return [_serialize_case(c, cname) for c, cname in rows]


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_case(
    payload: CaseCreate,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    client = (
        await db.execute(
            select(Client).where(
                Client.id == payload.client_id,
                Client.organization_id == ctx.organization_id,
                Client.deleted_at.is_(None),
            )
        )
    ).scalars().first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found in this organization.")

    case = LegalCase(
        organization_id=ctx.organization_id,
        created_by=ctx.user_id,
        **payload.model_dump(),
    )
    db.add(case)
    await db.flush()

    await log_activity(
        db,
        organization_id=ctx.organization_id,
        case_id=case.id,
        actor_id=ctx.user_id,
        action="CASE_CREATED",
        entity_type="CASE",
        entity_id=case.id,
        summary=f"Case {case.case_number} ({case.title}) created by {ctx.user.full_name}",
        details={"court_name": case.court_name, "client_name": client.full_name},
    )
    if case.assigned_lawyer_id:
        await create_notification(
            db,
            organization_id=ctx.organization_id,
            user_id=case.assigned_lawyer_id,
            category="CASE_ASSIGNED",
            title=f"Assigned to Case {case.case_number}",
            body=f"You were assigned as Lawyer on {case.title} ({case.court_name}).",
            entity_type="CASE",
            entity_id=case.id,
        )
    await db.commit()
    return _serialize_case(case, client.full_name)


@router.get("/{case_id}")
async def get_case(
    case_id: str,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
):
    if ctx.role == "CLIENT":
        shared_ids = await _client_shared_case_ids(db, ctx.organization_id, ctx.user_id)
        if case_id not in shared_ids:
            raise HTTPException(status_code=403, detail="Client does not have access to this case.")

    row = (
        await db.execute(
            select(LegalCase, Client.full_name)
            .join(Client, Client.id == LegalCase.client_id)
            .where(
                LegalCase.id == case_id,
                LegalCase.organization_id == ctx.organization_id,
                LegalCase.deleted_at.is_(None),
            )
        )
    ).first()
    if not row:
        raise HTTPException(status_code=404, detail="Case not found.")
    case, client_name = row

    parties = (
        await db.execute(
            select(CaseParty).where(
                CaseParty.case_id == case.id,
                CaseParty.organization_id == ctx.organization_id,
            )
        )
    ).scalars().all()

    lawyer = await db.get(User, case.assigned_lawyer_id) if case.assigned_lawyer_id else None
    muhuri = await db.get(User, case.assigned_muhuri_id) if case.assigned_muhuri_id else None

    data = _serialize_case(case, client_name)
    data["assigned_lawyer"] = (
        {"id": lawyer.id, "full_name": lawyer.full_name, "email": lawyer.email} if lawyer else None
    )
    data["assigned_muhuri"] = (
        {"id": muhuri.id, "full_name": muhuri.full_name, "email": muhuri.email} if muhuri else None
    )
    data["parties"] = [
        {
            "id": p.id,
            "role": p.role,
            "name": p.name,
            "name_bn": p.name_bn,
            "contact_info": p.contact_info,
            "is_our_client": p.is_our_client,
        }
        for p in parties
    ]
    return data


@router.patch("/{case_id}")
async def update_case(
    case_id: str,
    payload: CaseUpdate,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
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
        raise HTTPException(status_code=404, detail="Case not found.")

    changes = payload.model_dump(exclude_none=True)
    old_status = case.status
    old_lawyer = case.assigned_lawyer_id

    # Verify assigned staff belong to the same organization
    for staff_field in ("assigned_lawyer_id", "assigned_muhuri_id"):
        if staff_field in changes and changes[staff_field]:
            mem = (
                await db.execute(
                    select(Membership).where(
                        Membership.organization_id == ctx.organization_id,
                        Membership.user_id == changes[staff_field],
                        Membership.status == "ACTIVE",
                    )
                )
            ).scalars().first()
            if not mem:
                raise HTTPException(status_code=400, detail=f"Assigned user for {staff_field} is not in this chamber.")

    for field, val in changes.items():
        setattr(case, field, val)

    if "status" in changes and changes["status"] != old_status:
        await log_activity(
            db,
            organization_id=ctx.organization_id,
            case_id=case.id,
            actor_id=ctx.user_id,
            action="CASE_STATUS_CHANGED",
            entity_type="CASE",
            entity_id=case.id,
            summary=f"Case status changed from {old_status} to {case.status}",
            details={"from": old_status, "to": case.status},
        )
    elif "assigned_lawyer_id" in changes and changes["assigned_lawyer_id"] != old_lawyer:
        lawyer = await db.get(User, case.assigned_lawyer_id)
        lawyer_name = lawyer.full_name if lawyer else case.assigned_lawyer_id
        await log_activity(
            db,
            organization_id=ctx.organization_id,
            case_id=case.id,
            actor_id=ctx.user_id,
            action="LAWYER_ASSIGNED",
            entity_type="CASE",
            entity_id=case.id,
            summary=f"Lawyer {lawyer_name} assigned to case {case.case_number}",
            details={"assigned_lawyer_id": case.assigned_lawyer_id},
        )
        if case.assigned_lawyer_id:
            await create_notification(
                db,
                organization_id=ctx.organization_id,
                user_id=case.assigned_lawyer_id,
                category="CASE_ASSIGNED",
                title=f"Assigned to Case {case.case_number}",
                body=f"{ctx.user.full_name} assigned you to {case.title}.",
                entity_type="CASE",
                entity_id=case.id,
            )
    else:
        await log_activity(
            db,
            organization_id=ctx.organization_id,
            case_id=case.id,
            actor_id=ctx.user_id,
            action="CASE_UPDATED",
            entity_type="CASE",
            entity_id=case.id,
            summary=f"Case {case.case_number} updated by {ctx.user.full_name}",
            details={"fields": list(changes.keys())},
        )

    await db.commit()
    client = await db.get(Client, case.client_id)
    return _serialize_case(case, client.full_name if client else None)


@router.post("/{case_id}/parties", status_code=status.HTTP_201_CREATED)
async def add_case_party(
    case_id: str,
    payload: PartyCreate,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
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
        raise HTTPException(status_code=404, detail="Case not found.")
    party = CaseParty(organization_id=ctx.organization_id, case_id=case.id, **payload.model_dump())
    db.add(party)
    await db.commit()
    return {
        "id": party.id,
        "case_id": party.case_id,
        "role": party.role,
        "name": party.name,
        "name_bn": party.name_bn,
        "is_our_client": party.is_our_client,
    }


@router.get("/{case_id}/timeline")
async def get_case_timeline(
    case_id: str,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
):
    if ctx.role == "CLIENT":
        shared_ids = await _client_shared_case_ids(db, ctx.organization_id, ctx.user_id)
        if case_id not in shared_ids:
            raise HTTPException(status_code=403, detail="Client does not have access to this case timeline.")

    case = (
        await db.execute(
            select(LegalCase).where(
                LegalCase.id == case_id,
                LegalCase.organization_id == ctx.organization_id,
            )
        )
    ).scalars().first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found.")

    rows = (
        await db.execute(
            select(ActivityLog, User.full_name)
            .outerjoin(User, User.id == ActivityLog.actor_id)
            .where(
                ActivityLog.organization_id == ctx.organization_id,
                ActivityLog.case_id == case.id,
            )
            .order_by(ActivityLog.created_at.desc())
        )
    ).all()
    return [
        {
            "id": log.id,
            "action": log.action,
            "entity_type": log.entity_type,
            "entity_id": log.entity_id,
            "summary": log.summary,
            "details": log.details,
            "actor_name": actor_name or "System",
            "created_at": log.created_at,
        }
        for log, actor_name in rows
    ]


@router.delete("/{case_id}")
async def delete_case(
    case_id: str,
    ctx: TenantContext = Depends(require_roles("ADMIN")),
    db: AsyncSession = Depends(get_db),
):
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
        raise HTTPException(status_code=404, detail="Case not found.")
    case.deleted_at = datetime.now(timezone.utc)
    await log_activity(
        db,
        organization_id=ctx.organization_id,
        case_id=case.id,
        actor_id=ctx.user_id,
        action="CASE_ARCHIVED",
        entity_type="CASE",
        entity_id=case.id,
        summary=f"Case {case.case_number} deleted/archived by {ctx.user.full_name}",
    )
    await db.commit()
    return {"deleted": True, "id": case.id}
