# Nothighor — The Intelligent Operating System for Legal Work

**Nothighor** is a multi-tenant, bilingual (**Bangla + English**) legal practice, case, court-date, and Legal Document Management System (LDMS) with an integrated **Bangla Legal Document Intelligence (BLDI)** AI layer, built specifically for law chambers, advocates, and *muhuris* (legal clerks) in Bangladesh.

## Architecture Overview
- **Web Frontend (`apps/web`):** Next.js App Router + TypeScript + Tailwind CSS + TanStack Query + `Noto Sans Bengali` & `Inter` typography + bilingual `bn`/`en` UI.
- **Mobile (`apps/mobile`):** Placeholder scaffold for future React Native + Expo app.
- **Live Web Backend:** Supabase Auth, PostgreSQL, Row-Level Security (RLS), Storage, RPC functions, and Edge Functions.
- **Additional API Implementations:** Python 3.12+ / FastAPI and Java compatibility implementations remain in `backend/` and `backend-java/`.
- **Database:** Supabase-hosted PostgreSQL with `pgvector`, `pg_trgm`, and organization-level tenant isolation.
- **Async Workers (`backend/app/workers/`):** Celery + Redis for OCR, entity extraction, indexing, and automated reminders.
- **Object Storage:** S3-compatible private bucket (MinIO local / S3 / Cloudflare R2 prod) with immutable UUID key layout and short-lived presigned URLs.
- **AI Layer (`ai/`):** Bangla Legal Document Intelligence (BLDI) — image preprocessing, Bijoy-to-Unicode normalization, hybrid Bangla/English OCR, citation-backed entity extraction, hybrid `pg_trgm` + `pgvector` search, structured document summaries & diffs, smart workflow assistant, and bilingual document drafting.

## Quick Start (Docker Compose)
```bash
cp .env.example .env
docker compose up --build
```
- Web App: `http://localhost:3000`
- FastAPI OpenAPI Docs: `http://localhost:8000/docs`
- MinIO Console: `http://localhost:9001`

## Local Development (Without Docker)
1. **Backend:**
   ```bash
   cd backend
   python3 -m venv .venv && source .venv/bin/activate
   pip install -r requirements.txt
   alembic upgrade head
   python -m app.core.seed
   uvicorn app.main:app --reload --port 8000
   ```
2. **Frontend:**
   ```bash
   cd apps/web
   npm install
   npm run dev
   ```
3. **Run Security, Isolation & Integration Tests:**
   ```bash
   cd backend
   pytest -v
   ```

## Default Seeded Demo Chamber
- **Chamber:** Rahman & Associates Chambers (`rahman-associates`)
- **Admin:** `admin@rahmanlaw.bd` / `Nothighor@2026`
- **Lawyer:** `advocate@rahmanlaw.bd` / `Nothighor@2026`
- **Muhuri:** `muhuri@rahmanlaw.bd` / `Nothighor@2026`
- **Client:** `client@rahmanlaw.bd` / `Nothighor@2026`
