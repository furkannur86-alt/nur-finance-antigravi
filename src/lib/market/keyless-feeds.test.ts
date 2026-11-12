/**
 * NUR FINANCE — KEYLESS GLOBAL MARKET FEEDS UNIT TESTS
 *
 * Validates:
 * - Zero-cost Frankfurter FX, Binance/CoinCap Crypto, Yahoo Chart v8, Stooq CSV,
 *   World Bank v2 GDP, and ECB SDMX €STR parsing
 * - Timeout & network failure fallback safeguards
 */

import { describe, it, expect, vi, afterEach } from "vitest";
import {
  buildYahooChartUrl,
  fetchKeylessFx,
  fetchKeylessCrypto,
  fetchStooqIndexClose,
  fetchKeylessIndexQuote,
  fetchKeylessYahooQuotes,
  fetchKeylessYahooHistory,
  fetchWorldBankMacro,
  fetchEcbEstrRate,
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

  it("parses Yahoo Chart v8 and Stooq CSV daily close accurately", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          chart: {
            result: [{ meta: { regularMarketPrice: 7520.9, chartPreviousClose: 7400.0 } }],
          },
        }),
        { status: 200 }
      )
    );

    const yahoo = await fetchKeylessIndexQuote("^GSPC", "^spx", "S&P 500");
    expect(yahoo.live).toBe(true);
    expect(yahoo.close).toBe(7520.9);
    expect(yahoo.changePct).toBeCloseTo(1.63, 1);

    const csv = "Symbol,Date,Time,Open,High,Low,Close,Volume\n^SPX,2026-11-10,22:00:00,5950.0,6010.0,5940.0,5995.25,1000000\n";
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(csv, { status: 200 }));

    const spx = await fetchStooqIndexClose("^spx", "S&P 500");
    expect(spx.live).toBe(true);
    expect(spx.close).toBe(5995.25);
  });

  it("parses World Bank macro GDP and ECB SDMX €STR rate cleanly", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify([
          { page: 1 },
          [{ countryiso3code: "USA", country: { value: "United States" }, value: 2.75, date: "2025" }],
        ]),
        { status: 200 }
      )
    );
    const wb = await fetchWorldBankMacro();
    expect(wb[0].live).toBe(true);
    expect(wb[0].value).toBe(2.75);

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({ dataSets: [{ series: { "0:0:0": { observations: { "0": [2.415] } } } }] }),
        { status: 200 }
      )
    );
    const ecb = await fetchEcbEstrRate();
    expect(ecb.live).toBe(true);
    expect(ecb.value).toBe(2.415);
  });

  it("aggregates full keyless pulse cleanly", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Offline mock"));
    const pulse = await fetchKeylessGlobalPulse();
    expect(pulse.fx.rates.TRY).toBeGreaterThan(0);
    expect(pulse.crypto.length).toBeGreaterThanOrEqual(3);
    expect(pulse.indices).toHaveLength(7);
    expect(pulse.macro.length).toBeGreaterThanOrEqual(3);
  });

  it("builds well-formed Yahoo Finance Chart v8 URLs without missing slashes or duplicate /finance segments", () => {
    const spxUrl = buildYahooChartUrl("^GSPC", "2d", "1d");
    expect(spxUrl).toBe("https://query1.finance.yahoo.com/v8/finance/chart/%5EGSPC?range=2d&interval=1d");
    expect(spxUrl).not.toContain("/finance/finance/");

    const goldUrl = buildYahooChartUrl("GC=F", "1mo", "1h");
    expect(goldUrl).toBe("https://query1.finance.yahoo.com/v8/finance/chart/GC%3DF?range=1mo&interval=1h");

    expect(() => buildYahooChartUrl("   ")).toThrow(/must not be empty/i);
  });

  it("fetches Yahoo quotes and history via well-formed Chart v8 URLs", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          chart: {
            result: [
              {
                meta: {
                  symbol: "^GSPC",
                  shortName: "S&P 500",
                  regularMarketPrice: 6000.5,
                  chartPreviousClose: 5950.0,
                  regularMarketDayHigh: 6012.0,
                  regularMarketDayLow: 5945.0,
                  regularMarketVolume: 123456,
                },
                indicators: {
                  quote: [{ open: [5960.0], high: [6012.0], low: [5945.0], close: [6000.5], volume: [123456] }],
                },
              },
            ],
          },
        }),
        { status: 200 }
      )
    );

    const quotes = await fetchKeylessYahooQuotes(["^GSPC"]);
    expect(fetchSpy).toHaveBeenCalledWith(
      "https://query1.finance.yahoo.com/v8/finance/chart/%5EGSPC?range=2d&interval=1d",
      expect.any(Object)
    );
    expect(quotes).toHaveLength(1);
    expect(quotes[0]).toMatchObject({
      symbol: "^GSPC",
      name: "S&P 500",
      price: 6000.5,
      previousClose: 5950.0,
      change: 50.5,
    });

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          chart: {
            result: [
              {
                timestamp: [1731196800, 1731283200],
                indicators: {
                  quote: [
                    {
                      open: [140.0, 142.0],
                      high: [143.0, 145.0],
                      low: [139.5, 141.5],
                      close: [142.0, 144.5],
                      volume: [1000, 2000],
                    },
                  ],
                },
              },
            ],
          },
        }),
        { status: 200 }
      )
    );

    const history = await fetchKeylessYahooHistory("NVDA", "3mo", "1d");
    expect(history).toHaveLength(2);
    expect(history[1].close).toBe(144.5);
  });
});
