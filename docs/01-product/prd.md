# Nothighor — Product Requirements Document (PRD)

## 1. Product Vision
**Nothighor** is the Intelligent Operating System for Legal Work in Bangladesh. It replaces fragmented physical diaries, WhatsApp photo threads, and brown *Nothi* file stacks with a secure, bilingual (**Bangla + English**), multi-tenant Legal Document Management System (LDMS), Court Date Tracker, and Lawyer–Muhuri Shared Workspace—augmented in Phase 3 by **Bangla Legal Document Intelligence (BLDI)**.

## 2. Target Users & Roles
- **Chamber Admin (`ADMIN`):** Senior partner managing chamber onboarding, staff invites, billing/plans, and compliance audit exports.
- **Advocate / Lawyer (`LAWYER`):** Reviews case files, verifies & approves LDMS documents, prepares for hearings, assigns tasks to muhuris, and approves drafted documents.
- **Muhuri / Legal Clerk (`MUHURI`):** Manages daily Cause List, records next hearing dates at court, scans/uploads court orders & petitions, tracks client coordination, and executes filing tasks.
- **Client (`CLIENT`):** Strictly restricted read-only access only to cases/documents explicitly shared with them via `document_shares`.

## 3. MVP (v1.0) Module Scope (Strict Dependency Order)
1. **Authentication:** Register, Login, Refresh, Logout, Password Reset, JWT middleware, MFA-ready user schema.
2. **Organization & Roles:** Chamber creation, invitations, RBAC enforcement, `organization_id` tenant context.
3. **Client Management:** Client profiles, contact details, NID metadata, linked cases, communication logs.
4. **Case Management:** Case numbers, Bangladesh court tiers/names, parties, case status lifecycle, assigned Lawyer & Muhuri.
5. **Legal Document Management System (LDMS):**
   - Private S3/MinIO UUID key layout (`organizations/{org_id}/cases/{case_id}/documents/{doc_id}/...`).
   - 11 normalized PostgreSQL tables.
   - 3 strictly independent status lifecycles (`processing_status`, `review_status`, `lifecycle_status`).
   - Configurable Bangladesh legal document categories (Case, Court, Identity, Land, Evidence, Financial, Other).
   - Multi-version uploads (v1 Uploaded → v2 Revised → v3 Approved), SHA-256 checksums, presigned expiring URLs, Lawyer verification & approval workflow.
6. **Task Management:** Case-scoped Lawyer–Muhuri tasks linked to documents/hearings, priorities, due dates, comments.
7. **Court Date Tracker:** Hearing dates, history, one-step post-hearing Next Date entry, court room/bench, purpose, prep tasks.
8. **Case Activity Timeline:** Immutable chronological feed of every case, document, task, hearing, and approval action.
9. **Role-Specific Dashboards:** Dedicated **Muhuri Dashboard** and **Lawyer Dashboard**.
10. **Notifications:** Automated reminders for hearings, assigned tasks, and document review requests.

## 4. Phase 3 — Bangla Legal Document Intelligence (BLDI)
1. Image Preprocessing & Bangla/English OCR (deskew, denoise, Bijoy ANSI → Unicode, mixed OCR).
2. Entity Extraction + Human-in-the-Loop approval UI (`document_extractions` with `page_number`, `bounding_box`, `confidence_score`, `model_version`).
3. Natural Language Smart Search (Hybrid PostgreSQL full-text/trigram + `pgvector` semantic search, RBAC/tenant filtered, page-referenced).
4. Document Summary & Version Comparison (with mandatory page citations & non-legal-advice disclaimer).
5. Smart Workflow Assistant (missing documents, pending reviews, duplicate upload detection—never auto-setting deadlines).
6. Smart Document Generator (bilingual legal templates pre-filled from case/client records, requiring Lawyer approval before export).

## 5. Phase 4 — Pilot, Security Hardening & Monetization
- Pilot Telemetry (retrieval time, task completion, WAU, AI correction rate, reminder delivery, case completeness).
- Subscription & Billing Engine (Free, Professional, Chamber + AI Add-on credits; SSLCommerz / bKash / Stripe adapter).
- Automated PostgreSQL backups, MinIO versioning, and restore verification scripts.
