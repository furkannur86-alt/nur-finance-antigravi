import { NextResponse } from "next/server";
import { listDePINRegions, getDePINTotals } from "@/lib/mining/regions";
import { VAULT_BASE_USD, VAULT_SHARE, VAULT_ID, validateInvariant } from "@/lib/sovereign/vaultBridgeState";

let totalSweptToVaultUSD = 42850;
let lastSweepTimestamp: string | null = new Date().toISOString();

export async function GET() {
  const regions = listDePINRegions();
  const totals = getDePINTotals();

  return NextResponse.json({
    success: true,
    vaultId: VAULT_ID,
    vaultBalanceUSD: VAULT_BASE_USD + totalSweptToVaultUSD,
    totalSweptToVaultUSD,
    totalHashrateGH: parseFloat((totals.totalHashrateMhs / 1000).toFixed(2)),
    totalActiveWorkers: totals.totalActiveNodes,
    lastSweepTimestamp,
    sweepSplitRatio: {
      vaultPercent: VAULT_SHARE * 100,
      regionalReservePercent: (1 - VAULT_SHARE) * 100,
    },
    regions,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { invariantKey, notes } = body;

    if (!validateInvariant(invariantKey)) {
      return NextResponse.json(
        { success: false, error: "UNAUTHORIZED: Admin validation required." },
        { status: 403 }
      );
    }

    const totals = getDePINTotals();
    const sweptAmount = parseFloat((totals.totalRewardPoolNur * VAULT_SHARE).toFixed(2));
    const regionalRetention = parseFloat((totals.totalRewardPoolNur * (1 - VAULT_SHARE)).toFixed(2));

    totalSweptToVaultUSD += sweptAmount;
    lastSweepTimestamp = new Date().toISOString();

    return NextResponse.json({
      success: true,
      action: "SWEEP_EXECUTED",
      sweptToVaultUSD: sweptAmount,
      regionalRetentionUSD: regionalRetention,
      newVaultBalanceUSD: VAULT_BASE_USD + totalSweptToVaultUSD,
      timestamp: lastSweepTimestamp,
      notes: notes || "Regional DePIN Pool Sweep",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
