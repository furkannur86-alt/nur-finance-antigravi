/**
 * CoinGecko crypto client.
 * Free tier (demo): 30 req/min, 10k req/month. If COINGECKO_API_KEY is set,
 * uses the demo /api/v3 base with the key header; otherwise anonymous.
 */

const FREE_BASE = "https://api.coingecko.com/api/v3";
const PRO_BASE = "https://pro-api.coingecko.com/api/v3";

function headers(): Record<string, string> {
  const k = process.env.COINGECKO_API_KEY;
  return k ? { "x-cg-demo-api-key": k } : {};
}

function base(): string {
  // Demo keys still use the free host; pro keys would use PRO_BASE.
  // Switch to PRO_BASE if the key starts with 'CG-' pattern and user opts in.
  return FREE_BASE;
}

async function call<T>(path: string, params: Record<string, string> = {}, revalidateSec = 60): Promise<T | null> {
  const qs = new URLSearchParams(params).toString();
  const url = qs ? `${base()}${path}?${qs}` : `${base()}${path}`;
  try {
    const r = await fetch(url, { headers: headers(), next: { revalidate: revalidateSec } });
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch {
    return null;
  }
}

// ─── Simple prices ────────────────────────────────────────────────────────────
export interface CoinPrice {
  id: string;
  usd: number;
  usd24hChange: number;
  usdMarketCap: number;
  usdVol: number;
}

export async function fetchPrices(ids: string[], vsCurrencies = ["usd"]): Promise<Record<string, CoinPrice>> {
  if (!ids.length) return {};
  const d = await call<Record<string, Record<string, number>>>(
    "/simple/price",
    {
      ids: ids.join(","),
      vs_currencies: vsCurrencies.join(","),
      include_24hr_change: "true",
      include_market_cap: "true",
      include_24hr_vol: "true",
    },
    30
  );
  if (!d) return {};
  const out: Record<string, CoinPrice> = {};
  for (const [id, row] of Object.entries(d)) {
    out[id] = {
      id,
      usd: row.usd ?? 0,
      usd24hChange: row.usd_24h_change ?? 0,
      usdMarketCap: row.usd_market_cap ?? 0,
      usdVol: row.usd_24h_vol ?? 0,
    };
  }
  return out;
}

// ─── Market snapshot (top N) ──────────────────────────────────────────────────
export interface CoinMarket {
  id: string;
  symbol: string;
  name: string;
  image: string;
  currentPrice: number;
  marketCap: number;
  marketCapRank: number;
  priceChangePercentage24h: number;
  priceChangePercentage7d?: number;
  totalVolume: number;
  circulatingSupply: number;
}

export async function fetchTopMarkets(limit = 50): Promise<CoinMarket[]> {
  const d = await call<Array<Record<string, unknown>>>(
    "/coins/markets",
    {
      vs_currency: "usd",
      order: "market_cap_desc",
      per_page: String(Math.min(limit, 250)),
      page: "1",
      sparkline: "false",
      price_change_percentage: "24h,7d",
    },
    60
  );
  if (!Array.isArray(d)) return [];
  return d.map((c) => ({
    id: String(c.id ?? ""),
    symbol: String(c.symbol ?? ""),
    name: String(c.name ?? ""),
    image: String(c.image ?? ""),
    currentPrice: Number(c.current_price ?? 0),
    marketCap: Number(c.market_cap ?? 0),
    marketCapRank: Number(c.market_cap_rank ?? 0),
    priceChangePercentage24h: Number(c.price_change_percentage_24h ?? 0),
    priceChangePercentage7d: Number(c.price_change_percentage_7d_in_currency ?? 0),
    totalVolume: Number(c.total_volume ?? 0),
    circulatingSupply: Number(c.circulating_supply ?? 0),
  }));
}

// ─── Historical price chart ───────────────────────────────────────────────────
export async function fetchHistory(id: string, days: number | "max" = 30): Promise<Array<{ date: string; price: number }>> {
  const d = await call<{ prices?: Array<[number, number]> }>(`/coins/${id}/market_chart`, {
    vs_currency: "usd",
    days: String(days),
  }, 300);
  if (!d?.prices) return [];
  return d.prices.map(([ts, price]) => ({
    date: new Date(ts).toISOString().slice(0, 10),
    price,
  }));
}
