# Case Management Functional Test Report

## Result

**Partial pass.** The relevant backend suites and web production build pass. Case-management search and list error behavior were corrected. Production Supabase integration and browser-level workflows remain unverified.

## Executed checks

| Check | Result | Notes |
|---|---|---|
| Test database identity | PASS | Read-only query confirmed database `muhurios_test` at `127.0.0.1:5433` before running the schema-resetting fixture. |
| Python backend suite | PASS — 5 tests | Ran with both database URLs explicitly pointed at the verified local test database; 5 passed in 4.02 seconds. |
| Destructive-test guard | PASS | `pytest --collect-only` with a local non-test DB URL stopped at conftest with the expected refusal. No fixture ran against that target. |
| Java suite | PASS — 12 tests | Compiled with `--release 21` into a temporary directory; includes missing/valid/mismatched bearer token cases and no demo-token disclosure. |
| Java missing-secret check | PASS | Starting without `JAVA_JWT_SECRET` terminates with the explicit configuration error before opening the API. |
| Web production build | PASS | `npm run build` compiled and type-checked the Next.js app and generated all 23 static pages. Next.js emitted a multiple-lockfile workspace-root warning. |
| Diff whitespace validation | PASS | `git diff --check` completed without errors. |

The backend fixture recreates tables and seeds sample rows. This occurred only in the verified local `muhurios_test` database. No live or production database was modified, and no Supabase migration was applied.

## Functional coverage findings

- Case registry supports status filtering and searches case number/title/court/opposing party. Client-name search is now included through same-organization, non-deleted clients.
- Failed case-list queries now display an error instead of the empty-results message.
- Case detail currently exposes document, hearings/tasks, parties, timeline, and AI tabs. It does not expose case notes, dedicated status history, or case archive/restore.
- The Supabase adapter does not write `case_status_history`; status changes are only attempted in the activity log. Party additions do not write an activity event.
- Assignment UI stores scalar lawyer/Muhuri IDs and does not maintain `case_assignments` history.
- Case list pagination is absent.
- `apps/web/e2e/muhurios.spec.ts` is a static flow-description array, not an executable Playwright test. No browser test runner or isolated Supabase integration environment was available.
- The case list API behavior was type-checked by the successful build, but was not exercised against a Supabase test project.

## Not run

- No production/remote Supabase reads or writes, RLS integration tests, file uploads, or real user workflows.
- No Playwright/browser suite.
- No web lint result: the existing `npm run lint` script uses `next lint` and previously opened the interactive ESLint setup rather than running a configured lint suite.
- No load or latency benchmark; see the performance report.
