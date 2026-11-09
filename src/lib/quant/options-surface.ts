/**
 * NUR FINANCE — INSTITUTIONAL QUANTITATIVE ENGINE
 * Options Surface & Dealer Gamma Exposure (GEX) Framework:
 * - Black-Scholes-Merton Analytical Model & First/Second/Third-Order Greeks
 *   (Delta, Gamma, Vega, Theta, Rho, Vanna, Charm, Volga)
 * - Dealer Net Gamma Exposure (GEX), Gamma Flip Point & Zero-Gamma Level
 * - Gatheral's SVI (Stochastic Volatility Inspired) Implied Volatility Surface Parametrization
 */

export type OptionType = "CALL" | "PUT";

export interface OptionContract {
  strike: number;
  expiryDays: number;       // Days to expiration (DTE)
  type: OptionType;
  openInterest: number;
  impliedVol?: number;      // e.g. 0.25 (25%)
  price?: number;
}

export interface Greeks {
  price: number;
  delta: number;
  gamma: number;
  vega: number;             // per 1% vol move
  theta: number;            // per 1 day decay
  rho: number;
  vanna: number;            // dDelta / dVol
  charm: number;            // dDelta / dTime (per day)
  volga: number;            // dVega / dVol
}

export interface DealerGEXSummary {
  spotPrice: number;
  netGEXDollars: number;       // Aggregate dollar gamma per 1% move
  callGEX: number;
  putGEX: number;
  gammaRegime: "LONG_GAMMA_STABILIZING" | "SHORT_GAMMA_VOLATILE";
  gammaFlipLevel: number;      // Strike where net GEX crosses 0
  maxPainStrike: number;       // Strike minimizing total option holder payout
  majorGEXLevels: { strike: number; gex: number }[];
}

export interface SVIParameters {
  a: number; // baseline variance
  b: number; // wing angle
  rho: number; // skew / correlation (-1 < rho < 1)
  m: number; // vertex horizontal translation
  sigma: number; // vertex curvature smoothing (> 0)
}

// ─────────────────────────────────────────────────────────────────────────────
// Normal Distribution Math
// ─────────────────────────────────────────────────────────────────────────────

function cdfNormal(x: number): number {
  // Hastings approximation for standard normal cumulative distribution
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x) / Math.SQRT2;

  const t = 1.0 / (1.0 + p * absX);
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-absX * absX);

  return 0.5 * (1.0 + sign * y);
}

function pdfNormal(x: number): number {
  return (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * x * x);
}

// ─────────────────────────────────────────────────────────────────────────────
// Black-Scholes Analytical Greeks
// ─────────────────────────────────────────────────────────────────────────────

export function calculateGreeks(
  spot: number,
  strike: number,
  expiryDays: number,
  vol: number,
  riskFreeRate = 0.04,
  dividendYield = 0.0,
  type: OptionType = "CALL"
): Greeks {
  const T = Math.max(0.001, expiryDays / 365);
  const S = Math.max(0.001, spot);
  const K = Math.max(0.001, strike);
  const v = Math.max(0.001, vol);
  const r = riskFreeRate;
  const q = dividendYield;

  const sqrtT = Math.sqrt(T);
  const d1 = (Math.log(S / K) + (r - q + 0.5 * v * v) * T) / (v * sqrtT);
  const d2 = d1 - v * sqrtT;

  const expQT = Math.exp(-q * T);
  const expRT = Math.exp(-r * T);
  const nd1 = pdfNormal(d1);

  let price = 0;
  let delta = 0;

  if (type === "CALL") {
    price = S * expQT * cdfNormal(d1) - K * expRT * cdfNormal(d2);
    delta = expQT * cdfNormal(d1);
  } else {
    price = K * expRT * cdfNormal(-d2) - S * expQT * cdfNormal(-d1);
    delta = expQT * (cdfNormal(d1) - 1);
  }

  // Gamma is identical for Call and Put
  const gamma = (expQT * nd1) / (S * v * sqrtT);

  // Vega (per 1% move, so / 100)
  const vega = (S * expQT * sqrtT * nd1) / 100;

  // Theta (decay per day, so / 365)
  let thetaYear = 0;
  if (type === "CALL") {
    thetaYear =
      -(S * v * expQT * nd1) / (2 * sqrtT) -
      r * K * expRT * cdfNormal(d2) +
      q * S * expQT * cdfNormal(d1);
  } else {
    thetaYear =
      -(S * v * expQT * nd1) / (2 * sqrtT) +
      r * K * expRT * cdfNormal(-d2) -
      q * S * expQT * cdfNormal(-d1);
  }
  const theta = thetaYear / 365;

  // Rho (per 1% move in interest rate)
  let rho = 0;
  if (type === "CALL") {
    rho = (K * T * expRT * cdfNormal(d2)) / 100;
  } else {
    rho = (-K * T * expRT * cdfNormal(-d2)) / 100;
  }

  // Second-order Greeks: Vanna & Charm
  // Vanna = dDelta / dVol = -exp(-q*T) * nd1 * (d2 / v)
  const vanna = -expQT * nd1 * (d2 / v);

  // Charm = dDelta / dt
  let charmYear = 0;
  if (type === "CALL") {
    charmYear = q * expQT * cdfNormal(d1) - expQT * nd1 * (2 * (r - q) * T - d2 * v * sqrtT) / (2 * T * v * sqrtT);
  } else {
    charmYear = -q * expQT * cdfNormal(-d1) - expQT * nd1 * (2 * (r - q) * T - d2 * v * sqrtT) / (2 * T * v * sqrtT);
  }
  const charm = charmYear / 365;

  // Volga / Vomma = dVega / dVol = Vega * (d1 * d2) / vol
  const volga = (vega * 100 * d1 * d2) / v;

  return {
    price: Math.max(0, price),
    delta,
    gamma,
    vega,
    theta,
    rho,
    vanna,
    charm,
    volga,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Dealer Net Gamma Exposure (GEX) Engine
// ─────────────────────────────────────────────────────────────────────────────

export function calculateDealerGEX(
  spotPrice: number,
  chain: OptionContract[],
  defaultVol = 0.25,
  riskFreeRate = 0.04
): DealerGEXSummary {
  let callGEX = 0;
  let putGEX = 0;
  const strikeGEXMap: Record<number, number> = {};

  // For max pain
  const strikes = Array.from(new Set(chain.map((c) => c.strike))).sort((a, b) => a - b);
  let minPainPayout = Infinity;
  let maxPainStrike = spotPrice;

  for (const s of strikes) {
    let totalPayout = 0;
    for (const c of chain) {
      if (c.type === "CALL" && s > c.strike) {
        totalPayout += (s - c.strike) * c.openInterest * 100;
      } else if (c.type === "PUT" && s < c.strike) {
        totalPayout += (c.strike - s) * c.openInterest * 100;
      }
    }
    if (totalPayout < minPainPayout) {
      minPainPayout = totalPayout;
      maxPainStrike = s;
    }
  }

  for (const contract of chain) {
    const vol = contract.impliedVol || defaultVol;
    const greeks = calculateGreeks(spotPrice, contract.strike, contract.expiryDays, vol, riskFreeRate, 0, contract.type);

    // Dollar gamma per 1% change: Gamma * Spot^2 * 0.01 * 100 * OpenInterest
    // Market maker convention: MM is long calls when public buys -> positive gamma
    // MM is short puts when public buys -> negative gamma
    const dollarGamma = greeks.gamma * spotPrice * spotPrice * 0.01 * contract.openInterest * 100;

    if (contract.type === "CALL") {
      callGEX += dollarGamma;
      strikeGEXMap[contract.strike] = (strikeGEXMap[contract.strike] || 0) + dollarGamma;
    } else {
      putGEX -= dollarGamma; // Dealers short puts -> negative GEX
      strikeGEXMap[contract.strike] = (strikeGEXMap[contract.strike] || 0) - dollarGamma;
    }
  }

  const netGEXDollars = callGEX + putGEX;
  const gammaRegime = netGEXDollars >= 0 ? "LONG_GAMMA_STABILIZING" : "SHORT_GAMMA_VOLATILE";

  // Gamma Flip Point: Find strike where net GEX interpolates through 0
  let gammaFlipLevel = spotPrice;
  const sortedStrikes = Object.keys(strikeGEXMap)
    .map(Number)
    .sort((a, b) => a - b);

  for (let i = 0; i < sortedStrikes.length - 1; i++) {
    const s1 = sortedStrikes[i];
    const s2 = sortedStrikes[i + 1];
    const g1 = strikeGEXMap[s1];
    const g2 = strikeGEXMap[s2];

    if ((g1 <= 0 && g2 >= 0) || (g1 >= 0 && g2 <= 0)) {
      if (Math.abs(g2 - g1) > 1e-6) {
        gammaFlipLevel = s1 + ((0 - g1) / (g2 - g1)) * (s2 - s1);
      } else {
        gammaFlipLevel = (s1 + s2) / 2;
      }
      break;
    }
  }

  const majorGEXLevels = sortedStrikes.map((strike) => ({
    strike,
    gex: Number(strikeGEXMap[strike].toFixed(2)),
  }));

  return {
    spotPrice,
    netGEXDollars: Number(netGEXDollars.toFixed(2)),
    callGEX: Number(callGEX.toFixed(2)),
    putGEX: Number(putGEX.toFixed(2)),
    gammaRegime,
    gammaFlipLevel: Number(gammaFlipLevel.toFixed(2)),
    maxPainStrike,
    majorGEXLevels,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Gatheral SVI (Stochastic Volatility Inspired) Surface
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Computes SVI total implied variance w(k) = a + b * (rho * (k - m) + sqrt((k - m)^2 + sigma^2))
 * k = ln(K / F) is log-moneyness.
 */
export function sviTotalVariance(k: number, params: SVIParameters): number {
  const { a, b, rho, m, sigma } = params;
  const diff = k - m;
  const w = a + b * (rho * diff + Math.sqrt(diff * diff + sigma * sigma));
  return Math.max(1e-6, w);
}

/**
 * Converts SVI total variance to annualized implied volatility sigma(k, T) = sqrt(w(k) / T)
 */
export function sviImpliedVol(
  spot: number,
  strike: number,
  expiryDays: number,
  params: SVIParameters,
  riskFreeRate = 0.04
): number {
  const T = Math.max(0.001, expiryDays / 365);
  const forward = spot * Math.exp(riskFreeRate * T);
  const k = Math.log(strike / forward);
  const totalVariance = sviTotalVariance(k, params);
  return Math.sqrt(totalVariance / T);
}

