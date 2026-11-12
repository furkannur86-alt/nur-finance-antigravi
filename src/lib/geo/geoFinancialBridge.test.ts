import { describe, it, expect } from "vitest";
import {
  buildGeoFinancialSignals,
  filterGeoSignalsByCategory,
  getNextAutoDirectorSignal,
  normalizeSignalTicker,
} from "./geoFinancialBridge";

describe("Geo-Financial Bridge & Auto-Director Engine", () => {
  it("normalizes Yahoo/local tickers to unified OHLCV route symbols", () => {
    expect(normalizeSignalTicker("BZ=F (Brent)")).toBe("BRENT");
    expect(normalizeSignalTicker("GC=F (Gold)")).toBe("XAU/USD");
    expect(normalizeSignalTicker("THYAO.IS")).toBe("THYAO");
  });

  it("produces signals across every asset category without investment advice fields", () => {
    const signals = buildGeoFinancialSignals(1700000000);
    expect(signals.length).toBeGreaterThanOrEqual(10);

    for (const cat of ["EQUITIES", "COMMODITIES", "CRYPTO", "FX_RATES", "CYBER"] as const) {
      const filtered = filterGeoSignalsByCategory(signals, cat);
      expect(filtered.length).toBeGreaterThanOrEqual(1);
      for (const item of filtered) {
        expect(["TYPICALLY_UP", "TYPICALLY_DOWN", "VOLATILE"]).toContain(item.historicalCorrelation);
        expect("expectedDirection" in item).toBe(false);
      }
    }
  });

  it("rotates cleanly through Auto-Director queue and wraps around", () => {
    const signals = filterGeoSignalsByCategory(buildGeoFinancialSignals(1700000000), "CYBER");
    const first = getNextAutoDirectorSignal(signals, null);
    expect(first?.id).toBe(signals[0].id);

    const last = signals[signals.length - 1];
    const wrapped = getNextAutoDirectorSignal(signals, last.id);
    expect(wrapped?.id).toBe(signals[0].id);
  });
});

