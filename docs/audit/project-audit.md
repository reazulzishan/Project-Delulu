# Nothighor — Project Architecture Audit

**Audit Date:** 2026-12-11  
**Scope:** Full repository inspection (`apps/web`, `apps/mobile`, `backend`, `ai`, `supabase`, `docs`, `infrastructure`).

## 1. Current Technology Stack (Actual Codebase)
- **Web Frontend (`apps/web`):** Next.js `15.1.0` (App Router), React `19.0.0`, TypeScript `5.7.2`, Tailwind CSS `3.4.16`, TanStack Query `5.62.0`, Framer Motion `15.0.2`, React Hook Form `7.93.0` + Zod `4.6.7`, Lucide React, `@supabase/supabase-js@2.49.1`.
- **Supabase Platform (`supabase/`):**
  - Project Ref: `dvlsimokvpeayhpatzbz` (PostgreSQL `17.12.0.002`, `ap-northeast-2`).
  - 4 applied SQL migrations (`nothighor_core_schema`, `nothighor_rls_and_rpcs`, `nothighor_storage_and_seeds`, `tighten_rls_policies`).
  - 3 active Edge Functions (`bldi-process`, `bldi-intelligence`, `billing-checkout`) with `verify_jwt: true`.
  - 1 private Storage bucket (`nothighor-documents`, `public: false`, 25 MB limit).
- **Legacy Backend (`backend/` & `ai/`):** Python 3.15 + FastAPI + SQLAlchemy 2.0 + Alembic + Celery + local PostgreSQL 16 (`localhost:5433/nothighor`) + `backend/local_storage/`. Still present in repo with passing `pytest` suite (`backend/tests/test_security_and_e2e.py`), though `apps/web` now routes through `@supabase/supabase-js`.
- **Mobile (`apps/mobile`):** Placeholder `README.md` only.

## 2. Existing Functionality vs. Gaps
| Area | Current State | Finding / Severity |
| :--- | :--- | :--- |
| **Marketing Website** | 10 routes (`/`, `/product`, `/ai-document-intelligence`, `/for-lawyers`, `/for-muhuris`, `/for-chambers`, `/pricing`, `/security`, `/about`, `/contact`) built and compiling cleanly. | **Low** — Operational. |
| **Authenticated Web App** | `/login`, `/dashboard`, `/cases`, `/cases/[id]`, `/clients`, `/cause-list`, `/documents`, `/ai-search`, `/settings` wired to Supabase. | **Medium** — Data access is concentrated in a single 700-line `apps/web/src/lib/api.ts` adapter without generated `database.types.ts` or modular `services/database/` repositories. |
| **Supabase Local CLI Config** | Missing `supabase/config.toml` and `supabase/seed.sql`; migration filenames in `supabase/migrations/` differ from remote timestamp versions. | **Medium** — Needs alignment for reproducible local/CI workflows. |
| **Legacy Backend References** | `backend/` and `ai/` remain in repo; `localhost:5433/nothighor` holds 1 demo chamber (`Rahman & Associates Chambers`) not yet in Supabase. | **High** — Legacy data must be mapped and preserved cleanly via seed/migration. |
