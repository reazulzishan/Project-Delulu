import re
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    generate_secure_token,
    hash_password,
    hash_token,
    verify_password,
)
from app.models.commercial import Plan, Subscription
from app.models.tenancy import Membership, Organization, PasswordResetToken, RefreshToken, User

router = APIRouter(prefix="/auth", tags=["Authentication"])


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=200)
    full_name_bn: Optional[str] = None
    phone: Optional[str] = None
    chamber_name: str = Field(min_length=2, max_length=200)
    chamber_name_bn: Optional[str] = None
    bar_association: Optional[str] = "Dhaka Bar Association"
    district: Optional[str] = "Dhaka"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    organization_id: Optional[str] = None


class RefreshRequest(BaseModel):
    refresh_token: str


class PasswordResetRequest(BaseModel):
    email: EmailStr


class PasswordResetConfirmRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=8, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: dict
    organization: Optional[dict] = None
    role: Optional[str] = None


def _slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug or "chamber"


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: RegisterRequest, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(User).where(User.email == payload.email.lower()))
    if existing.scalars().first():
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    base_slug = _slugify(payload.chamber_name)
    slug = base_slug
    suffix = 1
    while (await db.execute(select(Organization).where(Organization.slug == slug))).scalars().first():
        suffix += 1
        slug = f"{base_slug}-{suffix}"

    org = Organization(
        name=payload.chamber_name,
        name_bn=payload.chamber_name_bn,
        slug=slug,
        bar_association=payload.bar_association,
        district=payload.district,
    )
    user = User(
        email=payload.email.lower(),
        phone=payload.phone,
        password_hash=hash_password(payload.password),
        full_name=payload.full_name,
        full_name_bn=payload.full_name_bn,
        last_login_at=datetime.now(timezone.utc),
    )
    db.add_all([org, user])
    await db.flush()

    membership = Membership(
        organization_id=org.id,
        user_id=user.id,
        role="ADMIN",
        title="Chamber Admin",
        status="ACTIVE",
    )
    db.add(membership)

    # Attach default FREE plan if seeded
    free_plan = (await db.execute(select(Plan).where(Plan.code == "FREE"))).scalars().first()
    if free_plan:
        db.add(Subscription(organization_id=org.id, plan_id=free_plan.id, status="ACTIVE"))

    refresh_raw, refresh_exp = create_refresh_token(user.id)
    db.add(RefreshToken(user_id=user.id, token_hash=hash_token(refresh_raw), expires_at=refresh_exp))
    await db.commit()

    access_token = create_access_token(user.id, organization_id=org.id, role=membership.role)
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_raw,
        user={
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "full_name_bn": user.full_name_bn,
            "preferred_locale": user.preferred_locale,
        },
        organization={"id": org.id, "name": org.name, "name_bn": org.name_bn, "slug": org.slug},
        role=membership.role,
    )


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(User).where(User.email == payload.email.lower()))
    user = res.scalars().first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="User account is disabled.")

    q = select(Membership).where(Membership.user_id == user.id, Membership.status == "ACTIVE")
    if payload.organization_id:
        q = q.where(Membership.organization_id == payload.organization_id)
    membership = (await db.execute(q.order_by(Membership.joined_at.asc()))).scalars().first()
    if not membership:
        raise HTTPException(status_code=403, detail="No active chamber membership found.")

    org = await db.get(Organization, membership.organization_id)
    user.last_login_at = datetime.now(timezone.utc)
    refresh_raw, refresh_exp = create_refresh_token(user.id)
    db.add(RefreshToken(user_id=user.id, token_hash=hash_token(refresh_raw), expires_at=refresh_exp))
    await db.commit()

    access_token = create_access_token(user.id, organization_id=org.id, role=membership.role)
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_raw,
        user={
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "full_name_bn": user.full_name_bn,
            "preferred_locale": user.preferred_locale,
        },
        organization={"id": org.id, "name": org.name, "name_bn": org.name_bn, "slug": org.slug},
        role=membership.role,
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(payload: RefreshRequest, db: AsyncSession = Depends(get_db)):
    try:
        decoded = decode_token(payload.refresh_token)
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token.")
    if decoded.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid token type.")

    token_rec = (
        await db.execute(
            select(RefreshToken).where(
                RefreshToken.token_hash == hash_token(payload.refresh_token),
                RefreshToken.revoked_at.is_(None),
            )
        )
    ).scalars().first()
    if not token_rec:
        raise HTTPException(status_code=401, detail="Refresh token has been revoked or does not exist.")

    user = await db.get(User, token_rec.user_id)
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="Account inactive.")

    membership = (
        await db.execute(
            select(Membership)
            .where(Membership.user_id == user.id, Membership.status == "ACTIVE")
            .order_by(Membership.joined_at.asc())
        )
    ).scalars().first()
    org = await db.get(Organization, membership.organization_id) if membership else None

    # Rotate refresh token
    token_rec.revoked_at = datetime.now(timezone.utc)
    new_refresh, new_exp = create_refresh_token(user.id)
    db.add(RefreshToken(user_id=user.id, token_hash=hash_token(new_refresh), expires_at=new_exp))
    await db.commit()

    access_token = create_access_token(
        user.id,
        organization_id=org.id if org else None,
        role=membership.role if membership else None,
    )
    return TokenResponse(
        access_token=access_token,
        refresh_token=new_refresh,
        user={
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "full_name_bn": user.full_name_bn,
            "preferred_locale": user.preferred_locale,
        },
        organization={"id": org.id, "name": org.name, "name_bn": org.name_bn, "slug": org.slug} if org else None,
        role=membership.role if membership else None,
    )


@router.post("/logout")
async def logout(
    payload: RefreshRequest,
    user_and_payload: tuple[User, dict] = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    token_rec = (
        await db.execute(
            select(RefreshToken).where(RefreshToken.token_hash == hash_token(payload.refresh_token))
        )
    ).scalars().first()
    if token_rec:
        token_rec.revoked_at = datetime.now(timezone.utc)
        await db.commit()
    return {"message": "Logged out successfully."}


@router.post("/password-reset/request")
async def request_password_reset(payload: PasswordResetRequest, db: AsyncSession = Depends(get_db)):
    user = (await db.execute(select(User).where(User.email == payload.email.lower()))).scalars().first()
    reset_token = None
    if user:
        reset_token = generate_secure_token(24)
        db.add(
            PasswordResetToken(
                user_id=user.id,
                token_hash=hash_token(reset_token),
                expires_at=datetime.now(timezone.utc) + timedelta(hours=1),
            )
        )
        await db.commit()
    # Return token in dev/test mode so flows can be verified end-to-end
    return {
        "message": "If an account exists, password reset instructions have been prepared.",
        "dev_reset_token": reset_token,
    }


@router.post("/password-reset/confirm")
async def confirm_password_reset(payload: PasswordResetConfirmRequest, db: AsyncSession = Depends(get_db)):
    rec = (
        await db.execute(
            select(PasswordResetToken).where(
                PasswordResetToken.token_hash == hash_token(payload.token),
                PasswordResetToken.used_at.is_(None),
            )
        )
    ).scalars().first()
    if not rec or rec.expires_at.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Invalid or expired password reset token.")

    user = await db.get(User, rec.user_id)
    user.password_hash = hash_password(payload.new_password)
    rec.used_at = datetime.now(timezone.utc)
    await db.commit()
    return {"message": "Password updated successfully."}


@router.get("/me")
async def get_me(
    user_and_payload: tuple[User, dict] = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user, payload = user_and_payload
    rows = (
        await db.execute(
            select(Membership, Organization)
            .join(Organization, Organization.id == Membership.organization_id)
            .where(Membership.user_id == user.id, Membership.status == "ACTIVE")
        )
    ).all()
    memberships = [
        {
            "organization_id": org.id,
            "organization_name": org.name,
            "organization_name_bn": org.name_bn,
            "slug": org.slug,
            "role": m.role,
            "title": m.title,
        }
        for m, org in rows
    ]
    return {
        "id": user.id,
        "email": user.email,
        "phone": user.phone,
        "full_name": user.full_name,
        "full_name_bn": user.full_name_bn,
        "preferred_locale": user.preferred_locale,
        "mfa_enabled": user.mfa_enabled,
        "active_organization_id": payload.get("org_id"),
        "active_role": payload.get("role"),
        "memberships": memberships,
    }
