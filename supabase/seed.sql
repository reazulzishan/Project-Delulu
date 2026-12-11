-- ============================================================================
-- MuhuriOS Seed File (Fictional Sample Configuration & Reference Data)
-- Safe & Idempotent: never overwrites production user records.
-- ============================================================================

INSERT INTO public.organization_roles (organization_id, code, name, name_bn, permissions, is_system) VALUES
  (NULL, 'OWNER', 'Chamber Owner', 'চেম্বার স্বত্বাধিকারী', '{"all": true}'::jsonb, true),
  (NULL, 'ADMIN', 'Chamber Admin', 'চেম্বার অ্যাডমিন', '{"manage_members": true, "manage_billing": true, "approve_docs": true}'::jsonb, true),
  (NULL, 'LAWYER', 'Advocate / Lawyer', 'অ্যাডভোকেট', '{"manage_cases": true, "approve_docs": true, "share_docs": true}'::jsonb, true),
  (NULL, 'MUHURI', 'Muhuri (Legal Clerk)', 'মুহুরি', '{"manage_cases": true, "upload_docs": true, "manage_hearings": true}'::jsonb, true),
  (NULL, 'STAFF', 'Chamber Staff', 'চেম্বার স্টাফ', '{"view_assigned": true, "manage_tasks": true}'::jsonb, true),
  (NULL, 'CLIENT', 'Authorized Client', 'অনুমোদিত মক্কেল', '{"view_shared_only": true}'::jsonb, true)
ON CONFLICT DO NOTHING;

INSERT INTO public.legal_document_types (organization_id, code, name, name_bn, category_code, is_system) VALUES
  (NULL, 'PLAINT', 'Plaint (Arji)', 'আরজি', 'CASE_DOCS', true),
  (NULL, 'PETITION', 'Petition / Application', 'দরখাস্ত / আবেদন', 'CASE_DOCS', true),
  (NULL, 'VAKALATNAMA', 'Vakalatnama', 'ওকালতনামা', 'CASE_DOCS', true),
  (NULL, 'ORDER_SHEET', 'Order Sheet', 'আদেশনামা', 'COURT_DOCS', true),
  (NULL, 'JUDGMENT', 'Judgment / Decree', 'রায় / ডিক্রি', 'COURT_DOCS', true),
  (NULL, 'KHATIAN', 'Khatian (CS/SA/RS/BS)', 'খতিয়ান', 'LAND_DOCS', true),
  (NULL, 'DEED', 'Registered Land Deed', 'নিবন্ধিত দলিল', 'LAND_DOCS', true),
  (NULL, 'NID', 'National ID Card', 'জাতীয় পরিচয়পত্র', 'IDENTITY_DOCS', true)
ON CONFLICT DO NOTHING;
