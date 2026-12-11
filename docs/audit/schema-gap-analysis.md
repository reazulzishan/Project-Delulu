# Nothighor — Schema Gap Analysis

Comparing the current 34 Supabase `public` tables against **Part D (Required Database Modules)** reveals the following gaps, classified by severity:

## 1. Critical & High Gaps
1. **Case-Level Private Access & Assignment History (Critical):**
   - Current `cases` relies only on `assigned_lawyer_id` / `assigned_muhuri_id` and `private.can_view_case` grants access to *all* organization staff.
   - **Required:** Add `is_private` flag on `cases`, create `case_assignments` (supporting multiple lawyers/muhuris/staff + history), `case_events`, `case_status_history`, `case_notes`, `courts`, and `court_locations`.
2. **Audit Log Immutability & Security Events (Critical):**
   - Current `activity_logs` and `document_audit_logs` lack `BEFORE UPDATE OR DELETE` database triggers, so a privileged bug or SQL call could mutate history.
   - **Required:** Add `security_events`, `audit_logs` (or enforce immutability triggers on `activity_logs`, `document_audit_logs`, `audit_logs`, `security_events`).
3. **Missing `updated_at` Triggers (High):**
   - Tables define `updated_at timestamptz NOT NULL DEFAULT now()` without an automatic `BEFORE UPDATE` trigger.

## 2. Medium Gaps (Missing Domain Tables)
- **D1 Identity:** Missing `organization_roles` (configurable chamber role permissions) and `user_preferences`.
- **D2 Clients:** Missing `client_contacts`, `client_addresses`, `client_notes`, `client_documents`.
- **D4 Documents:** Missing `document_tag_assignments` (normalized tag-to-document junction) and `deleted_at` on `documents`.
- **D5 Tasks:** Missing `task_assignments`, `task_attachments`, `workflow_events`.
- **D6 Comms & Notifications:** Missing `notification_preferences`, `notification_delivery_logs`, `conversations`, `conversation_members`, `messages`.
- **D7 AI Intelligence:** Missing `ai_model_versions`, `ai_processing_logs`, `document_embeddings` (chunked embeddings separate from `document_pages`).
- **D9 Finance:** Missing `payments` table for server-side payment gateway reconciliation.
- **D10 Configuration:** Missing `practice_areas`, `legal_document_types`, `court_types`, `case_statuses`, `system_settings`.

## 3. Low Gaps (Performance)
- **55 Unindexed Foreign Keys:** Identified by Supabase Performance Advisor; adding targeted covering B-tree indexes will eliminate sequential scans on joins and deletes.
