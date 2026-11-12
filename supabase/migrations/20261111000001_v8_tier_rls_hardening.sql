-- ============================================================================
-- NUR FINANCE (nurfinans.com) — v8.1 Tier, Billing & RLS Security Hardening
-- Idempotent PostgreSQL / Supabase Migration
--
-- 1. Expands public.profiles.tier CHECK constraint to canonical v8.1 + legacy tiers.
-- 2. Adds stripe_customer_id & stripe_subscription_id columns + indexes.
-- 3. Revokes client-side UPDATE on (tier, stripe_customer_id, stripe_subscription_id)
--    via column-level GRANT/REVOKE, RLS WITH CHECK guard, and BEFORE UPDATE trigger.
-- 4. Creates public.checkout_idempotency, public.stripe_events, and
--    public.cancellation_requests with strict service_role-only RLS.
-- 5. Tightens public.audit_logs INSERT policy to service_role only (WORM).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. public.profiles hardening & Stripe billing columns
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  tier TEXT NOT NULL DEFAULT 'observer',
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS full_name TEXT,
  ADD COLUMN IF NOT EXISTS tier TEXT NOT NULL DEFAULT 'observer',
  ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT,
  ADD COLUMN IF NOT EXISTS stripe_subscription_id TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- Replace any pre-existing tier CHECK constraint idempotently
DO $$
DECLARE
  constraint_row RECORD;
BEGIN
  FOR constraint_row IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.profiles'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%tier%'
  LOOP
    EXECUTE format('ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS %I', constraint_row.conname);
  END LOOP;
END
$$;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_tier_check
  CHECK (
    tier IN (
      'observer',
      'pro',
      'quant_pro',
      'institutional',
      'enterprise_team',
      'sovereign',
      'free',
      'plus',
      'B',
      'R'
    )
  );

CREATE INDEX IF NOT EXISTS idx_profiles_email
  ON public.profiles (email);

CREATE INDEX IF NOT EXISTS idx_profiles_stripe_customer_id
  ON public.profiles (stripe_customer_id);

CREATE INDEX IF NOT EXISTS idx_profiles_stripe_subscription_id
  ON public.profiles (stripe_subscription_id);

-- ----------------------------------------------------------------------------
-- 2. Revoke client billing column updates via Privileges, RLS WITH CHECK & Trigger
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.profiles FROM anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, updated_at) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.profiles', pol.policyname);
  END LOOP;
END
$$;

CREATE POLICY "profiles_select_own"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "profiles_update_own_safe_columns"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND tier = (SELECT p.tier FROM public.profiles p WHERE p.id = auth.uid())
    AND stripe_customer_id IS NOT DISTINCT FROM (SELECT p.stripe_customer_id FROM public.profiles p WHERE p.id = auth.uid())
    AND stripe_subscription_id IS NOT DISTINCT FROM (SELECT p.stripe_subscription_id FROM public.profiles p WHERE p.id = auth.uid())
  );

CREATE POLICY "profiles_service_role_all"
  ON public.profiles
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.guard_profiles_billing_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF current_user NOT IN ('postgres', 'supabase_admin', 'service_role')
     AND coalesce(current_setting('role', true), '') <> 'service_role'
     AND coalesce(auth.role(), '') <> 'service_role' THEN
    IF NEW.tier IS DISTINCT FROM OLD.tier
       OR NEW.stripe_customer_id IS DISTINCT FROM OLD.stripe_customer_id
       OR NEW.stripe_subscription_id IS DISTINCT FROM OLD.stripe_subscription_id THEN
      RAISE EXCEPTION 'SERVER_WEBHOOK_ONLY: Client updates to tier, stripe_customer_id, or stripe_subscription_id are prohibited.'
        USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profiles_billing_columns ON public.profiles;
CREATE TRIGGER trg_guard_profiles_billing_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_profiles_billing_columns();

-- ----------------------------------------------------------------------------
-- 3. Persistent Checkout Idempotency Table (service_role only)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.checkout_idempotency (
  key TEXT PRIMARY KEY,
  status INT NOT NULL,
  payload JSONB NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '24 hours')
);

CREATE INDEX IF NOT EXISTS idx_checkout_idempotency_expires_at
  ON public.checkout_idempotency (expires_at);

ALTER TABLE public.checkout_idempotency ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.checkout_idempotency FROM anon, authenticated;
GRANT ALL ON public.checkout_idempotency TO service_role;

DROP POLICY IF EXISTS "checkout_idempotency_service_role_all" ON public.checkout_idempotency;
CREATE POLICY "checkout_idempotency_service_role_all"
  ON public.checkout_idempotency
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 4. Stripe Webhook Event Deduplication Ledger (service_role only)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.stripe_events (
  event_id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  resolved_tier TEXT,
  customer_id TEXT,
  subscription_id TEXT,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_stripe_events_processed_at
  ON public.stripe_events (processed_at);

ALTER TABLE public.stripe_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.stripe_events FROM anon, authenticated;
GRANT ALL ON public.stripe_events TO service_role;

DROP POLICY IF EXISTS "stripe_events_service_role_all" ON public.stripe_events;
CREATE POLICY "stripe_events_service_role_all"
  ON public.stripe_events
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 5. §312k BGB Statutory Cancellation Requests Ledger (service_role only)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cancellation_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_id TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  subscription_id TEXT,
  cancellation_type TEXT NOT NULL
    CHECK (cancellation_type IN ('ordinary_end_of_period', 'extraordinary_immediate')),
  reason TEXT,
  stripe_status TEXT NOT NULL,
  portal_url TEXT,
  client_ip TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cancellation_requests_email
  ON public.cancellation_requests (email);

ALTER TABLE public.cancellation_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cancellation_requests FROM anon, authenticated;
GRANT ALL ON public.cancellation_requests TO service_role;

DROP POLICY IF EXISTS "cancellation_requests_service_role_all" ON public.cancellation_requests;
CREATE POLICY "cancellation_requests_service_role_all"
  ON public.cancellation_requests
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 6. Tighten public.audit_logs WORM INSERT Policy (service_role only)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email TEXT NOT NULL,
  client_ip TEXT,
  user_agent TEXT,
  action_type TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  prev_hash TEXT NOT NULL,
  current_hash TEXT NOT NULL,
  hmac_signature TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
REVOKE INSERT, UPDATE, DELETE ON public.audit_logs FROM anon, authenticated;
GRANT SELECT ON public.audit_logs TO authenticated;
GRANT SELECT, INSERT ON public.audit_logs TO service_role;

DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'audit_logs'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.audit_logs', pol.policyname);
  END LOOP;
END
$$;

CREATE POLICY "audit_logs_insert_service_role_only"
  ON public.audit_logs
  FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "audit_logs_select_service_role"
  ON public.audit_logs
  FOR SELECT
  TO service_role
  USING (true);

CREATE POLICY "audit_logs_select_own"
  ON public.audit_logs
  FOR SELECT
  TO authenticated
  USING (actor_id = auth.uid());
