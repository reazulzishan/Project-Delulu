-- ============================================================================
-- MuhuriOS Migration 202612110003: Hardened RLS, Audit Immutability, Triggers & FK Indexes
-- ============================================================================

-- 1. Upgrade private.* RLS helpers to enforce profiles.is_active & memberships.suspended_at & case_assignments
CREATE OR REPLACE FUNCTION private.user_org_role(p_org_id uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT m.role
  FROM public.memberships m
  JOIN public.profiles p ON p.id = m.user_id
  WHERE m.organization_id = p_org_id
    AND m.user_id = (SELECT auth.uid())
    AND m.status = 'ACTIVE'
    AND m.suspended_at IS NULL
    AND p.is_active = true
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION private.is_org_staff(p_org_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships m
    JOIN public.profiles p ON p.id = m.user_id
    WHERE m.organization_id = p_org_id
      AND m.user_id = (SELECT auth.uid())
      AND m.status = 'ACTIVE'
      AND m.suspended_at IS NULL
      AND p.is_active = true
      AND m.role IN ('OWNER', 'ADMIN', 'LAWYER', 'MUHURI', 'STAFF')
  );
$$;

CREATE OR REPLACE FUNCTION private.is_org_lawyer_or_admin(p_org_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships m
    JOIN public.profiles p ON p.id = m.user_id
    WHERE m.organization_id = p_org_id
      AND m.user_id = (SELECT auth.uid())
      AND m.status = 'ACTIVE'
      AND m.suspended_at IS NULL
      AND p.is_active = true
      AND m.role IN ('OWNER', 'ADMIN', 'LAWYER')
  );
$$;

CREATE OR REPLACE FUNCTION private.is_org_admin(p_org_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships m
    JOIN public.profiles p ON p.id = m.user_id
    WHERE m.organization_id = p_org_id
      AND m.user_id = (SELECT auth.uid())
      AND m.status = 'ACTIVE'
      AND m.suspended_at IS NULL
      AND p.is_active = true
      AND m.role IN ('OWNER', 'ADMIN')
  );
$$;

CREATE OR REPLACE FUNCTION private.can_view_case(p_case_id uuid, p_org_id uuid)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_role text;
  v_case record;
BEGIN
  IF v_uid IS NULL THEN RETURN false; END IF;
  v_role := private.user_org_role(p_org_id);
  IF v_role IS NULL THEN RETURN false; END IF;

  SELECT id, is_private, created_by, assigned_lawyer_id, assigned_muhuri_id
  INTO v_case
  FROM public.cases
  WHERE id = p_case_id AND organization_id = p_org_id;

  IF v_case IS NULL THEN RETURN false; END IF;
  IF v_role IN ('OWNER', 'ADMIN') THEN RETURN true; END IF;

  IF v_role IN ('LAWYER', 'MUHURI', 'STAFF') THEN
    IF NOT v_case.is_private THEN RETURN true; END IF;
    RETURN (
      v_case.created_by = v_uid
      OR v_case.assigned_lawyer_id = v_uid
      OR v_case.assigned_muhuri_id = v_uid
      OR EXISTS (
        SELECT 1 FROM public.case_assignments ca
        WHERE ca.case_id = p_case_id AND ca.user_id = v_uid AND ca.is_active = true
      )
    );
  END IF;

  IF v_role = 'CLIENT' THEN
    RETURN EXISTS (
      SELECT 1 FROM public.documents d
      JOIN public.document_shares ds ON ds.document_id = d.id
      WHERE d.case_id = p_case_id
        AND d.organization_id = p_org_id
        AND ds.shared_with_user_id = v_uid
        AND ds.revoked_at IS NULL
        AND (ds.expires_at IS NULL OR ds.expires_at >= now())
    );
  END IF;

  RETURN false;
END;
$$;

-- 2. Automatic updated_at & Append-Only Audit Immutability Triggers
CREATE OR REPLACE FUNCTION private.set_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION private.prevent_audit_mutation()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  RAISE EXCEPTION 'Audit logs are strictly append-only and cannot be modified or deleted';
END;
$$;

DO $$
DECLARE
  t text;
BEGIN
  FOR t IN SELECT unnest(ARRAY[
    'organizations', 'profiles', 'memberships', 'clients', 'cases', 'hearings',
    'tasks', 'documents', 'document_pages', 'generated_documents', 'subscriptions',
    'user_preferences', 'client_notes', 'case_notes', 'conversations',
    'notification_preferences', 'system_settings'
  ]) LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I', t, t);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION private.set_updated_at()', t, t);
  END LOOP;

  FOR t IN SELECT unnest(ARRAY['activity_logs', 'document_audit_logs', 'audit_logs', 'security_events']) LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_immutable ON public.%I', t, t);
    EXECUTE format('CREATE TRIGGER trg_%I_immutable BEFORE UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION private.prevent_audit_mutation()', t, t);
  END LOOP;
END $$;

-- 3. Enable RLS & Strict Policies on All Newly Added Tables
ALTER TABLE public.organization_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.court_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.court_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_statuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_document_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_tag_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_delivery_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_model_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_processing_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_embeddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Identity & Preferences
CREATE POLICY org_roles_select ON public.organization_roles FOR SELECT TO authenticated
  USING (organization_id IS NULL OR private.user_org_role(organization_id) IS NOT NULL);
CREATE POLICY org_roles_admin ON public.organization_roles FOR ALL TO authenticated
  USING (organization_id IS NOT NULL AND private.is_org_admin(organization_id))
  WITH CHECK (organization_id IS NOT NULL AND private.is_org_admin(organization_id));

CREATE POLICY user_prefs_own ON public.user_preferences FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

-- Clients
CREATE POLICY client_contacts_staff ON public.client_contacts FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id)) WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY client_addresses_staff ON public.client_addresses FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id)) WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY client_notes_staff ON public.client_notes FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id) AND (NOT is_private OR author_id = (SELECT auth.uid()) OR private.is_org_admin(organization_id)))
  WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY client_docs_staff ON public.client_documents FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id)) WITH CHECK (private.is_org_staff(organization_id));

-- Configuration Tables
CREATE POLICY practice_areas_select ON public.practice_areas FOR SELECT TO authenticated
  USING (organization_id IS NULL OR private.user_org_role(organization_id) IS NOT NULL);
CREATE POLICY court_types_select ON public.court_types FOR SELECT TO authenticated USING (true);
CREATE POLICY courts_select ON public.courts FOR SELECT TO authenticated
  USING (organization_id IS NULL OR private.user_org_role(organization_id) IS NOT NULL);
CREATE POLICY court_locs_select ON public.court_locations FOR SELECT TO authenticated USING (true);
CREATE POLICY case_statuses_select ON public.case_statuses FOR SELECT TO authenticated
  USING (organization_id IS NULL OR private.user_org_role(organization_id) IS NOT NULL);
CREATE POLICY legal_doc_types_select ON public.legal_document_types FOR SELECT TO authenticated
  USING (organization_id IS NULL OR private.user_org_role(organization_id) IS NOT NULL);
CREATE POLICY sys_settings_select ON public.system_settings FOR SELECT TO authenticated
  USING (organization_id IS NULL OR private.is_org_admin(organization_id));

-- Case Sub-tables (respecting case_assignments & private cases)
CREATE POLICY case_assignments_select ON public.case_assignments FOR SELECT TO authenticated
  USING (private.can_view_case(case_id, organization_id));
CREATE POLICY case_assignments_write ON public.case_assignments FOR ALL TO authenticated
  USING (private.is_org_lawyer_or_admin(organization_id)) WITH CHECK (private.is_org_lawyer_or_admin(organization_id));

CREATE POLICY case_events_select ON public.case_events FOR SELECT TO authenticated
  USING (private.can_view_case(case_id, organization_id));
CREATE POLICY case_events_insert ON public.case_events FOR INSERT TO authenticated
  WITH CHECK (private.is_org_staff(organization_id));

CREATE POLICY case_status_hist_select ON public.case_status_history FOR SELECT TO authenticated
  USING (private.can_view_case(case_id, organization_id));
CREATE POLICY case_status_hist_insert ON public.case_status_history FOR INSERT TO authenticated
  WITH CHECK (private.is_org_staff(organization_id));

CREATE POLICY case_notes_all ON public.case_notes FOR ALL TO authenticated
  USING (private.can_view_case(case_id, organization_id) AND private.is_org_staff(organization_id))
  WITH CHECK (private.is_org_staff(organization_id));

-- LDMS & Tasks
CREATE POLICY doc_tag_assign_select ON public.document_tag_assignments FOR SELECT TO authenticated
  USING (private.can_view_document(document_id));
CREATE POLICY doc_tag_assign_write ON public.document_tag_assignments FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id)) WITH CHECK (private.is_org_staff(organization_id));

CREATE POLICY task_assign_all ON public.task_assignments FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id)) WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY task_attach_all ON public.task_attachments FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id)) WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY workflow_events_all ON public.workflow_events FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id)) WITH CHECK (private.is_org_staff(organization_id));

-- Notifications & Private Conversations (strictly member-scoped)
CREATE POLICY notif_prefs_own ON public.notification_preferences FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY notif_delivery_select ON public.notification_delivery_logs FOR SELECT TO authenticated
  USING (private.is_org_admin(organization_id));

CREATE POLICY conv_select ON public.conversations FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.conversation_members cm WHERE cm.conversation_id = id AND cm.user_id = (SELECT auth.uid())));
CREATE POLICY conv_insert ON public.conversations FOR INSERT TO authenticated
  WITH CHECK (private.is_org_staff(organization_id) AND created_by = (SELECT auth.uid()));

CREATE POLICY conv_members_select ON public.conversation_members FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR private.is_org_admin(organization_id));
CREATE POLICY conv_members_insert ON public.conversation_members FOR INSERT TO authenticated
  WITH CHECK (private.is_org_staff(organization_id));

CREATE POLICY messages_select ON public.messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.conversation_members cm WHERE cm.conversation_id = messages.conversation_id AND cm.user_id = (SELECT auth.uid())));
CREATE POLICY messages_insert ON public.messages FOR INSERT TO authenticated
  WITH CHECK (sender_id = (SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.conversation_members cm WHERE cm.conversation_id = messages.conversation_id AND cm.user_id = (SELECT auth.uid())));

-- AI & Audit & Finance
CREATE POLICY ai_models_select ON public.ai_model_versions FOR SELECT TO authenticated USING (true);
CREATE POLICY ai_proc_logs_select ON public.ai_processing_logs FOR SELECT TO authenticated USING (private.is_org_staff(organization_id));
CREATE POLICY doc_embeddings_select ON public.document_embeddings FOR SELECT TO authenticated USING (private.can_view_document(document_id));
CREATE POLICY doc_embeddings_insert ON public.document_embeddings FOR INSERT TO authenticated WITH CHECK (private.is_org_staff(organization_id));

CREATE POLICY audit_logs_select ON public.audit_logs FOR SELECT TO authenticated USING (organization_id IS NOT NULL AND private.is_org_admin(organization_id));
CREATE POLICY audit_logs_insert ON public.audit_logs FOR INSERT TO authenticated WITH CHECK (organization_id IS NOT NULL AND private.user_org_role(organization_id) IS NOT NULL);
CREATE POLICY sec_events_select ON public.security_events FOR SELECT TO authenticated USING (organization_id IS NOT NULL AND private.is_org_admin(organization_id));
CREATE POLICY sec_events_insert ON public.security_events FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY payments_select ON public.payments FOR SELECT TO authenticated USING (private.is_org_admin(organization_id));

-- 4. Covering B-Tree Indexes for All Unindexed Foreign Keys (Performance Advisor Remediation)
CREATE INDEX IF NOT EXISTS ix_activity_logs_actor ON public.activity_logs(actor_id);
CREATE INDEX IF NOT EXISTS ix_cases_assigned_lawyer ON public.cases(assigned_lawyer_id);
CREATE INDEX IF NOT EXISTS ix_cases_assigned_muhuri ON public.cases(assigned_muhuri_id);
CREATE INDEX IF NOT EXISTS ix_cases_created_by ON public.cases(created_by);
CREATE INDEX IF NOT EXISTS ix_case_parties_org ON public.case_parties(organization_id);
CREATE INDEX IF NOT EXISTS ix_client_comms_org ON public.client_communications(organization_id);
CREATE INDEX IF NOT EXISTS ix_client_comms_rec_by ON public.client_communications(recorded_by);
CREATE INDEX IF NOT EXISTS ix_clients_created_by ON public.clients(created_by);
CREATE INDEX IF NOT EXISTS ix_clients_portal_user ON public.clients(portal_user_id);
CREATE INDEX IF NOT EXISTS ix_doc_audit_actor ON public.document_audit_logs(actor_id);
CREATE INDEX IF NOT EXISTS ix_doc_audit_doc ON public.document_audit_logs(document_id);
CREATE INDEX IF NOT EXISTS ix_doc_extractions_ver ON public.document_extractions(document_version_id);
CREATE INDEX IF NOT EXISTS ix_doc_extractions_rev_by ON public.document_extractions(reviewed_by);
CREATE INDEX IF NOT EXISTS ix_doc_files_org ON public.document_files(organization_id);
CREATE INDEX IF NOT EXISTS ix_doc_files_ver ON public.document_files(document_version_id);
CREATE INDEX IF NOT EXISTS ix_doc_jobs_doc ON public.document_processing_jobs(document_id);
CREATE INDEX IF NOT EXISTS ix_doc_jobs_ver ON public.document_processing_jobs(document_version_id);
CREATE INDEX IF NOT EXISTS ix_doc_perms_org ON public.document_permissions(organization_id);
CREATE INDEX IF NOT EXISTS ix_doc_perms_user ON public.document_permissions(user_id);
CREATE INDEX IF NOT EXISTS ix_doc_perms_granted_by ON public.document_permissions(granted_by);
CREATE INDEX IF NOT EXISTS ix_doc_reviews_org ON public.document_reviews(organization_id);
CREATE INDEX IF NOT EXISTS ix_doc_reviews_ver ON public.document_reviews(document_version_id);
CREATE INDEX IF NOT EXISTS ix_doc_reviews_rev ON public.document_reviews(reviewer_id);
CREATE INDEX IF NOT EXISTS ix_doc_shares_org ON public.document_shares(organization_id);
CREATE INDEX IF NOT EXISTS ix_doc_shares_user ON public.document_shares(shared_with_user_id);
CREATE INDEX IF NOT EXISTS ix_doc_shares_created_by ON public.document_shares(created_by);
CREATE INDEX IF NOT EXISTS ix_doc_summaries_org ON public.document_summaries(organization_id);
CREATE INDEX IF NOT EXISTS ix_doc_summaries_case ON public.document_summaries(case_id);
CREATE INDEX IF NOT EXISTS ix_doc_summaries_doc ON public.document_summaries(document_id);
CREATE INDEX IF NOT EXISTS ix_doc_versions_uploaded_by ON public.document_versions(uploaded_by);
CREATE INDEX IF NOT EXISTS ix_documents_client ON public.documents(client_id);
CREATE INDEX IF NOT EXISTS ix_documents_created_by ON public.documents(created_by);
CREATE INDEX IF NOT EXISTS ix_feedback_org ON public.feedback_entries(organization_id);
CREATE INDEX IF NOT EXISTS ix_feedback_user ON public.feedback_entries(user_id);
CREATE INDEX IF NOT EXISTS ix_gen_docs_org ON public.generated_documents(organization_id);
CREATE INDEX IF NOT EXISTS ix_gen_docs_tpl ON public.generated_documents(template_id);
CREATE INDEX IF NOT EXISTS ix_gen_docs_created_by ON public.generated_documents(created_by);
CREATE INDEX IF NOT EXISTS ix_hearings_recorded_by ON public.hearings(recorded_by);
CREATE INDEX IF NOT EXISTS ix_invitations_invited_by ON public.invitations(invited_by);
CREATE INDEX IF NOT EXISTS ix_invoices_sub ON public.invoices(subscription_id);
CREATE INDEX IF NOT EXISTS ix_subscriptions_plan ON public.subscriptions(plan_id);
CREATE INDEX IF NOT EXISTS ix_task_comments_org ON public.task_comments(organization_id);
CREATE INDEX IF NOT EXISTS ix_task_comments_author ON public.task_comments(author_id);
CREATE INDEX IF NOT EXISTS ix_tasks_created_by ON public.tasks(created_by);
CREATE INDEX IF NOT EXISTS ix_tasks_hearing ON public.tasks(hearing_id);
CREATE INDEX IF NOT EXISTS ix_telemetry_user ON public.telemetry_events(user_id);
CREATE INDEX IF NOT EXISTS ix_case_assignments_case_user ON public.case_assignments(case_id, user_id);
CREATE INDEX IF NOT EXISTS ix_doc_embeddings_doc_ver ON public.document_embeddings(document_id, document_version_id);
CREATE INDEX IF NOT EXISTS ix_messages_conv_created ON public.messages(conversation_id, created_at);

-- 5. Seed Bangladesh Legal Configuration Data
INSERT INTO public.court_types (code, name, name_bn, hierarchy_level) VALUES
  ('APPELLATE_DIVISION', 'Appellate Division, Supreme Court', 'আপিল বিভাগ, বাংলাদেশ সুপ্রিম কোর্ট', 1),
  ('HIGH_COURT_DIVISION', 'High Court Division, Supreme Court', 'হাইকোর্ট বিভাগ, বাংলাদেশ সুপ্রিম কোর্ট', 2),
  ('DISTRICT_JUDGE', 'District & Sessions Judge Court', 'জেলা ও দায়রা জজ আদালত', 3),
  ('JOINT_DISTRICT_JUDGE', 'Joint District Judge Court', 'যুগ্ম জেলা জজ আদালত', 4),
  ('CMM_COURT', 'Chief Metropolitan Magistrate Court', 'চিফ মেট্রোপলিটন ম্যাজিস্ট্রেট আদালত', 4),
  ('LAND_SURVEY_TRIBUNAL', 'Land Survey Tribunal', 'ল্যান্ড সার্ভে ট্রাইব্যুনাল', 4)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.practice_areas (organization_id, code, name, name_bn) VALUES
  (NULL, 'CIVIL_LAND', 'Civil & Land Litigation', 'দেওয়ানি ও ভূমি মামলা'),
  (NULL, 'CRIMINAL', 'Criminal & Bail Matters', 'ফৌজদারি ও জামিন'),
  (NULL, 'WRIT_CONSTITUTIONAL', 'Writ & Constitutional', 'রিট ও সাংবিধানিক'),
  (NULL, 'FAMILY', 'Family & Inheritance', 'পারিবারিক ও উত্তরাধিকার'),
  (NULL, 'CORPORATE', 'Corporate & Banking', 'কর্পোরেট ও ব্যাংকিং')
ON CONFLICT DO NOTHING;

INSERT INTO public.case_statuses (organization_id, code, name, name_bn, is_terminal, sort_order) VALUES
  (NULL, 'ACTIVE', 'Active', 'চলমান', false, 1),
  (NULL, 'STAYED', 'Stayed', 'স্থগিত', false, 2),
  (NULL, 'DISPOSED', 'Disposed', 'নিষ্পত্তি', true, 3),
  (NULL, 'CLOSED', 'Closed', 'বন্ধ', true, 4)
ON CONFLICT DO NOTHING;

INSERT INTO public.ai_model_versions (code, provider, purpose) VALUES
  ('bldi-edge-v1.0', 'supabase-edge', 'Bangla/English OCR & Entity Extraction'),
  ('bldi-edge-summarizer-v1', 'supabase-edge', 'Source-Cited Bilingual Summarization')
ON CONFLICT (code) DO NOTHING;
