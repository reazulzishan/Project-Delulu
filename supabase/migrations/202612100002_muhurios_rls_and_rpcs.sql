-- ============================================================================
-- MuhuriOS Migration 002: Strict Multi-Tenant RLS, Private Helpers & RPCs
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Private Non-Exposed RLS Helper Functions (SET search_path = '')
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION private.user_org_role(p_org_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT m.role
  FROM public.memberships m
  WHERE m.organization_id = p_org_id
    AND m.user_id = (SELECT auth.uid())
    AND m.status = 'ACTIVE'
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION private.is_org_staff(p_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships m
    WHERE m.organization_id = p_org_id
      AND m.user_id = (SELECT auth.uid())
      AND m.status = 'ACTIVE'
      AND m.role IN ('ADMIN', 'LAWYER', 'MUHURI')
  );
$$;

CREATE OR REPLACE FUNCTION private.is_org_lawyer_or_admin(p_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships m
    WHERE m.organization_id = p_org_id
      AND m.user_id = (SELECT auth.uid())
      AND m.status = 'ACTIVE'
      AND m.role IN ('ADMIN', 'LAWYER')
  );
$$;

CREATE OR REPLACE FUNCTION private.is_org_admin(p_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships m
    WHERE m.organization_id = p_org_id
      AND m.user_id = (SELECT auth.uid())
      AND m.status = 'ACTIVE'
      AND m.role = 'ADMIN'
  );
$$;

CREATE OR REPLACE FUNCTION private.can_view_document(p_doc_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_doc record;
  v_role text;
BEGIN
  IF v_uid IS NULL THEN
    RETURN false;
  END IF;

  SELECT id, organization_id, is_restricted
  INTO v_doc
  FROM public.documents
  WHERE id = p_doc_id;

  IF v_doc IS NULL THEN
    RETURN false;
  END IF;

  SELECT m.role INTO v_role
  FROM public.memberships m
  WHERE m.organization_id = v_doc.organization_id
    AND m.user_id = v_uid
    AND m.status = 'ACTIVE'
  LIMIT 1;

  IF v_role IS NULL THEN
    RETURN false;
  END IF;

  IF v_role IN ('ADMIN', 'LAWYER') THEN
    RETURN true;
  END IF;

  IF v_role = 'MUHURI' THEN
    IF NOT v_doc.is_restricted THEN
      RETURN true;
    END IF;
    RETURN EXISTS (
      SELECT 1 FROM public.document_permissions dp
      WHERE dp.document_id = v_doc.id
        AND (dp.user_id = v_uid OR dp.role = 'MUHURI')
        AND dp.can_view = true
    );
  END IF;

  IF v_role = 'CLIENT' THEN
    RETURN EXISTS (
      SELECT 1 FROM public.document_shares ds
      WHERE ds.document_id = v_doc.id
        AND ds.shared_with_user_id = v_uid
        AND ds.revoked_at IS NULL
        AND (ds.expires_at IS NULL OR ds.expires_at >= now())
    );
  END IF;

  RETURN false;
END;
$$;

CREATE OR REPLACE FUNCTION private.can_view_case(p_case_id uuid, p_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    private.is_org_staff(p_org_id)
    OR EXISTS (
      SELECT 1
      FROM public.documents d
      JOIN public.document_shares ds ON ds.document_id = d.id
      WHERE d.case_id = p_case_id
        AND d.organization_id = p_org_id
        AND ds.shared_with_user_id = (SELECT auth.uid())
        AND ds.revoked_at IS NULL
        AND (ds.expires_at IS NULL OR ds.expires_at >= now())
    );
$$;

-- Trigger: sync auth.users -> public.profiles on signup
CREATE OR REPLACE FUNCTION private.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, full_name_bn, phone)
  VALUES (
    NEW.id,
    lower(NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'full_name_bn',
    NEW.raw_user_meta_data->>'phone'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION private.handle_new_auth_user();

-- ----------------------------------------------------------------------------
-- 2. Enable RLS on EVERY Table in public
-- ----------------------------------------------------------------------------
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_communications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hearings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_extractions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_processing_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telemetry_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback_entries ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 3. Strict RLS Policies (TO authenticated, USING + WITH CHECK)
-- ----------------------------------------------------------------------------

-- organizations
CREATE POLICY orgs_select ON public.organizations FOR SELECT TO authenticated
  USING (private.user_org_role(id) IS NOT NULL);
CREATE POLICY orgs_update ON public.organizations FOR UPDATE TO authenticated
  USING (private.is_org_admin(id))
  WITH CHECK (private.is_org_admin(id));

-- profiles (own profile OR co-members of same organization)
CREATE POLICY profiles_select ON public.profiles FOR SELECT TO authenticated
  USING (
    id = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.memberships m1
      JOIN public.memberships m2 ON m1.organization_id = m2.organization_id
      WHERE m1.user_id = (SELECT auth.uid())
        AND m2.user_id = profiles.id
        AND m1.status = 'ACTIVE'
    )
  );
CREATE POLICY profiles_update_own ON public.profiles FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

-- memberships
CREATE POLICY memberships_select ON public.memberships FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR private.is_org_staff(organization_id));
CREATE POLICY memberships_update_admin ON public.memberships FOR UPDATE TO authenticated
  USING (private.is_org_admin(organization_id))
  WITH CHECK (private.is_org_admin(organization_id));

-- invitations
CREATE POLICY invitations_select_admin ON public.invitations FOR SELECT TO authenticated
  USING (private.is_org_admin(organization_id));
CREATE POLICY invitations_insert_admin ON public.invitations FOR INSERT TO authenticated
  WITH CHECK (private.is_org_admin(organization_id));

-- clients
CREATE POLICY clients_select ON public.clients FOR SELECT TO authenticated
  USING (private.is_org_staff(organization_id));
CREATE POLICY clients_insert ON public.clients FOR INSERT TO authenticated
  WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY clients_update ON public.clients FOR UPDATE TO authenticated
  USING (private.is_org_staff(organization_id))
  WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY clients_delete ON public.clients FOR DELETE TO authenticated
  USING (private.is_org_lawyer_or_admin(organization_id));

-- client_communications
CREATE POLICY client_comms_all ON public.client_communications FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id))
  WITH CHECK (private.is_org_staff(organization_id));

-- cases (staff see org cases; CLIENT sees only shared cases)
CREATE POLICY cases_select ON public.cases FOR SELECT TO authenticated
  USING (private.can_view_case(id, organization_id));
CREATE POLICY cases_insert ON public.cases FOR INSERT TO authenticated
  WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY cases_update ON public.cases FOR UPDATE TO authenticated
  USING (private.is_org_staff(organization_id))
  WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY cases_delete ON public.cases FOR DELETE TO authenticated
  USING (private.is_org_admin(organization_id));

-- case_parties
CREATE POLICY case_parties_all ON public.case_parties FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id))
  WITH CHECK (private.is_org_staff(organization_id));

-- hearings
CREATE POLICY hearings_all ON public.hearings FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id))
  WITH CHECK (private.is_org_staff(organization_id));

-- tasks & task_comments
CREATE POLICY tasks_all ON public.tasks FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id))
  WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY task_comments_all ON public.task_comments FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id))
  WITH CHECK (private.is_org_staff(organization_id));

-- activity_logs (append-only for staff; CLIENT reads only shared case logs)
CREATE POLICY activity_select ON public.activity_logs FOR SELECT TO authenticated
  USING (
    private.is_org_staff(organization_id)
    OR (case_id IS NOT NULL AND private.can_view_case(case_id, organization_id))
  );
CREATE POLICY activity_insert ON public.activity_logs FOR INSERT TO authenticated
  WITH CHECK (private.is_org_staff(organization_id));

-- notifications (user-scoped)
CREATE POLICY notifications_select ON public.notifications FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) AND private.user_org_role(organization_id) IS NOT NULL);
CREATE POLICY notifications_insert ON public.notifications FOR INSERT TO authenticated
  WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY notifications_update ON public.notifications FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

-- document_categories
CREATE POLICY doc_cats_select ON public.document_categories FOR SELECT TO authenticated
  USING (organization_id IS NULL OR private.user_org_role(organization_id) IS NOT NULL);
CREATE POLICY doc_cats_insert ON public.document_categories FOR INSERT TO authenticated
  WITH CHECK (organization_id IS NOT NULL AND private.is_org_lawyer_or_admin(organization_id));

-- documents (strict RBAC: Muhuri cannot approve or modify restricted/verified docs)
CREATE POLICY documents_select ON public.documents FOR SELECT TO authenticated
  USING (private.can_view_document(id));
CREATE POLICY documents_insert ON public.documents FOR INSERT TO authenticated
  WITH CHECK (
    private.is_org_staff(organization_id)
    AND (is_restricted = false OR private.is_org_lawyer_or_admin(organization_id))
  );
CREATE POLICY documents_update ON public.documents FOR UPDATE TO authenticated
  USING (
    private.is_org_lawyer_or_admin(organization_id)
    OR (private.user_org_role(organization_id) = 'MUHURI' AND is_restricted = false AND review_status <> 'VERIFIED')
  )
  WITH CHECK (
    private.is_org_lawyer_or_admin(organization_id)
    OR (private.user_org_role(organization_id) = 'MUHURI' AND is_restricted = false AND review_status <> 'VERIFIED' AND lifecycle_status <> 'ARCHIVED')
  );

-- document_versions, document_files, document_pages, document_tags, document_processing_jobs
CREATE POLICY doc_versions_select ON public.document_versions FOR SELECT TO authenticated
  USING (private.can_view_document(document_id));
CREATE POLICY doc_versions_insert ON public.document_versions FOR INSERT TO authenticated
  WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY doc_versions_update ON public.document_versions FOR UPDATE TO authenticated
  USING (private.is_org_lawyer_or_admin(organization_id))
  WITH CHECK (private.is_org_lawyer_or_admin(organization_id));

CREATE POLICY doc_files_select ON public.document_files FOR SELECT TO authenticated
  USING (private.can_view_document(document_id));
CREATE POLICY doc_files_insert ON public.document_files FOR INSERT TO authenticated
  WITH CHECK (private.is_org_staff(organization_id));

CREATE POLICY doc_pages_select ON public.document_pages FOR SELECT TO authenticated
  USING (private.can_view_document(document_id));
CREATE POLICY doc_pages_write ON public.document_pages FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id))
  WITH CHECK (private.is_org_staff(organization_id));

CREATE POLICY doc_extractions_select ON public.document_extractions FOR SELECT TO authenticated
  USING (private.can_view_document(document_id));
CREATE POLICY doc_extractions_write ON public.document_extractions FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id))
  WITH CHECK (private.is_org_staff(organization_id));

-- document_reviews (ONLY LAWYER or ADMIN can create formal verification reviews)
CREATE POLICY doc_reviews_select ON public.document_reviews FOR SELECT TO authenticated
  USING (private.can_view_document(document_id));
CREATE POLICY doc_reviews_insert ON public.document_reviews FOR INSERT TO authenticated
  WITH CHECK (private.is_org_lawyer_or_admin(organization_id));

CREATE POLICY doc_perms_select ON public.document_permissions FOR SELECT TO authenticated
  USING (private.is_org_staff(organization_id));
CREATE POLICY doc_perms_write ON public.document_permissions FOR ALL TO authenticated
  USING (private.is_org_lawyer_or_admin(organization_id))
  WITH CHECK (private.is_org_lawyer_or_admin(organization_id));

CREATE POLICY doc_tags_select ON public.document_tags FOR SELECT TO authenticated
  USING (private.can_view_document(document_id));
CREATE POLICY doc_tags_write ON public.document_tags FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id))
  WITH CHECK (private.is_org_staff(organization_id));

CREATE POLICY doc_shares_select ON public.document_shares FOR SELECT TO authenticated
  USING (shared_with_user_id = (SELECT auth.uid()) OR private.is_org_staff(organization_id));
CREATE POLICY doc_shares_write ON public.document_shares FOR ALL TO authenticated
  USING (private.is_org_lawyer_or_admin(organization_id))
  WITH CHECK (private.is_org_lawyer_or_admin(organization_id));

CREATE POLICY doc_audit_select ON public.document_audit_logs FOR SELECT TO authenticated
  USING (private.can_view_document(document_id));
CREATE POLICY doc_audit_insert ON public.document_audit_logs FOR INSERT TO authenticated
  WITH CHECK (private.user_org_role(organization_id) IS NOT NULL);

CREATE POLICY doc_jobs_all ON public.document_processing_jobs FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id))
  WITH CHECK (private.is_org_staff(organization_id));

-- AI Artifacts & Templates
CREATE POLICY doc_summaries_all ON public.document_summaries FOR ALL TO authenticated
  USING (private.is_org_staff(organization_id))
  WITH CHECK (private.is_org_staff(organization_id));

CREATE POLICY doc_templates_select ON public.document_templates FOR SELECT TO authenticated
  USING (organization_id IS NULL OR private.is_org_staff(organization_id));
CREATE POLICY doc_templates_insert ON public.document_templates FOR INSERT TO authenticated
  WITH CHECK (organization_id IS NOT NULL AND private.is_org_lawyer_or_admin(organization_id));

CREATE POLICY gen_docs_select ON public.generated_documents FOR SELECT TO authenticated
  USING (private.is_org_staff(organization_id));
CREATE POLICY gen_docs_insert ON public.generated_documents FOR INSERT TO authenticated
  WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY gen_docs_update ON public.generated_documents FOR UPDATE TO authenticated
  USING (private.is_org_staff(organization_id))
  WITH CHECK (
    private.is_org_lawyer_or_admin(organization_id)
    OR (private.user_org_role(organization_id) = 'MUHURI' AND approval_status = 'PENDING_LAWYER_APPROVAL')
  );

-- Plans, Billing, Telemetry, Feedback
CREATE POLICY plans_select ON public.plans FOR SELECT TO authenticated, anon
  USING (is_active = true);
CREATE POLICY subs_select ON public.subscriptions FOR SELECT TO authenticated
  USING (private.is_org_staff(organization_id));
CREATE POLICY usage_select ON public.usage_metrics FOR SELECT TO authenticated
  USING (private.is_org_staff(organization_id));
CREATE POLICY invoices_select ON public.invoices FOR SELECT TO authenticated
  USING (private.is_org_lawyer_or_admin(organization_id));
CREATE POLICY telemetry_all ON public.telemetry_events FOR ALL TO authenticated
  USING (private.user_org_role(organization_id) IS NOT NULL)
  WITH CHECK (private.user_org_role(organization_id) IS NOT NULL);
CREATE POLICY feedback_all ON public.feedback_entries FOR ALL TO authenticated
  USING (private.user_org_role(organization_id) IS NOT NULL)
  WITH CHECK (user_id = (SELECT auth.uid()) AND private.user_org_role(organization_id) IS NOT NULL);

-- ----------------------------------------------------------------------------
-- 4. Atomic Server-Side RPCs (Authenticated Only, Explicit auth.uid() Checks)
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.create_chamber_for_user(
  p_name text,
  p_name_bn text DEFAULT NULL,
  p_bar_association text DEFAULT 'Dhaka Bar Association',
  p_district text DEFAULT 'Dhaka'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_org_id uuid;
  v_slug text;
  v_free_plan_id uuid;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  v_slug := regexp_replace(lower(trim(p_name)), '[^a-z0-9]+', '-', 'g');
  v_slug := trim(BOTH '-' FROM v_slug);
  IF v_slug = '' THEN v_slug := 'chamber'; END IF;
  v_slug := v_slug || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);

  INSERT INTO public.organizations (name, name_bn, slug, bar_association, district)
  VALUES (trim(p_name), p_name_bn, v_slug, p_bar_association, p_district)
  RETURNING id INTO v_org_id;

  INSERT INTO public.memberships (organization_id, user_id, role, title, status)
  VALUES (v_org_id, v_uid, 'ADMIN', 'Chamber Admin', 'ACTIVE');

  SELECT id INTO v_free_plan_id FROM public.plans WHERE code = 'FREE' LIMIT 1;
  IF v_free_plan_id IS NOT NULL THEN
    INSERT INTO public.subscriptions (organization_id, plan_id, status)
    VALUES (v_org_id, v_free_plan_id, 'ACTIVE');
  END IF;

  INSERT INTO public.activity_logs (organization_id, actor_id, action, entity_type, entity_id, summary)
  VALUES (v_org_id, v_uid, 'ORGANIZATION_CREATED', 'ORGANIZATION', v_org_id, 'Chamber created: ' || trim(p_name));

  RETURN jsonb_build_object('organization_id', v_org_id, 'slug', v_slug, 'role', 'ADMIN');
END;
$$;
REVOKE ALL ON FUNCTION public.create_chamber_for_user(text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_chamber_for_user(text, text, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.create_chamber_invitation(
  p_org_id uuid,
  p_email text,
  p_role text,
  p_phone text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_raw_token text;
  v_hash text;
  v_inv_id uuid;
BEGIN
  IF v_uid IS NULL OR NOT private.is_org_admin(p_org_id) THEN
    RAISE EXCEPTION 'Only Chamber Admins can invite members';
  END IF;

  v_raw_token := encode(extensions.gen_random_bytes(24), 'hex');
  v_hash := encode(extensions.digest(v_raw_token::bytea, 'sha256'), 'hex');

  INSERT INTO public.invitations (organization_id, email, phone, role, token_hash, invited_by, expires_at)
  VALUES (p_org_id, lower(trim(p_email)), p_phone, p_role, v_hash, v_uid, now() + interval '7 days')
  RETURNING id INTO v_inv_id;

  INSERT INTO public.activity_logs (organization_id, actor_id, action, entity_type, entity_id, summary)
  VALUES (p_org_id, v_uid, 'MEMBER_INVITED', 'INVITATION', v_inv_id, 'Invited ' || lower(trim(p_email)) || ' as ' || p_role);

  RETURN jsonb_build_object('invitation_id', v_inv_id, 'email', lower(trim(p_email)), 'role', p_role, 'invite_token', v_raw_token);
END;
$$;
REVOKE ALL ON FUNCTION public.create_chamber_invitation(uuid, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_chamber_invitation(uuid, text, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.accept_chamber_invitation(p_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_hash text;
  v_inv record;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  v_hash := encode(extensions.digest(trim(p_token)::bytea, 'sha256'), 'hex');
  SELECT * INTO v_inv
  FROM public.invitations
  WHERE token_hash = v_hash
    AND accepted_at IS NULL
    AND expires_at >= now()
  LIMIT 1;

  IF v_inv IS NULL THEN
    RAISE EXCEPTION 'Invalid or expired invitation token';
  END IF;

  INSERT INTO public.memberships (organization_id, user_id, role, status)
  VALUES (v_inv.organization_id, v_uid, v_inv.role, 'ACTIVE')
  ON CONFLICT (organization_id, user_id) DO UPDATE SET role = EXCLUDED.role, status = 'ACTIVE';

  UPDATE public.invitations SET accepted_at = now() WHERE id = v_inv.id;

  RETURN jsonb_build_object('organization_id', v_inv.organization_id, 'role', v_inv.role);
END;
$$;
REVOKE ALL ON FUNCTION public.accept_chamber_invitation(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.accept_chamber_invitation(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.record_hearing_outcome(
  p_hearing_id uuid,
  p_outcome_notes text,
  p_next_date date DEFAULT NULL,
  p_next_purpose text DEFAULT 'Next Hearing / Order',
  p_next_court_room text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_h record;
  v_next_id uuid;
BEGIN
  SELECT * INTO v_h FROM public.hearings WHERE id = p_hearing_id;
  IF v_h IS NULL THEN
    RAISE EXCEPTION 'Hearing not found or access denied';
  END IF;

  UPDATE public.hearings
  SET outcome_notes = p_outcome_notes,
      next_date = p_next_date,
      status = 'COMPLETED',
      updated_at = now()
  WHERE id = p_hearing_id;

  IF p_next_date IS NOT NULL THEN
    INSERT INTO public.hearings (organization_id, case_id, hearing_date, court_room, purpose, status, recorded_by)
    VALUES (
      v_h.organization_id,
      v_h.case_id,
      p_next_date,
      COALESCE(p_next_court_room, v_h.court_room),
      COALESCE(NULLIF(trim(p_next_purpose), ''), 'Next Hearing / Order'),
      'SCHEDULED',
      v_uid
    )
    RETURNING id INTO v_next_id;

    UPDATE public.cases
    SET next_hearing_date = p_next_date, updated_at = now()
    WHERE id = v_h.case_id;
  END IF;

  INSERT INTO public.activity_logs (organization_id, case_id, actor_id, action, entity_type, entity_id, summary, details)
  VALUES (
    v_h.organization_id,
    v_h.case_id,
    v_uid,
    'COURT_DATE_UPDATED',
    'HEARING',
    v_h.id,
    'Hearing outcome recorded; next date: ' || COALESCE(p_next_date::text, 'None'),
    jsonb_build_object('outcome_notes', p_outcome_notes, 'next_date', p_next_date)
  );

  RETURN jsonb_build_object('completed_hearing_id', v_h.id, 'next_hearing_id', v_next_id, 'next_date', p_next_date);
END;
$$;
REVOKE ALL ON FUNCTION public.record_hearing_outcome(uuid, text, date, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_hearing_outcome(uuid, text, date, text, text) TO authenticated;
