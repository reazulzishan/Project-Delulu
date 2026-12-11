# Nothighor — Database Data Dictionary & Migration History

## Applied Supabase Migrations (`dvlsimokvpeayhpatzbz`)
1. `20261210190252` (`nothighor_core_schema`): Core 34 tables, 11 LDMS tables, `pgvector` (`vector(64)`), `pg_trgm` GIN index.
2. `20261210190646` (`nothighor_rls_and_rpcs`): Initial RLS policies, `private.*` helpers, `on_auth_user_created` trigger, and chamber RPCs.
3. `20261210190830` (`nothighor_storage_and_seeds`): Private bucket `nothighor-documents`, Storage RLS, 7 categories, 3 plans, 2 bilingual templates.
4. `20261210191644` (`tighten_rls_policies`): Split permissive `FOR ALL` policies into explicit `INSERT`/`UPDATE`/`DELETE` policies.
5. `extend_identity_clients_cases`: Added `organization_roles`, `user_preferences`, `client_contacts`, `client_addresses`, `client_notes`, `client_documents`, `practice_areas`, `court_types`, `courts`, `court_locations`, `case_statuses`, `legal_document_types`, `system_settings`, `case_assignments`, `case_events`, `case_status_history`, `case_notes`, and extended `cases` & `memberships`.
6. `extend_ldms_tasks_collab_ai_finance`: Added `document_tag_assignments`, `task_assignments`, `task_attachments`, `workflow_events`, `notification_preferences`, `notification_delivery_logs`, `conversations`, `conversation_members`, `messages`, `ai_model_versions`, `ai_processing_logs`, `document_embeddings`, `audit_logs`, `security_events`, `payments`.
7. `hardened_rls_triggers_and_indexes`: Upgraded `private.*` helpers (suspension + private case checks), added `set_updated_at()` & `prevent_audit_mutation()` triggers, enabled RLS on all 32 new tables (66/66 total), added 49 covering FK indexes, and seeded Bangladesh legal reference tables.
