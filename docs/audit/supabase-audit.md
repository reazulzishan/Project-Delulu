# Nothighor — Live Supabase Inspection Audit

**Project ID:** `dvlsimokvpeayhpatzbz`
**Engine:** PostgreSQL `17.12.0.002` (`ap-northeast-2`)
**Last Verified:** `2026-12-11T18:59Z` (`2026-12-12T00:59+06:00`) via Supabase MCP (`list_migrations`, `execute_sql`, `get_advisors`, `generate_typescript_types`).

> **Historical Reconciliation Note:** The initial Stage-0 snapshot of this document recorded 4 migrations prior to Stage-1 schema expansion and Case Management hardening. It has been updated to match the live `supabase_migrations.schema_migrations` table and the canonical ledger in [migration-history.md](../database/migration-history.md).

## 1. Applied Migrations (`12/12` Synchronized with `supabase/migrations/`)
1. `20261210190252` — `muhurios_core_schema` (`202612100001_muhurios_core_schema.sql`)
2. `20261210190646` — `muhurios_rls_and_rpcs` (`202612100002_muhurios_rls_and_rpcs.sql`)
3. `20261210190830` — `muhurios_storage_and_seeds` (`202612100003_muhurios_storage_and_seeds.sql`)
4. `20261210191644` — `tighten_rls_policies` (`202612100004_tighten_rls_policies.sql`)
5. `20261210195204` — `extend_identity_clients_cases` (`202612110001_extend_identity_clients_cases.sql`)
6. `20261210195205` — `extend_ldms_tasks_collab_ai_finance` (`202612110002_extend_ldms_tasks_collab_ai_finance.sql`)
7. `20261210195359` — `hardened_rls_triggers_and_indexes` (`202612110003_hardened_rls_triggers_and_indexes.sql`)
8. `20261211185754` — `case_management_hardening` (`202612110004_case_management_hardening.sql`)
9. `20261211185827` — `case_management_write_rbac` (`202612110005_case_management_write_rbac.sql`)
10. `20261211193116` — `grant_data_api_privileges` (`202612120001_grant_data_api_privileges.sql`)
11. `20261211193321` — `fix_rls_returning_snapshot` (`202612120002_fix_rls_returning_snapshot.sql`)
12. `20261211193436` — `row_direct_select_rls` (`202612120003_row_direct_select_rls.sql`)

## 2. Extensions & Schemas
- Schemas: `public` (66 tables, 66/66 RLS enabled), `private` (RLS helper functions), `extensions`, `storage`, `auth`
- Enabled extensions in `extensions`: `pgcrypto`, `pg_trgm`, `vector` (`pgvector`)

## 3. Current Live Database Snapshot
| Table / Resource | Count | Notes |
| :--- | :---: | :--- |
| `public` tables with RLS | 66 / 66 | 100% RLS coverage across all exposed tables |
| `public.organizations` | 0 | No production chambers created yet |
| `public.clients` / `cases` / `documents` | 0 | Clean schema ready for chamber onboarding |
| `public.document_categories` | 7 | System Bangladesh legal categories seeded |
| `public.plans` | 3 | `FREE`, `PROFESSIONAL`, `CHAMBER` seeded |
| `public.document_templates` | 2 | `TIME_PETITION_BN`, `LEGAL_NOTICE_EN` seeded |
| `storage.buckets` | 1 | Private document vault (`public = false`, 25 MB limit) |

## 4. Supabase Advisor Findings (`2026-12-11T18:58Z`)
- **Security Advisor (`WARN`, 2 categories, 0 `ERROR`):**
  - `authenticated_security_definer_function_executable` (3 intentional onboarding/invite RPCs: `public.accept_chamber_invitation`, `public.create_chamber_for_user`, `public.create_chamber_invitation` — each validates `auth.uid()` internally with `SET search_path = ''`). Remediation reference: https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable
  - `auth_leaked_password_protection` (1 Auth setting recommendation: enable HaveIBeenPwned check in Supabase Auth settings). Remediation reference: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection
- **Performance Advisor (`INFO`, 0 `WARN` / `ERROR`):**
  - `unindexed_foreign_keys` (`INFO`, 68 low-traffic/audit FK columns; newly added `case_parties.linked_client_id` is indexed via `ix_case_parties_linked_client_id`). Remediation reference: https://supabase.com/docs/guides/database/database-linter?lint=0001_unindexed_foreign_keys
  - `unused_index` (`INFO`, 61 indexes have 0 scans because the database currently holds 0 case/document rows). Remediation reference: https://supabase.com/docs/guides/database/database-linter?lint=0005_unused_index
