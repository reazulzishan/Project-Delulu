# Nothighor — Safe Migration Plan

## Guiding Principle
Extend the existing 34 Supabase tables in place without dropping or duplicating any existing table, preserving all existing foreign keys and data.

## Migration Sequence (Additive & Idempotent)
1. **`202612110001_extend_identity_clients_cases.sql`:**
   - Extend `memberships` role check to support `OWNER`, `ADMIN`, `LAWYER`, `MUHURI`, `STAFF`, `CLIENT` (preserving uppercase convention + backward compatibility) and add `suspended_at`.
   - Add `organization_roles`, `user_preferences`.
   - Add `client_contacts`, `client_addresses`, `client_notes`, `client_documents`.
   - Add `practice_areas`, `court_types`, `courts`, `court_locations`, `case_statuses`, `legal_document_types`, `system_settings`.
   - Extend `cases` (`is_private`, `internal_reference`, `practice_area_id`, `court_id`, `court_location_id`) and add `case_assignments`, `case_events`, `case_status_history`, `case_notes`.
2. **`202612110002_extend_ldms_tasks_collab_ai_finance.sql`:**
   - Extend `documents` (`deleted_at`), add `document_tag_assignments`.
   - Add `task_assignments`, `task_attachments`, `workflow_events`.
   - Add `notification_preferences`, `notification_delivery_logs`, `conversations`, `conversation_members`, `messages`.
   - Add `ai_model_versions`, `ai_processing_logs`, `document_embeddings`.
   - Add `audit_logs`, `security_events`, `payments`.
3. **`202612110003_hardened_rls_triggers_and_indexes.sql`:**
   - Upgrade `private.*` RLS helpers to check `profiles.is_active = true` and `cases.is_private` + `case_assignments`.
   - Enable RLS & strict policies on all newly added tables.
   - Add `private.set_updated_at()` triggers across mutable tables and `private.prevent_audit_mutation()` triggers on all audit tables.
   - Add covering B-tree indexes for all unindexed foreign keys flagged by Supabase Performance Advisor.
4. **Seed & Verification:**
   - Seed `practice_areas`, `court_types`, `courts`, `case_statuses`, `legal_document_types`, `ai_model_versions`, `organization_roles`.
   - Generate `apps/web/src/types/database.types.ts` directly from live Supabase via `generate_typescript_types`.
   - Refactor `apps/web/src/lib/supabase/` + `apps/web/src/services/database/` and run security & functional verification.
