# Nothighor — RLS & Storage Security Design

## 1. Non-Exposed Authorization Helpers (`private.*`)
All helpers run with `SET search_path = ''` and enforce `profiles.is_active = true` and `memberships.suspended_at IS NULL`:
- `private.user_org_role(p_org_id)`: Returns active non-suspended role (`OWNER`, `ADMIN`, `LAWYER`, `MUHURI`, `STAFF`, `CLIENT`).
- `private.is_org_staff(p_org_id)`: True for active `OWNER`, `ADMIN`, `LAWYER`, `MUHURI`, `STAFF`.
- `private.is_org_lawyer_or_admin(p_org_id)`: True for `OWNER`, `ADMIN`, `LAWYER`.
- `private.is_org_admin(p_org_id)`: True for `OWNER`, `ADMIN`.
- `private.can_view_case(p_case_id, p_org_id)`: Enforces org membership, `cases.is_private` + `case_assignments` boundaries for staff, and active `document_shares` for `CLIENT`.
- `private.can_view_document(p_doc_id)`: Enforces org membership, `is_restricted` + `document_permissions` for `MUHURI`, and non-revoked/unexpired `document_shares` for `CLIENT`.

## 2. Append-Only Audit Immutability
Trigger `private.prevent_audit_mutation()` blocks `UPDATE` and `DELETE` on:
- `public.activity_logs`
- `public.document_audit_logs`
- `public.audit_logs`
- `public.security_events`

## 3. Private Storage Bucket (`nothighor-documents`)
- `public = false`, max 25 MB, allowed MIME types: `application/pdf`, `image/jpeg`, `image/png`, `application/json`.
- `SELECT` requires `private.is_org_staff(org_id)` or `private.can_view_document(doc_id)`.
- `INSERT`/`UPDATE` requires `private.is_org_staff(org_id)`.
- `DELETE` requires `private.is_org_lawyer_or_admin(org_id)`.
