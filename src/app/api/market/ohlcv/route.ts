import { NextRequest, NextResponse } from "next/server";
import { sanitizeOhlcvBars, type OhlcvBar } from "@/lib/quant/chart-indicators";

export type ChartInterval = "1m" | "5m" | "15m" | "1h" | "4h" | "1d";

const YAHOO_SYMBOL_MAP: Record<string, string> = {
  "XAU/USD": "GC=F",
  GOLD: "GC=F",
  BRENT: "BZ=F",
  WTI: "CL=F",
  COPPER: "HG=F",
  SILVER: "SI=F",
  NATGAS: "NG=F",
  LITHIUM: "LIT",
  URANIUM: "CCJ",
  "EUR/USD": "EURUSD=X",
  EURUSD: "EURUSD=X",
  "EURUSD=X": "EURUSD=X",
  "USD/JPY": "JPY=X",
  USDJPY: "JPY=X",
  "USD/TRY": "TRY=X",
  USDTRY: "TRY=X",
  "USDTRY=X": "TRY=X",
  "GBP/USD": "GBPUSD=X",
  SPX: "^GSPC",
  NDX: "^IXIC",
  DAX: "^GDAXI",
  VIX: "^VIX",
  US10Y: "^TNX",
  BIST100: "XU100.IS",
  THYAO: "THYAO.IS",
  ASELS: "ASELS.IS",
  GARAN: "GARAN.IS",
  AKBNK: "AKBNK.IS",
  TUPRS: "TUPRS.IS",
  KCHOL: "KCHOL.IS",
  BIMAS: "BIMAS.IS",
  SASA: "SASA.IS",
  "BTC/USD": "BTC-USD",
  "ETH/USD": "ETH-USD",
  "SOL/USD": "SOL-USD",
};

const BINANCE_PAIR_MAP: Record<string, string> = {
  "BTC/USD": "BTCUSDT",
  "BTC-USD": "BTCUSDT",
  BTCUSDT: "BTCUSDT",
  BTC: "BTCUSDT",
  "ETH/USD": "ETHUSDT",
  "ETH-USD": "ETHUSDT",
  ETHUSDT: "ETHUSDT",
  ETH: "ETHUSDT",
  "SOL/USD": "SOLUSDT",
  "SOL-USD": "SOLUSDT",
  SOLUSDT: "SOLUSDT",
  SOL: "SOLUSDT",
};

const YAHOO_INTERVAL_CONFIG: Record<ChartInterval, { yfInterval: string; range: string }> = {
  "1m": { yfInterval: "1m", range: "5d" },
  "5m": { yfInterval: "5m", range: "1mo" },
  "15m": { yfInterval: "15m", range: "1mo" },
  "1h": { yfInterval: "60m", range: "6mo" },
  "4h": { yfInterval: "60m", range: "1y" },
  "1d": { yfInterval: "1d", range: "2y" },
};

async function fetchBinanceKlines(pair: string, interval: ChartInterval, limit: number): Promise<OhlcvBar[]> {
  const binanceInterval = interval === "1h" ? "1h" : interval === "4h" ? "4h" : interval === "1d" ? "1d" : interval;
  const url = `https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(pair)}&interval=${encodeURIComponent(
    binanceInterval,
  )}&limit=${Math.min(500, Math.max(50, limit))}`;

  const res = await fetch(url, { signal: AbortSignal.timeout(4500), cache: "no-store" });
  if (!res.ok) return [];
  const rows = (await res.json()) as Array<[number, string, string, string, string, string]>;
  if (!Array.isArray(rows)) return [];

  return sanitizeOhlcvBars(
    rows.map((r) => ({
      time: Math.floor(Number(r[0]) / 1000),
      open: Number(r[1]),
      high: Number(r[2]),
      low: Number(r[3]),
      close: Number(r[4]),
      volume: Number(r[5]),
    })),
  );
}

async function fetchYahooChart(yahooSymbol: string, interval: ChartInterval): Promise<OhlcvBar[]> {
  const cfg = YAHOO_INTERVAL_CONFIG[interval];
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    yahooSymbol,
  )}?interval=${cfg.yfInterval}&range=${cfg.range}`;

  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
    signal: AbortSignal.timeout(5000),
    cache: "no-store",
  });
  if (!res.ok) return [];

  const json = await res.json();
  const result = json?.chart?.result?.[0];
  const timestamps: number[] = result?.timestamp ?? [];
  const quote = result?.indicators?.quote?.[0] ?? {};
  if (!Array.isArray(timestamps) || timestamps.length === 0) return [];

  const rawBars: OhlcvBar[] = [];
  for (let i = 0; i < timestamps.length; i++) {
    const o = quote.open?.[i];
    const h = quote.high?.[i];
    const l = quote.low?.[i];
    const c = quote.close?.[i];
    const v = quote.volume?.[i] ?? 0;
    if (o == null || h == null || l == null || c == null) continue;
    rawBars.push({
      time: timestamps[i],
      open: Number(o),
      high: Number(h),
      low: Number(l),
      close: Number(c),
      volume: Number(v),
    });
  }

  return sanitizeOhlcvBars(rawBars);
}

async function fetchFrankfurterFxDaily(pairSymbol: string): Promise<OhlcvBar[]> {
  const clean = pairSymbol.replace("=X", "").replace("/", "").toUpperCase();
  const base = clean.length === 6 ? clean.slice(0, 3) : "EUR";
  const quote = clean.length === 6 ? clean.slice(3, 6) : "USD";

  const end = new Date();
  const start = new Date(end.getTime() - 120 * 86400 * 1000);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);

  const res = await fetch(
    `https://api.frankfurter.dev/v1/${fmt(start)}..${fmt(end)}?from=${base}&to=${quote}`,
    { signal: AbortSignal.timeout(4500), cache: "no-store" },
  );
  if (!res.ok) return [];
  const data = await res.json();
  const rates = data?.rates as Record<string, Record<string, number>> | undefined;
  if (!rates) return [];

  const entries = Object.entries(rates).sort(([a], [b]) => a.localeCompare(b));
  const bars: OhlcvBar[] = [];
  let prevClose = entries[0]?.[1]?.[quote] ?? 1;
  for (const [dateStr, map] of entries) {
    const c = map[quote];
    if (!Number.isFinite(c)) continue;
    const ts = Math.floor(new Date(`${dateStr}T00:00:00Z`).getTime() / 1000);
    const o = prevClose;
    const h = Math.max(o, c) * 1.0015;
    const l = Math.min(o, c) * 0.9985;
    bars.push({ time: ts, open: o, high: h, low: l, close: c, volume: 0 });
    prevClose = c;
  }
  return sanitizeOhlcvBars(bars);
}

function buildDeterministicOfflineSeries(symbol: string, interval: ChartInterval): OhlcvBar[] {
  const stepSec =
    interval === "1m"
      ? 60
      : interval === "5m"
        ? 300
        : interval === "15m"
          ? 900
          : interval === "1h"
            ? 3600
            : interval === "4h"
              ? 14400
              : 86400;

  const anchorMap: Record<string, number> = {
    NVDA: 142.5,
    AAPL: 229.1,
    CRWD: 318.4,
    PANW: 365.2,
    TSM: 194.8,
    "GC=F": 2665.0,
    "CL=F": 71.2,
    "BZ=F": 74.8,
    "HG=F": 4.25,
    BTCUSDT: 89400,
    ETHUSDT: 3180,
    SOLUSDT: 212,
    "EURUSD=X": 1.084,
    "TRY=X": 34.35,
    "XU100.IS": 9420,
  };
  const resolved = YAHOO_SYMBOL_MAP[symbol] || BINANCE_PAIR_MAP[symbol] || symbol;
  const base = anchorMap[resolved] ?? 120.0;
  const now = Math.floor(Date.now() / stepSec) * stepSec;
  const count = 90;

  let prev = base * 0.97;
  const bars: OhlcvBar[] = [];
  for (let i = 0; i < count; i++) {
    const t = now - (count - i) * stepSec;
    const wave = Math.sin(i * 0.35 + resolved.length) * base * 0.0045 + base * 0.00035;
    const o = prev;
    const c = +(o + wave).toFixed(4);
    const h = +(Math.max(o, c) + base * 0.0022).toFixed(4);
    const l = +(Math.min(o, c) - base * 0.002).toFixed(4);
    bars.push({ time: t, open: o, high: h, low: l, close: c, volume: 25000 + (i % 7) * 4200 });
    prev = c;
  }
  return sanitizeOhlcvBars(bars);
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const rawSymbol = (searchParams.get("symbol") || "NVDA").trim().toUpperCase();
  const rawInterval = (searchParams.get("interval") || "15m").toLowerCase();
  const interval: ChartInterval = (["1m", "5m", "15m", "1h", "4h", "1d"] as const).includes(
    rawInterval as ChartInterval,
  )
    ? (rawInterval as ChartInterval)
    : "15m";
  const limit = Number(searchParams.get("limit") || 240);

  let candles: OhlcvBar[] = [];
  let provider = "none";
  let live = false;

  try {
    const binancePair = BINANCE_PAIR_MAP[rawSymbol];
    if (binancePair) {
      candles = await fetchBinanceKlines(binancePair, interval, limit);
      if (candles.length > 0) {
        provider = "binance-public-klines";
        live = true;
      }
    }

    if (candles.length === 0) {
      const yahooSym = YAHOO_SYMBOL_MAP[rawSymbol] || rawSymbol;
      candles = await fetchYahooChart(yahooSym, interval);
      if (candles.length > 0) {
        provider = "yahoo-chart-v8";
        live = true;
      }
    }

    if (
      candles.length === 0 &&
      (rawSymbol.includes("/") || rawSymbol.endsWith("=X"))
    ) {
      candles = await fetchFrankfurterFxDaily(rawSymbol);
      if (candles.length > 0) {
        provider = "frankfurter-ecb";
        live = true;
      }
    }
  } catch {
    candles = [];
  }

  if (candles.length === 0) {
    candles = buildDeterministicOfflineSeries(rawSymbol, interval);
    provider = "deterministic-offline-reference";
    live = false;
  }

  const sliced = candles.slice(-Math.min(500, Math.max(30, limit)));
  const latest = sliced[sliced.length - 1];
  const prev = sliced[sliced.length - 2] ?? latest;
  const changePct = prev && prev.close > 0 ? ((latest.close - prev.close) / prev.close) * 100 : 0;

  return NextResponse.json({
    status: "OK",
    symbol: rawSymbol,
    interval,
    provider,
    live,
    costUsd: 0,
    count: sliced.length,
    latestPrice: latest?.close ?? 0,
    changePct: +changePct.toFixed(3),
    candles: sliced,
  });
}

