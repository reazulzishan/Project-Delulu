# Case Management Security Audit

## Assessment

Source review found two high-severity issues and one medium-severity authorization mismatch. All three remediations are implemented in source, and the additive case/party/note RLS hardening (`202612110004_case_management_hardening.sql` → `20261211185754`, `202612110005_case_management_write_rbac.sql` → `20261211185827`) has been applied and verified live on Supabase project `dvlsimokvpeayhpatzbz`.

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟠 HIGH | `backend-java/src/main/java/bd/nothighor/web/ChamberController.java` | 69-84 | Protected workspace routes previously treated missing Authorization as the seeded advocate, while the public architecture endpoint disclosed signed demo tokens. The fixed handler now rejects absent credentials and checks active participant, organization, and role claims. | 10/10 |
| 2 | 🟠 HIGH | `backend/tests/conftest.py` | 25-44, 58-60 | The test fixture drops and recreates all ORM tables while environment-provided database URLs could override the local-test defaults. A non-test target could be erased. The fixture now refuses non-local or non-`*_test` targets and requires the async/sync URLs to match. | 10/10 |
| 3 | 🟡 MEDIUM | `apps/web/src/lib/api.ts`; `supabase/migrations/202612110003_hardened_rls_triggers_and_indexes.sql` | 38-42, 296, 341, 364; 23-38 | Case and party writes were not role-checked in the browser adapter; deployed RLS helper source granted `STAFF` the `is_org_staff` predicate. Fixed in adapter guards and deployed via `202612110005_case_management_write_rbac.sql` (`20261211185827`), restricting case/party writes to `OWNER`, `ADMIN`, `LAWYER`, and `MUHURI`, enforcing same-org client/case FKs, and enforcing `PRIVATE`/`TEAM` visibility on `case_notes`. | 10/10 |

No Critical issue was confirmed in the reviewed scope.

## Fix validation

- Java API integration test: missing token → 401; valid matching token → 200; mismatched role claim → 401; public architecture response contains no demo token material.
- Java startup without `JAVA_JWT_SECRET` exits before starting the API.
- Backend test harness refuses a non-test database at pytest collection, before fixtures can run. Against verified local `muhurios_test`, all 5 backend tests pass.
- The web production build passes after role guards and search changes.

## Residual risk and deployment requirements

- Java's Supabase login returns Supabase Auth tokens, while the standalone Java workspace expects its own HMAC token. There is no token exchange/issuer. The change intentionally fails closed; do not treat Java workspace routes as production-ready until this identity integration is designed and tested.
- Migrations `202612110004_case_management_hardening.sql` (`20261211185754`) and `202612110005_case_management_write_rbac.sql` (`20261211185827`) are now applied on `dvlsimokvpeayhpatzbz` (9/9 migrations verified in `supabase_migrations.schema_migrations`; 66/66 `public` tables with RLS enabled). Automated multi-role browser E2E tests against a disposable test tenant remain recommended before commercial rollout.
- Do not run `pytest` against a general development or production URL; the fixture remains schema-destructive by design, now guarded.

## Scope

Reviewed the case list/detail data paths, FastAPI case routes, Java authentication/controller path, relevant RLS helpers and case policies, and test fixture/CI configuration. This was not a full application penetration test, external dependency audit, or live Supabase assessment.
