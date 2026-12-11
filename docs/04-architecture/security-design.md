# Nothighor — System Architecture & Security Design

## Modular Monolith + Async Worker Tier
- **Web (`apps/web`):** Next.js App Router (TypeScript, Tailwind CSS, TanStack Query, `Noto Sans Bengali` + `Inter`).
- **API (`backend/app`):** FastAPI + SQLAlchemy 2.0 Async + Alembic + Pydantic v2, organized cleanly by domain modules (`auth`, `organizations`, `clients`, `cases`, `documents`, `tasks`, `calendar`, `finance`, `notifications`, `ai`, `dashboard`, `billing`).
- **Workers (`backend/app/workers`):** Celery + Redis handling asynchronous BLDI OCR/extraction (`ai/`) and automated reminder dispatches.
- **Storage:** Private S3/MinIO bucket with immutable UUID keys (`organizations/{org_id}/cases/{case_id}/documents/{doc_id}/...`) and short-lived presigned URLs.

## Security Controls
1. **Multi-Tenant Isolation:** Every domain table carries `organization_id`, enforced in repository queries AND PostgreSQL Row-Level Security (`app.current_organization_id`).
2. **RBAC:** `ADMIN`, `LAWYER`, `MUHURI`, `CLIENT` roles plus per-document `document_permissions` and `is_restricted` guardrails preventing unauthorized Muhuri approvals/deletions and restricting Clients exclusively to explicitly shared documents/cases (`document_shares`).
3. **Immutable Audits:** Both `activity_logs` and `document_audit_logs` record every upload, view, download, edit, approval, archive, and case/hearing mutation.
4. **AI Guardrails:** Zero unreviewed writes to cases/hearings; every AI search/summary/extraction strictly filters by `organization_id` + user permissions and attaches page citations + non-legal-advice disclaimer.
