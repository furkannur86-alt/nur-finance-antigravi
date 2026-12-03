import { assertServerOnlyModule } from "@/lib/security/serverOnlyGuard";
assertServerOnlyModule("iasam-regime");

/**
 * NUR FINANCE — BAYESIAN IASAM MACRO REGIME TRANSITION ENGINE
 *
 * Implements Section 4.2 of Master Bible v5.0:
 * Based on Hamilton (1989) Markov-switching state space and Ang-Bekaert (2002) regime shifts.
 * Synthesizes Growth (Z_G), Inflation (Z_pi), Net Liquidity (L_net), and Volatility (VIX)
 * to compute Bayesian regime posteriors, transition probabilities, and institutional asset tilts.
 */

export type MacroRegimeId =
  | "GOLDILOCKS_EXPANSION"
  | "REFLATIONARY_BOOM"
  | "STAGFLATION_CRISIS"
  | "DEFLATIONARY_RECESSION";

export interface MacroIndicatorInput {
  growthScoreZ: number;       // Z_G: e.g. +1.2 (Above-trend growth) or -1.5 (Recessionary)
  inflationScoreZ: number;    // Z_pi: e.g. +1.8 (High inflation surprise) or -0.8 (Disinflation)
  netLiquidityScore?: number; // L_net: Central bank balance sheet delta (e.g. +0.5 to -0.5)
  volatilityVix?: number;     // e.g. 16 (calm) to 38 (panic)
}

export interface AssetClassTilt {
  assetClass: "EQUITIES" | "COMMODITIES" | "GOLD_SAFE_HAVEN" | "LONG_TREASURIES" | "CASH_T_BILLS";
  tilt: "OVERWEIGHT" | "NEUTRAL" | "UNDERWEIGHT";
  weightAdjustmentBps: number; // e.g. +500 bps (+5%)
  rationale: string;
}

export interface BayesianIasamResult {
  activeRegime: MacroRegimeId;
  activeRegimeLabel: string;
  regimeProbabilities: Record<MacroRegimeId, number>;
  regimeConfidenceScore: number; // [0, 1]
  transitionMatrix: Record<MacroRegimeId, Record<MacroRegimeId, number>>;
  recommendedAssetTilts: AssetClassTilt[];
  kellyLeverageDampener: number; // [0.25, 1.0] multiplier for portfolio Kelly allocation
}

/**
 * Standard Gaussian PDF for likelihood evaluation:
 * f(x | mu, sigma) = (1 / (sigma * sqrt(2 * pi))) * exp(-0.5 * ((x - mu) / sigma)^2)
 */
function gaussianPdf(x: number, mean: number, std: number): number {
  const normX = (x - mean) / Math.max(0.1, std);
  return (1 / (std * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * normX * normX);
}

/**
 * Evaluates Bayesian Macro Regime Posteriors P(S_t = k | Z_G, Z_pi, L_net, VIX)
 */
export function evaluateBayesianIasamRegime(input: MacroIndicatorInput): BayesianIasamResult {
  const zG = Math.max(-4, Math.min(4, input.growthScoreZ));
  const zPi = Math.max(-4, Math.min(4, input.inflationScoreZ));
  const netLiq = input.netLiquidityScore ?? 0.0;
  const vix = input.volatilityVix ?? 18.0;

  // 1. Regime Centroid Archetypes [Mean_G, Mean_Pi]
  const centroids: Record<MacroRegimeId, { meanG: number; meanPi: number; basePrior: number }> = {
    GOLDILOCKS_EXPANSION: { meanG: 1.5, meanPi: -0.5, basePrior: 0.35 },
    REFLATIONARY_BOOM: { meanG: 1.2, meanPi: 1.5, basePrior: 0.25 },
    STAGFLATION_CRISIS: { meanG: -1.2, meanPi: 1.6, basePrior: 0.15 },
    DEFLATIONARY_RECESSION: { meanG: -1.6, meanPi: -1.2, basePrior: 0.25 },
  };

  // 2. Compute Likelihoods
  const std = 1.0;
  const rawPosteriors: Record<MacroRegimeId, number> = {
    GOLDILOCKS_EXPANSION: 0,
    REFLATIONARY_BOOM: 0,
    STAGFLATION_CRISIS: 0,
    DEFLATIONARY_RECESSION: 0,
  };

  let totalLikelihood = 0;
  (Object.keys(centroids) as MacroRegimeId[]).forEach((regime) => {
    const c = centroids[regime];
    const likG = gaussianPdf(zG, c.meanG, std);
    const likPi = gaussianPdf(zPi, c.meanPi, std);
    let post = c.basePrior * likG * likPi;

    // VIX and Liquidity modifier
    if (regime === "STAGFLATION_CRISIS" || regime === "DEFLATIONARY_RECESSION") {
      if (vix > 28) post *= 1.45;
      if (netLiq < -0.2) post *= 1.25;
    } else {
      if (vix < 20) post *= 1.25;
      if (netLiq > 0.2) post *= 1.35;
    }

    rawPosteriors[regime] = post;
    totalLikelihood += post;
  });

  // 3. Normalize probabilities
  const regimeProbabilities: Record<MacroRegimeId, number> = {
    GOLDILOCKS_EXPANSION: 0,
    REFLATIONARY_BOOM: 0,
    STAGFLATION_CRISIS: 0,
    DEFLATIONARY_RECESSION: 0,
  };

  let maxProb = -1;
  let activeRegime: MacroRegimeId = "GOLDILOCKS_EXPANSION";

  for (const regime of (Object.keys(rawPosteriors) as MacroRegimeId[])) {
    const p = totalLikelihood > 0 ? Number((rawPosteriors[regime] / totalLikelihood).toFixed(4)) : 0.25;
    regimeProbabilities[regime] = p;
    if (p > maxProb) {
      maxProb = p;
      activeRegime = regime;
    }
  }

  // 4. Regime Confidence Score [0, 1] (separation between top 2 probabilities)
  const sortedProbs = Object.values(regimeProbabilities).sort((a, b) => b - a);
  const confidence = Number(Math.min(1.0, Math.max(0.1, (sortedProbs[0] - sortedProbs[1]) * 1.8)).toFixed(3));

  // 5. Construct Markov Transition Matrix P(S_{t+1} | S_t)
  const regimeIds: MacroRegimeId[] = [
    "GOLDILOCKS_EXPANSION",
    "REFLATIONARY_BOOM",
    "STAGFLATION_CRISIS",
    "DEFLATIONARY_RECESSION",
  ];

  const transitionMatrix: Record<MacroRegimeId, Record<MacroRegimeId, number>> = {
    GOLDILOCKS_EXPANSION: { GOLDILOCKS_EXPANSION: 0.82, REFLATIONARY_BOOM: 0.12, STAGFLATION_CRISIS: 0.02, DEFLATIONARY_RECESSION: 0.04 },
    REFLATIONARY_BOOM: { GOLDILOCKS_EXPANSION: 0.10, REFLATIONARY_BOOM: 0.76, STAGFLATION_CRISIS: 0.11, DEFLATIONARY_RECESSION: 0.03 },
    STAGFLATION_CRISIS: { GOLDILOCKS_EXPANSION: 0.03, REFLATIONARY_BOOM: 0.09, STAGFLATION_CRISIS: 0.72, DEFLATIONARY_RECESSION: 0.16 },
    DEFLATIONARY_RECESSION: { GOLDILOCKS_EXPANSION: 0.22, REFLATIONARY_BOOM: 0.04, STAGFLATION_CRISIS: 0.06, DEFLATIONARY_RECESSION: 0.68 },
  };

  // 6. Institutional Asset Tilts & Kelly Dampening
  let recommendedAssetTilts: AssetClassTilt[] = [];
  let kellyDampener = 1.0;
  let activeRegimeLabel = "";

  switch (activeRegime) {
    case "GOLDILOCKS_EXPANSION":
      activeRegimeLabel = "Goldilocks Büyüme (Yüksek Büyüme, Düşük Enflasyon)";
      kellyDampener = 1.0; // Full fractional Kelly allowed
      recommendedAssetTilts = [
        { assetClass: "EQUITIES", tilt: "OVERWEIGHT", weightAdjustmentBps: 800, rationale: "Sağlam marjlar ve büyüme ivmesi hisse primini destekler." },
        { assetClass: "LONG_TREASURIES", tilt: "NEUTRAL", weightAdjustmentBps: 0, rationale: "Düşük faiz oynaklığı." },
        { assetClass: "GOLD_SAFE_HAVEN", tilt: "UNDERWEIGHT", weightAdjustmentBps: -400, rationale: "Düşük kuyruk riski güvenli liman talebini azaltır." },
      ];
      break;

    case "REFLATIONARY_BOOM":
      activeRegimeLabel = "Reflasyonel Canlanma (Yüksek Büyüme, Yüksek Enflasyon)";
      kellyDampener = 0.85;
      recommendedAssetTilts = [
        { assetClass: "COMMODITIES", tilt: "OVERWEIGHT", weightAdjustmentBps: 1000, rationale: "Emtia ve enerji enflasyon şoklarına karşı en güçlü korumadır." },
        { assetClass: "EQUITIES", tilt: "NEUTRAL", weightAdjustmentBps: 200, rationale: "Fiyatlama gücüne sahip şirketler seçilmelidir." },
        { assetClass: "LONG_TREASURIES", tilt: "UNDERWEIGHT", weightAdjustmentBps: -800, rationale: "Yükselen faizler uzun vadeli tahvilleri baskılar." },
      ];
      break;

    case "STAGFLATION_CRISIS":
      activeRegimeLabel = "Stagflasyon Krizi (Düşük Büyüme, Yüksek Enflasyon)";
      kellyDampener = 0.45; // Halve Kelly exposure
      recommendedAssetTilts = [
        { assetClass: "GOLD_SAFE_HAVEN", tilt: "OVERWEIGHT", weightAdjustmentBps: 1200, rationale: "Stagflasyonda altın negatif reel faizlerden güç alır." },
        { assetClass: "CASH_T_BILLS", tilt: "OVERWEIGHT", weightAdjustmentBps: 800, rationale: "Yüksek kısa vadeli faiz getirisi ve likidite kalkanı." },
        { assetClass: "EQUITIES", tilt: "UNDERWEIGHT", weightAdjustmentBps: -1000, rationale: "Kâr sıkışması ve çarpan daralması riski." },
      ];
      break;

    case "DEFLATIONARY_RECESSION":
      activeRegimeLabel = "Deflasyonel Durgunluk (Düşük Büyüme, Düşük Enflasyon)";
      kellyDampener = 0.50;
      recommendedAssetTilts = [
        { assetClass: "LONG_TREASURIES", tilt: "OVERWEIGHT", weightAdjustmentBps: 1200, rationale: "Faiz indirim döngüsünde tahvil sermaye kazancı sağlar." },
        { assetClass: "GOLD_SAFE_HAVEN", tilt: "OVERWEIGHT", weightAdjustmentBps: 600, rationale: "Kredi riski ve iflas dalgalarına karşı kalkan." },
        { assetClass: "COMMODITIES", tilt: "UNDERWEIGHT", weightAdjustmentBps: -1000, rationale: "Talep çöküşü hammadde fiyatlarını aşağı çeker." },
      ];
      break;
  }

  return {
    activeRegime,
    activeRegimeLabel,
    regimeProbabilities,
    regimeConfidenceScore: confidence,
    transitionMatrix,
    recommendedAssetTilts,
    kellyLeverageDampener: Number((kellyDampener * Math.min(1.0, 0.5 + confidence * 0.5)).toFixed(2)),
  };
}

