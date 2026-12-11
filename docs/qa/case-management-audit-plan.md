# Case Management Verification Plan

## Scope

Verify the existing Case Management implementation without rebuilding the module, changing unrelated frontend design, or writing to a production database.

## Plan

1. **Inventory** — Trace the case list and details pages through the Supabase adapter, database schema/migrations, Python router/models, Java implementation, generated types, tests, and CI.
2. **Security** — Independently review authentication, tenant isolation, RLS, role restrictions, storage access, and audit-event trust boundaries. Use a separate security review and do not test against production data.
3. **Integrity and functionality** — Check case/client/party/assignment/history relationships; status transitions; activity logging; search/filter/list behavior; archive semantics; and current UI states.
4. **Verification** — Run the web build and only run database-backed tests after confirming their configured database is a local test database. Do not create real records in a connected live project.
5. **Fixes** — Fix confirmed Critical, High, and Medium issues with focused code changes. Prepare additive migrations only when schema changes are necessary; do not apply them remotely.
6. **Reporting** — Publish code, security, functional, performance, and client-integration readiness reports with test results, severity, evidence, and unresolved limitations.

## Execution Constraints

- Inspect migrations and RLS definitions in source; production RLS behavior is not claimed verified unless run against an isolated Supabase test project.
- Existing automated tests may create/drop tables. Confirm the effective database URL is a dedicated local test database before execution.
- Do not upload documents, change remote records, apply migrations to Supabase, or disable security policies.

## Execution Results

- The inherited `DATABASE_URL` pointed at a local database not named as a test database, so the existing destructive fixture was not run against that target. The test harness now refuses non-test URLs.
- Verified `muhurios_test` on `127.0.0.1:5433` with a read-only identity query, then ran the backend suite there: 5 passed.
- Java tests pass (12), including HTTP tests for missing/valid/mismatched authentication and removal of demo-token disclosure.
- The web production build passes. It temporarily invalidated the running development server's `.next` output; the generated cache was cleared, the dev server restarted, and `http://localhost:3000` returned HTTP 200.
- No remote Supabase project was accessed and no migration was applied. A new case-write RLS migration is proposed and requires controlled deployment.

