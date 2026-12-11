# Nothighor — Updated System & Database Architecture

## 1. Platform Overview
- **Frontend (`apps/web`):** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, TanStack Query, Framer Motion, React Hook Form + Zod.
- **Database & Auth (`supabase/`):** Supabase PostgreSQL 17.12 (`dvlsimokvpeayhpatzbz`) with `pgcrypto`, `pg_trgm`, and `pgvector`, GoTrue Auth (`auth.users` synced to `public.profiles`), and 66 `public` tables with 100% Row-Level Security coverage.
- **Private Storage:** Supabase Storage private bucket `nothighor-documents` (`public = false`) with UUID key paths (`organizations/{org_id}/cases/{case_id}/documents/{doc_id}/...`), Storage RLS policies, and short-lived signed download URLs.
- **Edge Functions (`supabase/functions/`):** `bldi-process` (OCR + embeddings + entity extraction), `bldi-intelligence` (Bangla/English hybrid search, summaries, workflow assistant, draft generation & export), `billing-checkout` (Admin-verified subscription upgrades).

## 2. Core ERD Summary
```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : syncs
    PROFILES ||--o{ MEMBERSHIPS : holds
    ORGANIZATIONS ||--o{ MEMBERSHIPS : contains
    ORGANIZATIONS ||--o{ CLIENTS : owns
    ORGANIZATIONS ||--o{ CASES : manages
    CLIENTS ||--o{ CASES : primary_client
    CASES ||--o{ CASE_ASSIGNMENTS : assigns_staff
    CASES ||--o{ CASE_PARTIES : involves
    CASES ||--o{ HEARINGS : schedules
    CASES ||--o{ DOCUMENTS : stores
    DOCUMENTS ||--o{ DOCUMENT_VERSIONS : versions
    DOCUMENT_VERSIONS ||--o{ DOCUMENT_PAGES : extracts_pages
    DOCUMENT_VERSIONS ||--o{ DOCUMENT_EXTRACTIONS : extracts_fields
    DOCUMENT_VERSIONS ||--o{ DOCUMENT_EMBEDDINGS : embeds_chunks
    CASES ||--o{ TASKS : tracks
    ORGANIZATIONS ||--o{ AUDIT_LOGS : audits
    ORGANIZATIONS ||--o{ SUBSCRIPTIONS : bills
```
