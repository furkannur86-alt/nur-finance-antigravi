import { describe, it, expect } from "vitest";
import {
  OPEN_SOURCE_MEDIA_ENGINES,
  buildGoogleFlowIngredientLock,
  generateInstantFilingUnboxingShow,
} from "../media/google-flow-veo-pipeline";
import {
  computeHawkesOrderFlowToxicity,
  computeAlmgrenChrissTrajectory,
  computeTms29InflationAdjustedValuation,
} from "./hawkes-almgren-tms29";
import {
  computeDeterministicPoUWHash,
  verifyNodePoUWSubmission,
  evaluateThermalAndBatterySafety,
  calculateEpochNurReward,
} from "../depin/pouw-verifier";
import {
  runAutonomousRegulatoryAudit,
  CANONICAL_MAX_SUPPLY_NUR,
} from "../compliance/regulatory-audit-sentinel";
import {
  computeCentralBankTaylorPath,
  evaluateCashAndCarryBasis,
  getGlobalCentralBankMatrix,
} from "./central-bank-rate-arb";
import {
  computeVpinBulkVolumeToxicity,
  reconstructDarkPoolBlockPrint,
} from "./vpin-darkpool-engine";
import {
  buildSovereignNssCurve,
  computeBondDurationAndConvexity,
} from "./nelson-siegel-svensson";
import {
  LIVE_OSINT_DATABASE,
  LIVE_MILITARY_FLIGHT_TRACKS,
  ACTIVE_CYBER_ATTACK_ARCS,
  ORBITAL_SATELLITE_FLEET,
  ACTIVE_136_MILITARY_UNITS,
  TACTICAL_FRONTLINES,
} from "../geo/orbitalIntelligenceFeeds";
import { STRATEGIC_CHOKEPOINTS } from "../geo/maritime-ais";

describe("Phases 12-17 Sovereign Media v6.5, Hawkes/Almgren/TMS29 Quant, DePIN PoUW, Regulatory Sentinel & Taylor/Basis Arb", () => {
  it("Phase 12: enforces Google Flow 3-Ingredient consistency lock (including Umay Nur zero-decollete rule) and generates 12s live SEC/KAP unboxing shows", () => {
    const umayLock = buildGoogleFlowIngredientLock("host-umay-nur");
    expect(umayLock.anchorName).toBe("Umay Nur");
    expect(umayLock.ingredient1Identity.eyeColorHex).toBe("#00C853");
    expect(umayLock.ingredient2WardrobeAndHorology.strictZeroDecollete).toBe(true);
    expect(umayLock.ingredient2WardrobeAndHorology.strictZeroMiniSkirt).toBe(true);
    expect(umayLock.veo31Config.aspectRatios).toEqual(["16:9", "9:16"]);

    expect(OPEN_SOURCE_MEDIA_ENGINES.length).toBeGreaterThanOrEqual(6);
    expect(OPEN_SOURCE_MEDIA_ENGINES.every((e) => e.cloudCostUsd === 0)).toBe(true);

    const unboxing = generateInstantFilingUnboxingShow("THYAO");
    expect(unboxing.symbol).toBe("THYAO");
    expect(unboxing.filingSource).toBe("KAP_PUBLIC_DISCLOSURE");
    expect(unboxing.leadAnchor).toBe("Umay Nur");
    expect(unboxing.c2paManifestId).toContain("c2pa:nur-media-v6.5:THYAO");
  });

  it("Phase 13: computes Hawkes order flow toxicity, Almgren-Chriss optimal execution slices, and TMS 29 BIST inflation-adjusted P/E", () => {
    const now = 100_000;
    const hawkesNormal = computeHawkesOrderFlowToxicity({
      eventTimestampsMs: [95_000, 98_000],
      nowMs: now,
      mu: 1.0,
      alpha: 0.3,
      beta: 1.0,
    });
    expect(hawkesNormal.regime).toBe("NORMAL_LIQUIDITY");

    const hawkesToxic = computeHawkesOrderFlowToxicity({
      eventTimestampsMs: [99_800, 99_850, 99_900, 99_950, 99_980],
      nowMs: now,
      mu: 1.2,
      alpha: 0.9,
      beta: 1.0,
    });
    expect(hawkesToxic.regime).toBe("CRITICAL_TOXIC_FLOW_FLASH_RISK");
    expect(hawkesToxic.recommendedExecutionMode).toBe("PASSIVE_LIMIT_ONLY");

    const trajectory = computeAlmgrenChrissTrajectory({
      totalShares: 10_000,
      horizonSteps: 5,
    });
    expect(trajectory.slices).toHaveLength(5);
    const sumShares = trajectory.slices.reduce((acc, s) => acc + s.tradeSize, 0);
    expect(Math.round(sumShares)).toBe(10_000);

    const tms29Clean = computeTms29InflationAdjustedValuation({
      symbol: "THYAO",
      marketCapTryM: 430_000,
      reportedNetProfitTryM: 110_000,
      monetaryNetPositionGainTryM: 15_000,
    });
    expect(tms29Clean.earningsQualityVerdict).toBe("GENUINE_OPERATING_CASH_ALPHA");
  });

  it("Phase 14: verifies DePIN PoUW activation hashes and enforces 72C thermal and 40% battery safety guards", () => {
    const basePayload = {
      taskId: "task-llm-70b-001",
      nodeAddress: "0x1234567890abcdef1234567890abcdef12345678",
      taskType: "NUR_AI_LLM_INFERENCE" as const,
      gflopsContributed: 420,
      layerActivationVector: [0.1245, -0.8421, 1.4022, 0.0319],
      outputDigest: "sha256:out-9981",
    };
    const proof = computeDeterministicPoUWHash(basePayload);
    const ver = verifyNodePoUWSubmission({ ...basePayload, submittedProofHash: proof });
    expect(ver.valid).toBe(true);
    expect(ver.creditedGflops).toBe(420);

    const hotCheck = evaluateThermalAndBatterySafety({
      gpuTempCelsius: 74,
      onBatteryPower: false,
      batteryLevelPct: 100,
    });
    expect(hotCheck.allowedToCompute).toBe(false);
    expect(hotCheck.status).toBe("PAUSED_THERMAL_OR_BATTERY_GUARD");

    const reward = calculateEpochNurReward({
      epochPoolNur: 1000,
      nodeGflops: 500,
      nodeUptimeWeight: 1.0,
      networkTotalWeightedGflops: 10_000,
      pouwValid: true,
    });
    expect(reward).toBe(50);
  });

  it("Phase 15: validates BaFin §32 KWG, MiFID II, MiCA 54,751,113 NUR cap, EU AI Act Art. 50 C2PA 2.1, and SPK 7518 compliance", () => {
    const report = runAutonomousRegulatoryAudit({
      proposedOrderNotionalUsd: 45_000,
      mintedSupplyNur: CANONICAL_MAX_SUPPLY_NUR,
      c2paManifestPresent: true,
      aiDisclaimerAttached: true,
    });
    expect(report.allCompliant).toBe(true);
    expect(report.checks).toHaveLength(5);
  });

  it("Phase 17: computes Fed/TCMB/ECB/BoJ Inertial Taylor Rule policy divergence and VIOP/CME Cash-and-Carry Basis Arbitrage", () => {
    const matrix = getGlobalCentralBankMatrix();
    expect(matrix).toHaveLength(4);
    const tcmb = computeCentralBankTaylorPath({
      bankCode: "TCMB",
      currentPolicyRatePct: 42.5,
      marketImpliedRate12mPct: 33.0,
      coreInflationYoYPct: 38.2,
      inflationTargetPct: 21.0,
      neutralRealRateRStarPct: 4.5,
      outputGapPct: -0.8,
      inertiaRho: 0.6,
    });
    expect(tcmb.stanceSignal).toBe("HAWKISH_SURPRISE_RISK");
    expect(tcmb.policyDivergenceBps).toBeGreaterThan(500);

    const arb = evaluateCashAndCarryBasis({
      instrument: "F_THYAO0426",
      venue: "BIST_VIOP",
      spotPrice: 300,
      futuresPrice: 325,
      daysToExpiry: 45,
      fundingCostAnnualPct: 40,
      dividendOrStakingYieldAnnualPct: 2,
      roundTripFeeBps: 10,
    });
    expect(arb.arbitrageAction).toBe("LONG_SPOT_SHORT_FUTURES_ARB");
    expect(arb.netArbitrageSpreadAnnualPct).toBeGreaterThan(15);
  });

  it("Phase 19: computes Easley-Lopez de Prado-O'Hara BVC VPIN toxicity and reconstructs Dark Pool institutional block prints", () => {
    const vpin = computeVpinBulkVolumeToxicity([
      { priceChangeDelta: 1.2, bucketVolume: 50_000 },
      { priceChangeDelta: 1.5, bucketVolume: 50_000 },
      { priceChangeDelta: 1.1, bucketVolume: 50_000 },
      { priceChangeDelta: 1.4, bucketVolume: 50_000 },
    ]);
    expect(vpin.vpinScore).toBeGreaterThan(0.55);
    expect(vpin.informedFlowRegime).toBe("CRITICAL_PREDATORY_TOXICITY");

    const dp = reconstructDarkPoolBlockPrint({
      symbol: "THYAO",
      tradePrice: 312.72,
      nbboBid: 312.5,
      nbboAsk: 312.75,
      shareSize: 100_000,
      venue: "BIST_KURUMSAL_OZEL_EMIR",
    });
    expect(dp.inferredSide).toBe("INSTITUTIONAL_DARK_BUY");
    expect(dp.confidencePct).toBeGreaterThan(80);
  });

  it("Phase 20: computes 6-parameter Nelson-Siegel-Svensson sovereign yield curve and bond duration/convexity shock PnL", () => {
    const nss = buildSovereignNssCurve({
      curveId: "US_TREASURY",
      beta0: 4.5,
      beta1: -0.8,
      beta2: 0.4,
      beta3: 0.2,
      lambda1: 1.5,
      lambda2: 4.0,
    });
    expect(nss.points).toHaveLength(6);
    expect(nss.spread2s10sBps).toBeGreaterThan(20);

    const bond = computeBondDurationAndConvexity({
      notionalUsd: 1_000_000,
      couponRatePct: 4.5,
      yieldToMaturityPct: 4.5,
      maturityYears: 10,
      shockBps: -100,
    });
    expect(bond.modifiedDurationYears).toBeGreaterThan(7);
    expect(bond.estimatedPnLUsd).toBeGreaterThan(70_000);
  });

  it("Phase 22: restores 3D NUR Earth orbital satellite fleet (Sentinel-1A SAR, WorldView-3, Suomi-NPP FIRMS, GOKTURK-2, ICEYE), cyber arcs, SIGINT flights, and 6 maritime chokepoints", () => {
    expect(ORBITAL_SATELLITE_FLEET).toHaveLength(5);
    expect(LIVE_OSINT_DATABASE.length).toBeGreaterThanOrEqual(5);
    expect(LIVE_MILITARY_FLIGHT_TRACKS.length).toBeGreaterThanOrEqual(4);
    expect(ACTIVE_CYBER_ATTACK_ARCS.length).toBeGreaterThanOrEqual(4);
    expect(ACTIVE_136_MILITARY_UNITS.length).toBeGreaterThanOrEqual(4);
    expect(TACTICAL_FRONTLINES.length).toBeGreaterThanOrEqual(3);
    expect(STRATEGIC_CHOKEPOINTS).toHaveLength(6);
  });
});

