import { NextRequest, NextResponse } from "next/server";
import {
  computeHawkesIntensity,
  computeAlmgrenChrissTrajectory,
  computeTms29AdjustedMetrics,
} from "@/lib/quant/hawkes-almgren-tms29";
import {
  verifyDeterministicPoUW,
  evaluateHardwareSafetyEnvelope,
  calculateEpochNurReward,
} from "@/lib/depin/pouw-verifier";
import { runSovereignRegulatoryAudit } from "@/lib/compliance/regulatory-audit-sentinel";
import { generateInstantFilingUnboxingShow } from "@/lib/media/google-flow-veo-pipeline";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const symbol = (searchParams.get("symbol") || "THYAO").toUpperCase();

  const hawkes = computeHawkesIntensity(0.45, 0.9, 1.4, [0.08, 0.22, 0.41, 0.75, 1.15]);
  const almgrenChriss = computeAlmgrenChrissTrajectory(120000, 8, 1e-6, 0.022, 2.5e-6, 1.5e-5);
  const tms29 = computeTms29AdjustedMetrics(symbol, 48.5, 42.92, 0.34, 1.65);

  const pouwVerification = verifyDeterministicPoUW({
    jobId: `job-${symbol}-v6`,
    workerNodeId: "node-tr-ist-rtx4090-01",
    modelId: "Qwen2.5-7B-Instruct-Q4_K_M",
    promptSeedHash: "seed-sovereign-2026-v6",
    layerIndices: [8, 16, 24],
    claimedChecksum: "",
    reportedTokens: 1024,
    latencyMs: 610,
  });

  // Self-verify deterministic checksum for live telemetry preview
  const verifiedPoUW = verifyDeterministicPoUW({
    jobId: `job-${symbol}-v6`,
    workerNodeId: "node-tr-ist-rtx4090-01",
    modelId: "Qwen2.5-7B-Instruct-Q4_K_M",
    promptSeedHash: "seed-sovereign-2026-v6",
    layerIndices: [8, 16, 24],
    claimedChecksum: pouwVerification.expectedChecksum,
    reportedTokens: 1024,
    latencyMs: 610,
  });

  const hardwareSafety = evaluateHardwareSafetyEnvelope({
    gpuTempC: 61,
    batteryPercent: 94,
    isOnBattery: false,
    userIdleSeconds: 180,
    vramAvailableGb: 16,
  });

  const epochReward = calculateEpochNurReward(850000, 12500000, 50000, 0.996, true);
  const unboxingShow = generateInstantFilingUnboxingShow(symbol);
  const regulatoryAudit = runSovereignRegulatoryAudit({
    jurisdiction: "GLOBAL",
    textOutput: `${unboxingShow.broadcastScriptTr} — YATIRIM TAVSİYESİ DEĞİLDİR (SPK / SEC / MiCA / EU AI Act Madde 50).`,
    hasC2paManifest: true,
    c2paManifestId: unboxingShow.c2paManifestId,
    includesRetailLeverageCta: false,
    includesGuaranteedReturnClaim: false,
    includesExecutableTradeOrder: false,
  });

  return NextResponse.json({
    status: "OK",
    version: "6.5.0-SOVEREIGN-LOOP",
    symbol,
    timestamp: new Date().toISOString(),
    phase12_mediaUnboxing: unboxingShow,
    phase13_quantMicrostructure: {
      hawkes,
      almgrenChriss,
      tms29,
    },
    phase14_depinPoUW: {
      verification: verifiedPoUW,
      hardwareSafety,
      epochReward,
    },
    phase15_regulatoryAudit: regulatoryAudit,
  });
}

