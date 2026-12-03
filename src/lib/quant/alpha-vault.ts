import { assertServerOnlyModule } from "@/lib/security/serverOnlyGuard";
assertServerOnlyModule("alpha-vault");

/**
 * NUR FINANCE — PROPRIETARY ALPHA VAULT & IP OPSEC CONFIG LOADER
 *
 * Implements Section 4.1 IP OPSEC:
 * Prevents proprietary alpha hyperparameters from being hardcoded or leaked into open documentation.
 * Resolves thresholds dynamically from HashiCorp Vault / .env.alpha / process.env with secure defaults.
 */

export interface AlphaHyperparameters {
  // Hawkes Order Flow Toxicity Limits
  hawkesCriticalBranchingRatio: number;
  hawkesCriticalIntensityLambda: number;
  hawkesSweepBranchingRatio: number;

  // Volatility Circuit Breakers
  vixCircuitBreakerThreshold: number;
  vixOrderSizeReductionFactor: number;

  // NAV Risk Limits (§32 KWG Pre-Trade Risk Guard)
  maxNavOrderRiskPct: number;
  maxAdvLiquidityPct: number;
  fatFingerPriceDeviationPct: number;

  // Continuous Kelly & Shrinkage Caps
  kellyMaxLeverageCap: number;
  ledoitWolfShrinkageFloor: number;

  // TMS 29 / IAS 29 Inflation Accounting Quality Threshold
  tms29MonetaryGainQualityThreshold: number;
}

export function getAlphaHyperparameters(): AlphaHyperparameters {
  return {
    hawkesCriticalBranchingRatio: Number(process.env.ALPHA_HAWKES_CRITICAL_BRANCHING || "0.85"),
    hawkesCriticalIntensityLambda: Number(process.env.ALPHA_HAWKES_CRITICAL_INTENSITY || "8.0"),
    hawkesSweepBranchingRatio: Number(process.env.ALPHA_HAWKES_SWEEP_BRANCHING || "0.50"),

    vixCircuitBreakerThreshold: Number(process.env.ALPHA_VIX_CIRCUIT_BREAKER || "30.0"),
    vixOrderSizeReductionFactor: Number(process.env.ALPHA_VIX_REDUCTION_FACTOR || "0.50"),

    maxNavOrderRiskPct: Number(process.env.ALPHA_MAX_NAV_ORDER_PCT || "0.05"),
    maxAdvLiquidityPct: Number(process.env.ALPHA_MAX_ADV_LIQUIDITY_PCT || "0.02"),
    fatFingerPriceDeviationPct: Number(process.env.ALPHA_FAT_FINGER_DEVIATION_PCT || "0.03"),

    kellyMaxLeverageCap: Number(process.env.ALPHA_KELLY_MAX_LEVERAGE || "1.5"),
    ledoitWolfShrinkageFloor: Number(process.env.ALPHA_LW_SHRINKAGE_FLOOR || "0.05"),

    tms29MonetaryGainQualityThreshold: Number(process.env.ALPHA_TMS29_MONETARY_THRESHOLD || "0.45"),
  };
}

