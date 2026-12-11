-- ============================================================================
-- Nothighor Migration 202612100004 (Remote version: 20261210191644 — tighten_rls_policies)
-- Backfilled verbatim from remote supabase_migrations.schema_migrations so local
-- migration history matches the 9 applied remote migrations 1-to-1.
-- ============================================================================

DROP POLICY IF EXISTS doc_pages_write ON public.document_pages;
CREATE POLICY doc_pages_insert ON public.document_pages FOR INSERT TO authenticated WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY doc_pages_update ON public.document_pages FOR UPDATE TO authenticated USING (private.is_org_staff(organization_id)) WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY doc_pages_delete ON public.document_pages FOR DELETE TO authenticated USING (private.is_org_staff(organization_id));

DROP POLICY IF EXISTS doc_extractions_write ON public.document_extractions;
CREATE POLICY doc_extractions_insert ON public.document_extractions FOR INSERT TO authenticated WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY doc_extractions_update ON public.document_extractions FOR UPDATE TO authenticated USING (private.is_org_staff(organization_id)) WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY doc_extractions_delete ON public.document_extractions FOR DELETE TO authenticated USING (private.is_org_staff(organization_id));

DROP POLICY IF EXISTS doc_perms_write ON public.document_permissions;
CREATE POLICY doc_perms_insert ON public.document_permissions FOR INSERT TO authenticated WITH CHECK (private.is_org_lawyer_or_admin(organization_id));
CREATE POLICY doc_perms_update ON public.document_permissions FOR UPDATE TO authenticated USING (private.is_org_lawyer_or_admin(organization_id)) WITH CHECK (private.is_org_lawyer_or_admin(organization_id));
CREATE POLICY doc_perms_delete ON public.document_permissions FOR DELETE TO authenticated USING (private.is_org_lawyer_or_admin(organization_id));

DROP POLICY IF EXISTS doc_tags_write ON public.document_tags;
CREATE POLICY doc_tags_insert ON public.document_tags FOR INSERT TO authenticated WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY doc_tags_update ON public.document_tags FOR UPDATE TO authenticated USING (private.is_org_staff(organization_id)) WITH CHECK (private.is_org_staff(organization_id));
CREATE POLICY doc_tags_delete ON public.document_tags FOR DELETE TO authenticated USING (private.is_org_staff(organization_id));

DROP POLICY IF EXISTS doc_shares_write ON public.document_shares;
CREATE POLICY doc_shares_insert ON public.document_shares FOR INSERT TO authenticated WITH CHECK (private.is_org_lawyer_or_admin(organization_id));
CREATE POLICY doc_shares_update ON public.document_shares FOR UPDATE TO authenticated USING (private.is_org_lawyer_or_admin(organization_id)) WITH CHECK (private.is_org_lawyer_or_admin(organization_id));
CREATE POLICY doc_shares_delete ON public.document_shares FOR DELETE TO authenticated USING (private.is_org_lawyer_or_admin(organization_id));
