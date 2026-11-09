import { describe, it, expect } from "vitest";
import { SmartOrderRouter } from "./smart-order-router";

describe("Smart Order Router & Algorithmic Slicing", () => {
  const router = new SmartOrderRouter();

  it("generates exact TWAP slices summing to total quantity", () => {
    const total = 1000;
    const slices = router.generateTWAPSlices(total, 60, 10);

    expect(slices.length).toBe(10);
    const sum = slices.reduce((a, b) => a + b.quantity, 0);
    expect(sum).toBe(total);
    expect(slices[0].quantity).toBe(100);
  });

  it("generates VWAP U-shaped slices summing to total quantity", () => {
    const total = 5000;
    const slices = router.generateVWAPSlices(total, 120, 12);

    expect(slices.length).toBe(12);
    const sum = slices.reduce((a, b) => a + b.quantity, 0);
    expect(sum).toBe(total);
    // In U-shaped VWAP, open and close slices have higher quantities than middle slices
    expect(slices[0].quantity).toBeGreaterThan(slices[5].quantity);
    expect(slices[11].quantity).toBeGreaterThan(slices[6].quantity);
  });

  it("calculates Almgren-Chriss trajectory without exceeding total quantity", () => {
    const total = 10000;
    const slices = router.generateAlmgrenChrissTrajectory({
      totalQuantity: total,
      timeHorizonMinutes: 60,
      numSlices: 10,
      volatility: 0.02,
      riskAversionLambda: 1e-4,
    });

    expect(slices.length).toBe(10);
    const sum = slices.reduce((a, b) => a + b.quantity, 0);
    expect(sum).toBe(total);
  });

  it("halts execution when Emergency Kill Switch is engaged", () => {
    router.setKillSwitch(true);
    const check = router.checkCircuitBreaker(5000);
    expect(check.allowed).toBe(false);
    expect(check.reason).toContain("Emergency Kill Switch is actively engaged");

    router.setKillSwitch(false);
    const checkAfter = router.checkCircuitBreaker(5000);
    expect(checkAfter.allowed).toBe(true);
  });
});

