import { assertServerOnlyModule } from "@/lib/security/serverOnlyGuard";
assertServerOnlyModule("vpin-darkpool-engine");

/**
 * NUR Finance Sovereign v6.5 — Phase 19
 * Easley, López de Prado & O'Hara Bulk Volume Classification (BVC) & VPIN Toxicity Engine
 * + Off-Exchange Dark Pool / BIST Institutional Block-Print Reconstructor
 */

export interface VolumeBucketInput {
  priceChangeDelta: number;
  bucketVolume: number;
}

export interface VpinCalculationResult {
  vpinScore: number; // [0, 1]
  bucketCount: number;
  averageBuyRatio: number;
  informedFlowRegime:
    | "BENIGN_RETAIL_FLOW"
    | "ELEVATED_INFORMED_ACCUMULATION"
    | "CRITICAL_PREDATORY_TOXICITY";
  marketMakerAction: string;
}

/**
 * Standard normal CDF approximation (Abramowitz & Stegun 26.2.17)
 */
function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp((-z * z) / 2);
  const prob =
    d *
    t *
    (0.31938153 +
      t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + 1.330274429 * t))));
  return z >= 0 ? 1 - prob : prob;
}

/**
 * Computes Volume-Synchronized Probability of Informed Trading (VPIN) via Bulk Volume Classification:
 * V_tau^B = V_tau * Phi(Delta P_tau / sigma_{Delta P})
 * V_tau^S = V_tau - V_tau^B
 * VPIN = sum(|V_tau^B - V_tau^S|) / (n * V)
 */
export function computeVpinBulkVolumeToxicity(
  buckets: VolumeBucketInput[],
  sigmaDeltaP?: number
): VpinCalculationResult {
  if (!buckets || buckets.length === 0) {
    return {
      vpinScore: 0,
      bucketCount: 0,
      averageBuyRatio: 0.5,
      informedFlowRegime: "BENIGN_RETAIL_FLOW",
      marketMakerAction: "Provide normal two-sided liquidity",
    };
  }

  const deltas = buckets.map((b) => b.priceChangeDelta);
  const meanDelta = deltas.reduce((a, b) => a + b, 0) / deltas.length;
  const variance =
    deltas.reduce((acc, d) => acc + Math.pow(d - meanDelta, 2), 0) /
    Math.max(1, deltas.length - 1);
  const sigma = Math.max(1e-6, sigmaDeltaP ?? Math.sqrt(variance));

  let totalImbalance = 0;
  let totalVolume = 0;
  let totalBuyVolume = 0;

  for (const b of buckets) {
    const vol = Math.max(1, b.bucketVolume);
    const z = b.priceChangeDelta / sigma;
    const buyProb = normalCdf(z);
    const vBuy = vol * buyProb;
    const vSell = vol * (1 - buyProb);
    totalImbalance += Math.abs(vBuy - vSell);
    totalVolume += vol;
    totalBuyVolume += vBuy;
  }

  const vpin = totalVolume > 0 ? totalImbalance / totalVolume : 0;
  const avgBuyRatio = totalVolume > 0 ? totalBuyVolume / totalVolume : 0.5;

  let informedFlowRegime: VpinCalculationResult["informedFlowRegime"] = "BENIGN_RETAIL_FLOW";
  let marketMakerAction = "Standard quote width; balanced institutional/retail flow.";

  if (vpin >= 0.55) {
    informedFlowRegime = "CRITICAL_PREDATORY_TOXICITY";
    marketMakerAction =
      "WIDEN SPREADS / PULL PASSIVE QUOTES — High probability of informed institutional sweep.";
  } else if (vpin >= 0.35) {
    informedFlowRegime = "ELEVATED_INFORMED_ACCUMULATION";
    marketMakerAction =
      "Skew inventory in direction of BVC imbalance; reduce passive size by 40%.";
  }

  return {
    vpinScore: Number(vpin.toFixed(4)),
    bucketCount: buckets.length,
    averageBuyRatio: Number(avgBuyRatio.toFixed(4)),
    informedFlowRegime,
    marketMakerAction,
  };
}

export interface DarkPoolPrintInput {
  symbol: string;
  tradePrice: number;
  nbboBid: number;
  nbboAsk: number;
  shareSize: number;
  venue: "FINRA_TRF_ATS" | "BIST_KURUMSAL_OZEL_EMIR" | "LSE_TURQUOISE_DARK";
}

export interface DarkPoolReconstructionResult {
  symbol: string;
  venue: DarkPoolPrintInput["venue"];
  inferredSide: "INSTITUTIONAL_DARK_BUY" | "INSTITUTIONAL_DARK_SELL" | "MIDPOINT_CROSS_NEUTRAL";
  notionalValue: number;
  priceLocationInSpread: number; // 0 = at Bid, 0.5 = Midpoint, 1 = at Ask
  confidencePct: number;
}

/**
 * Reconstructs institutional direction from Dark Pool / off-exchange prints using
 * modified Lee-Ready & sub-penny spread location relative to NBBO.
 */
export function reconstructDarkPoolBlockPrint(
  input: DarkPoolPrintInput
): DarkPoolReconstructionResult {
  const spread = Math.max(1e-4, input.nbboAsk - input.nbboBid);
  const rawLoc = (input.tradePrice - input.nbboBid) / spread;
  const loc = Math.max(0, Math.min(1, rawLoc));

  let inferredSide: DarkPoolReconstructionResult["inferredSide"] = "MIDPOINT_CROSS_NEUTRAL";
  let confidence = 65;

  if (loc >= 0.54) {
    inferredSide = "INSTITUTIONAL_DARK_BUY";
    confidence = Math.min(99, Math.round(55 + (loc - 0.5) * 88));
  } else if (loc <= 0.46) {
    inferredSide = "INSTITUTIONAL_DARK_SELL";
    confidence = Math.min(99, Math.round(55 + (0.5 - loc) * 88));
  }

  return {
    symbol: input.symbol,
    venue: input.venue,
    inferredSide,
    notionalValue: Number((input.tradePrice * input.shareSize).toFixed(2)),
    priceLocationInSpread: Number(loc.toFixed(4)),
    confidencePct: confidence,
  };
}

