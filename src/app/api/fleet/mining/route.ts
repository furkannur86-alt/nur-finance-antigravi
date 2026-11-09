import { NextRequest, NextResponse } from "next/server";
import {
  fleetMiningState,
  applyHeartbeat,
  getFleetSnapshot,
} from "@/lib/sovereign/fleetMiningState";

interface MiningNodeReport {
  shipId: string;
  stratumWorkerId?: string;
  workerType?: "ASIC" | "GPU_RIG" | "XMRIG" | "BROWSER_POC";
  hashrateMhs: number;
  blocksMined: number;
  sharesSubmitted?: number;
  unclaimedTokens: number;
  walletAddress?: string;
}

export async function GET() {
  const nodes = getFleetSnapshot();

  let totalFleetHashrateMhs = 0;
  let totalActiveWorkers = 0;
  let totalFleetBlocksMined = 0;
  let totalUnclaimedTokens = 0;

  for (const n of nodes) {
    totalFleetHashrateMhs += n.hashrateMhs;
    totalActiveWorkers += n.activeWorkers;
    totalFleetBlocksMined += n.totalBlocksMined;
    totalUnclaimedTokens += n.unclaimedTokens;
  }

  return NextResponse.json({
    success: true,
    vaultId: process.env.NUR_VAULT_ID ?? "nur-vault-default",
    protocol: "NUR-DePIN-PoC-V3",
    telemetry: {
      totalNetworkHashrateGhs: `${(totalFleetHashrateMhs / 1000).toFixed(2)} GH/s`,
      totalNetworkHashrateMhs: totalFleetHashrateMhs,
      totalActiveWorkers,
      totalBlocksMined: totalFleetBlocksMined,
      totalUnclaimedTokens,
      estimated24hYield: (totalUnclaimedTokens * 0.05).toFixed(2),
      activeNodesCount: nodes.length,
      lastAggregationTimestamp: new Date().toISOString(),
    },
    nodes,
  });
}

export async function POST(req: NextRequest) {
  const report = (await req.json().catch(() => null)) as MiningNodeReport | null;

  if (!report || !report.shipId) {
    return NextResponse.json({ success: false, error: "INVALID_MINING_REPORT" }, { status: 400 });
  }

  const { shipId, hashrateMhs, blocksMined, unclaimedTokens } = report;

  if (!fleetMiningState[shipId]) {
    // Dynamically register if it's a valid regional node
    fleetMiningState[shipId] = {
      hashrateMhs: hashrateMhs || 1000,
      activeWorkers: 1,
      totalBlocksMined: blocksMined || 0,
      unclaimedTokens: unclaimedTokens || 0,
      walletAddress: report.walletAddress || `NUR-NODE-${shipId}`,
      lastPing: Date.now(),
    };
  } else {
    applyHeartbeat(shipId, hashrateMhs, blocksMined, unclaimedTokens);
  }

  return NextResponse.json({
    success: true,
    nodeId: shipId,
    status: "TELEMETRY_ACCEPTED",
    receipt: {
      vaultId: process.env.NUR_VAULT_ID ?? "nur-vault-default",
      timestamp: new Date().toISOString(),
    },
  });
}
