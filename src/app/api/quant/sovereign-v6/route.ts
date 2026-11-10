import { NextRequest, NextResponse } from "next/server";
import {
  computeHawkesOrderFlowToxicity,
  computeAlmgrenChrissTrajectory,
  computeTms29InflationAdjustedValuation,
} from "@/lib/quant/hawkes-almgren-tms29";
import {
  computeDeterministicPoUWHash,
  verifyNodePoUWSubmission,
  evaluateThermalAndBatterySafety,
  calculateEpochNurReward,
} from "@/lib/depin/pouw-verifier";
import {
  runAutonomousRegulatoryAudit,
  CANONICAL_MAX_SUPPLY_NUR,
} from "@/lib/compliance/regulatory-audit-sentinel";
import { generateInstantFilingUnboxingShow } from "@/lib/media/google-flow-veo-pipeline";
import {
  getGlobalCentralBankMatrix,
  evaluateCashAndCarryBasis,
} from "@/lib/quant/central-bank-rate-arb";
import {
  computeVpinBulkVolumeToxicity,
  reconstructDarkPoolBlockPrint,
} from "@/lib/quant/vpin-darkpool-engine";
import {
  buildSovereignNssCurve,
  computeBondDurationAndConvexity,
} from "@/lib/quant/nelson-siegel-svensson";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const symbol = (searchParams.get("symbol") || "THYAO").toUpperCase();

  const nowMs = Date.now();
  const hawkes = computeHawkesOrderFlowToxicity({
    eventTimestampsMs: [nowMs - 4200, nowMs - 2800, nowMs - 1400, nowMs - 600],
    nowMs,
    mu: 0.9,
    alpha: 0.42,
    beta: 1.1,
  });

  const almgrenChriss = computeAlmgrenChrissTrajectory({
    totalShares: 120_000,
    horizonSteps: 8,
    riskAversionLambda: 1e-6,
    volatilitySigma: 0.022,
    temporaryImpactEta: 2.5e-6,
  });

  const tms29 = computeTms29InflationAdjustedValuation({
    symbol,
    marketCapTryM: 430_000,
    reportedNetProfitTryM: 112_000,
    monetaryNetPositionGainTryM: 14_500,
  });

  const basePoUWPayload = {
    taskId: `task-llm-70b-${symbol}`,
    nodeAddress: "0x71C9482910482910482910482910482910482910",
    taskType: "NUR_AI_LLM_INFERENCE" as const,
    gflopsContributed: 840,
    layerActivationVector: [0.1245, -0.8421, 1.4022, 0.0319],
    outputDigest: `sha256:out-${symbol}`,
  };
  const proofHash = computeDeterministicPoUWHash(basePoUWPayload);
  const verifiedPoUW = verifyNodePoUWSubmission({
    ...basePoUWPayload,
    submittedProofHash: proofHash,
  });

  const hardwareSafety = evaluateThermalAndBatterySafety({
    gpuTempCelsius: 61,
    onBatteryPower: false,
    batteryLevelPct: 96,
  });

  const epochReward = calculateEpochNurReward({
    epochPoolNur: 50_000,
    nodeGflops: 840,
    nodeUptimeWeight: 0.996,
    networkTotalWeightedGflops: 125_000,
    pouwValid: verifiedPoUW.valid,
  });

  const unboxingShow = generateInstantFilingUnboxingShow(symbol);
  const regulatoryAudit = runAutonomousRegulatoryAudit({
    proposedOrderNotionalUsd: 45_000,
    mintedSupplyNur: CANONICAL_MAX_SUPPLY_NUR,
    c2paManifestPresent: Boolean(unboxingShow.c2paManifestId),
    aiDisclaimerAttached: true,
  });

  const centralBanks = getGlobalCentralBankMatrix();
  const basisScanner = [
    evaluateCashAndCarryBasis({
      instrument: `F_${symbol}0426`,
      venue: "BIST_VIOP",
      spotPrice: 312.5,
      futuresPrice: 329.8,
      daysToExpiry: 42,
      fundingCostAnnualPct: 41.0,
      dividendOrStakingYieldAnnualPct: 2.5,
      roundTripFeeBps: 10,
    }),
    evaluateCashAndCarryBasis({
      instrument: "BTC-CME-JUN26",
      venue: "CME_GLOBEX",
      spotPrice: 94_200,
      futuresPrice: 96_850,
      daysToExpiry: 75,
      fundingCostAnnualPct: 5.1,
      dividendOrStakingYieldAnnualPct: 0,
      roundTripFeeBps: 14,
    }),
  ];

  const vpinToxicity = computeVpinBulkVolumeToxicity([
    { priceChangeDelta: 0.45, bucketVolume: 50_000 },
    { priceChangeDelta: 0.62, bucketVolume: 50_000 },
    { priceChangeDelta: -0.12, bucketVolume: 50_000 },
    { priceChangeDelta: 0.58, bucketVolume: 50_000 },
    { priceChangeDelta: 0.71, bucketVolume: 50_000 },
  ]);

  const darkPoolPrint = reconstructDarkPoolBlockPrint({
    symbol,
    tradePrice: 312.68,
    nbboBid: 312.5,
    nbboAsk: 312.75,
    shareSize: 85_000,
    venue: "BIST_KURUMSAL_OZEL_EMIR",
  });

  const nssCurve = buildSovereignNssCurve({
    curveId: "TR_SOVEREIGN_TL",
    beta0: 28.5,
    beta1: 14.0,
    beta2: -6.5,
    beta3: 3.2,
    lambda1: 1.6,
    lambda2: 4.5,
  });

  const bondConvexity = computeBondDurationAndConvexity({
    notionalUsd: 1_000_000,
    couponRatePct: 32.0,
    yieldToMaturityPct: 34.5,
    maturityYears: 10,
    shockBps: -100,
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
    phase17_macroTaylorAndBasisArb: {
      centralBanks,
      basisScanner,
    },
    phase19_vpinAndDarkPool: {
      vpinToxicity,
      darkPoolPrint,
    },
    phase20_nssYieldCurveAndConvexity: {
      nssCurve,
      bondConvexity,
    },
  });
}
