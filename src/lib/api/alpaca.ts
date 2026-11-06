/**
 * Alpaca Markets — US retail broker (0 commission + paper trading).
 * API docs: https://alpaca.markets/docs/api-references/trading-api/
 *
 * Two modes:
 *   - Paper (default when ALPACA_PAPER=true): https://paper-api.alpaca.markets
 *   - Live:                                   https://api.alpaca.markets
 *
 * Market data endpoint (separate base): https://data.alpaca.markets
 *
 * Returns null / [] safely when keys are missing.
 */

function tradingBase(): string {
  const paper = process.env.ALPACA_PAPER !== "false";
  return paper ? "https://paper-api.alpaca.markets" : "https://api.alpaca.markets";
}
const DATA_BASE = "https://data.alpaca.markets";

function headers(): HeadersInit | null {
  const key = process.env.ALPACA_API_KEY;
  const secret = process.env.ALPACA_API_SECRET;
  if (!key || !secret) return null;
  return {
    "APCA-API-KEY-ID": key,
    "APCA-API-SECRET-KEY": secret,
    "Content-Type": "application/json",
  };
}

async function req<T>(method: "GET" | "POST" | "DELETE", url: string, body?: unknown): Promise<T | null> {
  const h = headers();
  if (!h) return null;
  try {
    const r = await fetch(url, {
      method,
      headers: h,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch {
    return null;
  }
}

// ─── Account ──────────────────────────────────────────────────────────────────
export interface AlpacaAccount {
  id: string;
  status: string;
  currency: string;
  buying_power: string;
  cash: string;
  portfolio_value: string;
  pattern_day_trader: boolean;
  trading_blocked: boolean;
  shorting_enabled: boolean;
}

export async function fetchAccount(): Promise<AlpacaAccount | null> {
  return req<AlpacaAccount>("GET", `${tradingBase()}/v2/account`);
}

// ─── Positions ────────────────────────────────────────────────────────────────
export interface AlpacaPosition {
  symbol: string;
  qty: string;
  avg_entry_price: string;
  current_price: string;
  market_value: string;
  unrealized_pl: string;
  unrealized_plpc: string;
  side: "long" | "short";
}

export async function fetchPositions(): Promise<AlpacaPosition[]> {
  const r = await req<AlpacaPosition[]>("GET", `${tradingBase()}/v2/positions`);
  return r ?? [];
}

// ─── Orders ───────────────────────────────────────────────────────────────────
export interface PlaceOrderParams {
  symbol: string;
  qty: number;
  side: "buy" | "sell";
  type: "market" | "limit" | "stop" | "stop_limit";
  time_in_force: "day" | "gtc" | "ioc" | "fok";
  limit_price?: number;
  stop_price?: number;
  client_order_id?: string;
}

export async function placeOrder(p: PlaceOrderParams): Promise<unknown | null> {
  return req("POST", `${tradingBase()}/v2/orders`, p);
}

export async function cancelOrder(id: string): Promise<boolean> {
  const r = await req("DELETE", `${tradingBase()}/v2/orders/${id}`);
  return r !== null;
}

// ─── Market data (bars, quotes, trades) ───────────────────────────────────────
export interface Bar {
  t: string; o: number; h: number; l: number; c: number; v: number;
}

export async function fetchBars(symbol: string, timeframe = "1Day", limit = 100): Promise<Bar[]> {
  const h = headers();
  if (!h) return [];
  const url = `${DATA_BASE}/v2/stocks/${symbol}/bars?timeframe=${timeframe}&limit=${limit}`;
  try {
    const r = await fetch(url, { headers: h, next: { revalidate: 60 } });
    if (!r.ok) return [];
    const data = await r.json() as { bars?: Bar[] };
    return data.bars ?? [];
  } catch {
    return [];
  }
}
