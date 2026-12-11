-- ============================================================================
-- Nothighor Migration 202612120002: Fix RLS Helper Snapshot Visibility on INSERT ... RETURNING
-- PostgreSQL STABLE functions use the pre-command snapshot during INSERT ... RETURNING,
-- causing self-table lookups in `private.can_view_case` and `private.can_view_document`
-- to return NULL (and reject `.insert(...).select("*")`). Marking them VOLATILE gives each
-- invocation a fresh intra-command snapshot so newly inserted rows pass SELECT RLS checks,
-- while also aligning `OWNER` / `STAFF` and active-profile checks in `can_view_document`.
-- ============================================================================

CREATE OR REPLACE FUNCTION private.can_view_case(p_case_id uuid, p_org_id uuid)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = ''
AS $$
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

CREATE OR REPLACE FUNCTION private.can_view_document(p_doc_id uuid)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_doc record;
  v_role text;
BEGIN
  IF v_uid IS NULL THEN RETURN false; END IF;

  SELECT id, organization_id, case_id, is_restricted
  INTO v_doc
  FROM public.documents
  WHERE id = p_doc_id;

  IF v_doc IS NULL THEN RETURN false; END IF;

  v_role := private.user_org_role(v_doc.organization_id);
  IF v_role IS NULL THEN RETURN false; END IF;

  IF v_role IN ('OWNER', 'ADMIN', 'LAWYER') THEN
    IF v_doc.case_id IS NOT NULL AND NOT private.can_view_case(v_doc.case_id, v_doc.organization_id) THEN
      RETURN false;
    END IF;
    RETURN true;
  END IF;

  IF v_role IN ('MUHURI', 'STAFF') THEN
    IF v_doc.case_id IS NOT NULL AND NOT private.can_view_case(v_doc.case_id, v_doc.organization_id) THEN
      RETURN false;
    END IF;
    IF NOT v_doc.is_restricted THEN RETURN true; END IF;
    RETURN EXISTS (
      SELECT 1 FROM public.document_permissions dp
      WHERE dp.document_id = v_doc.id
        AND (dp.user_id = v_uid OR dp.role = v_role)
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

GRANT EXECUTE ON FUNCTION private.can_view_case(uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.can_view_document(uuid) TO authenticated, service_role;
