import { describe, it, expect, vi } from "vitest";
import {
  executeTerminalCommand,
  resolveInstrumentFromArgs,
  getAllAutocompleteCodes,
} from "./command-executor";
import { parseAndChoreograph } from "./omni-engine";

describe("Unified Live Terminal Command Executor", () => {
  it("resolves Bloomberg Yellow-Key and Reuters RIC symbols identically", () => {
    const bbgUs = resolveInstrumentFromArgs(["AAPL", "US", "Equity"]);
    const ricUs = resolveInstrumentFromArgs(["AAPL.O"]);
    expect(bbgUs.displaySymbol).toBe("AAPL");
    expect(ricUs.displaySymbol).toBe("AAPL");
    expect(bbgUs.apiSymbol).toBe("AAPL");
    expect(ricUs.apiSymbol).toBe("AAPL");

    const bbgTr = resolveInstrumentFromArgs(["THYAO", "TI", "Equity"]);
    const ricTr = resolveInstrumentFromArgs(["THYAO.IS"]);
    expect(bbgTr.displaySymbol).toBe("THYAO");
    expect(ricTr.displaySymbol).toBe("THYAO");
    expect(bbgTr.apiSymbol).toBe("THYAO.IS");
    expect(ricTr.apiSymbol).toBe("THYAO.IS");

    const ricFx = resolveInstrumentFromArgs(["EUR="]);
    expect(ricFx.apiSymbol).toBe("EURUSD=X");

    const ricVix = resolveInstrumentFromArgs([".VIX"]);
    expect(ricVix.apiSymbol).toBe("^VIX");
  });

  it("executes QT against live /api/market-data without fake random quotes", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        source: "live",
        provider: "yahoo-chart-v8",
        data: [
          {
            symbol: "AAPL",
            name: "Apple Inc.",
            price: 229.45,
            change: 2.15,
            changePercent: 0.95,
            open: 227.5,
            dayHigh: 230.1,
            dayLow: 226.9,
            volume: 41200000,
          },
        ],
      }),
    });

    const setActiveSymbol = vi.fn();
    const res = await executeTerminalCommand("QT AAPL.O", {
      activeSymbol: "NVDA",
      selectedBrain: "NUR-Flash",
      orders: [],
      positions: [],
      executeOmniCommand: (raw) => parseAndChoreograph(raw, "NUR-Flash", "NVDA", "terminal"),
      setActiveSymbol,
      fetcher: mockFetch as unknown as typeof fetch,
    });

    expect(mockFetch).toHaveBeenCalledWith(
      "/api/market-data?type=quotes&symbols=AAPL",
      undefined
    );
    expect(setActiveSymbol).toHaveBeenCalledWith("AAPL");
    expect(res.resolvedSymbol).toBe("AAPL");
    expect(res.lines.some((l) => l.text.includes("229.45"))).toBe(true);
    expect(res.lines.some((l) => l.text.includes("LIVE:yahoo-chart-v8"))).toBe(true);
  });

  it("reads live OMS orders and positions from Zustand context", async () => {
    const res = await executeTerminalCommand("OMS", {
      activeSymbol: "NVDA",
      selectedBrain: "NUR-Flash",
      orders: [
        {
          id: "o1",
          symbol: "NVDA",
          side: "BUY",
          type: "LIMIT",
          quantity: 10,
          filledQuantity: 10,
          price: 120,
          timeInForce: "GTC",
          status: "FILLED",
          createdAt: "",
          updatedAt: "",
          slippageEstimated: 0,
          feeEstimated: 0,
        },
      ],
      positions: [
        {
          symbol: "NVDA",
          side: "LONG",
          quantity: 10,
          avgEntryPrice: 120,
          currentPrice: 125,
          unrealizedPnl: 50,
          unrealizedPnlPercent: 4.17,
          realizedPnl: 0,
          marginUsed: 1200,
          liquidationPrice: 80,
          kellySizeSuggested: 10,
          atrStopSuggested: 115,
        },
      ],
      executeOmniCommand: (raw) => parseAndChoreograph(raw, "NUR-Flash", "NVDA", "terminal"),
    });

    expect(res.lines.some((l) => l.text.includes("Filled: 1"))).toBe(true);
    expect(res.lines.some((l) => l.text.includes("+$50.00"))).toBe(true);
  });

  it("exposes unified CLI + Bloomberg + Reuters autocomplete codes", () => {
    const codes = getAllAutocompleteCodes();
    expect(codes).toContain("QT");
    expect(codes).toContain("CURVE");
    expect(codes).toContain("GP");
    expect(codes).toContain("CHART");
    expect(codes).toContain("OVME");
    expect(codes).toContain("OPTCHAIN");
    expect(codes).toContain("POLY");
    expect(codes).toContain("COT");
    expect(codes).toContain("TGA");
    expect(codes).toContain("FIGI");
    expect(codes).toContain("EDGAR");
  });

  it("routes POLY, FIGI, and EDGAR commands to live $0 institutional APIs", async () => {
    const mockFetch = vi.fn().mockImplementation(async (url: string) => {
      if (url.includes("/api/symbology/openfigi")) {
        return {
          ok: true,
          json: async () => ({
            idType: "TICKER",
            matches: [{ figi: "BBG000B9XRY4", exchCode: "US", marketSector: "Equity", name: "APPLE INC" }],
          }),
        };
      }
      if (url.includes("/api/sec/edgar")) {
        return {
          ok: true,
          json: async () => ({
            cik: "0000320193",
            companyName: "Apple Inc.",
            filings: [{ form: "10-K", filingDate: "2026-10-31", description: "Annual Report" }],
          }),
        };
      }
      return {
        ok: true,
        json: async () => ({
          predictionMarkets: [{ title: "Fed rate cut in Q1?", probabilityPct: 64.5, volume24hUsd: 2_400_000 }],
        }),
      };
    });

    const ctx = {
      activeSymbol: "AAPL",
      selectedBrain: "NUR-Flash" as const,
      orders: [],
      positions: [],
      executeOmniCommand: (raw: string) => parseAndChoreograph(raw, "NUR-Flash", "AAPL", "terminal"),
      fetcher: mockFetch as unknown as typeof fetch,
    };

    const figiRes = await executeTerminalCommand("FIGI AAPL", ctx);
    expect(figiRes.lines.some((l) => l.text.includes("BBG000B9XRY4"))).toBe(true);

    const edgarRes = await executeTerminalCommand("EDGAR AAPL.O", ctx);
    expect(edgarRes.lines.some((l) => l.text.includes("0000320193"))).toBe(true);

    const polyRes = await executeTerminalCommand("POLY", ctx);
    expect(polyRes.lines.some((l) => l.text.includes("64.5%"))).toBe(true);
  });
});
