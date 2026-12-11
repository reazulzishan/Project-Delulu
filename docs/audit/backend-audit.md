# Nothighor — Backend Audit

**Audit Date:** 2026-12-11

## Live Web Backend
The Next.js web application uses Supabase PostgreSQL, Supabase Auth, Supabase Storage, RLS policies, RPC functions, and Edge Functions as its live backend.

Key implementation areas:
- `apps/web/src/lib/api.ts`: Supabase-native data and storage adapter
- `apps/web/src/lib/auth.tsx`: authentication and chamber membership hydration
- `supabase/functions/bldi-process/index.ts`: document processing
- `supabase/functions/bldi-intelligence/index.ts`: document intelligence
- `supabase/functions/billing-checkout/index.ts`: billing checkout

## Legacy API Implementations
Two additional backend implementations remain in the repository:
- Python FastAPI in `backend/`
- Java in `backend-java/`

They are not the web application's primary Supabase data path. They provide an independent compatibility/API surface and domain implementation. Their local database or in-memory behavior must not be treated as another source of tenant truth.

## Validation
- Python pytest suite: 5 tests pass.
- Java security and OOP suite: 11 tests pass.
- Next.js production build: passes.

## Findings
- Supabase RLS is the primary authorization boundary for the live web app.
- Privileged provisioning and invitation operations use database RPC functions.
- Sensitive document access is mediated through private Storage and signed download URLs.
- Future privileged operations should use verified Edge Functions or server-side endpoints rather than exposing service-role credentials to the browser.

