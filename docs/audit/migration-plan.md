# Nothighor — Safe Migration Plan & Execution Status

## Guiding Principle
Extend existing Supabase tables additively in place without dropping or duplicating tables, preserving all foreign keys, tenant isolation boundaries, and existing data. Keep a strict 1-to-1 correspondence between `supabase/migrations/` and remote `supabase_migrations.schema_migrations` (recorded in [migration-history.md](../database/migration-history.md)).

## Executed Additive Migration Sequence (`dvlsimokvpeayhpatzbz`)
1. **`202612100001` – `202612100004` (Foundation & Storage/RLS Split — Applied `20261210190252`..`20261210191644`):**
   - Core 34 tables, 11 LDMS tables, `private.*` helpers, RPCs, private Storage bucket, and explicit `INSERT`/`UPDATE`/`DELETE` document sub-table policies (`202612100004_tighten_rls_policies.sql` backfilled locally from remote `20261210191644`).
2. **`202612110001_extend_identity_clients_cases.sql` (Applied `20261210195204`):**
   - Extended `memberships` (`OWNER`, `ADMIN`, `LAWYER`, `MUHURI`, `STAFF`, `CLIENT`, `suspended_at`), `cases` (`is_private`, `internal_reference`, practice/court FKs), client sub-tables, Bangladesh court/practice config tables, `case_assignments`, `case_events`, `case_status_history`, and `case_notes`.
3. **`202612110002_extend_ldms_tasks_collab_ai_finance.sql` (Applied `20261210195205`):**
   - Extended `documents` (`deleted_at`), added `document_tag_assignments`, task sub-tables, notification logs/preferences, private conversations/messages, AI model/log/embedding tables, `audit_logs`, `security_events`, and `payments`.
4. **`202612110003_hardened_rls_triggers_and_indexes.sql` (Applied `20261210195359`):**
   - Upgraded `private.*` RLS helpers (`profiles.is_active = true`, `suspended_at IS NULL`, `cases.is_private` + `case_assignments`), enabled RLS across all 66 `public` tables, attached `set_updated_at()` & `prevent_audit_mutation()` triggers, and seeded Bangladesh reference data.
5. **`202612110004_case_management_hardening.sql` (Applied `20261211185754`):**
   - Added `cases` metadata/archive fields (`case_category`, `case_nature`, `priority`, `additional_reference`, `tags`, `archived_at`), `case_parties` extensions (`party_type`, `address`, `notes`, `linked_client_id`, `updated_at` + trigger, `deleted_at`, expanded role check), `case_notes.visibility` (`PRIVATE`/`TEAM`), and 8 indexes (including covering FK index `ix_case_parties_linked_client_id`).
6. **`202612110005_case_management_write_rbac.sql` (Applied `20261211185827`):**
   - Restricted `cases` and `case_parties` writes to `('OWNER', 'ADMIN', 'LAWYER', 'MUHURI')`, enforced same-organization FK checks on `client_id`, `case_id`, and `linked_client_id`, enforced `private.can_view_case` on `case_parties_select`, and split `case_notes` policies to enforce `PRIVATE` vs `TEAM` visibility.
7. **Type Generation & Verification (Completed `2026-12-11T18:59Z`):**
   - Regenerated `apps/web/src/types/database.types.ts` directly from live Supabase (`dvlsimokvpeayhpatzbz`) and verified Next.js TypeScript/production build + Java OOP/security suite.
