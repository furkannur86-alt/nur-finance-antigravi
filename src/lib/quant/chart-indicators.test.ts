import { describe, expect, it } from "vitest";
import {
  calculateATR,
  calculateBollingerBands,
  calculateEMA,
  calculateMACD,
  calculateOBV,
  calculateRSI,
  calculateSMA,
  calculateStochastic,
  calculateVWAP,
  sanitizeOhlcvBars,
  type OhlcvBar,
} from "./chart-indicators";

function buildSeries(closes: number[]): OhlcvBar[] {
  return closes.map((close, idx) => ({
    time: 1700000000 + idx * 3600,
    open: close - 0.5,
    high: close + 1.2,
    low: close - 1.1,
    close,
    volume: 1000 + idx * 50,
  }));
}

describe("chart-indicators quantitative engine", () => {
  it("computes true exponential moving average (not plain SMA)", () => {
    const bars = buildSeries([10, 11, 12, 13, 14, 20, 22]);
    const sma = calculateSMA(bars, 5);
    const ema = calculateEMA(bars, 5);

    expect(ema.length).toBe(3);
    // Initial EMA equals SMA(5) = 12
    expect(ema[0].value).toBeCloseTo(12, 4);
    // k = 2 / 6 = 0.3333; next EMA = 20 * (1/3) + 12 * (2/3) = 14.6667 != SMA(14)
    expect(ema[1].value).toBeCloseTo(14.666667, 4);
    expect(sma[1].value).toBeCloseTo(14, 4);
  });

  it("computes Wilder RSI bounded between 0 and 100 with proper directional response", () => {
    const upBars = buildSeries(Array.from({ length: 25 }, (_, i) => 100 + i * 2));
    const downBars = buildSeries(Array.from({ length: 25 }, (_, i) => 200 - i * 2));

    const rsiUp = calculateRSI(upBars, 14);
    const rsiDown = calculateRSI(downBars, 14);

    expect(rsiUp.at(-1)?.value).toBe(100);
    expect(rsiDown.at(-1)?.value).toBe(0);

    const mixed = buildSeries([
      100, 102, 101, 103, 102, 104, 103, 105, 104, 106, 105, 107, 108, 107, 109, 108, 110, 109,
    ]);
    const rsiMix = calculateRSI(mixed, 14);
    expect(rsiMix.length).toBe(4);
    expect(rsiMix[0].value).toBeGreaterThan(55);
    expect(rsiMix[0].value).toBeLessThan(85);
  });

  it("computes MACD, Bollinger Bands, ATR, VWAP, OBV, and Stochastic cleanly", () => {
    const bars = buildSeries(Array.from({ length: 60 }, (_, i) => 100 + Math.sin(i / 4) * 5 + i * 0.4));
    const macd = calculateMACD(bars);
    const bb = calculateBollingerBands(bars, 20, 2);
    const atr = calculateATR(bars, 14);
    const vwap = calculateVWAP(bars);
    const obv = calculateOBV(bars);
    const stoch = calculateStochastic(bars, 14, 3);

    expect(macd.length).toBeGreaterThan(20);
    expect(bb.length).toBe(41);
    expect(bb[0].upper).toBeGreaterThan(bb[0].middle);
    expect(bb[0].middle).toBeGreaterThan(bb[0].lower);
    expect(atr.length).toBe(46);
    expect(atr[0].value).toBeGreaterThan(0);
    expect(vwap.length).toBe(60);
    expect(obv.length).toBe(60);
    expect(stoch.length).toBeGreaterThan(40);
    expect(stoch[0].k).toBeGreaterThanOrEqual(0);
    expect(stoch[0].k).toBeLessThanOrEqual(100);
  });

  it("sanitizes duplicate/unsorted timestamps monotonically for lightweight-charts", () => {
    const dirty: OhlcvBar[] = [
      { time: 1700000200, open: 10, high: 11, low: 9, close: 10.5, volume: 100 },
      { time: 1700000100, open: 9, high: 9.5, low: 8.5, close: 9.2, volume: 50 },
      { time: 1700000100, open: 9.1, high: 10, low: 9, close: 9.8, volume: 80 },
      { time: Number.NaN, open: 1, high: 1, low: 1, close: 1, volume: 0 },
    ];
    const clean = sanitizeOhlcvBars(dirty);
    expect(clean.length).toBe(2);
    expect(clean[0].time).toBe(1700000100);
    expect(clean[0].close).toBe(9.8);
    expect(clean[1].time).toBe(1700000200);
  });
});

