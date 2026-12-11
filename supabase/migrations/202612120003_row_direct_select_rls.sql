-- ============================================================================
-- Nothighor Migration 202612120003: Row-Direct SELECT RLS Helpers for cases & documents
-- Eliminates self-table SELECT lookups inside `cases_select` and `documents_select`
-- (which cannot see the in-flight tuple before CommandCounterIncrement during
-- `INSERT ... RETURNING *`), while preserving identical multi-tenant, private-case,
-- restricted-document, and client-share authorization boundaries.
-- ============================================================================

CREATE OR REPLACE FUNCTION private.can_view_case_row(
  p_case_id uuid,
  p_org_id uuid,
  p_is_private boolean,
  p_created_by uuid,
  p_assigned_lawyer_id uuid,
  p_assigned_muhuri_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_role text;
BEGIN
  IF v_uid IS NULL THEN RETURN false; END IF;
  v_role := private.user_org_role(p_org_id);
  IF v_role IS NULL THEN RETURN false; END IF;

  IF v_role IN ('OWNER', 'ADMIN') THEN RETURN true; END IF;

  IF v_role IN ('LAWYER', 'MUHURI', 'STAFF') THEN
    IF NOT COALESCE(p_is_private, false) THEN RETURN true; END IF;
    RETURN (
      p_created_by = v_uid
      OR p_assigned_lawyer_id = v_uid
      OR p_assigned_muhuri_id = v_uid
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

CREATE OR REPLACE FUNCTION private.can_view_document_row(
  p_doc_id uuid,
  p_org_id uuid,
  p_case_id uuid,
  p_is_restricted boolean
)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_role text;
BEGIN
  IF v_uid IS NULL THEN RETURN false; END IF;
  v_role := private.user_org_role(p_org_id);
  IF v_role IS NULL THEN RETURN false; END IF;

  IF v_role IN ('OWNER', 'ADMIN', 'LAWYER') THEN
    IF p_case_id IS NOT NULL AND NOT private.can_view_case(p_case_id, p_org_id) THEN
      RETURN false;
    END IF;
    RETURN true;
  END IF;

  IF v_role IN ('MUHURI', 'STAFF') THEN
    IF p_case_id IS NOT NULL AND NOT private.can_view_case(p_case_id, p_org_id) THEN
      RETURN false;
    END IF;
    IF NOT COALESCE(p_is_restricted, false) THEN RETURN true; END IF;
    RETURN EXISTS (
      SELECT 1 FROM public.document_permissions dp
      WHERE dp.document_id = p_doc_id
        AND (dp.user_id = v_uid OR dp.role = v_role)
        AND dp.can_view = true
    );
  END IF;

  IF v_role = 'CLIENT' THEN
    RETURN EXISTS (
      SELECT 1 FROM public.document_shares ds
      WHERE ds.document_id = p_doc_id
        AND ds.shared_with_user_id = v_uid
        AND ds.revoked_at IS NULL
        AND (ds.expires_at IS NULL OR ds.expires_at >= now())
    );
  END IF;

  RETURN false;
END;
$$;

GRANT EXECUTE ON FUNCTION private.can_view_case_row(uuid, uuid, boolean, uuid, uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.can_view_document_row(uuid, uuid, uuid, boolean) TO authenticated, service_role;

DROP POLICY IF EXISTS cases_select ON public.cases;
CREATE POLICY cases_select ON public.cases FOR SELECT TO authenticated
  USING (private.can_view_case_row(id, organization_id, is_private, created_by, assigned_lawyer_id, assigned_muhuri_id));

DROP POLICY IF EXISTS documents_select ON public.documents;
CREATE POLICY documents_select ON public.documents FOR SELECT TO authenticated
  USING (private.can_view_document_row(id, organization_id, case_id, is_restricted));
