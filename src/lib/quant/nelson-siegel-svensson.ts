/**
 * NUR Finance Sovereign v6.5 — Phase 20
 * 6-Parameter Nelson-Siegel-Svensson (NSS) Sovereign Yield Curve & Key-Rate Convexity Engine
 */

export interface NssParameters {
  curveId: "US_TREASURY" | "DE_BUND" | "TR_SOVEREIGN_TL" | "TR_EUROBOND_USD";
  beta0: number; // Long-term asymptotic level (%)
  beta1: number; // Short-term slope component (%)
  beta2: number; // Medium-term curvature hump 1 (%)
  beta3: number; // Second curvature hump 2 (%)
  lambda1: number; // Decay factor 1 (years)
  lambda2: number; // Decay factor 2 (years)
}

export interface NssCurveTenorPoint {
  tenorYears: number;
  tenorLabel: string;
  zeroYieldPct: number;
  instantaneousForwardPct: number;
}

export interface NssYieldCurveSummary {
  curveId: NssParameters["curveId"];
  points: NssCurveTenorPoint[];
  spread2s10sBps: number;
  butterfly2s5s10sBps: number;
  curveRegime: "INVERTED_RECESSION_SIGNAL" | "STEEPENING_EXPANSION" | "FLAT_TRANSITION";
}

/**
 * Evaluates the 6-parameter Nelson-Siegel-Svensson zero-coupon yield y(tau) and instantaneous forward f(tau)
 */
export function evaluateNssYieldAtTenor(params: NssParameters, tauYears: number): {
  zeroYieldPct: number;
  instantaneousForwardPct: number;
} {
  const tau = Math.max(0.05, tauYears);
  const l1 = Math.max(0.1, params.lambda1);
  const l2 = Math.max(0.1, params.lambda2);

  const x1 = tau / l1;
  const x2 = tau / l2;

  const exp1 = Math.exp(-x1);
  const exp2 = Math.exp(-x2);

  const factor1 = (1 - exp1) / x1;
  const factor2 = factor1 - exp1;
  const factor3 = (1 - exp2) / x2 - exp2;

  const zeroYield =
    params.beta0 +
    params.beta1 * factor1 +
    params.beta2 * factor2 +
    params.beta3 * factor3;

  const forwardRate =
    params.beta0 +
    params.beta1 * exp1 +
    params.beta2 * x1 * exp1 +
    params.beta3 * x2 * exp2;

  return {
    zeroYieldPct: Number(zeroYield.toFixed(3)),
    instantaneousForwardPct: Number(forwardRate.toFixed(3)),
  };
}

export function buildSovereignNssCurve(params: NssParameters): NssYieldCurveSummary {
  const tenors = [
    { years: 0.25, label: "3M" },
    { years: 1, label: "1Y" },
    { years: 2, label: "2Y" },
    { years: 5, label: "5Y" },
    { years: 10, label: "10Y" },
    { years: 30, label: "30Y" },
  ];

  const points: NssCurveTenorPoint[] = tenors.map((t) => {
    const res = evaluateNssYieldAtTenor(params, t.years);
    return {
      tenorYears: t.years,
      tenorLabel: t.label,
      zeroYieldPct: res.zeroYieldPct,
      instantaneousForwardPct: res.instantaneousForwardPct,
    };
  });

  const y2 = evaluateNssYieldAtTenor(params, 2).zeroYieldPct;
  const y5 = evaluateNssYieldAtTenor(params, 5).zeroYieldPct;
  const y10 = evaluateNssYieldAtTenor(params, 10).zeroYieldPct;

  const spread2s10sBps = Math.round((y10 - y2) * 100);
  const butterfly2s5s10sBps = Math.round((2 * y5 - y2 - y10) * 100);

  let curveRegime: NssYieldCurveSummary["curveRegime"] = "FLAT_TRANSITION";
  if (spread2s10sBps <= -15) {
    curveRegime = "INVERTED_RECESSION_SIGNAL";
  } else if (spread2s10sBps >= 35) {
    curveRegime = "STEEPENING_EXPANSION";
  }

  return {
    curveId: params.curveId,
    points,
    spread2s10sBps,
    butterfly2s5s10sBps,
    curveRegime,
  };
}

export interface BondDurationConvexityInput {
  notionalUsd: number;
  couponRatePct: number;
  yieldToMaturityPct: number;
  maturityYears: number;
  shockBps: number;
}

export interface BondDurationConvexityResult {
  macaulayDurationYears: number;
  modifiedDurationYears: number;
  convexity: number;
  dv01Usd: number;
  estimatedPriceChangePct: number;
  estimatedPnLUsd: number;
}

/**
 * Computes exact annual-coupon Macaulay Duration, Modified Duration, Convexity, DV01,
 * and 2nd-order Taylor expansion price impact for a sovereign bond.
 */
export function computeBondDurationAndConvexity(
  input: BondDurationConvexityInput
): BondDurationConvexityResult {
  const N = Math.max(1, Math.round(input.maturityYears));
  const c = input.couponRatePct / 100;
  const y = Math.max(0.0001, input.yieldToMaturityPct / 100);

  let pvTotal = 0;
  let weightedTimeSum = 0;
  let convexitySum = 0;

  for (let t = 1; t <= N; t++) {
    const cf = t === N ? 100 * (1 + c) : 100 * c;
    const df = Math.pow(1 + y, -t);
    const pv = cf * df;
    pvTotal += pv;
    weightedTimeSum += t * pv;
    convexitySum += t * (t + 1) * pv;
  }

  const macDuration = weightedTimeSum / pvTotal;
  const modDuration = macDuration / (1 + y);
  const convexity = convexitySum / (pvTotal * Math.pow(1 + y, 2));

  const dy = input.shockBps / 10_000;
  const pctChange = (-modDuration * dy + 0.5 * convexity * dy * dy) * 100;
  const dv01Usd = (input.notionalUsd * modDuration) / 10_000;
  const estimatedPnLUsd = (input.notionalUsd * pctChange) / 100;

  return {
    macaulayDurationYears: Number(macDuration.toFixed(3)),
    modifiedDurationYears: Number(modDuration.toFixed(3)),
    convexity: Number(convexity.toFixed(3)),
    dv01Usd: Number(dv01Usd.toFixed(2)),
    estimatedPriceChangePct: Number(pctChange.toFixed(3)),
    estimatedPnLUsd: Number(estimatedPnLUsd.toFixed(2)),
  };
}

