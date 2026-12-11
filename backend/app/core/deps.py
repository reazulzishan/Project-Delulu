from dataclasses import dataclass
from typing import Optional

import jwt
from fastapi import Depends, Header, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db, set_tenant_context
from app.core.security import decode_token
from app.models.tenancy import Membership, Organization, User

bearer_scheme = HTTPBearer(auto_error=False)


@dataclass
class TenantContext:
    user: User
    organization: Organization
    membership: Membership

    @property
    def user_id(self) -> str:
        return self.user.id

    @property
    def organization_id(self) -> str:
        return self.organization.id

    @property
    def role(self) -> str:
        return self.membership.role


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
) -> tuple[User, dict]:
    if not credentials or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication credentials were not provided.",
        )
    try:
        payload = decode_token(credentials.credentials)
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Access token has expired.",
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or tampered authentication token.",
        )

    if payload.get("type") != "access" or not payload.get("sub"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid access token payload.",
        )

    user = await db.get(User, payload["sub"])
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account is inactive or not found.",
        )
    return user, payload


async def get_tenant_context(
    request: Request,
    user_and_payload: tuple[User, dict] = Depends(get_current_user),
    x_organization_id: Optional[str] = Header(default=None, alias="X-Organization-Id"),
    db: AsyncSession = Depends(get_db),
) -> TenantContext:
    user, payload = user_and_payload
    target_org_id = x_organization_id or payload.get("org_id")

    if not target_org_id:
        # Fall back to first active membership
        res = await db.execute(
            select(Membership)
            .where(Membership.user_id == user.id, Membership.status == "ACTIVE")
            .order_by(Membership.joined_at.asc())
        )
        membership = res.scalars().first()
        if not membership:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User does not belong to any active organization.",
            )
    else:
        res = await db.execute(
            select(Membership).where(
                Membership.user_id == user.id,
                Membership.organization_id == target_org_id,
                Membership.status == "ACTIVE",
            )
        )
        membership = res.scalars().first()
        if not membership:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied to the requested organization.",
            )

    org = await db.get(Organization, membership.organization_id)
    if not org or not org.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Organization is inactive or not found.",
        )

    # Enforce PostgreSQL Row-Level Security session context
    await set_tenant_context(db, org.id)
    request.state.organization_id = org.id
    request.state.user_id = user.id
    request.state.role = membership.role
    return TenantContext(user=user, organization=org, membership=membership)


def require_roles(*allowed_roles: str):
    async def _guard(ctx: TenantContext = Depends(get_tenant_context)) -> TenantContext:
        if ctx.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role '{ctx.role}' is not permitted for this operation. Allowed: {', '.join(allowed_roles)}",
            )
        return ctx

    return _guard
