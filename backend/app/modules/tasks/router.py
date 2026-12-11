from datetime import date, datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import TenantContext, require_roles
from app.models.practice import LegalCase, Task, TaskComment
from app.models.tenancy import User
from app.services.audit import create_notification, log_activity

router = APIRouter(prefix="/tasks", tags=["Tasks (Lawyer-Muhuri Workspace)"])


class TaskCreate(BaseModel):
    case_id: str
    document_id: Optional[str] = None
    hearing_id: Optional[str] = None
    title: str = Field(min_length=2, max_length=255)
    description: Optional[str] = None
    priority: str = Field(default="MEDIUM", pattern="^(LOW|MEDIUM|HIGH|URGENT)$")
    due_date: Optional[date] = None
    assigned_to_id: Optional[str] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = Field(default=None, pattern="^(TODO|IN_PROGRESS|REVIEW|DONE)$")
    due_date: Optional[date] = None
    assigned_to_id: Optional[str] = None


class CommentCreate(BaseModel):
    body: str = Field(min_length=1, max_length=2000)


def _serialize_task(t: Task, assignee_name: Optional[str] = None, case_number: Optional[str] = None) -> dict:
    return {
        "id": t.id,
        "organization_id": t.organization_id,
        "case_id": t.case_id,
        "case_number": case_number,
        "document_id": t.document_id,
        "hearing_id": t.hearing_id,
        "title": t.title,
        "description": t.description,
        "priority": t.priority,
        "status": t.status,
        "due_date": t.due_date,
        "assigned_to_id": t.assigned_to_id,
        "assigned_to_name": assignee_name,
        "created_by": t.created_by,
        "completed_at": t.completed_at,
        "created_at": t.created_at,
    }


@router.get("")
async def list_tasks(
    case_id: Optional[str] = Query(default=None),
    assigned_to_id: Optional[str] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Task, User.full_name, LegalCase.case_number)
        .outerjoin(User, User.id == Task.assigned_to_id)
        .join(LegalCase, LegalCase.id == Task.case_id)
        .where(Task.organization_id == ctx.organization_id)
    )
    if case_id:
        stmt = stmt.where(Task.case_id == case_id)
    if assigned_to_id:
        stmt = stmt.where(Task.assigned_to_id == assigned_to_id)
    if status_filter:
        stmt = stmt.where(Task.status == status_filter)
    rows = (await db.execute(stmt.order_by(Task.created_at.desc()))).all()
    return [_serialize_task(t, uname, cnum) for t, uname, cnum in rows]


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_task(
    payload: TaskCreate,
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

    task = Task(
        organization_id=ctx.organization_id,
        created_by=ctx.user_id,
        **payload.model_dump(),
    )
    db.add(task)
    await db.flush()

    assignee = await db.get(User, task.assigned_to_id) if task.assigned_to_id else None
    await log_activity(
        db,
        organization_id=ctx.organization_id,
        case_id=case.id,
        actor_id=ctx.user_id,
        action="TASK_ASSIGNED",
        entity_type="TASK",
        entity_id=task.id,
        summary=f"Task '{task.title}' assigned to {assignee.full_name if assignee else 'Unassigned'}",
    )
    if task.assigned_to_id and task.assigned_to_id != ctx.user_id:
        await create_notification(
            db,
            organization_id=ctx.organization_id,
            user_id=task.assigned_to_id,
            category="TASK_ASSIGNED",
            title=f"New Task: {task.title}",
            body=f"{ctx.user.full_name} assigned you a task on case {case.case_number}.",
            entity_type="TASK",
            entity_id=task.id,
        )
    await db.commit()
    return _serialize_task(task, assignee.full_name if assignee else None, case.case_number)


@router.patch("/{task_id}")
async def update_task(
    task_id: str,
    payload: TaskUpdate,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    task = (
        await db.execute(
            select(Task).where(Task.id == task_id, Task.organization_id == ctx.organization_id)
        )
    ).scalars().first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found.")
    for field, val in payload.model_dump(exclude_none=True).items():
        setattr(task, field, val)
    if task.status == "DONE" and task.completed_at is None:
        task.completed_at = datetime.now(timezone.utc)
    await log_activity(
        db,
        organization_id=ctx.organization_id,
        case_id=task.case_id,
        actor_id=ctx.user_id,
        action="TASK_UPDATED",
        entity_type="TASK",
        entity_id=task.id,
        summary=f"Task '{task.title}' updated to {task.status}",
    )
    await db.commit()
    assignee = await db.get(User, task.assigned_to_id) if task.assigned_to_id else None
    case = await db.get(LegalCase, task.case_id)
    return _serialize_task(task, assignee.full_name if assignee else None, case.case_number if case else None)


@router.get("/{task_id}/comments")
async def list_comments(
    task_id: str,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    rows = (
        await db.execute(
            select(TaskComment, User.full_name)
            .join(User, User.id == TaskComment.author_id)
            .where(TaskComment.task_id == task_id, TaskComment.organization_id == ctx.organization_id)
            .order_by(TaskComment.created_at.asc())
        )
    ).all()
    return [
        {"id": c.id, "task_id": c.task_id, "author_name": uname, "body": c.body, "created_at": c.created_at}
        for c, uname in rows
    ]


@router.post("/{task_id}/comments", status_code=status.HTTP_201_CREATED)
async def add_comment(
    task_id: str,
    payload: CommentCreate,
    ctx: TenantContext = Depends(require_roles("ADMIN", "LAWYER", "MUHURI")),
    db: AsyncSession = Depends(get_db),
):
    task = (
        await db.execute(
            select(Task).where(Task.id == task_id, Task.organization_id == ctx.organization_id)
        )
    ).scalars().first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found.")
    comment = TaskComment(
        organization_id=ctx.organization_id,
        task_id=task.id,
        author_id=ctx.user_id,
        body=payload.body,
    )
    db.add(comment)
    await db.commit()
    return {
        "id": comment.id,
        "task_id": comment.task_id,
        "author_name": ctx.user.full_name,
        "body": comment.body,
        "created_at": comment.created_at,
    }
