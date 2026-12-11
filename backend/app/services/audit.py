from datetime import datetime, timezone
from typing import Any, Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.documents import DocumentAuditLog
from app.models.practice import ActivityLog, Notification


async def log_activity(
    db: AsyncSession,
    *,
    organization_id: str,
    actor_id: Optional[str],
    action: str,
    entity_type: str,
    entity_id: str,
    summary: str,
    case_id: Optional[str] = None,
    details: Optional[dict[str, Any]] = None,
) -> ActivityLog:
    entry = ActivityLog(
        organization_id=organization_id,
        case_id=case_id,
        actor_id=actor_id,
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        summary=summary,
        details=details,
    )
    db.add(entry)
    return entry


async def log_document_audit(
    db: AsyncSession,
    *,
    organization_id: str,
    document_id: str,
    actor_id: Optional[str],
    action: str,
    metadata_json: Optional[dict[str, Any]] = None,
    ip_address: Optional[str] = None,
) -> DocumentAuditLog:
    entry = DocumentAuditLog(
        organization_id=organization_id,
        document_id=document_id,
        actor_id=actor_id,
        action=action,
        metadata_json=metadata_json,
        ip_address=ip_address,
    )
    db.add(entry)
    return entry


async def create_notification(
    db: AsyncSession,
    *,
    organization_id: str,
    user_id: str,
    category: str,
    title: str,
    body: str,
    channel: str = "IN_APP",
    entity_type: Optional[str] = None,
    entity_id: Optional[str] = None,
) -> Notification:
    notif = Notification(
        organization_id=organization_id,
        user_id=user_id,
        channel=channel,
        category=category,
        title=title,
        body=body,
        entity_type=entity_type,
        entity_id=entity_id,
        delivery_status="DELIVERED",
        sent_at=datetime.now(timezone.utc),
    )
    db.add(notif)
    return notif
