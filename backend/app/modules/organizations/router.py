from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import TenantContext, get_tenant_context, require_roles
from app.core.security import generate_secure_token, hash_password, hash_token
from app.models.tenancy import Invitation, Membership, Organization, User
from app.services.audit import log_activity

router = APIRouter(prefix="/organizations", tags=["Organizations & Roles"])


class UpdateOrgRequest(BaseModel):
    name: Optional[str] = None
    name_bn: Optional[str] = None
    bar_association: Optional[str] = None
    district: Optional[str] = None
    default_locale: Optional[str] = None


class InviteMemberRequest(BaseModel):
    email: EmailStr
    phone: Optional[str] = None
    role: str = Field(pattern="^(ADMIN|LAWYER|MUHURI|CLIENT)$")


class AcceptInviteRequest(BaseModel):
    token: str
    full_name: str = Field(min_length=2, max_length=200)
    full_name_bn: Optional[str] = None
    password: str = Field(min_length=8, max_length=128)


class UpdateRoleRequest(BaseModel):
    role: str = Field(pattern="^(ADMIN|LAWYER|MUHURI|CLIENT)$")
    title: Optional[str] = None


@router.get("/current")
async def get_current_org(ctx: TenantContext = Depends(get_tenant_context)):
    org = ctx.organization
    return {
        "id": org.id,
        "name": org.name,
        "name_bn": org.name_bn,
        "slug": org.slug,
        "bar_association": org.bar_association,
        "district": org.district,
        "default_locale": org.default_locale,
        "your_role": ctx.role,
    }


@router.patch("/current")
async def update_current_org(
    payload: UpdateOrgRequest,
    ctx: TenantContext = Depends(require_roles("ADMIN")),
    db: AsyncSession = Depends(get_db),
):
    org = await db.get(Organization, ctx.organization_id)
    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(org, field, value)
    await log_activity(
        db,
        organization_id=ctx.organization_id,
        actor_id=ctx.user_id,
        action="ORGANIZATION_UPDATED",
        entity_type="ORGANIZATION",
        entity_id=org.id,
        summary=f"Chamber profile updated by {ctx.user.full_name}",
    )
    await db.commit()
    return {
        "id": org.id,
        "name": org.name,
        "name_bn": org.name_bn,
        "bar_association": org.bar_association,
        "district": org.district,
        "default_locale": org.default_locale,
    }


@router.get("/members")
async def list_members(
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    rows = (
        await db.execute(
            select(Membership, User)
            .join(User, User.id == Membership.user_id)
            .where(Membership.organization_id == ctx.organization_id)
            .order_by(Membership.joined_at.asc())
        )
    ).all()
    return [
        {
            "membership_id": m.id,
            "user_id": u.id,
            "email": u.email,
            "phone": u.phone,
            "full_name": u.full_name,
            "full_name_bn": u.full_name_bn,
            "role": m.role,
            "title": m.title,
            "status": m.status,
            "joined_at": m.joined_at,
        }
        for m, u in rows
    ]


@router.post("/invitations", status_code=status.HTTP_201_CREATED)
async def invite_member(
    payload: InviteMemberRequest,
    ctx: TenantContext = Depends(require_roles("ADMIN")),
    db: AsyncSession = Depends(get_db),
):
    raw_token = generate_secure_token(24)
    invite = Invitation(
        organization_id=ctx.organization_id,
        email=payload.email.lower(),
        phone=payload.phone,
        role=payload.role,
        token_hash=hash_token(raw_token),
        invited_by=ctx.user_id,
        expires_at=datetime.now(timezone.utc) + timedelta(days=7),
    )
    db.add(invite)
    await log_activity(
        db,
        organization_id=ctx.organization_id,
        actor_id=ctx.user_id,
        action="MEMBER_INVITED",
        entity_type="INVITATION",
        entity_id=invite.id,
        summary=f"Invited {payload.email} as {payload.role}",
    )
    await db.commit()
    return {
        "invitation_id": invite.id,
        "email": invite.email,
        "role": invite.role,
        "expires_at": invite.expires_at,
        "invite_token": raw_token,
    }


@router.post("/invitations/accept", status_code=status.HTTP_201_CREATED)
async def accept_invitation(payload: AcceptInviteRequest, db: AsyncSession = Depends(get_db)):
    invite = (
        await db.execute(
            select(Invitation).where(
                Invitation.token_hash == hash_token(payload.token),
                Invitation.accepted_at.is_(None),
            )
        )
    ).scalars().first()
    if not invite or invite.expires_at.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Invalid or expired invitation token.")

    user = (await db.execute(select(User).where(User.email == invite.email))).scalars().first()
    if not user:
        user = User(
            email=invite.email,
            phone=invite.phone,
            password_hash=hash_password(payload.password),
            full_name=payload.full_name,
            full_name_bn=payload.full_name_bn,
        )
        db.add(user)
        await db.flush()

    existing_mem = (
        await db.execute(
            select(Membership).where(
                Membership.organization_id == invite.organization_id,
                Membership.user_id == user.id,
            )
        )
    ).scalars().first()
    if not existing_mem:
        db.add(
            Membership(
                organization_id=invite.organization_id,
                user_id=user.id,
                role=invite.role,
                status="ACTIVE",
            )
        )
    invite.accepted_at = datetime.now(timezone.utc)
    await db.commit()
    return {
        "message": "Invitation accepted.",
        "user_id": user.id,
        "organization_id": invite.organization_id,
        "role": invite.role,
    }


@router.patch("/members/{membership_id}/role")
async def update_member_role(
    membership_id: str,
    payload: UpdateRoleRequest,
    ctx: TenantContext = Depends(require_roles("ADMIN")),
    db: AsyncSession = Depends(get_db),
):
    membership = (
        await db.execute(
            select(Membership).where(
                Membership.id == membership_id,
                Membership.organization_id == ctx.organization_id,
            )
        )
    ).scalars().first()
    if not membership:
        raise HTTPException(status_code=404, detail="Member not found in this organization.")
    membership.role = payload.role
    if payload.title is not None:
        membership.title = payload.title
    await db.commit()
    return {"membership_id": membership.id, "role": membership.role, "title": membership.title}
