# Client Management Integration Readiness

## Status: PARTIAL — not production-certified

The web case registry is wired to the `clients` table through `client_id` and selects `clients(full_name)`. Case creation uses the active chamber's client list, and case results display client names. Client search in the case registry is now implemented. These are source-level integration facts; they were not exercised against a deployed Supabase project.

## Current contract and gaps

| Concern | Current implementation | Readiness |
|---|---|---|
| Case-to-client relationship | `cases.client_id` is a required FK in the core Supabase schema; case list embeds client name. | Structurally present. Live constraints and tenant consistency were not verified. |
| Tenant authorization | Web uses Supabase Auth and RLS directly. Migration `202612110005_case_management_write_rbac.sql` (`20261211185827`) narrows writes to `OWNER`, `ADMIN`, `LAWYER`, `MUHURI`, enforces same-organization FK checks on `client_id`/`case_id`/`linked_client_id`, and scopes `case_notes` by `visibility`. | Deployed and verified in `pg_policies` on `dvlsimokvpeayhpatzbz`; disposable multi-role E2E test suite recommended. |
| Client search | Case registry searches client full name within the active organization and excludes soft-deleted clients. | Implemented in source; no live Supabase functional test. |
| Case parties | Core parties support role/name/contact fields. Migration `202612110004_case_management_hardening.sql` (`20261211185754`) deployed linked client, address, notes, soft-delete, `updated_at` trigger, and expanded role fields, and `database.types.ts` was regenerated. | Deployed in Supabase schema and types; browser case-party form currently exposes core party fields. |
| Case notes and status history | Tables are present in schema migrations; the active web adapter does not integrate them. | Not ready for client-facing workflows that require these records. |
| Assignment history | `case_assignments` exists and a service implementation exists, but browser flow uses scalar case assignment fields. | No consistent assignment history contract across paths. |
| Backend parity | Python FastAPI and Java implementations are separate. Java workspace is in-memory and uses a custom JWT format; Supabase Auth tokens are not accepted as Java workspace tokens. | Blocked for a unified multi-backend production contract. |
| Verification | Python tests cover tenancy on a local Postgres test database. The E2E flow file is descriptive, not executable. No live RLS or browser integration suite is configured. | Incomplete. |

## Before integrating client-facing workflows

- Review and deploy the case-write RLS migration; verify expected roles with an isolated Supabase test organization and both allowed/disallowed memberships.
- Choose one authoritative application data path and document its request/response contract. Avoid treating the Java in-memory dataset as a production store.
- Decide whether `OWNER` may create/update cases; current Python case routes and new RLS policy both allow only `ADMIN`, `LAWYER`, and `MUHURI`.
- Define cross-tenant relational constraints for `cases.client_id` and `case_parties.linked_client_id`; test that client IDs cannot be linked across organizations.
- Define status-history, party-event, archive, and assignment-history transaction semantics before exposing those workflows.
- Add executable browser/RLS integration tests using disposable test tenants and a test-only Supabase project.
- Add pagination and test realistic tenant volumes before onboarding large chambers.

No production client data was read or changed. No migration was applied. This readiness assessment is based on repository source and local tests only.
