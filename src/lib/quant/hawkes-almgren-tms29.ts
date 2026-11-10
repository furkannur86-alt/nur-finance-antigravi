/**
 * PHASE 13 — HAWKES ORDER FLOW MICROSTRUCTURE, ALMGREN-CHRISS OPTIMAL EXECUTION
 * & TMS 29 (IAS 29) BORSA İSTANBUL INFLATION-ADJUSTED REAL CASH ALPHA ENGINE
 */

import { getAlphaHyperparameters } from "./alpha-vault";

export interface HawkesOrderFlowResult {
  baselineIntensityMu: number;
  excitationAlpha: number;
  decayBeta: number;
  branchingRatio: number; // n = alpha / beta
  currentIntensityLambda: number;
  regime: "NORMAL_LIQUIDITY" | "INSTITUTIONAL_SWEEP_CLUSTERING" | "CRITICAL_TOXIC_FLOW_FLASH_RISK";
  recommendedExecutionMode: "AGGRESSIVE_TWAP" | "ICEBERG_HIDDEN" | "PASSIVE_LIMIT_ONLY";
}

/**
 * Evaluates the Self-Exciting Hawkes Process:
 * \lambda(t) = \mu + \sum_{t_i < t} \alpha \exp(-\beta (t - t_i))
 */
export function computeHawkesOrderFlowToxicity(params: {
  eventTimestampsMs: number[];
  nowMs: number;
  mu?: number;
  alpha?: number;
  beta?: number;
}): HawkesOrderFlowResult {
  const mu = params.mu ?? 1.2;
  const alpha = params.alpha ?? 0.65;
  const beta = params.beta ?? 1.0;
  const branchingRatio = Number((alpha / beta).toFixed(4));

  let excitationSum = 0;
  for (const ti of params.eventTimestampsMs) {
    if (ti <= params.nowMs) {
      const dtSec = (params.nowMs - ti) / 1000;
      excitationSum += alpha * Math.exp(-beta * dtSec);
    }
  }

  const currentIntensityLambda = Number((mu + excitationSum).toFixed(4));

  let regime: HawkesOrderFlowResult["regime"] = "NORMAL_LIQUIDITY";
  let recommendedExecutionMode: HawkesOrderFlowResult["recommendedExecutionMode"] = "AGGRESSIVE_TWAP";

  const alphaCfg = getAlphaHyperparameters();
  if (branchingRatio >= alphaCfg.hawkesCriticalBranchingRatio || currentIntensityLambda >= alphaCfg.hawkesCriticalIntensityLambda) {
    regime = "CRITICAL_TOXIC_FLOW_FLASH_RISK";
    recommendedExecutionMode = "PASSIVE_LIMIT_ONLY";
  } else if (branchingRatio >= alphaCfg.hawkesSweepBranchingRatio || currentIntensityLambda >= 4.0) {
    regime = "INSTITUTIONAL_SWEEP_CLUSTERING";
    recommendedExecutionMode = "ICEBERG_HIDDEN";
  }

  return {
    baselineIntensityMu: mu,
    excitationAlpha: alpha,
    decayBeta: beta,
    branchingRatio,
    currentIntensityLambda,
    regime,
    recommendedExecutionMode,
  };
}

export interface AlmgrenChrissSlice {
  sliceIndex: number;
  timeStep: number;
  remainingInventory: number;
  tradeSize: number;
  fractionOfTotalPct: number;
}

export interface AlmgrenChrissTrajectoryResult {
  totalShares: number;
  slicesCount: number;
  urgencyKappa: number;
  expectedShortfallBps: number;
  slices: AlmgrenChrissSlice[];
}

/**
 * Closed-form Almgren-Chriss optimal inventory trajectory:
 * x_j = \frac{\sinh(\kappa (T - t_j))}{\sinh(\kappa T)} X_0, \quad \kappa = \sqrt{\frac{\lambda \sigma^2}{\eta}}
 */
export function computeAlmgrenChrissTrajectory(params: {
  totalShares: number;
  horizonSteps: number;
  riskAversionLambda?: number;
  volatilitySigma?: number;
  temporaryImpactEta?: number;
}): AlmgrenChrissTrajectoryResult {
  const X0 = Math.max(1, params.totalShares);
  const N = Math.max(2, Math.min(50, Math.floor(params.horizonSteps)));
  const lambda = params.riskAversionLambda ?? 1e-5;
  const sigma = params.volatilitySigma ?? 0.02;
  const eta = params.temporaryImpactEta ?? 2.5e-6;

  const kappa = Math.max(0.05, Math.sqrt((lambda * sigma * sigma) / eta));
  const T = 1.0;
  const dt = T / N;
  const sinhKT = Math.sinh(kappa * T);

  const inventoryPath: number[] = [];
  for (let j = 0; j <= N; j++) {
    const tj = j * dt;
    const xj = sinhKT > 1e-8 ? (Math.sinh(kappa * (T - tj)) / sinhKT) * X0 : X0 * (1 - j / N);
    inventoryPath.push(xj);
  }

  const slices: AlmgrenChrissSlice[] = [];
  for (let j = 1; j <= N; j++) {
    const prevX = inventoryPath[j - 1];
    const currX = inventoryPath[j];
    const tradeSize = Number(Math.max(0, prevX - currX).toFixed(2));
    slices.push({
      sliceIndex: j,
      timeStep: Number((j * dt).toFixed(3)),
      remainingInventory: Number(currX.toFixed(2)),
      tradeSize,
      fractionOfTotalPct: Number(((tradeSize / X0) * 100).toFixed(2)),
    });
  }

  const expectedShortfallBps = Number((kappa * sigma * 45).toFixed(2));

  return {
    totalShares: X0,
    slicesCount: N,
    urgencyKappa: Number(kappa.toFixed(4)),
    expectedShortfallBps,
    slices,
  };
}

export interface Tms29InflationAdjustedAnalysis {
  symbol: string;
  reportedNetProfitTryM: number;
  monetaryNetPositionGainTryM: number;
  realCashAdjustedProfitTryM: number;
  reportedPeRatio: number;
  realInflationAdjustedPeRatio: number;
  earningsQualityVerdict: "GENUINE_OPERATING_CASH_ALPHA" | "INFLATED_BY_MONETARY_GAINS";
}

/**
 * TMS 29 (IAS 29) Borsa İstanbul Inflation Accounting Real Cash Alpha Model.
 * Strips non-cash monetary net position gains from reported net income to reveal true cash earnings.
 */
export function computeTms29InflationAdjustedValuation(params: {
  symbol: string;
  marketCapTryM: number;
  reportedNetProfitTryM: number;
  monetaryNetPositionGainTryM: number;
  operatingCashFlowAdjustmentTryM?: number;
}): Tms29InflationAdjustedAnalysis {
  const ocfAdj = params.operatingCashFlowAdjustmentTryM ?? 0;
  const realCashProfit = Number(
    (params.reportedNetProfitTryM - params.monetaryNetPositionGainTryM + ocfAdj).toFixed(2)
  );

  const reportedPe =
    params.reportedNetProfitTryM > 0
      ? Number((params.marketCapTryM / params.reportedNetProfitTryM).toFixed(2))
      : 999;

  const realPe =
    realCashProfit > 0 ? Number((params.marketCapTryM / realCashProfit).toFixed(2)) : 999;

  const monetaryShare =
    params.reportedNetProfitTryM > 0
      ? params.monetaryNetPositionGainTryM / params.reportedNetProfitTryM
      : 1;

  const alphaCfg = getAlphaHyperparameters();

  return {
    symbol: params.symbol.toUpperCase(),
    reportedNetProfitTryM: params.reportedNetProfitTryM,
    monetaryNetPositionGainTryM: params.monetaryNetPositionGainTryM,
    realCashAdjustedProfitTryM: realCashProfit,
    reportedPeRatio: reportedPe,
    realInflationAdjustedPeRatio: realPe,
    earningsQualityVerdict:
      monetaryShare > alphaCfg.tms29MonetaryGainQualityThreshold ? "INFLATED_BY_MONETARY_GAINS" : "GENUINE_OPERATING_CASH_ALPHA",
  };
}

