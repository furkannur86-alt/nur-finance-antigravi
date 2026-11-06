/**
 * Finnhub client.
 * Free tier: 60 requests/minute — fine for most endpoints without caching.
 *
 * Silently returns null / [] when the key is missing or the API errors.
 */

const BASE = "https://finnhub.io/api/v1";

function key(): string {
  return process.env.FINNHUB_API_KEY || "";
}

async function call<T>(path: string, params: Record<string, string> = {}, revalidateSec = 30): Promise<T | null> {
  const k = key();
  if (!k) return null;
  const qs = new URLSearchParams({ ...params, token: k }).toString();
  try {
    const r = await fetch(`${BASE}${path}?${qs}`, { next: { revalidate: revalidateSec } });
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch {
    return null;
  }
}

// ─── Realtime quote ───────────────────────────────────────────────────────────
export interface FinnhubQuote {
  current: number;
  change: number;
  percentChange: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  timestamp: number;
}

export async function fetchQuote(symbol: string): Promise<FinnhubQuote | null> {
  const d = await call<{ c: number; d: number; dp: number; h: number; l: number; o: number; pc: number; t: number }>(
    "/quote",
    { symbol },
    30
  );
  if (!d || !d.c) return null;
  return {
    current: d.c,
    change: d.d,
    percentChange: d.dp,
    high: d.h,
    low: d.l,
    open: d.o,
    previousClose: d.pc,
    timestamp: d.t,
  };
}

// ─── Company profile ──────────────────────────────────────────────────────────
export interface CompanyProfile {
  name: string;
  ticker: string;
  exchange: string;
  industry: string;
  country: string;
  currency: string;
  marketCap: number;
  logo: string;
  weburl: string;
  ipo: string;
}

export async function fetchProfile(symbol: string): Promise<CompanyProfile | null> {
  const d = await call<{
    name: string; ticker: string; exchange: string; finnhubIndustry: string;
    country: string; currency: string; marketCapitalization: number;
    logo: string; weburl: string; ipo: string;
  }>("/stock/profile2", { symbol }, 86400);
  if (!d || !d.name) return null;
  return {
    name: d.name,
    ticker: d.ticker,
    exchange: d.exchange,
    industry: d.finnhubIndustry,
    country: d.country,
    currency: d.currency,
    marketCap: d.marketCapitalization,
    logo: d.logo,
    weburl: d.weburl,
    ipo: d.ipo,
  };
}

// ─── Earnings calendar ────────────────────────────────────────────────────────
export interface EarningsEvent {
  date: string;
  symbol: string;
  epsEstimate: number | null;
  epsActual: number | null;
  revenueEstimate: number | null;
  revenueActual: number | null;
  hour: string; // 'bmo' | 'amc' | 'dmh' | ''
}

export async function fetchEarningsCalendar(from: string, to: string, symbol?: string): Promise<EarningsEvent[]> {
  const params: Record<string, string> = { from, to };
  if (symbol) params.symbol = symbol;
  const d = await call<{ earningsCalendar?: Array<Record<string, unknown>> }>("/calendar/earnings", params, 1800);
  if (!d?.earningsCalendar) return [];
  return d.earningsCalendar.map((e) => ({
    date: String(e.date ?? ""),
    symbol: String(e.symbol ?? ""),
    epsEstimate: (e.epsEstimate as number) ?? null,
    epsActual: (e.epsActual as number) ?? null,
    revenueEstimate: (e.revenueEstimate as number) ?? null,
    revenueActual: (e.revenueActual as number) ?? null,
    hour: String(e.hour ?? ""),
  }));
}

// ─── Insider transactions ─────────────────────────────────────────────────────
export interface InsiderTx {
  symbol: string;
  name: string;
  share: number;
  change: number;
  filingDate: string;
  transactionDate: string;
  transactionCode: string;
  transactionPrice: number;
}

export async function fetchInsiderTransactions(symbol: string): Promise<InsiderTx[]> {
  const d = await call<{ data?: Array<Record<string, unknown>> }>("/stock/insider-transactions", { symbol }, 3600);
  if (!d?.data) return [];
  return d.data.map((t) => ({
    symbol: String(t.symbol ?? ""),
    name: String(t.name ?? ""),
    share: Number(t.share ?? 0),
    change: Number(t.change ?? 0),
    filingDate: String(t.filingDate ?? ""),
    transactionDate: String(t.transactionDate ?? ""),
    transactionCode: String(t.transactionCode ?? ""),
    transactionPrice: Number(t.transactionPrice ?? 0),
  }));
}

// ─── Company news ─────────────────────────────────────────────────────────────
export interface FinnhubNews {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
}

export async function fetchCompanyNews(symbol: string, from: string, to: string): Promise<FinnhubNews[]> {
  const d = await call<FinnhubNews[]>("/company-news", { symbol, from, to }, 900);
  return Array.isArray(d) ? d : [];
}
