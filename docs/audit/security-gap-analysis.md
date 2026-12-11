# Nothighor — Security Gap Analysis

| # | Severity | Finding | Current State | Remediation |
| :- | :--- | :--- | :--- | :--- |
| 1 | **Critical** | **Unrestricted Same-Org Case Visibility** | `private.can_view_case()` allows any active `ADMIN`/`LAWYER`/`MUHURI` in the org to view every case, including private/sensitive matters. | Add `cases.is_private`; restrict private cases to `ADMIN`/creator/assigned `case_assignments` members. |
| 2 | **Critical** | **Suspended Users Not Blocked in RLS** | `profiles.is_active` and `memberships.status` exist, but `private.is_org_staff` only checks `memberships.status = 'ACTIVE'`, ignoring `profiles.is_active = false`. | Update all `private.*` RLS helpers to require `p.is_active = true` and `m.status = 'ACTIVE'`. |
| 3 | **High** | **No Immutability Trigger on Audit Tables** | `activity_logs` and `document_audit_logs` have no `BEFORE UPDATE OR DELETE` trigger. | Attach `private.prevent_audit_mutation()` trigger to `audit_logs`, `activity_logs`, `document_audit_logs`, `security_events`. |
| 4 | **High** | **Role Escalation / Self-Role Guard** | `memberships_update_admin` allows an Admin to update memberships, but lacks explicit `owner` protection or `role` change audit trigger. | Prevent non-owners from modifying `owner` memberships and log all role changes automatically. |
| 5 | **Medium** | **`SECURITY DEFINER` Functions in `public` Schema** | Supabase Advisor (`0029`) flags 3 RPCs in `public`. | Document intentional RPC boundaries (`auth.uid()` + `REVOKE ALL FROM PUBLIC, anon`) or move internal logic to `private` with `SECURITY INVOKER` wrappers where applicable. |
| 6 | **Medium** | **Unscoped Realtime Risk** | No `conversations`/`messages` tables exist yet; future Realtime subscriptions must never bypass RLS. | Enforce membership-scoped RLS on `conversations`, `conversation_members`, `messages` before enabling Realtime. |
