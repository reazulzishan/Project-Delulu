-- Nothighor Case Management additive hardening.
-- Preserves existing tables and data.

ALTER TABLE public.cases
  ADD COLUMN IF NOT EXISTS case_category text,
  ADD COLUMN IF NOT EXISTS case_nature text,
  ADD COLUMN IF NOT EXISTS priority text NOT NULL DEFAULT 'NORMAL',
  ADD COLUMN IF NOT EXISTS internal_reference text,
  ADD COLUMN IF NOT EXISTS additional_reference text,
  ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS archived_at timestamptz;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'cases_priority_check'
      AND conrelid = 'public.cases'::regclass
  ) THEN
    ALTER TABLE public.cases
      ADD CONSTRAINT cases_priority_check
      CHECK (priority IN ('LOW', 'NORMAL', 'HIGH', 'URGENT'));
  END IF;
END $$;

ALTER TABLE public.case_parties
  ADD COLUMN IF NOT EXISTS party_type text NOT NULL DEFAULT 'INDIVIDUAL',
  ADD COLUMN IF NOT EXISTS address text,
  ADD COLUMN IF NOT EXISTS notes text,
  ADD COLUMN IF NOT EXISTS linked_client_id uuid REFERENCES public.clients(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

ALTER TABLE public.case_parties DROP CONSTRAINT IF EXISTS case_parties_role_check;
ALTER TABLE public.case_parties
  ADD CONSTRAINT case_parties_role_check CHECK (role IN (
    'PLAINTIFF','DEFENDANT','PETITIONER','RESPONDENT','APPELLANT',
    'APPLICANT','OPPOSITE_PARTY','RESPONDENT_IN_APPEAL','COMPLAINANT',
    'ACCUSED','INFORMANT','WITNESS','OTHER'
  ));

ALTER TABLE public.case_notes
  ADD COLUMN IF NOT EXISTS visibility text NOT NULL DEFAULT 'PRIVATE';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'case_notes_visibility_check'
      AND conrelid = 'public.case_notes'::regclass
  ) THEN
    ALTER TABLE public.case_notes
      ADD CONSTRAINT case_notes_visibility_check
      CHECK (visibility IN ('PRIVATE', 'TEAM'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS ix_cases_org_priority ON public.cases(organization_id, priority);
CREATE INDEX IF NOT EXISTS ix_cases_org_filing_date ON public.cases(organization_id, filing_date);
CREATE INDEX IF NOT EXISTS ix_cases_org_updated_at ON public.cases(organization_id, updated_at);
CREATE INDEX IF NOT EXISTS ix_cases_org_archived ON public.cases(organization_id, archived_at);
CREATE INDEX IF NOT EXISTS ix_case_status_history_case_date
  ON public.case_status_history(case_id, changed_at DESC);
CREATE INDEX IF NOT EXISTS ix_case_notes_case_created
  ON public.case_notes(case_id, created_at DESC);
CREATE INDEX IF NOT EXISTS ix_case_parties_case_active
  ON public.case_parties(case_id, deleted_at);
CREATE INDEX IF NOT EXISTS ix_case_parties_linked_client_id
  ON public.case_parties(linked_client_id);

DROP TRIGGER IF EXISTS trg_case_parties_updated_at ON public.case_parties;
CREATE TRIGGER trg_case_parties_updated_at
  BEFORE UPDATE ON public.case_parties
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

