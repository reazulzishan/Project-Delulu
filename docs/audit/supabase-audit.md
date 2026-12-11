# Nothighor — Live Supabase Inspection Audit

**Project ID:** `dvlsimokvpeayhpatzbz`  
**Engine:** PostgreSQL `17.12.0.002` (`ap-northeast-2`)  
**Inspection Method:** Read-only inspection via Supabase MCP (`list_tables`, `list_migrations`, `list_extensions`, `list_edge_functions`, `get_advisors`, `execute_sql`).

## 1. Applied Migrations
1. `20261210190252` — `nothighor_core_schema`
2. `20261210190646` — `nothighor_rls_and_rpcs`
3. `20261210190830` — `nothighor_storage_and_seeds`
4. `20261210191644` — `tighten_rls_policies`

## 2. Extensions & Schemas
- Schemas: `public`, `private`, `extensions`, `storage`, `auth`
- Enabled extensions in `extensions`: `pgcrypto`, `pg_trgm`, `vector` (`pgvector`)

## 3. Current Row Counts (Live Inspection)
| Table / Resource | Row Count | Notes |
| :--- | :---: | :--- |
| `auth.users` | 0 | No users created in Supabase Auth yet |
| `public.organizations` | 0 | No chambers provisioned yet |
| `public.profiles` | 0 | Synced via `on_auth_user_created` trigger |
| `public.clients` / `cases` / `documents` | 0 | Empty; ready for seed/migration |
| `public.document_categories` | 7 | System Bangladesh legal categories seeded |
| `public.plans` | 3 | `FREE`, `PROFESSIONAL`, `CHAMBER` seeded |
| `public.document_templates` | 2 | `TIME_PETITION_BN`, `LEGAL_NOTICE_EN` seeded |
| `storage.buckets` | 1 | `nothighor-documents` (`public = false`, 25 MB limit) |
| `storage.objects` | 0 | Empty |

## 4. Supabase Advisor Findings
- **Security Advisor (`WARN`, 3 findings):**
  - `authenticated_security_definer_function_executable` on `public.accept_chamber_invitation`, `public.create_chamber_for_user`, `public.create_chamber_invitation`.
- **Performance Advisor (`INFO`, 55 findings):**
  - `unindexed_foreign_keys`: 55 foreign key columns across `public` tables lack covering B-tree indexes.
