# Nothighor — Legacy Database Migration Audit

**Legacy Database:** Local PostgreSQL 16.16 (`localhost:5433/nothighor`), managed via SQLAlchemy 2.0 + Alembic (`backend/migrations/versions/0001_initial_schema.py`).  
**Target Database:** Supabase PostgreSQL 17.12 (`dvlsimokvpeayhpatzbz`).

## 1. Legacy Data Inventory (`localhost:5433/nothighor`)
- `organizations`: 1 row (`Rahman & Associates Chambers`, `rahman-associates`)
- `users`: 4 rows (`admin@rahmanlaw.bd`, `advocate@rahmanlaw.bd`, `muhuri@rahmanlaw.bd`, `client@rahmanlaw.bd`)
- `memberships`: 4 rows (`ADMIN`, `LAWYER`, `MUHURI`, `CLIENT`)
- `clients`: 2 rows (`Md. Abdul Karim`, `Padma Agro Industries Ltd.`)
- `cases`: 2 rows (`TS-412/2025`, `GR-889/2025`)
- `documents`: 1 row (`RS Khatian 4512 & Land Deed`), 1 PDF in `backend/local_storage/`
- `hearings`: 2 rows
- `tasks`: 2 rows
- `activity_logs`: 5 rows

## 2. Table Mapping: Legacy PostgreSQL → Existing Supabase → Required Action

| Legacy Table (`backend/`) | Existing Supabase Table | Required Action | Notes |
| :--- | :--- | :--- | :--- |
| `organizations` | `public.organizations` | **Keep & Extend** | Add `updated_at` trigger |
| `users` | `auth.users` + `public.profiles` | **Migrate** | Legacy password hashes cannot migrate directly; provision via Supabase Auth (`supabase/seed.sql` / Admin API) |
| `memberships` | `public.memberships` | **Keep & Extend** | Add `suspended_at`, `role_id` / keep `role` check (`owner`, `admin`, `lawyer`, `muhuri`, `staff`, `client`) |
| `invitations` | `public.invitations` | **Keep** | Matches `organization_invitations` role |
| `refresh_tokens`, `password_reset_tokens` | *(Managed by Supabase Auth)* | **Deprecate** | Handled natively by GoTrue (`auth.sessions` / `auth.refresh_tokens`) |
| `clients` | `public.clients` | **Keep & Extend** | Add normalized `client_contacts`, `client_addresses`, `client_notes`, `client_documents` |
| `client_communications` | `public.client_communications` | **Keep** | Preserved |
| `cases` | `public.cases` | **Keep & Extend** | Add `is_private`, `internal_reference`, `practice_area_id`, `court_id`, `court_location_id` |
| `case_parties` | `public.case_parties` | **Keep** | Preserved |
| `hearings` | `public.hearings` | **Keep** | Preserved |
| `tasks`, `task_comments` | `public.tasks`, `public.task_comments` | **Keep & Extend** | Add `task_assignments`, `task_attachments`, `workflow_events` |
| `activity_logs` | `public.activity_logs` | **Keep & Harden** | Add append-only trigger; pair with `audit_logs` |
| `notifications` | `public.notifications` | **Keep & Extend** | Add `notification_preferences`, `notification_delivery_logs` |
| `documents` (+ 10 LDMS tables) | `public.documents` (+ 10 tables) | **Keep & Extend** | Add `deleted_at` on `documents`, `document_tag_assignments` |
| `document_summaries`, `document_templates`, `generated_documents` | Same in `public` | **Keep** | Preserved |
| `plans`, `subscriptions`, `usage_metrics`, `invoices` | Same in `public` | **Keep & Extend** | Add `payments` table, `numeric(12,2)` amounts |
| `telemetry_events`, `feedback_entries` | Same in `public` | **Keep** | Preserved |
