-- Restrict case-management writes to OWNER/ADMIN/LAWYER/MUHURI (excluding STAFF and CLIENT),
-- enforce same-organization FK integrity on client/case links, respect private-case boundaries
-- on case_parties reads, and enforce PRIVATE vs TEAM visibility on case_notes.

DROP POLICY IF EXISTS cases_insert ON public.cases;
CREATE POLICY cases_insert ON public.cases FOR INSERT TO authenticated
  WITH CHECK (
    private.user_org_role(organization_id) IN ('OWNER', 'ADMIN', 'LAWYER', 'MUHURI')
    AND EXISTS (
      SELECT 1 FROM public.clients c
      WHERE c.id = client_id AND c.organization_id = cases.organization_id
    )
  );

DROP POLICY IF EXISTS cases_update ON public.cases;
CREATE POLICY cases_update ON public.cases FOR UPDATE TO authenticated
  USING (
    private.user_org_role(organization_id) IN ('OWNER', 'ADMIN', 'LAWYER', 'MUHURI')
    AND private.can_view_case(id, organization_id)
  )
  WITH CHECK (
    private.user_org_role(organization_id) IN ('OWNER', 'ADMIN', 'LAWYER', 'MUHURI')
    AND EXISTS (
      SELECT 1 FROM public.clients c
      WHERE c.id = client_id AND c.organization_id = cases.organization_id
    )
  );

DROP POLICY IF EXISTS case_parties_all ON public.case_parties;
DROP POLICY IF EXISTS case_parties_select ON public.case_parties;
DROP POLICY IF EXISTS case_parties_insert ON public.case_parties;
DROP POLICY IF EXISTS case_parties_update ON public.case_parties;
DROP POLICY IF EXISTS case_parties_delete ON public.case_parties;

CREATE POLICY case_parties_select ON public.case_parties FOR SELECT TO authenticated
  USING (
    private.is_org_staff(organization_id)
    AND private.can_view_case(case_id, organization_id)
  );

CREATE POLICY case_parties_insert ON public.case_parties FOR INSERT TO authenticated
  WITH CHECK (
    private.user_org_role(organization_id) IN ('OWNER', 'ADMIN', 'LAWYER', 'MUHURI')
    AND private.can_view_case(case_id, organization_id)
    AND EXISTS (
      SELECT 1 FROM public.cases cs
      WHERE cs.id = case_id AND cs.organization_id = case_parties.organization_id
    )
    AND (
      linked_client_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.clients cl
        WHERE cl.id = linked_client_id AND cl.organization_id = case_parties.organization_id
      )
    )
  );

CREATE POLICY case_parties_update ON public.case_parties FOR UPDATE TO authenticated
  USING (
    private.user_org_role(organization_id) IN ('OWNER', 'ADMIN', 'LAWYER', 'MUHURI')
    AND private.can_view_case(case_id, organization_id)
  )
  WITH CHECK (
    private.user_org_role(organization_id) IN ('OWNER', 'ADMIN', 'LAWYER', 'MUHURI')
    AND EXISTS (
      SELECT 1 FROM public.cases cs
      WHERE cs.id = case_id AND cs.organization_id = case_parties.organization_id
    )
    AND (
      linked_client_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.clients cl
        WHERE cl.id = linked_client_id AND cl.organization_id = case_parties.organization_id
      )
    )
  );

CREATE POLICY case_parties_delete ON public.case_parties FOR DELETE TO authenticated
  USING (
    private.user_org_role(organization_id) IN ('OWNER', 'ADMIN', 'LAWYER', 'MUHURI')
    AND private.can_view_case(case_id, organization_id)
  );

-- Enforce PRIVATE vs TEAM visibility on case_notes
DROP POLICY IF EXISTS case_notes_all ON public.case_notes;
DROP POLICY IF EXISTS case_notes_select ON public.case_notes;
DROP POLICY IF EXISTS case_notes_insert ON public.case_notes;
DROP POLICY IF EXISTS case_notes_update ON public.case_notes;
DROP POLICY IF EXISTS case_notes_delete ON public.case_notes;

CREATE POLICY case_notes_select ON public.case_notes FOR SELECT TO authenticated
  USING (
    private.is_org_staff(organization_id)
    AND private.can_view_case(case_id, organization_id)
    AND (
      visibility = 'TEAM'
      OR author_id = (SELECT auth.uid())
      OR private.is_org_admin(organization_id)
    )
  );

CREATE POLICY case_notes_insert ON public.case_notes FOR INSERT TO authenticated
  WITH CHECK (
    private.is_org_staff(organization_id)
    AND private.can_view_case(case_id, organization_id)
    AND author_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.cases cs
      WHERE cs.id = case_id AND cs.organization_id = case_notes.organization_id
    )
  );

CREATE POLICY case_notes_update ON public.case_notes FOR UPDATE TO authenticated
  USING (
    private.is_org_staff(organization_id)
    AND private.can_view_case(case_id, organization_id)
    AND (author_id = (SELECT auth.uid()) OR private.is_org_admin(organization_id))
  )
  WITH CHECK (
    private.is_org_staff(organization_id)
    AND (author_id = (SELECT auth.uid()) OR private.is_org_admin(organization_id))
    AND EXISTS (
      SELECT 1 FROM public.cases cs
      WHERE cs.id = case_id AND cs.organization_id = case_notes.organization_id
    )
  );

CREATE POLICY case_notes_delete ON public.case_notes FOR DELETE TO authenticated
  USING (
    private.is_org_staff(organization_id)
    AND private.can_view_case(case_id, organization_id)
    AND (author_id = (SELECT auth.uid()) OR private.is_org_admin(organization_id))
  );
