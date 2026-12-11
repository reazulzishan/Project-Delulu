# Nothighor — Canonical Database Migration Ledger

**Supabase Project ID:** `dvlsimokvpeayhpatzbz` (`ap-northeast-2`, PostgreSQL `17.12.0.002`)
**Canonical Source of Truth:** Remote `supabase_migrations.schema_migrations` verified live via Supabase MCP (`list_migrations` + `execute_sql`) on `2026-12-11T18:59Z` (`2026-12-12T00:59+06:00`).
**Parity Status:** **12 local files in `supabase/migrations/` ↔ 12 applied rows in `supabase_migrations.schema_migrations` (1:1 synchronized).**

---

## 1. Complete Local-to-Remote Migration Ledger

> **Why remote `version` timestamps differ from local sequence prefixes:**
> Migrations applied via Supabase MCP `apply_migration` record the UTC execution timestamp (`YYYYMMDDHHMMSS`) in `supabase_migrations.schema_migrations.version` alongside the snake_case migration `name`, while local repository files use deterministic ordering prefixes (`202612100001_...` through `202612110005_...`). Earlier remote migration #4 (`20261210191644` / `tighten_rls_policies`) was backfilled verbatim into `supabase/migrations/202612100004_tighten_rls_policies.sql` so local history matches the remote database 1-to-1.

| # | Local Migration File (`supabase/migrations/`) | Remote `schema_migrations.version` | Remote `schema_migrations.name` | Status | Summary of Schema & RLS Changes |
| :-: | :--- | :--- | :--- | :---: | :--- |
| 1 | `202612100001_muhurios_core_schema.sql` | `20261210190252` | `muhurios_core_schema` | Applied & Verified | Core 34 multi-tenant tables, 11 LDMS tables, `pgcrypto`, `pg_trgm` GIN index, `pgvector` (`vector(64)`). |
| 2 | `202612100002_muhurios_rls_and_rpcs.sql` | `20261210190646` | `muhurios_rls_and_rpcs` | Applied & Verified | Initial RLS policies, `private.*` helpers, `on_auth_user_created` profile trigger, and chamber onboarding/invite/hearing RPCs. |
| 3 | `202612100003_muhurios_storage_and_seeds.sql` | `20261210190830` | `muhurios_storage_and_seeds` | Applied & Verified | Private bucket `nothighor-documents` / `muhurios-documents` policies, 7 system legal categories, 3 billing plans, 2 bilingual templates. |
| 4 | `202612100004_tighten_rls_policies.sql` | `20261210191644` | `tighten_rls_policies` | Applied & Verified (Backfilled locally) | Split `FOR ALL` write policies on `document_pages`, `document_extractions`, `document_permissions`, `document_tags`, and `document_shares` into explicit `INSERT`/`UPDATE`/`DELETE` policies. |
| 5 | `202612110001_extend_identity_clients_cases.sql` | `20261210195204` | `extend_identity_clients_cases` | Applied & Verified | Extended `memberships` (`OWNER`, `STAFF`, `suspended_at`) & `cases` (`is_private`, `internal_reference`, court/practice FKs); added `organization_roles`, `user_preferences`, client sub-tables, legal reference tables, `case_assignments`, `case_events`, `case_status_history`, `case_notes`. |
| 6 | `202612110002_extend_ldms_tasks_collab_ai_finance.sql` | `20261210195205` | `extend_ldms_tasks_collab_ai_finance` | Applied & Verified | Added `document_tag_assignments`, `task_assignments`, `task_attachments`, `workflow_events`, notification logs/preferences, `conversations`/`messages`, `ai_model_versions`, `ai_processing_logs`, `document_embeddings`, `audit_logs`, `security_events`, `payments`. |
| 7 | `202612110003_hardened_rls_triggers_and_indexes.sql` | `20261210195359` | `hardened_rls_triggers_and_indexes` | Applied & Verified | Upgraded `private.*` helpers (`is_active`, `suspended_at`, `is_private` + `case_assignments`), added `set_updated_at()` & `prevent_audit_mutation()` triggers, enabled RLS across all 66 `public` tables, added covering FK indexes, and seeded Bangladesh court/practice reference data. |
| 8 | `202612110004_case_management_hardening.sql` | `20261211185754` | `case_management_hardening` | Applied & Verified | Additive case columns (`case_category`, `case_nature`, `priority` check, `additional_reference`, `tags`, `archived_at`), `case_parties` extensions (`party_type`, `address`, `notes`, `linked_client_id`, `updated_at` + trigger, `deleted_at`, expanded role check), `case_notes.visibility` (`PRIVATE`/`TEAM`), and 8 covering/composite indexes (including `ix_case_parties_linked_client_id`). |
| 9 | `202612110005_case_management_write_rbac.sql` | `20261211185827` | `case_management_write_rbac` | Applied & Verified | Restricted `cases` and `case_parties` writes to `('OWNER', 'ADMIN', 'LAWYER', 'MUHURI')` (blocking `STAFF` & `CLIENT`), enforced same-organization FK checks on `client_id`/`case_id`/`linked_client_id`, scoped `case_parties_select` via `private.can_view_case`, and split `case_notes` RLS to enforce `PRIVATE` vs `TEAM` note visibility. |
| 10 | `202612120001_grant_data_api_privileges.sql` | `20261211193116` | `grant_data_api_privileges` | Applied & Verified | Granted PostgREST Data API schema/table/sequence privileges to `authenticated` and `service_role` (resolving PostgreSQL `42501` table permission denials while preserving 100% RLS enforcement), `USAGE`+`EXECUTE` on `private.*` RLS helpers, `SELECT`+`INSERT`-only on append-only audit tables, and `anon` read access strictly limited to `public.plans`. |
| 11 | `202612120002_fix_rls_returning_snapshot.sql` | `20261211193321` | `fix_rls_returning_snapshot` | Applied & Verified | Aligned `OWNER`, `STAFF`, and `private.user_org_role` active-profile checks in `private.can_view_document`. |
| 12 | `202612120003_row_direct_select_rls.sql` | `20261211193436` | `row_direct_select_rls` | Applied & Verified | Replaced self-table `SELECT` lookups in `cases_select` and `documents_select` with `private.can_view_case_row(...)` and `private.can_view_document_row(...)` so `INSERT ... RETURNING *` succeeds cleanly before `CommandCounterIncrement` while enforcing identical RBAC/privacy/share boundaries. |

---

## 2. Governance, Approval Provenance & Audit Reconciliation

- **Repository Review Provenance:** This repository uses direct commits on `main` and has no GitHub Pull Request review records. No external PR approval is claimed. Migrations #8 (`20261211185754`) and #9 (`20261211185827`) were audited, hardened, and applied directly via Supabase MCP at the repository owner's explicit instruction on `2026-12-11T18:57Z–18:58Z`.
- **Resolution of Prior Documentation Discrepancy:**
  - `docs/audit/supabase-audit.md` previously captured the initial Stage-0 pre-extension snapshot (4 migrations through `20261210191644`).
  - `docs/database/migration-history.md` previously captured the Stage-1 extension state (7 migrations through `20261210195359`) before migrations `0004` and `0005` were deployed and lacked local backfill file `202612100004_tighten_rls_policies.sql`.
  - Both records and the QA reports in `docs/qa/` have now been reconciled to this single 9-migration ledger, and `apps/web/src/types/database.types.ts` was regenerated directly from `dvlsimokvpeayhpatzbz`.

---

## 3. Live Post-Migration Verification Snapshot (`dvlsimokvpeayhpatzbz`)

- `supabase_migrations.schema_migrations` count: **12**
- `public` schema tables: **66 total / 66 with Row-Level Security enabled (`100%`)**
- Active policies on `cases`, `case_parties`, `case_notes`: `cases_select`, `cases_insert`, `cases_update`, `cases_delete`, `case_parties_select`, `case_parties_insert`, `case_parties_update`, `case_parties_delete`, `case_notes_select`, `case_notes_insert`, `case_notes_update`, `case_notes_delete` (**12 policies**).
- Generated TypeScript types (`apps/web/src/types/database.types.ts`): Regenerated directly from `dvlsimokvpeayhpatzbz` (3,960 lines, zero schema drift).
