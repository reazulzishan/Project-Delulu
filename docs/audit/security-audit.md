# Nothighor — Security Audit

**Audit Date:** 2026-12-11

## Authentication
- Supabase Auth is used for web sign-in and registration.
- Organization membership is loaded from the `memberships` table and cached for the active chamber.
- Registration can provision an initial chamber through the `create_chamber_for_user` RPC.
- Invitations are handled through chamber-specific RPC flows.

## Authorization
- Database Row-Level Security is the primary tenant isolation boundary.
- Administrative roles cannot bypass the requirement for an organization-scoped membership.
- Client users are limited to explicitly shared records and documents.
- The live web adapter independently resolves the active organization and role.

## Document Protection
- The document bucket is private.
- Upload metadata is stored separately from immutable object versions.
- Download access uses organization, role, document permission, share, and expiry checks.
- SHA-256 integrity metadata is recorded for uploaded files.

## Secret Handling
- Browser code uses public Supabase configuration only.
- Service-role credentials, database passwords, and signing secrets must remain server-only.
- Environment examples must not contain production secrets.

## Review Findings
- Security-definer RPCs require a production review of `search_path`, authorization checks, and execution privileges.
- Supabase advisor findings should be re-run after migrations are applied.
- Document delete, archive, restore, share, and permission flows require end-to-end integration tests with each role.
- Audit-log coverage should be retained for client, case, document, invitation, role, and settings changes.

