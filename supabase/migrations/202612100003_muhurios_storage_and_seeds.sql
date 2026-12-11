-- ============================================================================
-- MuhuriOS Migration 003: Private Storage Bucket, Storage RLS & Reference Seeds
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'muhurios-documents',
  'muhurios-documents',
  false,
  26214400,
  ARRAY['application/pdf', 'image/jpeg', 'image/png', 'application/json']
)
ON CONFLICT (id) DO UPDATE
SET public = false,
    file_size_limit = 26214400,
    allowed_mime_types = ARRAY['application/pdf', 'image/jpeg', 'image/png', 'application/json'];

DROP POLICY IF EXISTS muhurios_storage_select ON storage.objects;
DROP POLICY IF EXISTS muhurios_storage_insert ON storage.objects;
DROP POLICY IF EXISTS muhurios_storage_update ON storage.objects;
DROP POLICY IF EXISTS muhurios_storage_delete ON storage.objects;

CREATE POLICY muhurios_storage_select ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'muhurios-documents'
    AND (storage.foldername(name))[1] = 'organizations'
    AND (
      private.is_org_staff(((storage.foldername(name))[2])::uuid)
      OR (
        array_length(storage.foldername(name), 1) >= 6
        AND (storage.foldername(name))[5] = 'documents'
        AND private.can_view_document(((storage.foldername(name))[6])::uuid)
      )
    )
  );

CREATE POLICY muhurios_storage_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'muhurios-documents'
    AND (storage.foldername(name))[1] = 'organizations'
    AND private.is_org_staff(((storage.foldername(name))[2])::uuid)
  );

CREATE POLICY muhurios_storage_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'muhurios-documents'
    AND (storage.foldername(name))[1] = 'organizations'
    AND private.is_org_staff(((storage.foldername(name))[2])::uuid)
  )
  WITH CHECK (
    bucket_id = 'muhurios-documents'
    AND (storage.foldername(name))[1] = 'organizations'
    AND private.is_org_staff(((storage.foldername(name))[2])::uuid)
  );

CREATE POLICY muhurios_storage_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'muhurios-documents'
    AND (storage.foldername(name))[1] = 'organizations'
    AND private.is_org_lawyer_or_admin(((storage.foldername(name))[2])::uuid)
  );

-- Seed Default Bangladesh Legal Document Categories
INSERT INTO public.document_categories (organization_id, code, name, name_bn, subtypes, is_system)
VALUES
  (NULL, 'CASE_DOCS', 'Case Documents', 'মামলার নথিপত্র', '["Petition", "Plaint", "Written Statement", "Vakalatnama"]'::jsonb, true),
  (NULL, 'COURT_DOCS', 'Court Documents', 'আদালতের নথিপত্র', '["Order", "Judgment", "Decree", "Summons"]'::jsonb, true),
  (NULL, 'IDENTITY_DOCS', 'Identity Documents', 'পরিচয়পত্র', '["NID", "Authorization", "Passport"]'::jsonb, true),
  (NULL, 'LAND_DOCS', 'Land Documents', 'জমি ও ভূমি দলিল', '["Deed", "Khatian", "Mutation", "Dag Map"]'::jsonb, true),
  (NULL, 'EVIDENCE', 'Evidence', 'সাক্ষ্য ও প্রমাণ', '["Affidavit", "Exhibit", "FIR", "Medical Report"]'::jsonb, true),
  (NULL, 'FINANCIAL_DOCS', 'Financial Documents', 'আর্থিক নথিপত্র', '["Court Fee Challan", "Receipt", "Invoice"]'::jsonb, true),
  (NULL, 'OTHER', 'Other', 'অন্যান্য', '["Correspondence", "Misc"]'::jsonb, true)
ON CONFLICT DO NOTHING;

-- Seed SaaS Plans
INSERT INTO public.plans (code, name, price_bdt_monthly, max_seats, max_storage_mb, monthly_ocr_pages, monthly_ai_credits, features)
VALUES
  ('FREE', 'Free Starter', 0, 3, 1024, 50, 50, '{"ldms": true, "cause_list": true, "bldi_ai": "Limited"}'::jsonb),
  ('PROFESSIONAL', 'Professional Advocate', 2500, 10, 10240, 500, 500, '{"ldms": true, "cause_list": true, "bldi_ai": true, "whatsapp_reminders": true}'::jsonb),
  ('CHAMBER', 'Chamber Enterprise', 7500, 50, 102400, 3000, 3000, '{"ldms": true, "cause_list": true, "bldi_ai": true, "priority_ocr": true, "dedicated_backups": true}'::jsonb)
ON CONFLICT (code) DO NOTHING;

-- Seed System Bilingual Legal Templates
INSERT INTO public.document_templates (organization_id, code, name, name_bn, category, locale, body_template, required_fields, is_system)
VALUES
  (
    NULL,
    'TIME_PETITION_BN',
    'Time Petition (সময়ের আবেদন)',
    'সময়ের আবেদন (Time Petition)',
    'Case Documents',
    'bn',
    E'বিজ্ঞ {{court_name}} আদালত সমীপে\nমামলা নং: {{case_number}}\n{{client_name}} ... বাদী / আবেদনকারী\nবনাম\n{{opposing_party}} ... বিবাদী / প্রতিপক্ষ\n\nবিষয়: পরবর্তী তারিখের জন্য সময়ের আবেদন।\n\nমহোদয়,\nবিনীত নিবেদন এই যে, {{case_title}} মোকদ্দমায় অদ্য {{next_hearing_date}} তারিখে শুনানির দিন ধার্য ছিল। প্রয়োজনীয় দলিলপত্র (খতিয়ান ও নকল) সংগ্রহের জন্য আমাদের আরও কিছু সময় প্রয়োজন।\n\nঅতএব, বিজ্ঞ আদালতের নিকট প্রার্থনা এই যে, ন্যায়বিচারের স্বার্থে অত্র মোকদ্দমায় পরবর্তী তারিখ ধার্য করিয়া বাধিত করিবেন।\n\nনিবেদক,\n{{chamber_name}}',
    '["court_name", "case_number", "client_name", "opposing_party", "next_hearing_date"]'::jsonb,
    true
  ),
  (
    NULL,
    'LEGAL_NOTICE_EN',
    'Legal Notice (Section 80 / Demand)',
    'আইনি নোটিশ (Legal Notice)',
    'Case Documents',
    'en',
    E'LEGAL NOTICE\nFrom: {{chamber_name}}\nOn behalf of: {{client_name}} (Address: {{client_address}}, NID: {{client_nid}})\nTo: {{opposing_party}}\n\nReference Case / Matter: {{case_number}} — {{case_title}}\nCourt: {{court_name}}\nApplicable Law: {{applicable_acts}}\n\nSir/Madam,\nUnder instructions from our client {{client_name}}, you are hereby notified to comply with the lawful obligations concerning the above-referenced matter within 15 (fifteen) days of receipt of this notice, failing which our client shall be constrained to pursue appropriate legal remedies before {{court_name}}.\n\nYours faithfully,\n{{chamber_name}}',
    '["chamber_name", "client_name", "opposing_party", "case_number", "court_name"]'::jsonb,
    true
  )
ON CONFLICT DO NOTHING;
