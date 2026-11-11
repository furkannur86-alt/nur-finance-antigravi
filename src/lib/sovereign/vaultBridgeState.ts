// Vault bridge — shared singleton state.
// Tracks auto-sweep schedule, sweep ledger, and bridge configuration for the
// NUR Compute Credits (NCC) regional infrastructure → treasury accounting flow.
// All constants are env-overridable.

export const VAULT_BASE_USD = Number(process.env.NUR_VAULT_BASE_USD ?? 0);
export const VAULT_SHARE = Number(process.env.NUR_VAULT_SHARE ?? 0.95); // default 95% of settled NCC credits → vault
export const VAULT_ID = process.env.NUR_VAULT_ID ?? "nur-vault-default";

export type SweepTrigger = "cron" | "manual" | "api";

export interface SweepRecord {
  id: string;
  ts: string;
  trigger: SweepTrigger;
  shipCount: number;
  totalUnswept: number;
  sweptToVault: number;
  retainedRegional: number;
  newVaultBalance: number;
  durationMs: number;
}

interface BridgeState {
  enabled: boolean;
  intervalHours: number;
  clearUnclaimedOnSweep: boolean;
  lastSweepTs: string | null;
  nextSweepTs: string | null;
  totalSweptAllTime: number;
  sweepCount: number;
  history: SweepRecord[];
}

function addHours(iso: string, h: number): string {
  const d = new Date(iso);
  d.setHours(d.getHours() + h);
  return d.toISOString();
}

const SEED_TS = "2026-09-13T10:00:00.000Z";

export const bridgeState: BridgeState = {
  enabled: true,
  intervalHours: 6,
  clearUnclaimedOnSweep: true,
  lastSweepTs: SEED_TS,
  nextSweepTs: addHours(SEED_TS, 6),
  totalSweptAllTime: 42_850_900,
  sweepCount: 14,
  history: [
    {
      id: "sweep-seed-014",
      ts: SEED_TS,
      trigger: "cron",
      shipCount: 36,
      totalUnswept: 450_321.42,
      sweptToVault: 427_805.35,
      retainedRegional: 22_516.07,
      newVaultBalance: VAULT_BASE_USD + 42_850_900,
      durationMs: 138,
    },
  ],
};

export function recordSweep(entry: Omit<SweepRecord, "id">): SweepRecord {
  const record: SweepRecord = { id: `sweep-${Date.now()}`, ...entry };
  bridgeState.history.unshift(record);
  if (bridgeState.history.length > 200) bridgeState.history.length = 200;
  bridgeState.totalSweptAllTime += record.sweptToVault;
  bridgeState.sweepCount += 1;
  bridgeState.lastSweepTs = record.ts;
  bridgeState.nextSweepTs = addHours(record.ts, bridgeState.intervalHours);
  return record;
}

// Admin guard. Accepts the env-configured secret, or (dev fallback) the
// legacy 4-number sequence that older admin panels still send.
// Set NUR_VAULT_ADMIN_SECRET in .env.local to lock this down in production.
const LEGACY_DEV_SEQUENCE = [42, 13, 35, 55];
export function validateInvariant(key: unknown): boolean {
  const expected = process.env.NUR_VAULT_ADMIN_SECRET;
  if (expected) {
    if (typeof key === "string" && key === expected) return true;
    if (Array.isArray(key) && key.join(",") === expected) return true;
    return false;
  }
  return (
    Array.isArray(key) &&
    key.length === 4 &&
    LEGACY_DEV_SEQUENCE.every((v, i) => v === key[i])
  );
}
