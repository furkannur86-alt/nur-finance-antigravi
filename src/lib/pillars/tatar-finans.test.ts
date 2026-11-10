import { describe, it, expect } from "vitest";
import { convertSpeculativeToQuant } from "./tatar-finans";

describe("Tatar Finans™ (+EV Conversion Engine & IP-2)", () => {
  it("detects negative expected value (-EV) retail bets and computes compound wealth alternative", () => {
    // ₺500 stake, 2.0 odds, but true win probability is only 40% (house edge)
    const result = convertSpeculativeToQuant({
      stakeTry: 500,
      claimedOdds: 2.0,
      estimatedWinProbability: 0.4,
      frequencyPerMonth: 8,
    });

    // EV = (500 * 1 * 0.4) - (500 * 0.6) = 200 - 300 = -100 TL
    expect(result.isPositiveEV).toBe(false);
    expect(result.betExpectedValueTry).toBe(-100);
    expect(result.expectedAnnualLossTry).toBe(100 * 8 * 12); // 9,600 TL/yr
    expect(result.quantCompoundValuesTry[10]).toBeGreaterThan(500_000);
    expect(result.opportunityCostTry).toBeGreaterThan(600_000);
    expect(result.dopamineQuantMessage).toContain("Tatar Finans");
  });

  it("identifies positive expected value (+EV) quant opportunities", () => {
    // ₺1000 stake, 2.5 odds, 50% win probability
    const result = convertSpeculativeToQuant({
      stakeTry: 1000,
      claimedOdds: 2.5,
      estimatedWinProbability: 0.5,
      frequencyPerMonth: 4,
    });

    // EV = (1000 * 1.5 * 0.5) - (1000 * 0.5) = 750 - 500 = +250 TL
    expect(result.isPositiveEV).toBe(true);
    expect(result.betExpectedValueTry).toBe(250);
    expect(result.expectedAnnualLossTry).toBe(0);
    expect(result.dopamineQuantMessage).toContain("+EV");
  });
});

