-- Restrict case-management writes to the same roles allowed by the API.
-- Keep organization staff read access to case parties while tightening writes.

DROP POLICY IF EXISTS cases_insert ON public.cases;
CREATE POLICY cases_insert ON public.cases FOR INSERT TO authenticated
  WITH CHECK (private.user_org_role(organization_id) IN ('ADMIN', 'LAWYER', 'MUHURI'));

DROP POLICY IF EXISTS cases_update ON public.cases;
CREATE POLICY cases_update ON public.cases FOR UPDATE TO authenticated
  USING (private.user_org_role(organization_id) IN ('ADMIN', 'LAWYER', 'MUHURI'))
  WITH CHECK (private.user_org_role(organization_id) IN ('ADMIN', 'LAWYER', 'MUHURI'));

DROP POLICY IF EXISTS case_parties_all ON public.case_parties;
CREATE POLICY case_parties_select ON public.case_parties FOR SELECT TO authenticated
  USING (private.is_org_staff(organization_id));
CREATE POLICY case_parties_insert ON public.case_parties FOR INSERT TO authenticated
  WITH CHECK (private.user_org_role(organization_id) IN ('ADMIN', 'LAWYER', 'MUHURI'));
CREATE POLICY case_parties_update ON public.case_parties FOR UPDATE TO authenticated
  USING (private.user_org_role(organization_id) IN ('ADMIN', 'LAWYER', 'MUHURI'))
  WITH CHECK (private.user_org_role(organization_id) IN ('ADMIN', 'LAWYER', 'MUHURI'));
CREATE POLICY case_parties_delete ON public.case_parties FOR DELETE TO authenticated
  USING (private.user_org_role(organization_id) IN ('ADMIN', 'LAWYER', 'MUHURI'));
