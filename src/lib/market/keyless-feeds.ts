/**
 * NUR FINANCE — KEYLESS LIVE MARKET DATA FEEDS ($0.00 / NO API KEY REQUIRED)
 *
 * Connects 7 zero-registration institutional public APIs for both
 * the NUR Web Terminal and the Phase 0 Bootstrap Shorts Media Pipeline:
 *  - Frankfurter (ECB official FX spot rates)
 *  - ECB SDMX (Eurozone €STR overnight rate)
 *  - World Bank v2 (US / Türkiye / Germany GDP growth)
 *  - Binance Public + CoinCap (real-time crypto prices & 24h change)
 *  - Yahoo Finance Chart v8 + Stooq CSV fallback (S&P 500, DAX 40, BIST 100, Nikkei 225)
 */

import type { MarketQuote } from "@/types";

export interface KeylessFxSnapshot {
  source: "frankfurter-ecb";
  base: string;
  date: string;
  rates: Record<string, number>;
  live: boolean;
}

export interface KeylessCryptoQuote {
  symbol: string;
  priceUsd: number;
  change24hPct: number;
  volume24hUsd?: number;
}

export interface KeylessMacroIndicator {
  id: string;
  label: string;
  value: number;
  unit: string;
  period: string;
  source: string;
  live: boolean;
}

export interface KeylessGlobalPulse {
  timestamp: string;
  fx: KeylessFxSnapshot;
  crypto: KeylessCryptoQuote[];
  indices: Array<{ symbol: string; name: string; close: number; changePct?: number; date: string; live: boolean }>;
  macro: KeylessMacroIndicator[];
  latencyMs: number;
}

const FALLBACK_FX: KeylessFxSnapshot = {
  source: "frankfurter-ecb",
  base: "USD",
  date: new Date().toISOString().slice(0, 10),
  rates: { EUR: 0.924, GBP: 0.785, JPY: 153.4, TRY: 34.35, CHF: 0.878, CNY: 7.18 },
  live: false,
};

const FALLBACK_CRYPTO: KeylessCryptoQuote[] = [
  { symbol: "BTC", priceUsd: 89400, change24hPct: 2.4 },
  { symbol: "ETH", priceUsd: 3180, change24hPct: 1.85 },
  { symbol: "SOL", priceUsd: 212, change24hPct: 4.1 },
];

export async function fetchKeylessFx(base = "USD"): Promise<KeylessFxSnapshot> {
  try {
    const res = await fetch(
      `https://api.frankfurter.app/latest?from=${encodeURIComponent(base)}&to=EUR,GBP,JPY,TRY,CHF,CNY`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (!res.ok) return FALLBACK_FX;
    const data = (await res.json()) as {
      base?: string;
      date?: string;
      rates?: Record<string, number>;
    };
    if (!data.rates || Object.keys(data.rates).length === 0) return FALLBACK_FX;
    return {
      source: "frankfurter-ecb",
      base: data.base || base,
      date: data.date || FALLBACK_FX.date,
      rates: data.rates,
      live: true,
    };
  } catch {
    return FALLBACK_FX;
  }
}

export async function fetchKeylessCrypto(): Promise<{
  quotes: KeylessCryptoQuote[];
  live: boolean;
}> {
  try {
    const symbols = encodeURIComponent(JSON.stringify(["BTCUSDT", "ETHUSDT", "SOLUSDT"]));
    const res = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbols=${symbols}`, {
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const rows = (await res.json()) as Array<{
        symbol: string;
        lastPrice: string;
        priceChangePercent: string;
        quoteVolume: string;
      }>;
      if (Array.isArray(rows) && rows.length > 0) {
        return {
          quotes: rows.map((r) => ({
            symbol: r.symbol.replace(/USDT$/, ""),
            priceUsd: Number(Number(r.lastPrice).toFixed(2)),
            change24hPct: Number(Number(r.priceChangePercent).toFixed(2)),
            volume24hUsd: Math.round(Number(r.quoteVolume || 0)),
          })),
          live: true,
        };
      }
    }
  } catch {
    // Fall through to CoinCap
  }

  try {
    const res = await fetch("https://api.coincap.io/v2/assets?ids=bitcoin,ethereum,solana", {
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const payload = (await res.json()) as {
        data?: Array<{ symbol: string; priceUsd: string; changePercent24Hr: string }>;
      };
      if (Array.isArray(payload.data) && payload.data.length > 0) {
        return {
          quotes: payload.data.map((d) => ({
            symbol: d.symbol,
            priceUsd: Number(Number(d.priceUsd).toFixed(2)),
            change24hPct: Number(Number(d.changePercent24Hr).toFixed(2)),
          })),
          live: true,
        };
      }
    }
  } catch {
    // Fallback below
  }

  return { quotes: FALLBACK_CRYPTO, live: false };
}

export async function fetchStooqIndexClose(
  stooqTicker: string,
  name: string
): Promise<{ symbol: string; name: string; close: number; date: string; live: boolean }> {
  const defaults: Record<string, number> = {
    "^spx": 5985.2,
    "^dax": 19420.5,
    "^nkx": 39180.4,
    "^xu100": 9340.1,
  };
  const fallbackVal = defaults[stooqTicker.toLowerCase()] ?? 1000;
  try {
    const res = await fetch(
      `https://stooq.com/q/l/?s=${encodeURIComponent(stooqTicker)}&f=sd2t2ohlcv&h&e=csv`,
      { signal: AbortSignal.timeout(3500) }
    );
    if (!res.ok) {
      return {
        symbol: stooqTicker,
        name,
        close: fallbackVal,
        date: new Date().toISOString().slice(0, 10),
        live: false,
      };
    }
    const text = await res.text();
    const lines = text.trim().split(/\r?\n/);
    if (lines.length < 2) {
      return {
        symbol: stooqTicker,
        name,
        close: fallbackVal,
        date: new Date().toISOString().slice(0, 10),
        live: false,
      };
    }
    const cols = lines[1].split(",");
    const dateStr = cols[1] || new Date().toISOString().slice(0, 10);
    const closeVal = Number(cols[6]);
    if (!Number.isFinite(closeVal) || closeVal <= 0) {
      return { symbol: stooqTicker, name, close: fallbackVal, date: dateStr, live: false };
    }
    return { symbol: stooqTicker, name, close: closeVal, date: dateStr, live: true };
  } catch {
    return {
      symbol: stooqTicker,
      name,
      close: fallbackVal,
      date: new Date().toISOString().slice(0, 10),
      live: false,
    };
  }
}

const YAHOO_CHART_BASE = "https://query1.finance.yahoo.com/v8/finance/chart";

/**
 * Construct a well-formed Yahoo Finance v8 Chart URL with explicit `/` separator
 * and URL-encoded ticker symbol so special chars (`^GSPC`, `GC=F`, `XU100.IS`) never break.
 */
export function buildYahooChartUrl(
  symbol: string,
  range = "2d",
  interval = "1d"
): string {
  const cleanSymbol = symbol.trim();
  if (!cleanSymbol) {
    throw new Error("Yahoo Finance symbol must not be empty");
  }
  const url = new URL(`${YAHOO_CHART_BASE}/${encodeURIComponent(cleanSymbol)}`);
  url.searchParams.set("range", range);
  url.searchParams.set("interval", interval);
  return url.toString();
}

export interface KeylessHistoricalBar {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface YahooChartResponse {
  chart?: {
    result?: Array<{
      meta?: {
        symbol?: string;
        shortName?: string;
        regularMarketPrice?: number;
        chartPreviousClose?: number;
        previousClose?: number;
        regularMarketDayHigh?: number;
        regularMarketDayLow?: number;
        regularMarketVolume?: number;
      };
      timestamp?: number[];
      indicators?: {
        quote?: Array<{
          open?: Array<number | null>;
          high?: Array<number | null>;
          low?: Array<number | null>;
          close?: Array<number | null>;
          volume?: Array<number | null>;
        }>;
      };
    }>;
  };
}

export async function fetchKeylessIndexQuote(
  yahooTicker: string,
  stooqTicker: string,
  name: string
): Promise<{ symbol: string; name: string; close: number; changePct: number; date: string; live: boolean }> {
  try {
    const res = await fetch(buildYahooChartUrl(yahooTicker, "2d", "1d"), {
      headers: { "User-Agent": "Mozilla/5.0 NURFinanceTerminal/1.0" },
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const payload = (await res.json()) as YahooChartResponse;
      const meta = payload.chart?.result?.[0]?.meta;
      const price = Number(meta?.regularMarketPrice || 0);
      const prev = Number(meta?.chartPreviousClose || meta?.previousClose || 0);
      if (Number.isFinite(price) && price > 0) {
        const changePct = prev > 0 ? Number((((price - prev) / prev) * 100).toFixed(2)) : 0;
        return {
          symbol: yahooTicker,
          name,
          close: Number(price.toFixed(1)),
          changePct,
          date: new Date().toISOString().slice(0, 10),
          live: true,
        };
      }
    }
  } catch {
    // Fall through to Stooq CSV
  }

  const stooq = await fetchStooqIndexClose(stooqTicker, name);
  return { ...stooq, changePct: 0 };
}

/**
 * Fetch spot quotes for multiple symbols via Yahoo Finance Chart v8 (keyless).
 * Avoids the broken `/v8/finance/finance/quote` endpoint while returning full `MarketQuote` objects.
 */
export async function fetchKeylessYahooQuotes(symbols: string[]): Promise<MarketQuote[]> {
  const cleanSymbols = symbols.map((s) => s.trim()).filter(Boolean);
  if (cleanSymbols.length === 0) return [];

  const settled = await Promise.allSettled(
    cleanSymbols.map(async (symbol): Promise<MarketQuote | null> => {
      const res = await fetch(buildYahooChartUrl(symbol, "2d", "1d"), {
        headers: { "User-Agent": "Mozilla/5.0 NURFinanceTerminal/1.0" },
        signal: AbortSignal.timeout(4000),
      });
      if (!res.ok) return null;
      const payload = (await res.json()) as YahooChartResponse;
      const result = payload.chart?.result?.[0];
      const meta = result?.meta;
      const price = Number(meta?.regularMarketPrice || 0);
      if (!Number.isFinite(price) || price <= 0) return null;

      const prevClose = Number(meta?.chartPreviousClose || meta?.previousClose || price);
      const change = Number((price - prevClose).toFixed(4));
      const changePercent = prevClose > 0 ? Number(((change / prevClose) * 100).toFixed(2)) : 0;
      const quoteSeries = result?.indicators?.quote?.[0];
      const lastIdx = (quoteSeries?.close?.length ?? 0) - 1;

      return {
        symbol,
        name: meta?.shortName || symbol,
        price,
        change,
        changePercent,
        previousClose: prevClose,
        open: Number((lastIdx >= 0 ? quoteSeries?.open?.[lastIdx] : undefined) ?? prevClose),
        dayHigh: Number(meta?.regularMarketDayHigh ?? (lastIdx >= 0 ? quoteSeries?.high?.[lastIdx] : undefined) ?? price),
        dayLow: Number(meta?.regularMarketDayLow ?? (lastIdx >= 0 ? quoteSeries?.low?.[lastIdx] : undefined) ?? price),
        volume: Number(meta?.regularMarketVolume ?? (lastIdx >= 0 ? quoteSeries?.volume?.[lastIdx] : undefined) ?? 0),
      };
    })
  );

  return settled
    .filter((r): r is PromiseFulfilledResult<MarketQuote | null> => r.status === "fulfilled")
    .map((r) => r.value)
    .filter((q): q is MarketQuote => q !== null);
}

/**
 * Fetch daily/intraday OHLCV history via Yahoo Finance Chart v8 (keyless).
 */
export async function fetchKeylessYahooHistory(
  symbol: string,
  range = "3mo",
  interval = "1d"
): Promise<KeylessHistoricalBar[]> {
  if (!symbol.trim()) return [];
  try {
    const res = await fetch(buildYahooChartUrl(symbol, range, interval), {
      headers: { "User-Agent": "Mozilla/5.0 NURFinanceTerminal/1.0" },
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return [];
    const payload = (await res.json()) as YahooChartResponse;
    const result = payload.chart?.result?.[0];
    const timestamps = result?.timestamp ?? [];
    const quote = result?.indicators?.quote?.[0] ?? {};
    const bars: KeylessHistoricalBar[] = [];
    for (let i = 0; i < timestamps.length; i++) {
      const ts = timestamps[i];
      const close = quote.close?.[i];
      if (!Number.isFinite(ts) || close == null || !Number.isFinite(close)) continue;
      bars.push({
        date: new Date(ts * 1000).toISOString().split("T")[0],
        open: Number(quote.open?.[i] ?? close),
        high: Number(quote.high?.[i] ?? close),
        low: Number(quote.low?.[i] ?? close),
        close: Number(close),
        volume: Number(quote.volume?.[i] ?? 0),
      });
    }
    return bars;
  } catch {
    return [];
  }
}

export async function fetchWorldBankMacro(): Promise<KeylessMacroIndicator[]> {
  try {
    const res = await fetch(
      "https://api.worldbank.org/v2/country/USA;TUR;DEU/indicator/NY.GDP.MKTP.KD.ZG?format=json&mrnev=1",
      { signal: AbortSignal.timeout(4000) }
    );
    if (res.ok) {
      const payload = (await res.json()) as [
        unknown,
        Array<{ countryiso3code?: string; country?: { value?: string }; value?: number | null; date?: string }>,
      ];
      const rows = Array.isArray(payload?.[1]) ? payload[1] : [];
      const valid = rows.filter((r) => typeof r.value === "number");
      if (valid.length > 0) {
        return valid.map((r) => ({
          id: `WB_GDP_${r.countryiso3code || "GLB"}`,
          label: `${r.country?.value || r.countryiso3code} GDP Growth`,
          value: Number((r.value as number).toFixed(2)),
          unit: "%",
          period: r.date || "Latest",
          source: "worldbank-v2",
          live: true,
        }));
      }
    }
  } catch {
    // Fallback below
  }
  return [
    { id: "WB_GDP_USA", label: "US GDP Growth", value: 2.8, unit: "%", period: "Ref", source: "worldbank-v2", live: false },
    { id: "WB_GDP_TUR", label: "Türkiye GDP Growth", value: 3.2, unit: "%", period: "Ref", source: "worldbank-v2", live: false },
  ];
}

export async function fetchEcbEstrRate(): Promise<KeylessMacroIndicator> {
  try {
    const res = await fetch(
      "https://data-api.ecb.europa.eu/service/data/EST/B.EU000A2X2A25.WT?lastNObservations=1&format=jsondata",
      {
        headers: { Accept: "application/vnd.sdmx.data+json;version=1.0.0" },
        signal: AbortSignal.timeout(4000),
      }
    );
    if (res.ok) {
      const data = (await res.json()) as {
        dataSets?: Array<{
          series?: Record<string, { observations?: Record<string, [number]> }>;
        }>;
      };
      const seriesMap = data.dataSets?.[0]?.series;
      const firstSeries = seriesMap ? Object.values(seriesMap)[0] : undefined;
      const obsValues = firstSeries?.observations ? Object.values(firstSeries.observations) : [];
      const val = obsValues[0]?.[0];
      if (typeof val === "number" && Number.isFinite(val)) {
        return {
          id: "ECB_ESTR",
          label: "ECB Euro Short-Term (€STR)",
          value: Number(val.toFixed(3)),
          unit: "%",
          period: "Latest",
          source: "ecb-sdmx",
          live: true,
        };
      }
    }
  } catch {
    // Fallback below
  }
  return { id: "ECB_ESTR", label: "ECB Euro Short-Term (€STR)", value: 2.4, unit: "%", period: "Ref", source: "ecb-sdmx", live: false };
}

export async function fetchKeylessGlobalPulse(): Promise<KeylessGlobalPulse> {
  const start = Date.now();
  const [fx, cryptoRes, spx, dax, ftse, bist, nkx, gold, oil, wbMacro, ecbEstr] = await Promise.all([
    fetchKeylessFx("USD"),
    fetchKeylessCrypto(),
    fetchKeylessIndexQuote("^GSPC", "^spx", "S&P 500"),
    fetchKeylessIndexQuote("^GDAXI", "^dax", "DAX 40"),
    fetchKeylessIndexQuote("^FTSE", "^ukx", "FTSE 100"),
    fetchKeylessIndexQuote("XU100.IS", "^xu100", "BIST 100"),
    fetchKeylessIndexQuote("^N225", "^nkx", "Nikkei 225"),
    fetchKeylessIndexQuote("GC=F", "xauusd", "Gold"),
    fetchKeylessIndexQuote("CL=F", "cl.f", "WTI Crude"),
    fetchWorldBankMacro(),
    fetchEcbEstrRate(),
  ]);

  return {
    timestamp: new Date().toISOString(),
    fx,
    crypto: cryptoRes.quotes,
    indices: [spx, dax, ftse, bist, nkx, gold, oil],
    macro: [ecbEstr, ...wbMacro],
    latencyMs: Date.now() - start,
  };
}
