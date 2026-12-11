# Case Management Security Audit

## Assessment

Source review found two high-severity issues and one medium-severity authorization mismatch. Remediation is implemented in source; the RLS correction is only proposed as an additive migration and is **not deployed**. No live Supabase project or production records were accessed.

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟠 HIGH | `backend-java/src/main/java/bd/nothighor/web/ChamberController.java` | 69-84 | Protected workspace routes previously treated missing Authorization as the seeded advocate, while the public architecture endpoint disclosed signed demo tokens. The fixed handler now rejects absent credentials and checks active participant, organization, and role claims. | 10/10 |
| 2 | 🟠 HIGH | `backend/tests/conftest.py` | 25-44, 58-60 | The test fixture drops and recreates all ORM tables while environment-provided database URLs could override the local-test defaults. A non-test target could be erased. The fixture now refuses non-local or non-`*_test` targets and requires the async/sync URLs to match. | 10/10 |
| 3 | 🟡 MEDIUM | `apps/web/src/lib/api.ts`; `supabase/migrations/202612110003_hardened_rls_triggers_and_indexes.sql` | 38-42, 296, 341, 364; 23-38 | Case and party writes were not role-checked in the browser adapter; deployed RLS helper source grants `STAFF` the `is_org_staff` predicate. This is broader than FastAPI's case-write roles. Adapter guards and migration `202612110005_case_management_write_rbac.sql` now restrict writes to `ADMIN`, `LAWYER`, and `MUHURI`; migration application remains required. | 9/10 |

No Critical issue was confirmed in the reviewed scope.

## Fix validation

- Java API integration test: missing token → 401; valid matching token → 200; mismatched role claim → 401; public architecture response contains no demo token material.
- Java startup without `JAVA_JWT_SECRET` exits before starting the API.
- Backend test harness refuses a non-test database at pytest collection, before fixtures can run. Against verified local `muhurios_test`, all 5 backend tests pass.
- The web production build passes after role guards and search changes.

## Residual risk and deployment requirements

- Java's Supabase login returns Supabase Auth tokens, while the standalone Java workspace expects its own HMAC token. There is no token exchange/issuer. The change intentionally fails closed; do not treat Java workspace routes as production-ready until this identity integration is designed and tested.
- The case-write migration is not applied. Browser-side role checks are defense in depth only; the database RLS migration is the authorization boundary.
- RLS behavior, storage policies, role membership, and migration state could not be queried on the live Supabase project. Claims about production configuration remain unverified.
- Do not run `pytest` against a general development or production URL; the fixture remains schema-destructive by design, now guarded.

## Scope

Reviewed the case list/detail data paths, FastAPI case routes, Java authentication/controller path, relevant RLS helpers and case policies, and test fixture/CI configuration. This was not a full application penetration test, external dependency audit, or live Supabase assessment.
