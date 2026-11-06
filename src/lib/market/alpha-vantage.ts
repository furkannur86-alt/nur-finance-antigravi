/**
 * Alpha Vantage client.
 * Free tier: 25 requests/day, 5 requests/minute — cache aggressively.
 *
 * All functions silently return an empty / safe value when the API key is
 * missing or Alpha Vantage returns a rate-limit "Note". Routes stay 200.
 */

const BASE = "https://www.alphavantage.co/query";

function key(): string {
  return process.env.ALPHA_VANTAGE_API_KEY || "";
}

interface AVResponse {
  Note?: string;
  Information?: string;
  "Error Message"?: string;
  [k: string]: unknown;
}

async function call<T = AVResponse>(params: Record<string, string>, revalidateSec = 60): Promise<T | null> {
  const k = key();
  if (!k) return null;
  const url = `${BASE}?${new URLSearchParams({ ...params, apikey: k }).toString()}`;
  try {
    const r = await fetch(url, { next: { revalidate: revalidateSec } });
    if (!r.ok) return null;
    const data = await r.json() as AVResponse;
    if (data.Note || data.Information || data["Error Message"]) return null;
    return data as T;
  } catch {
    return null;
  }
}

export interface AVQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  previousClose: number;
}

export async function fetchQuote(symbol: string): Promise<AVQuote | null> {
  const d = await call<{ "Global Quote"?: Record<string, string> }>(
    { function: "GLOBAL_QUOTE", symbol },
    60
  );
  const q = d?.["Global Quote"];
  if (!q || !q["01. symbol"]) return null;
  return {
    symbol: q["01. symbol"],
    price: Number(q["05. price"]) || 0,
    change: Number(q["09. change"]) || 0,
    changePercent: Number(String(q["10. change percent"]).replace("%", "")) || 0,
    volume: Number(q["06. volume"]) || 0,
    previousClose: Number(q["08. previous close"]) || 0,
  };
}

export async function fetchOverview(symbol: string): Promise<Record<string, string> | null> {
  // Fundamentals-lite — far less complete than EODHD but free
  return await call<Record<string, string>>(
    { function: "OVERVIEW", symbol },
    86400 // daily
  );
}

export async function fetchDailyAdjusted(
  symbol: string,
  outputsize: "compact" | "full" = "compact"
): Promise<Array<{ date: string; open: number; high: number; low: number; close: number; volume: number }>> {
  const d = await call<{ "Time Series (Daily)"?: Record<string, Record<string, string>> }>(
    { function: "TIME_SERIES_DAILY_ADJUSTED", symbol, outputsize },
    3600
  );
  const series = d?.["Time Series (Daily)"];
  if (!series) return [];
  return Object.entries(series).map(([date, bar]) => ({
    date,
    open: Number(bar["1. open"]) || 0,
    high: Number(bar["2. high"]) || 0,
    low: Number(bar["3. low"]) || 0,
    close: Number(bar["4. close"]) || 0,
    volume: Number(bar["6. volume"]) || 0,
  }));
}

export async function fetchRSI(symbol: string, interval = "daily", timePeriod = 14): Promise<Array<{ date: string; rsi: number }>> {
  const d = await call<{ "Technical Analysis: RSI"?: Record<string, { RSI: string }> }>(
    { function: "RSI", symbol, interval, time_period: String(timePeriod), series_type: "close" },
    3600
  );
  const series = d?.["Technical Analysis: RSI"];
  if (!series) return [];
  return Object.entries(series).map(([date, v]) => ({ date, rsi: Number(v.RSI) || 0 }));
}
