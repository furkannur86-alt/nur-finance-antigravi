import { assertServerOnlyModule } from "@/lib/security/serverOnlyGuard";
assertServerOnlyModule("central-bank-rate-arb");

/**
 * NUR Finance Sovereign v6.5 — Phase 17
 * Modified Inertial Taylor-Rule Central Bank Rate-Path Predictor (Fed, ECB, TCMB, BoJ)
 * & Cross-Asset Spot-Futures Cash-and-Carry / FX Covered Interest Parity (CIP) Basis Scanner
 */

export interface CentralBankTaylorInput {
  bankCode: "FED" | "ECB" | "TCMB" | "BOJ";
  currentPolicyRatePct: number;
  marketImpliedRate12mPct: number;
  coreInflationYoYPct: number;
  inflationTargetPct: number;
  neutralRealRateRStarPct: number;
  outputGapPct: number;
  inertiaRho?: number; // smoothing parameter [0, 0.9]
  alphaInflation?: number; // Taylor weight on inflation gap (default 0.5)
  alphaOutputGap?: number; // Taylor weight on output gap (default 0.5)
}

export interface CentralBankTaylorResult {
  bankCode: "FED" | "ECB" | "TCMB" | "BOJ";
  rawTaylorRatePct: number;
  inertialSmoothedRatePct: number;
  currentPolicyRatePct: number;
  marketImpliedRate12mPct: number;
  policyDivergenceBps: number; // smoothedTaylor - marketImplied (in bps)
  stanceSignal: "HAWKISH_SURPRISE_RISK" | "DOVISH_CUT_CYCLE" | "NEUTRAL_EQUILIBRIUM";
  recommendedMacroTrade: string;
}

/**
 * Computes the Modified Inertial Taylor Rule:
 * i*_raw = r* + pi_t + alpha_pi * (pi_t - pi*) + alpha_y * y_gap
 * i*_inertial = rho * i_{t-1} + (1 - rho) * i*_raw
 */
export function computeCentralBankTaylorPath(
  input: CentralBankTaylorInput
): CentralBankTaylorResult {
  const rho = Math.min(0.95, Math.max(0, input.inertiaRho ?? 0.65));
  const alphaPi = input.alphaInflation ?? 0.5;
  const alphaY = input.alphaOutputGap ?? 0.5;

  const inflationGap = input.coreInflationYoYPct - input.inflationTargetPct;
  const rawTaylor =
    input.neutralRealRateRStarPct +
    input.coreInflationYoYPct +
    alphaPi * inflationGap +
    alphaY * input.outputGapPct;

  const inertialRate = rho * input.currentPolicyRatePct + (1 - rho) * rawTaylor;
  const divergenceBps = Math.round((inertialRate - input.marketImpliedRate12mPct) * 100);

  let stanceSignal: CentralBankTaylorResult["stanceSignal"] = "NEUTRAL_EQUILIBRIUM";
  let recommendedMacroTrade = `${input.bankCode} OIS Curve Neutral Carry`;

  if (divergenceBps >= 50) {
    stanceSignal = "HAWKISH_SURPRISE_RISK";
    recommendedMacroTrade = `Pay ${input.bankCode} 1Y1Y OIS Fixed / Short Front-End Duration (+${divergenceBps} bps Taylor Premium)`;
  } else if (divergenceBps <= -50) {
    stanceSignal = "DOVISH_CUT_CYCLE";
    recommendedMacroTrade = `Receive ${input.bankCode} 2Y Swap / Long Duration (${divergenceBps} bps Dovish Gap)`;
  }

  return {
    bankCode: input.bankCode,
    rawTaylorRatePct: Number(rawTaylor.toFixed(2)),
    inertialSmoothedRatePct: Number(inertialRate.toFixed(2)),
    currentPolicyRatePct: Number(input.currentPolicyRatePct.toFixed(2)),
    marketImpliedRate12mPct: Number(input.marketImpliedRate12mPct.toFixed(2)),
    policyDivergenceBps: divergenceBps,
    stanceSignal,
    recommendedMacroTrade,
  };
}

export interface CashAndCarryBasisInput {
  instrument: string;
  venue: "BIST_VIOP" | "CME_GLOBEX" | "BINANCE_INSTITUTIONAL" | "FX_SWAP_G10";
  spotPrice: number;
  futuresPrice: number;
  daysToExpiry: number;
  fundingCostAnnualPct: number;
  dividendOrStakingYieldAnnualPct?: number;
  roundTripFeeBps?: number;
}

export interface CashAndCarryBasisResult {
  instrument: string;
  venue: CashAndCarryBasisInput["venue"];
  rawBasisPct: number;
  impliedAnnualizedYieldPct: number;
  theoreticalFairFuturesPrice: number;
  netArbitrageSpreadAnnualPct: number;
  arbitrageAction:
    | "LONG_SPOT_SHORT_FUTURES_ARB"
    | "REVERSE_CASH_AND_CARRY"
    | "NO_RISK_FREE_ARB";
}

/**
 * Evaluates Spot-Futures Cash-and-Carry Basis Arbitrage net of funding & round-trip fees:
 * F_fair = S_0 * exp((r - q) * T)
 */
export function evaluateCashAndCarryBasis(
  input: CashAndCarryBasisInput
): CashAndCarryBasisResult {
  const T = Math.max(1, input.daysToExpiry) / 365;
  const r = input.fundingCostAnnualPct / 100;
  const q = (input.dividendOrStakingYieldAnnualPct ?? 0) / 100;
  const feePct = (input.roundTripFeeBps ?? 12) / 100;

  const fairFutures = input.spotPrice * Math.exp((r - q) * T);
  const rawBasisPct = ((input.futuresPrice - input.spotPrice) / input.spotPrice) * 100;
  const impliedAnnualYieldPct = (rawBasisPct / (input.daysToExpiry || 1)) * 365;
  const netCarryCostAnnualPct = input.fundingCostAnnualPct - (input.dividendOrStakingYieldAnnualPct ?? 0);
  const netSpreadAnnualPct = impliedAnnualYieldPct - netCarryCostAnnualPct - feePct / T;

  let arbitrageAction: CashAndCarryBasisResult["arbitrageAction"] = "NO_RISK_FREE_ARB";
  if (netSpreadAnnualPct >= 1.5) {
    arbitrageAction = "LONG_SPOT_SHORT_FUTURES_ARB";
  } else if (netSpreadAnnualPct <= -2.0) {
    arbitrageAction = "REVERSE_CASH_AND_CARRY";
  }

  return {
    instrument: input.instrument,
    venue: input.venue,
    rawBasisPct: Number(rawBasisPct.toFixed(3)),
    impliedAnnualizedYieldPct: Number(impliedAnnualYieldPct.toFixed(2)),
    theoreticalFairFuturesPrice: Number(fairFutures.toFixed(4)),
    netArbitrageSpreadAnnualPct: Number(netSpreadAnnualPct.toFixed(2)),
    arbitrageAction,
  };
}

export function getGlobalCentralBankMatrix(): CentralBankTaylorResult[] {
  return [
    computeCentralBankTaylorPath({
      bankCode: "FED",
      currentPolicyRatePct: 4.25,
      marketImpliedRate12mPct: 3.65,
      coreInflationYoYPct: 2.7,
      inflationTargetPct: 2.0,
      neutralRealRateRStarPct: 1.25,
      outputGapPct: 0.4,
      inertiaRho: 0.65,
    }),
    computeCentralBankTaylorPath({
      bankCode: "TCMB",
      currentPolicyRatePct: 42.5,
      marketImpliedRate12mPct: 33.0,
      coreInflationYoYPct: 38.2,
      inflationTargetPct: 21.0,
      neutralRealRateRStarPct: 4.5,
      outputGapPct: -0.8,
      inertiaRho: 0.6,
    }),
    computeCentralBankTaylorPath({
      bankCode: "ECB",
      currentPolicyRatePct: 2.75,
      marketImpliedRate12mPct: 2.15,
      coreInflationYoYPct: 2.3,
      inflationTargetPct: 2.0,
      neutralRealRateRStarPct: 0.75,
      outputGapPct: -0.6,
      inertiaRho: 0.7,
    }),
    computeCentralBankTaylorPath({
      bankCode: "BOJ",
      currentPolicyRatePct: 0.5,
      marketImpliedRate12mPct: 0.85,
      coreInflationYoYPct: 2.6,
      inflationTargetPct: 2.0,
      neutralRealRateRStarPct: 0.25,
      outputGapPct: 0.3,
      inertiaRho: 0.55,
    }),
  ];
}

