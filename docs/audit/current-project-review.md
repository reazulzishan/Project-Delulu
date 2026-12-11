# Current Project Review

**Review date:** 2026-12-11  
**Scope:** Repository-level review of the web application, Supabase migrations, Python and Java backends, CI, tests, and current documentation. No production database changes were made.

## Current state

- The web application is Next.js 15 with a Supabase-native client/auth/data layer.
- Python FastAPI and Java REST implementations also exist, but they are not the web application's primary data path.
- The case screens and Supabase adapter were restored to their committed frontend versions. The existing `/cases` and `/cases/[id]` routes remain.
- The new additive case-schema migration from the preceding implementation remains un-applied and is not consumed by the restored frontend.
- The production Next.js build passed; Python tests passed (5); Java security/OOP tests passed (11).

## Gaps, prioritized

### P1 — Establish one operational backend contract

There are three backend paths with different persistence and auth boundaries:

- The web adapter directly uses Supabase in `apps/web/src/lib/api.ts`.
- Python FastAPI uses SQLAlchemy/Alembic and its own PostgreSQL configuration in `backend/app/`.
- The Java API has its own server entry point and is not included in the Docker Compose services.

Docker Compose starts the Python API and passes `NEXT_PUBLIC_API_URL` to the web container, while the browser adapter directly calls Supabase and `AppShell` separately probes `http://localhost:8080/api/v1/health`. This makes it unclear which API is authoritative for operations outside the current Supabase adapter. Select one supported production path, or explicitly define and test each service's responsibility and data ownership.

### P1 — Verify Supabase schema deployment and drift

The repo has a seven-migration Supabase history, including `202612110004_case_management_hardening.sql`. The historical Supabase audit records a mismatch between local migration files and applied remote migration identifiers. This review did not inspect or modify a live project. Reconcile migration history and verify the target schema before deploying the new migration; do not assume local SQL is already applied.

### P1 — Add executable browser and Supabase integration tests

`apps/web/e2e/muhurios.spec.ts` is a list of described flow steps, not an executable Playwright test. CI runs Python tests and a web production build, but does not exercise browser workflows or the Supabase RLS/storage policies. Add automated tests for auth, tenant isolation, case/client/document flows, and upload/download permissions once the deployment environment is selected.

### P2 — Complete the case workspace against its requirements

The committed case screens provide case creation/listing, detail, party entry, hearings/tasks, document workflows, and an activity feed. They do not expose a dedicated draft workflow, case notes/status-history tabs, archive/restore, or a full dashboard with database-backed metrics and pagination. The committed case status selector also updates the case directly; an end-to-end status-transition policy and history verification are still needed.

The migration `202612110004_case_management_hardening.sql` proposes supporting fields, but it does not by itself complete these frontend/service workflows.

### P2 — Make frontend data failures visible

The cases, clients, and documents list pages display loading/empty states, but do not render query-error states. A failed request can therefore appear as an empty result. Add explicit query error and retry UI when these screens are next changed.

### P2 — Repair the lint command

`apps/web/package.json` defines `next lint`, but running it prompts for interactive ESLint configuration instead of linting. The CI job does not run lint. Add a non-interactive lint configuration/script and run it in CI.

### P2 — Reduce untyped data access

Generated Supabase database types and case/document service modules exist, but most calls in `apps/web/src/lib/api.ts` and page components still use `any`. Tighten public API return types and migrate feature data access to the existing typed service layer incrementally.

## Verification and limits

- `cd apps/web && npm run build`: passed.
- `backend/.venv/bin/pytest -q`: 5 passed.
- `cd backend-java && ./test.sh`: 11 passed.
- `npm run lint` was attempted but entered the interactive ESLint setup prompt; no lint result was produced.
- No remote migration push, secret inspection, or production data change was performed.

