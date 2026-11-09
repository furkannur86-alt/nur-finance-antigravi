import { describe, it, expect } from "vitest";
import {
  calculateGreeks,
  calculateDealerGEX,
  sviImpliedVol,
  OptionContract,
} from "./options-surface";

describe("Options Surface & Dealer GEX Quantitative Framework", () => {
  it("computes accurate Black-Scholes Greeks for ATM Call and Put", () => {
    const callGreeks = calculateGreeks(100, 100, 30, 0.20, 0.05, 0, "CALL");
    const putGreeks = calculateGreeks(100, 100, 30, 0.20, 0.05, 0, "PUT");

    // ATM Call Delta should be around ~0.52
    expect(callGreeks.delta).toBeGreaterThan(0.48);
    expect(callGreeks.delta).toBeLessThan(0.56);

    // Call Delta - Put Delta should equal exp(-q*T) = ~1.0 (Put-Call Parity)
    expect(callGreeks.delta - putGreeks.delta).toBeCloseTo(1.0, 2);

    // Gamma must be strictly identical and positive
    expect(callGreeks.gamma).toBeGreaterThan(0);
    expect(callGreeks.gamma).toBeCloseTo(putGreeks.gamma, 5);

    // Vega must be positive and identical
    expect(callGreeks.vega).toBeGreaterThan(0);
    expect(callGreeks.vega).toBeCloseTo(putGreeks.vega, 4);

    // Theta must be negative (time decay)
    expect(callGreeks.theta).toBeLessThan(0);
    expect(putGreeks.theta).toBeLessThan(0);
  });

  it("calculates Dealer Net Gamma Exposure and identifies stabilizing vs volatile regime", () => {
    const chain: OptionContract[] = [
      { strike: 95, expiryDays: 30, type: "PUT", openInterest: 500, impliedVol: 0.22 },
      { strike: 100, expiryDays: 30, type: "CALL", openInterest: 1000, impliedVol: 0.20 },
      { strike: 105, expiryDays: 30, type: "CALL", openInterest: 800, impliedVol: 0.19 },
    ];

    const gex = calculateDealerGEX(100, chain);
    expect(gex.spotPrice).toBe(100);
    expect(gex.majorGEXLevels.length).toBe(3);
    expect(gex.callGEX).toBeGreaterThan(0);
    expect(gex.putGEX).toBeLessThan(0);
    expect(gex.maxPainStrike).toBeGreaterThan(0);
  });

  it("computes SVI Implied Volatility across moneyness", () => {
    const params = {
      a: 0.04,
      b: 0.10,
      rho: -0.35, // typical equity skew (negative correlation)
      m: 0.0,
      sigma: 0.10,
    };

    const atmVol = sviImpliedVol(100, 100, 30, params);
    const otmPutVol = sviImpliedVol(100, 90, 30, params); // lower strike
    const otmCallVol = sviImpliedVol(100, 110, 30, params); // higher strike

    expect(atmVol).toBeGreaterThan(0.15);
    // Negative skew means OTM Puts have higher IV than OTM Calls
    expect(otmPutVol).toBeGreaterThan(otmCallVol);
  });
});

