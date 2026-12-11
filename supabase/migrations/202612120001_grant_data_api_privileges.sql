-- ============================================================================
-- Nothighor Migration 202612120001: Grant Data API & RLS Helper Privileges
-- Fixes PostgreSQL 42501 ("permission denied for table ...") on Supabase projects
-- where new SQL-created tables are not auto-granted to `authenticated` / `service_role`.
-- RLS remains enabled on 66/66 public tables; `anon` is restricted solely to `public.plans`.
-- ============================================================================

-- 1. Schema usage for PostgREST roles (note: `private` is NOT in PostgREST exposed schemas,
--    so granting USAGE+EXECUTE allows RLS policy evaluation without exposing `private.*` over HTTP)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

-- 2. Allow `authenticated` & `service_role` to evaluate `private.*` RLS helper functions & triggers
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA private TO authenticated, service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated, service_role;

-- 3. Grant table & sequence privileges to `service_role` (Edge Functions) and `authenticated` (RLS-enforced)
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- 4. Defense-in-depth: append-only audit tables never allow UPDATE or DELETE by `authenticated`
REVOKE UPDATE, DELETE ON
  public.activity_logs,
  public.document_audit_logs,
  public.audit_logs,
  public.security_events
FROM authenticated;

-- 5. Unauthenticated (`anon`) gets read access ONLY to active public billing plans (enforced by `plans_select` RLS)
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
GRANT SELECT ON public.plans TO anon;

-- 6. Default privileges for future tables/sequences/functions in `public`
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO authenticated;
