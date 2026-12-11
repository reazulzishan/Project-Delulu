# Case Management Code Audit

## Scope and conclusion

Reviewed the restored case list and detail pages, Supabase-native web adapter, FastAPI case router/models, Java HTTP backend, migrations/RLS, CI, and the purported E2E file. The primary browser data path is direct Supabase access through `apps/web/src/lib/api.ts`; the Python and Java implementations are separate paths and are not an equivalent, verified substitute for that contract.

The codebase is **conditionally ready for a controlled test deployment**, not full commercial sign-off. Two high-impact defects were fixed in code, and both additive case-management migrations (`202612110004_case_management_hardening.sql` → `20261211185754` and `202612110005_case_management_write_rbac.sql` → `20261211185827`) have now been applied and verified on live Supabase project `dvlsimokvpeayhpatzbz`.

## Findings

| ID | Severity | Evidence | Finding and impact | Disposition |
|---|---|---|---|---|
| CMA-01 | 🟠 HIGH | `backend/tests/conftest.py`: test fixture calls `Base.metadata.drop_all`; DB URLs were accepted via `os.environ.setdefault`. | A developer/CI environment could point the destructive fixture at a non-test database and erase its tables. | Fixed: both async and sync URLs must target the same local database whose name ends `_test`. Verified refusal against a non-test URL and successful run against verified local `muhurios_test`. |
| CMA-02 | 🟠 HIGH | `backend-java/.../ChamberController.java`: absent Authorization previously selected the seeded advocate; public architecture payload returned valid demo tokens. | Unauthenticated callers could read seeded case/document data and acquire one-hour role tokens. The signing secret was also hard-coded. | Fixed: fail closed, remove demo tokens, require externally configured `JAVA_JWT_SECRET`, and verify active participant, organization, and role claims. Java HTTP regression tests pass. |
| CMA-03 | 🟡 MEDIUM | `apps/web/src/lib/api.ts` case writes lacked a role check; migration `202612110003` includes `STAFF` in `private.is_org_staff`. | A `STAFF` membership could use direct Supabase writes for case/party changes. | Fixed in the adapter (`OWNER`/`ADMIN`/`LAWYER`/`MUHURI`) and deployed to `dvlsimokvpeayhpatzbz` via `202612110005_case_management_write_rbac.sql` (`20261211185827`), verified in `pg_policies`. |
| CMA-04 | 🟡 MEDIUM | Case list search placeholder promised client search, but the Supabase query searched only case fields. | Users could not find a case by the client's name from the registry. | Fixed: search now includes same-organization, non-deleted client names and merges those cases with direct case-field matches. |
| CMA-05 | 🟡 MEDIUM | Case list rendered the empty state whenever the query failed and returned no data. | Network/RLS/query failures looked like a valid empty registry, hiding operational errors. | Fixed: the list now shows an explicit query-error state. |

## Functional completeness gaps

These are observable scope gaps rather than confirmed high-severity vulnerabilities:

- The restored case detail tabs do not include case notes, a dedicated status-history view, or case archive/restore actions.
- Supabase status updates write to `cases` and attempt an `activity_logs` entry, but do not populate the separately defined `case_status_history` table.
- The browser case assignment UI uses scalar lawyer/Muhuri fields; the `case_assignments` history model is not used by the browser adapter.
- Adding a case party does not create an activity-timeline event.
- Case lists are unpaginated. Python returns the entire result set; Supabase uses the default row ceiling unless changed at the project level.
- `apps/web/e2e/muhurios.spec.ts` exports prose flow descriptions; it is not an executable Playwright suite. CI currently checks Python tests and web build, not browser flows or deployed RLS.
- The Java API uses an in-memory seeded workspace and its custom token format. Supabase login returns a Supabase JWT, not a Java workspace JWT; there is no secure issuer/exchange path yet. The Java API now rejects unauthenticated requests rather than silently granting the seeded advocate.

## Verification

- Backend: 5 passed against verified local `muhurios_test` on `127.0.0.1:5433`.
- Java: 12 passed, including HTTP authentication regression tests.
- Web: `npm run build` passed; Next.js reported multiple lockfiles/workspace-root inference warning.
- `git diff --check` passed.
- Remote RLS, real Supabase integration, browser E2E, load performance, and production data were not tested.

## Review limitations

Live Supabase migration state (`9/9` applied migrations in `supabase_migrations.schema_migrations`) and active `pg_policies` on `cases`, `case_parties`, and `case_notes` are now verified on `dvlsimokvpeayhpatzbz` (see [migration-history.md](../database/migration-history.md)). Browser E2E automation and high-volume load benchmarks remain pending.
