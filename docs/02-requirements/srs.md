# Nothighor — Software Requirements Specification (SRS)

## 1. Functional Requirements
- **FR-AUTH:** Passwords hashed with Argon2/PBKDF2-SHA256/bcrypt; short-lived JWT access tokens + rotatable refresh tokens stored hashed in PostgreSQL; password reset token lifecycle; MFA-ready columns (`mfa_enabled`, `mfa_secret_enc`).
- **FR-TENANT:** Every business entity belongs to an `organization_id`. API resolves tenant context from verified JWT + `X-Organization-Id` membership verification and enforces PostgreSQL Row-Level Security (`app.current_organization_id`).
- **FR-LDMS:**
  - Accepted MIME types: `application/pdf`, `image/jpeg`, `image/png`. Max size configurable (default 25 MB).
  - Never use user-supplied filenames in S3 keys; enforce UUID layout `organizations/{organization_id}/cases/{case_id}/documents/{document_id}/original/...`, `versions/v001.pdf`, `previews/page-001.jpg`, `extracted/ocr-result.json`.
  - Compute SHA-256 checksum on every upload; flag duplicates within the same case.
  - Maintain 3 orthogonal statuses: `processing_status` (`UPLOADED|PROCESSING|FAILED|COMPLETED`), `review_status` (`PENDING|NEEDS_CORRECTION|VERIFIED`), `lifecycle_status` (`DRAFT|ACTIVE|ARCHIVED`).
  - Presigned download URLs expire strictly after configured TTL (default 300s) and reject tampered/expired tokens.
- **FR-AI-GUARDRAIL:** No AI legal advice, no outcome prediction, no unreviewed auto-mutation of legal dates or case fields. Every AI output cites `(document_id, page_number)` and includes a non-legal-advice disclaimer.

## 2. Non-Functional Requirements
- **Security:** Cross-organization isolation verified by automated `pytest` tests; RBAC prevents `MUHURI` from deleting/approving restricted `LAWYER` documents; `CLIENT` sees only explicitly shared records; expired presigned URLs return `403`/`410`; hybrid AI search enforces tenant & RBAC predicates.
- **Performance:** Core CRUD `< 300ms` p95; Cause List mobile view `< 1s` on 4G.
- **Localization:** Full Bangla (`bn`) and English (`en`) UI with `Noto Sans Bengali` and `Inter` fonts.
