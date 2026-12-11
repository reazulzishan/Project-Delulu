"""Initial MuhuriOS schema with 11 LDMS tables, tenancy, practice, AI & billing + Postgres RLS.

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-10
"""
from typing import Sequence, Union

from alembic import op
from sqlalchemy import text

from app.core.database import Base
import app.models  # noqa: F401

revision: str = "0001_initial_schema"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

TENANT_TABLES = [
    "clients",
    "client_communications",
    "cases",
    "case_parties",
    "hearings",
    "tasks",
    "task_comments",
    "activity_logs",
    "notifications",
    "documents",
    "document_versions",
    "document_files",
    "document_pages",
    "document_extractions",
    "document_reviews",
    "document_permissions",
    "document_tags",
    "document_shares",
    "document_audit_logs",
    "document_processing_jobs",
    "document_summaries",
    "generated_documents",
    "subscriptions",
    "usage_metrics",
    "invoices",
    "telemetry_events",
    "feedback_entries",
]


def upgrade() -> None:
    bind = op.get_bind()
    is_pg = bind.dialect.name == "postgresql"

    if is_pg:
        for ext in ("pgcrypto", "pg_trgm"):
            bind.execute(text(f"CREATE EXTENSION IF NOT EXISTS {ext}"))
        # Enable pgvector if installed in the PostgreSQL cluster (e.g. pgvector/pgvector:pg16)
        has_vector = bind.execute(
            text("SELECT 1 FROM pg_available_extensions WHERE name = 'vector'")
        ).scalar()
        if has_vector:
            bind.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))

    Base.metadata.create_all(bind=bind)

    if is_pg:
        # Enable Row-Level Security policies scoped to app.current_organization_id
        for table in TENANT_TABLES:
            bind.execute(text(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY"))
            bind.execute(text(f"DROP POLICY IF EXISTS {table}_tenant_isolation ON {table}"))
            bind.execute(
                text(
                    f"""
                    CREATE POLICY {table}_tenant_isolation ON {table}
                    USING (
                        current_setting('app.current_organization_id', true) IS NULL
                        OR current_setting('app.current_organization_id', true) = ''
                        OR organization_id = current_setting('app.current_organization_id', true)
                    )
                    WITH CHECK (
                        current_setting('app.current_organization_id', true) IS NULL
                        OR current_setting('app.current_organization_id', true) = ''
                        OR organization_id = current_setting('app.current_organization_id', true)
                    )
                    """
                )
            )


def downgrade() -> None:
    bind = op.get_bind()
    Base.metadata.drop_all(bind=bind)
