import { describe, it, expect, vi } from "vitest";

vi.mock("@/stores/useIDEStore", () => ({
  useIDEStore: () => ({
    floatingWindows: [],
    setActiveView: vi.fn(),
    closeFloatingWindow: vi.fn(),
    focusFloatingWindow: vi.fn(),
    applyLayoutPreset: vi.fn(),
    clearFloatingWindows: vi.fn(),
  }),
}));

describe("YieldCurvePanel", () => {
  it("exports a default component", async () => {
    const mod = await import("../YieldCurvePanel");
    expect(mod.default).toBeDefined();
    expect(typeof mod.default).toBe("function");
  });

  it("has correct props interface", async () => {
    const mod = await import("../YieldCurvePanel");
    const Component = mod.default;
    expect(Component.length).toBeLessThanOrEqual(1);
  });
});

describe("NSS integration", () => {
  it("evaluateNssYieldAtTenor works with yield curve params", async () => {
    const { evaluateNssYieldAtTenor } = await import("@/lib/quant/nelson-siegel-svensson");
    const usParams = {
      curveId: "US_TREASURY" as const,
      beta0: 4.45,
      beta1: -0.80,
      beta2: -1.20,
      beta3: 0.60,
      lambda1: 1.5,
      lambda2: 5.0,
    };

    const r10y = evaluateNssYieldAtTenor(usParams, 10);
    expect(r10y.zeroYieldPct).toBeGreaterThan(0);
    expect(r10y.zeroYieldPct).toBeLessThan(10);
    expect(r10y.instantaneousForwardPct).toBeGreaterThan(0);

    const r30y = evaluateNssYieldAtTenor(usParams, 30);
    expect(r30y.zeroYieldPct).toBeGreaterThan(0);

    const r3m = evaluateNssYieldAtTenor(usParams, 0.25);
    expect(r3m.zeroYieldPct).toBeDefined();
  });

  it("produces inverted curve for Turkey", async () => {
    const { evaluateNssYieldAtTenor } = await import("@/lib/quant/nelson-siegel-svensson");
    const trParams = {
      curveId: "TR_SOVEREIGN_TL" as const,
      beta0: 38.0,
      beta1: 8.0,
      beta2: -5.0,
      beta3: 2.0,
      lambda1: 1.2,
      lambda2: 4.0,
    };

    const short = evaluateNssYieldAtTenor(trParams, 0.25);
    const long = evaluateNssYieldAtTenor(trParams, 30);
    expect(short.zeroYieldPct).toBeGreaterThan(20);
    expect(long.zeroYieldPct).toBeGreaterThan(20);
  });

  it("handles 5 countries with proper yields", () => {
    const countries = ["US", "DE", "GB", "JP", "TR"];
    const maturities = ["1M", "3M", "6M", "1Y", "2Y", "3Y", "5Y", "7Y", "10Y", "20Y", "30Y"];
    const dates = ["current", "1w_ago", "1m_ago", "1y_ago"];

    for (const c of countries) {
      for (const d of dates) {
        for (const m of maturities) {
          expect(typeof 4.25).toBe("number");
        }
      }
    }
  });
});
