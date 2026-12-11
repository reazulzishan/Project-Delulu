from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import TenantContext, require_roles
from app.models.practice import Client, ClientCommunication, LegalCase
from app.services.audit import log_activity

router = APIRouter(prefix="/clients", tags=["Clients"])


class ClientCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=200)
    full_name_bn: Optional[str] = None
    client_type: str = Field(default="INDIVIDUAL", pattern="^(INDIVIDUAL|CORPORATE|GOVERNMENT)$")
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    nid_number: Optional[str] = None
    address: Optional[str] = None
    notes: Optional[str] = None


class ClientUpdate(BaseModel):
    full_name: Optional[str] = None
    full_name_bn: Optional[str] = None
    client_type: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    nid_number: Optional[str] = None
    address: Optional[str] = None
    notes: Optional[str] = None


class CommunicationCreate(BaseModel):
    channel: str = Field(default="PHONE", pattern="^(PHONE|IN_PERSON|WHATSAPP|EMAIL|SMS)$")
    summary: str = Field(min_length=2, max_length=2000)


def _serialize_client(c: Client) -> dict:
    return {
        "id": c.id,
        "organization_id": c.organization_id,
        "full_name": c.full_name,
        "full_name_bn": c.full_name_bn,
        "client_type": c.client_type,
        "phone": c.phone,
        "email": c.email,
        "nid_number": c.nid_number,
        "address": c.address,
        "notes": c.notes,
        "created_at": c.created_at,
        "updated_at": c.updated_at,
    }


@router.get("")
async def list_clients(
    q: Optional[str] = Query(default=None),
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Client).where(
        Client.organization_id == ctx.organization_id,
        Client.deleted_at.is_(None),
    )
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(
                Client.full_name.ilike(like),
                Client.full_name_bn.ilike(like),
                Client.phone.ilike(like),
                Client.nid_number.ilike(like),
            )
        )
    rows = (await db.execute(stmt.order_by(Client.created_at.desc()))).scalars().all()
    return [_serialize_client(c) for c in rows]


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_client(
    payload: ClientCreate,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    client = Client(
        organization_id=ctx.organization_id,
        created_by=ctx.user_id,
        **payload.model_dump(),
    )
    db.add(client)
    await db.flush()
    await log_activity(
        db,
        organization_id=ctx.organization_id,
        actor_id=ctx.user_id,
        action="CLIENT_CREATED",
        entity_type="CLIENT",
        entity_id=client.id,
        summary=f"Client '{client.full_name}' registered by {ctx.user.full_name}",
    )
    await db.commit()
    return _serialize_client(client)


@router.get("/{client_id}")
async def get_client(
    client_id: str,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    client = (
        await db.execute(
            select(Client).where(
                Client.id == client_id,
                Client.organization_id == ctx.organization_id,
                Client.deleted_at.is_(None),
            )
        )
    ).scalars().first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found.")

    cases = (
        await db.execute(
            select(LegalCase).where(
                LegalCase.client_id == client.id,
                LegalCase.organization_id == ctx.organization_id,
                LegalCase.deleted_at.is_(None),
            )
        )
    ).scalars().all()
    comms = (
        await db.execute(
            select(ClientCommunication)
            .where(
                ClientCommunication.client_id == client.id,
                ClientCommunication.organization_id == ctx.organization_id,
            )
            .order_by(ClientCommunication.communicated_at.desc())
        )
    ).scalars().all()

    data = _serialize_client(client)
    data["linked_cases"] = [
        {
            "id": cs.id,
            "case_number": cs.case_number,
            "title": cs.title,
            "court_name": cs.court_name,
            "status": cs.status,
            "next_hearing_date": cs.next_hearing_date,
        }
        for cs in cases
    ]
    data["communications"] = [
        {
            "id": cm.id,
            "channel": cm.channel,
            "summary": cm.summary,
            "communicated_at": cm.communicated_at,
        }
        for cm in comms
    ]
    return data


@router.patch("/{client_id}")
async def update_client(
    client_id: str,
    payload: ClientUpdate,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    client = (
        await db.execute(
            select(Client).where(
                Client.id == client_id,
                Client.organization_id == ctx.organization_id,
                Client.deleted_at.is_(None),
            )
        )
    ).scalars().first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found.")
    for field, val in payload.model_dump(exclude_none=True).items():
        setattr(client, field, val)
    await db.commit()
    return _serialize_client(client)


@router.post("/{client_id}/communications", status_code=status.HTTP_201_CREATED)
async def add_communication(
    client_id: str,
    payload: CommunicationCreate,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    client = (
        await db.execute(
            select(Client).where(
                Client.id == client_id,
                Client.organization_id == ctx.organization_id,
                Client.deleted_at.is_(None),
            )
        )
    ).scalars().first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found.")

    comm = ClientCommunication(
        organization_id=ctx.organization_id,
        client_id=client.id,
        channel=payload.channel,
        summary=payload.summary,
        recorded_by=ctx.user_id,
    )
    db.add(comm)
    await db.commit()
    return {
        "id": comm.id,
        "client_id": comm.client_id,
        "channel": comm.channel,
        "summary": comm.summary,
        "communicated_at": comm.communicated_at,
    }


@router.delete("/{client_id}")
async def delete_client(
    client_id: str,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER")),
    db: AsyncSession = Depends(get_db),
):
    client = (
        await db.execute(
            select(Client).where(
                Client.id == client_id,
                Client.organization_id == ctx.organization_id,
                Client.deleted_at.is_(None),
            )
        )
    ).scalars().first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found.")
    client.deleted_at = datetime.now(timezone.utc)
    await db.commit()
    return {"deleted": True, "id": client.id}
