# Case Management Performance Report

## Assessment

**No measured performance regression was established.** This report is based on query and UI source inspection plus the production build; no representative production dataset, load environment, or benchmark target was available. Latency and throughput are therefore **not certified**.

## Observations

| Area | Evidence | Assessment |
|---|---|---|
| Supabase case registry | `apps/web/src/lib/api.ts` filters by organization/deleted status and orders by `updated_at`; it does not request a range or count. | Unpaginated. Supabase projects commonly impose a maximum response row count; large chambers can receive incomplete results and transfer unnecessary data. |
| Python case registry | `backend/app/modules/cases/router.py` orders all matching cases but has no `limit`/`offset` parameters. | Unbounded result materialization as case volume grows. |
| Client-name search | Newly searches matching client IDs and then case records, in addition to the direct case-field search. | Adds one bounded client query and, when client matches exist, one additional case query. Search remains tenant- and soft-delete-filtered. |
| Index readiness | Migration `202612110004_case_management_hardening.sql` (remote `20261211185754`) deployed 8 covering/composite indexes (`ix_cases_org_priority`, `ix_cases_org_filing_date`, `ix_cases_org_updated_at`, `ix_cases_org_archived`, `ix_case_status_history_case_date`, `ix_case_notes_case_created`, `ix_case_parties_case_active`, `ix_case_parties_linked_client_id`). | Indexes confirmed present in `pg_indexes` on `dvlsimokvpeayhpatzbz` (0 unindexed FK warnings on newly added `case_parties.linked_client_id`); synthetic load `EXPLAIN ANALYZE` benchmarking remains recommended as data volume grows. |
| UI rendering | Case list maps all returned rows into links. | No virtualization; acceptable for small lists, potentially costly for large result sets. |

## Recommended scale work

1. Add server-side pagination with a stable keyset (`updated_at`, then `id`) or tested offset pagination and explicit `hasMore` state.
2. Ensure the deployed database has an index matching organization scope and sort order; verify with `EXPLAIN (ANALYZE, BUFFERS)` on a non-production representative dataset.
3. Use realistic synthetic tenant sizes (for example 100, 1,000, and 10,000 cases) to measure query latency, payload bytes, and browser render time.
4. Add performance regression thresholds only after collecting a baseline and specifying supported tenant size/latency objectives.

No migrations were applied and no production dataset was queried. The Next.js production build passed, but build duration is not a request-latency benchmark.
