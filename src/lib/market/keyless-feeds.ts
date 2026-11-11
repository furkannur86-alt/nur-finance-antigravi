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

export async function fetchKeylessIndexQuote(
  yahooTicker: string,
  stooqTicker: string,
  name: string
): Promise<{ symbol: string; name: string; close: number; changePct: number; date: string; live: boolean }> {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooTicker)}?range=2d&interval=1d`,
      {
        headers: { "User-Agent": "Mozilla/5.0 NURFinanceTerminal/1.0" },
        signal: AbortSignal.timeout(4000),
      }
    );
    if (res.ok) {
      const payload = (await res.json()) as {
        chart?: {
          result?: Array<{
            meta?: { regularMarketPrice?: number; chartPreviousClose?: number; previousClose?: number };
          }>;
        };
      };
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
