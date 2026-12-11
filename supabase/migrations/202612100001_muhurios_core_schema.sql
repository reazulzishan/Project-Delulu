-- ============================================================================
-- MuhuriOS Migration 001: Core Multi-Tenant Schema, 11 LDMS Tables & pgvector
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS extensions;
CREATE SCHEMA IF NOT EXISTS private;

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;

-- ----------------------------------------------------------------------------
-- 1. Tenancy & User Profiles (linked to auth.users)
-- ----------------------------------------------------------------------------
CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  name_bn text,
  slug text NOT NULL UNIQUE,
  bar_association text,
  district text,
  default_locale text NOT NULL DEFAULT 'bn',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  phone text,
  full_name text NOT NULL,
  full_name_bn text,
  preferred_locale text NOT NULL DEFAULT 'bn',
  mfa_enabled boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('ADMIN', 'LAWYER', 'MUHURI', 'CLIENT')),
  title text,
  status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
  joined_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, user_id)
);
CREATE INDEX ix_memberships_org_role ON public.memberships(organization_id, role);
CREATE INDEX ix_memberships_user ON public.memberships(user_id);

CREATE TABLE public.invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  email text NOT NULL,
  phone text,
  role text NOT NULL CHECK (role IN ('ADMIN', 'LAWYER', 'MUHURI', 'CLIENT')),
  token_hash text NOT NULL UNIQUE,
  invited_by uuid NOT NULL REFERENCES public.profiles(id),
  expires_at timestamptz NOT NULL,
  accepted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_invitations_org ON public.invitations(organization_id);

-- ----------------------------------------------------------------------------
-- 2. Clients, Cases, Hearings, Tasks, Activity & Notifications
-- ----------------------------------------------------------------------------
CREATE TABLE public.clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  full_name_bn text,
  client_type text NOT NULL DEFAULT 'INDIVIDUAL' CHECK (client_type IN ('INDIVIDUAL', 'CORPORATE', 'GOVERNMENT')),
  phone text,
  email text,
  nid_number text,
  address text,
  notes text,
  portal_user_id uuid REFERENCES public.profiles(id),
  created_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);
CREATE INDEX ix_clients_org_name ON public.clients(organization_id, full_name);

CREATE TABLE public.client_communications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  channel text NOT NULL DEFAULT 'PHONE' CHECK (channel IN ('PHONE', 'IN_PERSON', 'WHATSAPP', 'EMAIL', 'SMS')),
  summary text NOT NULL,
  recorded_by uuid NOT NULL REFERENCES public.profiles(id),
  communicated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_client_comms_client ON public.client_communications(client_id, communicated_at DESC);

CREATE TABLE public.cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
  case_number text NOT NULL,
  title text NOT NULL,
  title_bn text,
  court_tier text NOT NULL DEFAULT 'DISTRICT_JUDGE',
  court_name text NOT NULL,
  court_district text,
  case_type text NOT NULL DEFAULT 'CIVIL',
  opposing_party text,
  opposing_counsel text,
  applicable_acts text,
  filing_date date,
  stage text NOT NULL DEFAULT 'FILING',
  status text NOT NULL DEFAULT 'ACTIVE',
  assigned_lawyer_id uuid REFERENCES public.profiles(id),
  assigned_muhuri_id uuid REFERENCES public.profiles(id),
  next_hearing_date date,
  description text,
  created_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);
CREATE INDEX ix_cases_org_status_next_date ON public.cases(organization_id, status, next_hearing_date);
CREATE INDEX ix_cases_org_case_number ON public.cases(organization_id, case_number);
CREATE INDEX ix_cases_client ON public.cases(client_id);

CREATE TABLE public.case_parties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  case_id uuid NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('PLAINTIFF', 'DEFENDANT', 'PETITIONER', 'RESPONDENT', 'WITNESS')),
  name text NOT NULL,
  name_bn text,
  contact_info text,
  is_our_client boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_case_parties_case ON public.case_parties(case_id);

CREATE TABLE public.hearings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  case_id uuid NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  hearing_date date NOT NULL,
  court_room text,
  serial_number text,
  purpose text NOT NULL,
  outcome_notes text,
  next_date date,
  status text NOT NULL DEFAULT 'SCHEDULED' CHECK (status IN ('SCHEDULED', 'COMPLETED', 'ADJOURNED', 'CANCELLED')),
  reminder_sent boolean NOT NULL DEFAULT false,
  recorded_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_hearings_org_date_status ON public.hearings(organization_id, hearing_date, status);
CREATE INDEX ix_hearings_case ON public.hearings(case_id);

CREATE TABLE public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  case_id uuid NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  document_id uuid,
  hearing_id uuid REFERENCES public.hearings(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text,
  priority text NOT NULL DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
  status text NOT NULL DEFAULT 'TODO' CHECK (status IN ('TODO', 'IN_PROGRESS', 'REVIEW', 'DONE')),
  due_date date,
  assigned_to_id uuid REFERENCES public.profiles(id),
  created_by uuid NOT NULL REFERENCES public.profiles(id),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_tasks_org_assigned_status ON public.tasks(organization_id, assigned_to_id, status);
CREATE INDEX ix_tasks_case ON public.tasks(case_id);

CREATE TABLE public.task_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  task_id uuid NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES public.profiles(id),
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_task_comments_task ON public.task_comments(task_id, created_at);

CREATE TABLE public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  case_id uuid REFERENCES public.cases(id) ON DELETE SET NULL,
  actor_id uuid REFERENCES public.profiles(id),
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  summary text NOT NULL,
  details jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_activity_org_case_created ON public.activity_logs(organization_id, case_id, created_at DESC);

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  channel text NOT NULL DEFAULT 'IN_APP' CHECK (channel IN ('IN_APP', 'EMAIL', 'SMS', 'WHATSAPP')),
  category text NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  entity_type text,
  entity_id uuid,
  is_read boolean NOT NULL DEFAULT false,
  delivery_status text NOT NULL DEFAULT 'DELIVERED',
  scheduled_for timestamptz,
  sent_at timestamptz DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_notifications_org_user_read ON public.notifications(organization_id, user_id, is_read);

-- ----------------------------------------------------------------------------
-- 3. Legal Document Management System (LDMS) — ALL 11 Required Tables + Categories
-- ----------------------------------------------------------------------------
CREATE TABLE public.document_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES public.organizations(id) ON DELETE CASCADE,
  code text NOT NULL,
  name text NOT NULL,
  name_bn text,
  subtypes jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_system boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE NULLS NOT DISTINCT (organization_id, code)
);

-- LDMS 1: documents (3 strictly independent statuses)
CREATE TABLE public.documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  case_id uuid NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  client_id uuid REFERENCES public.clients(id) ON DELETE SET NULL,
  document_name text NOT NULL,
  document_type text NOT NULL DEFAULT 'Petition',
  category text NOT NULL DEFAULT 'Case Documents',
  description text,
  created_by uuid NOT NULL REFERENCES public.profiles(id),
  current_version_id uuid,
  current_version_number integer NOT NULL DEFAULT 1,
  is_restricted boolean NOT NULL DEFAULT false,
  processing_status text NOT NULL DEFAULT 'UPLOADED' CHECK (processing_status IN ('UPLOADED', 'PROCESSING', 'FAILED', 'COMPLETED')),
  review_status text NOT NULL DEFAULT 'PENDING' CHECK (review_status IN ('PENDING', 'NEEDS_CORRECTION', 'VERIFIED')),
  lifecycle_status text NOT NULL DEFAULT 'ACTIVE' CHECK (lifecycle_status IN ('DRAFT', 'ACTIVE', 'ARCHIVED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  archived_at timestamptz
);
CREATE INDEX ix_documents_org_case_status ON public.documents(organization_id, case_id, lifecycle_status);
CREATE INDEX ix_documents_org_review ON public.documents(organization_id, review_status);

-- LDMS 2: document_versions
CREATE TABLE public.document_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  version_number integer NOT NULL,
  version_label text NOT NULL DEFAULT 'v1 Uploaded',
  storage_key text NOT NULL,
  mime_type text NOT NULL,
  file_size bigint NOT NULL,
  checksum_sha256 text NOT NULL,
  uploaded_by uuid NOT NULL REFERENCES public.profiles(id),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (document_id, version_number)
);
CREATE INDEX ix_doc_versions_org_doc ON public.document_versions(organization_id, document_id);

-- LDMS 3: document_files
CREATE TABLE public.document_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  document_version_id uuid NOT NULL REFERENCES public.document_versions(id) ON DELETE CASCADE,
  file_role text NOT NULL DEFAULT 'VERSION' CHECK (file_role IN ('ORIGINAL', 'VERSION', 'PREVIEW', 'OCR_JSON')),
  storage_key text NOT NULL UNIQUE,
  checksum_sha256 text NOT NULL,
  file_size bigint NOT NULL,
  mime_type text NOT NULL,
  malware_scan_status text NOT NULL DEFAULT 'CLEAN',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_doc_files_doc ON public.document_files(document_id);

-- LDMS 4: document_pages (with native pgvector embedding)
CREATE TABLE public.document_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  document_version_id uuid NOT NULL REFERENCES public.document_versions(id) ON DELETE CASCADE,
  page_number integer NOT NULL,
  extracted_text text NOT NULL DEFAULT '',
  corrected_text text,
  language_detected text NOT NULL DEFAULT 'bn+en',
  confidence_score real NOT NULL DEFAULT 0.0,
  preview_storage_key text,
  embedding extensions.vector(64),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (document_version_id, page_number)
);
CREATE INDEX ix_doc_pages_org_doc ON public.document_pages(organization_id, document_id);
CREATE INDEX ix_doc_pages_trgm ON public.document_pages USING gin (extracted_text extensions.gin_trgm_ops);

-- LDMS 5: document_extractions
CREATE TABLE public.document_extractions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  document_version_id uuid NOT NULL REFERENCES public.document_versions(id) ON DELETE CASCADE,
  field_name text NOT NULL,
  extracted_value text NOT NULL,
  page_number integer NOT NULL DEFAULT 1,
  bounding_box jsonb,
  confidence_score real NOT NULL DEFAULT 0.0,
  model_version text NOT NULL DEFAULT 'bldi-edge-v1.0',
  review_status text NOT NULL DEFAULT 'PENDING' CHECK (review_status IN ('PENDING', 'APPROVED', 'REJECTED')),
  reviewed_by uuid REFERENCES public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_doc_extractions_org_doc ON public.document_extractions(organization_id, document_id);

-- LDMS 6: document_reviews
CREATE TABLE public.document_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  document_version_id uuid NOT NULL REFERENCES public.document_versions(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL REFERENCES public.profiles(id),
  decision text NOT NULL CHECK (decision IN ('VERIFIED', 'NEEDS_CORRECTION', 'PENDING')),
  comments text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_doc_reviews_doc ON public.document_reviews(document_id);

-- LDMS 7: document_permissions
CREATE TABLE public.document_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.profiles(id),
  role text,
  can_view boolean NOT NULL DEFAULT true,
  can_download boolean NOT NULL DEFAULT true,
  can_edit boolean NOT NULL DEFAULT false,
  can_approve boolean NOT NULL DEFAULT false,
  can_delete boolean NOT NULL DEFAULT false,
  granted_by uuid NOT NULL REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_doc_perms_doc ON public.document_permissions(document_id);

-- LDMS 8: document_tags
CREATE TABLE public.document_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  tag text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (document_id, tag)
);
CREATE INDEX ix_doc_tags_org_tag ON public.document_tags(organization_id, tag);

-- LDMS 9: document_shares
CREATE TABLE public.document_shares (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  shared_with_user_id uuid REFERENCES public.profiles(id),
  shared_with_email text,
  share_token_hash text UNIQUE,
  can_download boolean NOT NULL DEFAULT true,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_by uuid NOT NULL REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_doc_shares_doc_user ON public.document_shares(document_id, shared_with_user_id);

-- LDMS 10: document_audit_logs
CREATE TABLE public.document_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES public.profiles(id),
  action text NOT NULL,
  metadata_json jsonb,
  ip_address text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_doc_audit_org_doc ON public.document_audit_logs(organization_id, document_id, created_at DESC);

-- LDMS 11: document_processing_jobs
CREATE TABLE public.document_processing_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  document_version_id uuid NOT NULL REFERENCES public.document_versions(id) ON DELETE CASCADE,
  job_type text NOT NULL DEFAULT 'OCR_AND_EXTRACT',
  status text NOT NULL DEFAULT 'QUEUED' CHECK (status IN ('PENDING_TRIGGER', 'QUEUED', 'RUNNING', 'COMPLETED', 'FAILED')),
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_doc_jobs_org_status ON public.document_processing_jobs(organization_id, status);

-- ----------------------------------------------------------------------------
-- 4. Phase 3 AI Artifacts & Phase 4 Commercial Billing / Telemetry
-- ----------------------------------------------------------------------------
CREATE TABLE public.document_summaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  case_id uuid NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  compared_document_id uuid REFERENCES public.documents(id) ON DELETE SET NULL,
  locale text NOT NULL DEFAULT 'bn',
  summary_payload jsonb NOT NULL,
  citations jsonb NOT NULL DEFAULT '[]'::jsonb,
  model_version text NOT NULL DEFAULT 'bldi-edge-summarizer-v1',
  created_by uuid NOT NULL REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.document_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES public.organizations(id) ON DELETE CASCADE,
  code text NOT NULL,
  name text NOT NULL,
  name_bn text,
  category text NOT NULL,
  locale text NOT NULL DEFAULT 'bn',
  body_template text NOT NULL,
  required_fields jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_system boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE NULLS NOT DISTINCT (organization_id, code)
);

CREATE TABLE public.generated_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  case_id uuid NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  template_id uuid NOT NULL REFERENCES public.document_templates(id),
  title text NOT NULL,
  draft_content text NOT NULL,
  missing_fields jsonb NOT NULL DEFAULT '[]'::jsonb,
  approval_status text NOT NULL DEFAULT 'PENDING_LAWYER_APPROVAL' CHECK (approval_status IN ('PENDING_LAWYER_APPROVAL', 'APPROVED')),
  approved_by uuid REFERENCES public.profiles(id),
  approved_at timestamptz,
  created_by uuid NOT NULL REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_gen_docs_case ON public.generated_documents(case_id);

CREATE TABLE public.plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  price_bdt_monthly integer NOT NULL DEFAULT 0,
  max_seats integer NOT NULL DEFAULT 3,
  max_storage_mb integer NOT NULL DEFAULT 1024,
  monthly_ocr_pages integer NOT NULL DEFAULT 50,
  monthly_ai_credits integer NOT NULL DEFAULT 50,
  features jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL UNIQUE REFERENCES public.organizations(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES public.plans(id),
  status text NOT NULL DEFAULT 'ACTIVE',
  payment_provider text NOT NULL DEFAULT 'sslcommerz',
  ai_addon_credits integer NOT NULL DEFAULT 0,
  current_period_start timestamptz NOT NULL DEFAULT now(),
  current_period_end timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.usage_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  period_month date NOT NULL,
  active_seats integer NOT NULL DEFAULT 1,
  storage_bytes_used bigint NOT NULL DEFAULT 0,
  ocr_pages_used integer NOT NULL DEFAULT 0,
  ai_credits_used integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, period_month)
);

CREATE TABLE public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  subscription_id uuid NOT NULL REFERENCES public.subscriptions(id) ON DELETE CASCADE,
  invoice_number text NOT NULL UNIQUE,
  amount_bdt integer NOT NULL,
  currency text NOT NULL DEFAULT 'BDT',
  status text NOT NULL DEFAULT 'PAID',
  gateway_reference text,
  paid_at timestamptz DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_invoices_org ON public.invoices(organization_id, created_at DESC);

CREATE TABLE public.telemetry_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.profiles(id),
  event_name text NOT NULL,
  duration_ms real,
  metadata_json jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_telemetry_org_event ON public.telemetry_events(organization_id, event_name);

CREATE TABLE public.feedback_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id),
  category text NOT NULL DEFAULT 'GENERAL',
  rating integer NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  message text NOT NULL,
  page_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);
