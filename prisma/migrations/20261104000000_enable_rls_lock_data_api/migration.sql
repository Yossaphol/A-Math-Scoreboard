-- Security: close Supabase's auto-generated Data API (PostgREST) over the public schema.
-- Supabase advisor lint `rls_disabled_in_public`: every table was readable/writable/deletable
-- by anyone holding the project's anon key. The app never uses that API — it talks to Postgres
-- directly through Prisma as the table owner — so this changes no data and no app behaviour.
--
-- 1. Enable Row Level Security on every table in public, with NO policies. Clients connecting
--    as `anon` / `authenticated` get zero rows and cannot write. The table owner (the role
--    Prisma connects as) is not subject to RLS (we do not FORCE it), so the app is unaffected.
-- 2. Revoke the blanket grants Supabase gives `anon` / `authenticated` on public, and stop them
--    being granted on tables/sequences/functions created by later migrations.
--    `service_role` (secret key, server-side only) is left alone.
--
-- Guarded with IF EXISTS checks so the same migration also runs on a plain local Postgres,
-- which has no Supabase roles.
--
-- Future migrations that CREATE TABLE in public must also add:
--   ALTER TABLE "<Name>" ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  t record;
  r text;
BEGIN
  -- Only tables this role owns (all Prisma-managed ones, incl. _prisma_migrations). Altering a
  -- table owned by someone else would fail the migration and block the deploy.
  FOR t IN SELECT tablename FROM pg_tables
           WHERE schemaname = 'public' AND tableowner = current_user LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;

  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA public FROM %I', r);
      EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM %I', r);
      EXECUTE format('REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM %I', r);
    END IF;
  END LOOP;
END
$$;
