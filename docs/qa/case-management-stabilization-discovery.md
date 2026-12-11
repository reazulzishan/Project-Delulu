# Case Management Stabilization Discovery

**Discovery date:** 2026-12-11
**Phase:** Milestone A — Discovery
**Status:** Complete; implementation is blocked pending product decisions and explicit approval for schema/database work.

## Scope and safeguards

This discovery revalidated the current worktree and traced the Case Management UI, browser data adapter, Supabase migrations/RLS, Python API/models, Java API/authentication, generated types, tests, and CI. It did not access a remote Supabase project, read or write production records, apply migrations, or run database-backed tests. Findings about RLS and schema are source-level only.

The backend pytest fixture drops and recreates ORM tables. Any future database-backed run must first show the exact target host, database name, user, purpose, and teardown, then receive approval. The previous report records a local `muhurios_test` database at `127.0.0.1:5433`; that historical result does not verify its current availability or identity.

## Worktree state at discovery

The repository is on `main`, tracking `origin/main`. The following changes were already present before this stabilization work and have been preserved:

- Modified: `apps/web/src/app/cases/page.tsx`, `apps/web/src/lib/api.ts`, Java bootstrap/controller/seed/tests/README, and `backend/tests/conftest.py`.
- Untracked prior-task documentation: files under `docs/qa/` and `docs/architecture/client-management-integration-readiness.md`.
- Untracked prior-task migration proposal: `supabase/migrations/202612110005_case_management_write_rbac.sql`.

The case-write migration proposal is not part of the tracked branch. Its deployment state cannot be inferred from its local presence or absence. It has not been applied by this task and must not be overwritten. Existing audit documents contain findings and historical test results; those results are not newly rerun or represented as current verification here.

No application-code or migration changes have been made for this stabilization request. This discovery report is the only new repository file in this phase.

## Confirmed runtime and data paths

| Area | Source evidence | Discovery |
|---|---|---|
| Browser case operations | `apps/web/src/app/cases/page.tsx`, `apps/web/src/app/cases/[id]/page.tsx`, `apps/web/src/lib/api.ts` | The UI calls `apiFetch`; case CRUD, party creation, timeline, and related reads execute directly against Supabase. |
| API URL configuration | `docker-compose.yml` and search of `apps/web/src` | Compose sets `NEXT_PUBLIC_API_URL`, but the web source does not consume it. This does not make the Python API the browser's Case Management backend. |
| Authentication | `apps/web/src/lib/auth.tsx` | Login first attempts the Java auth endpoint and sets its returned credentials as a Supabase session; direct Supabase sign-in is used only when the Java request is unreachable. The case-data adapter still uses Supabase Auth and Postgres. |
| Python API | `backend/app/modules/cases/router.py`, `backend/app/models/practice.py` | A separate FastAPI case implementation is mounted and used by CI/Docker. It has its own SQLAlchemy schema and JWT/tenant context; it is not the browser adapter's data source. |
| Java API | `backend-java/.../ChamberController.java`, auth bootstrap, and seed code | A distinct in-memory workspace with a custom token contract. Do not treat its seeded data as authoritative case data or assume a Supabase JWT is accepted by its protected workspace routes. |

The data contract must state these boundaries rather than imply that the three implementations are interchangeable.

## Confirmed schema and integrity state

- Supabase schema contains `cases`, `clients`, `case_parties`, `case_assignments`, `case_events`, `case_status_history`, `case_notes`, and `case_statuses`.
- Existing UI status values are `ACTIVE`, `STAYED`, `DISPOSED`, and `CLOSED`. `case_statuses` seed source marks the latter two terminal. `cases.status` remains text; no approved transition matrix was found. Other lifecycle examples must not be added without a product decision.
- The browser changes case status by updating `cases` and writing a separate `activity_logs` row. It does not write `case_status_history` transactionally. Party creation inserts a party without a corresponding timeline event.
- The UI uses scalar `assigned_lawyer_id` / `assigned_muhuri_id`. The separate `casesDatabaseService.assignMember` upserts `case_assignments`, but the UI does not call that service. The table's unique `(case_id, user_id, assignment_role)` key and the upsert can reuse a previous user's row; the schema has no one-active-assignee-per-role constraint and no scalar-field synchronization.
- `case_notes` exists but the web adapter and case workspace do not use it. Migration `202612110004_case_management_hardening.sql` adds `visibility`, while the RLS policy in `202612110003_hardened_rls_triggers_and_indexes.sql` does not use that column to scope reads. Note visibility therefore needs an explicit access contract before exposing notes in the UI.
- Both `deleted_at` and `archived_at` appear in the Supabase case model lineage. Migration 004 adds `cases.archived_at`; the browser registry filters `deleted_at` only. Python currently soft-deletes via `deleted_at` and has no restore route. The intended archive source-of-truth must be explicit per supported data path.
- Case-to-client, case-party-to-case, and party-to-linked-client relationships are ordinary single-column foreign keys in the reviewed migrations. No composite organization-scoped foreign keys were found for these relationships. RLS predicates that check a caller's organization role do not by themselves prove that related row IDs belong to that same organization.
- Migration `202612110004_case_management_hardening.sql` adds `case_parties.linked_client_id`, `case_parties.deleted_at`, and `case_notes.visibility`; the generated Supabase types do not reflect these additions. Other fields from migration 004 also need a schema/type drift check before implementation.
- Migration `202612110005_case_management_write_rbac.sql` narrows case/party writes to `ADMIN`, `LAWYER`, and `MUHURI`. The established role model also has `OWNER`. Earlier RLS helpers include `OWNER`, while the Python write routes and the browser guard/new migration exclude it. Current source therefore has inconsistent `OWNER` behavior; no permission change is assumed here.
- Subtable RLS in migration 003 authorizes case assignment, event, history, and note operations with different helper predicates. For example, history insertion checks organization staff rather than binding `changed_by` to the authenticated user; activity-log insertion is also organization-staff scoped. These are source findings, not claims about deployed policies.

## Confirmed functional and test gaps

| ID | Severity | Evidence | Finding |
|---|---|---|---|
| DISC-01 | High | `apps/web/src/lib/api.ts` case PATCH and the history table in migration 001 | Case status update and its activity log are separate requests, and the dedicated status history is not written. A partial failure can leave state without reliable history. |
| DISC-02 | High | Case assignment schema/service and browser case create/update paths | Current assignments and assignment history can diverge; the UI path does not use the history table, and membership/tenant integrity is not uniformly enforced at the database relationship level. |
| DISC-03 | High | `case_notes` RLS in migration 003 and `visibility` in migration 004 | The visibility column is not part of the source policy. Implementing note UI before defining access semantics risks exposing private legal notes. |
| DISC-04 | High | Case/client/party foreign keys and organization-scoped policies in migrations 001–004 | Source schema does not enforce organization equality across important case relationships. A composite-constraint migration needs an orphan preflight and isolated validation; remote data must not be inspected or changed for this task. |
| DISC-05 | Medium | Case list adapter and `apps/web/src/app/cases/page.tsx` | Registry has status and text search but no pagination. Search combines case matches with English client-name matches in the current modified adapter; it has no explicit page contract and client-name matching is not locale-complete. |
| DISC-06 | Medium | `cases/[id]/page.tsx`, `api.ts`, and migrations 003–004 | Notes, dedicated status history, archive/restore, and party timeline events are not integrated in the browser workflow. |
| DISC-07 | Medium | Browser role guard, Python `require_roles`, RLS helpers, and migration 005 | `OWNER` write permissions differ across current implementations and the untracked migration proposal. This requires an explicit product decision. |
| DISC-08 | Medium | `api.ts` case updates from hearing/AI flows and existing RLS policies | Some derived case updates are separate writes whose errors are not surfaced. Tightening case-write authorization can make those side effects silently fail for roles still permitted to create the parent hearing/AI operation. |

The source audit did not establish the deployment state of any Supabase migration, actual production RLS, real-user behavior, or query performance. The prior QA reports describe historical local verification; those results are not certification for the current uncommitted source.

## Proposed implementation boundaries

After decisions and approvals, the narrow implementation plan is:

1. Keep Supabase as the authoritative browser case-data path. Document the Python and Java boundaries and avoid backend-unification work.
2. Use additive database changes only. Do not edit or renumber existing migrations. If migration work is approved, inspect migration history first and choose a new ordered migration; include a read-only integrity preflight for existing tenant mismatches.
3. Make case status, assignment, party, and activity changes atomic at the database boundary. Preserve the existing four status values unless a product decision changes them. Keep current scalar assignment fields as the compatibility projection unless a deliberate contract change is approved.
4. Define secure `PRIVATE`/`TEAM` note visibility before adding note UI or endpoints.
5. Use one explicit Supabase archive source-of-truth and add restore behavior without conflating archive with hard deletion. Keep Python's distinct behavior documented unless backend parity is explicitly requested.
6. Add registry pagination with stable ordering and preserve current search/status behavior. Decide whether the standalone FastAPI list contract also needs the same pagination parameters; do not silently claim parity.
7. Enforce same-organization relationships in database constraints/policies and align the permitted write roles across UI, API, and RLS after resolving `OWNER`.
8. Add focused tests and update the required reports only after the above contract is approved. No production data, remote migrations, or non-test database will be used.

Likely implementation areas are `apps/web/src/lib/api.ts`, both case pages, `apps/web/src/types/database.types.ts`, the case database service, Supabase migrations, `backend/app/modules/cases/router.py` and its model/tests if the FastAPI contract is in scope, and the required QA/architecture reports.

## Decisions and approvals required before Milestone B

1. **OWNER permissions:** Should an active `OWNER` be allowed to create/update cases and parties, like `ADMIN`, or should the application/API/RLS consistently deny those writes?
2. **Status transitions:** Confirm whether only `ACTIVE`, `STAYED`, `DISPOSED`, and `CLOSED` are valid. Define permitted transitions and whether/how a terminal case can be reopened. Until then, no transition rule or new status will be implemented.
3. **Note visibility:** Should `PRIVATE` notes be visible only to their author, to privileged roles, or to all case-authorized staff? `TEAM` visibility also needs its intended role boundary.
4. **Assignment cardinality:** Confirm whether the case has exactly one current lawyer and one current Muhuri (with historical rows) or may have multiple active assignees per role. The current scalar UI suggests one; the history table permits more.
5. **Database approval:** Any new migration is not applied remotely by this work. The user must explicitly approve creating additive migration files after reviewing their exact schema/data impact. No migration will be applied to a remote project.
6. **Database test approval:** Before database-backed tests, provide the exact local test host/database/user, purpose, and destructive fixture teardown, then obtain approval. No such test was run during discovery.

## Milestone A conclusion

Discovery is complete.

> **2026-12-12 Live Supabase Reconciliation Update:** Following owner instruction, live remote migration history on `dvlsimokvpeayhpatzbz` was queried and reconciled (see [migration-history.md](../database/migration-history.md)):
> - Remote migration `20261210191644` (`tighten_rls_policies`) was backfilled locally as `202612100004_tighten_rls_policies.sql`.
> - `202612110004_case_management_hardening.sql` (remote `20261211185754`) and `202612110005_case_management_write_rbac.sql` (remote `20261211185827`) were hardened (covering FK index `ix_case_parties_linked_client_id`, `trg_case_parties_updated_at`, `OWNER`/`ADMIN`/`LAWYER`/`MUHURI` write alignment, same-org FK `WITH CHECK` predicates, and `PRIVATE`/`TEAM` `case_notes` RLS policies) and applied to `dvlsimokvpeayhpatzbz` (`9/9` migrations synchronized).
> - `apps/web/src/types/database.types.ts` was regenerated directly from `dvlsimokvpeayhpatzbz`.
> - Remaining product/UI workflow items (transactional status-history RPC, assignment history sync, archive/restore UI, and registry pagination) remain tracked for subsequent UI/service milestones.
