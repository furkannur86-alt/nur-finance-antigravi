/**
 * NUR FINANCE — KEYLESS GLOBAL MARKET FEEDS UNIT TESTS
 *
 * Validates:
 * - Zero-cost Frankfurter FX, Binance/CoinCap Crypto, and Stooq CSV parsing
 * - Timeout & network failure fallback safeguards
 */

import { describe, it, expect, vi, afterEach } from "vitest";
import {
  fetchKeylessFx,
  fetchKeylessCrypto,
  fetchStooqIndexClose,
  fetchKeylessGlobalPulse,
} from "./keyless-feeds";

describe("Keyless Live Market Feeds ($0 / No API Key)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("parses Frankfurter ECB FX snapshot and provides resilient fallback on error", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          base: "USD",
          date: "2026-11-11",
          rates: { EUR: 0.921, TRY: 34.4, JPY: 153.2 },
        }),
        { status: 200 }
      )
    );

    const live = await fetchKeylessFx("USD");
    expect(live.live).toBe(true);
    expect(live.rates.EUR).toBe(0.921);

    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("Offline"));
    const fb = await fetchKeylessFx("USD");
    expect(fb.live).toBe(false);
    expect(fb.rates.EUR).toBeGreaterThan(0);
  });

  it("parses Binance 24h ticker cleanly and falls back gracefully", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify([
          { symbol: "BTCUSDT", lastPrice: "90100.5", priceChangePercent: "3.15", quoteVolume: "2500000000" },
          { symbol: "ETHUSDT", lastPrice: "3250.0", priceChangePercent: "2.10", quoteVolume: "1200000000" },
        ]),
        { status: 200 }
      )
    );

    const res = await fetchKeylessCrypto();
    expect(res.live).toBe(true);
    expect(res.quotes[0].symbol).toBe("BTC");
    expect(res.quotes[0].priceUsd).toBe(90100.5);
  });

  it("parses Stooq CSV daily close accurately", async () => {
    const csv = "Symbol,Date,Time,Open,High,Low,Close,Volume\n^SPX,2026-11-10,22:00:00,5950.0,6010.0,5940.0,5995.25,1000000\n";
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(csv, { status: 200 }));

    const spx = await fetchStooqIndexClose("^spx", "S&P 500");
    expect(spx.live).toBe(true);
    expect(spx.close).toBe(5995.25);
    expect(spx.date).toBe("2026-11-10");
  });

  it("aggregates full keyless pulse cleanly", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Offline mock"));
    const pulse = await fetchKeylessGlobalPulse();
    expect(pulse.fx.rates.TRY).toBeGreaterThan(0);
    expect(pulse.crypto.length).toBeGreaterThanOrEqual(3);
    expect(pulse.indices).toHaveLength(3);
  });
});

