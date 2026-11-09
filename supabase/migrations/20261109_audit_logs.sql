-- ==============================================================================
-- NUR FINANCE SOVEREIGN TRUST — IMMUTABLE 7-YEAR WORM AUDIT LOG SCHEMA
-- Compliance: BaFin §32 KWG, EU MiFID II, EU MiCA & SEC Rule 17a-4 (WORM Storage)
-- Chaining: Cryptographic SHA-256 Block Chaining (prev_hash -> block_hash)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sequence_number BIGSERIAL NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Actor & Session Context
    actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    actor_email TEXT NOT NULL,
    client_ip TEXT NOT NULL DEFAULT '0.0.0.0',
    user_agent TEXT,
    
    -- Action Taxonomy (ORDER_SUBMITTED, RISK_BREACH, VIP_INVITE_VERIFIED, TIER_UPGRADE, etc.)
    action_type TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id TEXT,
    
    -- Action Payload (JSONB, strict WORM integrity)
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    -- Cryptographic Hash Chaining (WORM Blockchain-like Guarantee)
    prev_hash TEXT NOT NULL,
    current_hash TEXT NOT NULL,
    hmac_signature TEXT NOT NULL,
    
    -- Compliance Flags
    is_immutable BOOLEAN NOT NULL DEFAULT TRUE,
    retention_expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 years')
);

-- Indexing for high-speed compliance audits and range scans
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs(actor_email, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_seq ON audit_logs(sequence_number DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- WORM Security Policy: Strictly INSERT and SELECT allowed; UPDATE and DELETE permanently blocked
DROP POLICY IF EXISTS "Audit logs cannot be modified" ON audit_logs;
CREATE POLICY "Audit logs read by sovereign admin" ON audit_logs
    FOR SELECT
    TO authenticated
    USING (auth.jwt() ->> 'role' = 'sovereign_admin' OR auth.jwt() ->> 'email' = actor_email);

DROP POLICY IF EXISTS "System can append audit logs" ON audit_logs;
CREATE POLICY "System can append audit logs" ON audit_logs
    FOR INSERT
    TO authenticated, service_role
    WITH CHECK (true);

-- WORM Trigger: Prevent any UPDATE or DELETE operation
CREATE OR REPLACE FUNCTION prevent_audit_log_mutation()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'NUR Finance WORM Violation: Audit log entries are strictly immutable for 7 years under BaFin §32 KWG and SEC Rule 17a-4.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_prevent_audit_log_mutation ON audit_logs;
CREATE TRIGGER trg_prevent_audit_log_mutation
    BEFORE UPDATE OR DELETE ON audit_logs
    FOR EACH ROW
    EXECUTE FUNCTION prevent_audit_log_mutation();

