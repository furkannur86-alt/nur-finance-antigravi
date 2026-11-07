/**
 * CCXT bridge — uniform access to 100+ crypto exchanges.
 *
 * Reads exchange credentials from env with the convention
 *   CCXT_<EXCHANGE>_API_KEY, CCXT_<EXCHANGE>_API_SECRET, CCXT_<EXCHANGE>_PASSWORD
 * e.g. CCXT_BINANCE_API_KEY, CCXT_BTCTURK_API_KEY.
 *
 * Public market-data endpoints work without credentials for every exchange.
 * Trading (private endpoints) only when credentials are set.
 */

import ccxt from "ccxt";
import type { Exchange, OHLCV, Order, Ticker, Trade, OrderBook, Balances } from "ccxt";

const SUPPORTED_IDS: string[] = (ccxt as unknown as { exchanges: string[] }).exchanges ?? [];

export function isSupported(id: string): boolean {
  return SUPPORTED_IDS.includes(id.toLowerCase());
}

export function listSupported(): string[] {
  return SUPPORTED_IDS;
}

const instances: Map<string, Exchange> = new Map();

/**
 * Get or create an exchange instance. Caches per exchange id, so the same
 * credentials and rate-limit bucket are reused across calls.
 *
 *   id — ccxt exchange id (lowercase): 'binance', 'coinbase', 'kraken',
 *        'bybit', 'okx', 'kucoin', 'btcturk', 'paribu', 'deribit', ...
 */
export function getExchange(id: string): Exchange | null {
  const key = id.toLowerCase();
  if (instances.has(key)) return instances.get(key)!;
  if (!isSupported(key)) return null;

  const upper = key.toUpperCase();
  const config: Record<string, unknown> = {
    enableRateLimit: true,
    timeout: 20000,
  };
  const envKey    = process.env[`CCXT_${upper}_API_KEY`];
  const envSecret = process.env[`CCXT_${upper}_API_SECRET`];
  const envPasswd = process.env[`CCXT_${upper}_PASSWORD`];
  if (envKey)    config.apiKey = envKey;
  if (envSecret) config.secret = envSecret;
  if (envPasswd) config.password = envPasswd;

  // ccxt's module shape: `new ccxt[exchangeId](config)`
  const Ctor = (ccxt as unknown as Record<string, new (cfg: Record<string, unknown>) => Exchange>)[key];
  if (!Ctor) return null;
  const inst = new Ctor(config);
  instances.set(key, inst);
  return inst;
}

// ─── Market data (public) ─────────────────────────────────────────────────────
export async function fetchTicker(exchangeId: string, symbol: string): Promise<Ticker | null> {
  const ex = getExchange(exchangeId);
  if (!ex) return null;
  try {
    return await ex.fetchTicker(symbol);
  } catch {
    return null;
  }
}

export async function fetchOHLCV(
  exchangeId: string,
  symbol: string,
  timeframe: string = "1h",
  limit: number = 100,
  since?: number
): Promise<OHLCV[]> {
  const ex = getExchange(exchangeId);
  if (!ex || !ex.has["fetchOHLCV"]) return [];
  try {
    return await ex.fetchOHLCV(symbol, timeframe, since, limit);
  } catch {
    return [];
  }
}

export async function fetchOrderBook(exchangeId: string, symbol: string, limit = 10): Promise<OrderBook | null> {
  const ex = getExchange(exchangeId);
  if (!ex) return null;
  try {
    return await ex.fetchOrderBook(symbol, limit);
  } catch {
    return null;
  }
}

export async function fetchTrades(exchangeId: string, symbol: string, limit = 50): Promise<Trade[]> {
  const ex = getExchange(exchangeId);
  if (!ex) return [];
  try {
    return await ex.fetchTrades(symbol, undefined, limit);
  } catch {
    return [];
  }
}

/**
 * Compare a symbol's price across several exchanges.
 * Returns [{ exchange, price, bid, ask, timestamp }] sorted by price.
 */
export async function compareQuotes(symbol: string, exchangeIds: string[]): Promise<Array<{ exchange: string; price: number; bid: number; ask: number; timestamp: number }>> {
  const results = await Promise.all(exchangeIds.map(async (id) => {
    const t = await fetchTicker(id, symbol);
    if (!t) return null;
    return {
      exchange: id,
      price: t.last ?? 0,
      bid: t.bid ?? 0,
      ask: t.ask ?? 0,
      timestamp: t.timestamp ?? Date.now(),
    };
  }));
  return results
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => a.price - b.price);
}

// ─── Trading (private — needs credentials) ────────────────────────────────────
export async function fetchBalance(exchangeId: string): Promise<Balances | null> {
  const ex = getExchange(exchangeId);
  if (!ex || !ex.apiKey) return null;
  try {
    return await ex.fetchBalance();
  } catch {
    return null;
  }
}

export interface PlaceOrderInput {
  symbol: string;
  type: "market" | "limit";
  side: "buy" | "sell";
  amount: number;
  price?: number;         // required for limit orders
  params?: Record<string, unknown>;
}

export async function placeOrder(exchangeId: string, order: PlaceOrderInput): Promise<Order | null> {
  const ex = getExchange(exchangeId);
  if (!ex || !ex.apiKey) return null;
  try {
    return await ex.createOrder(order.symbol, order.type, order.side, order.amount, order.price, order.params);
  } catch {
    return null;
  }
}

// ─── TR exchanges convenience ─────────────────────────────────────────────────
export async function fetchBtcTurkTicker(symbol = "BTC/TRY"): Promise<Ticker | null> {
  return fetchTicker("btcturk", symbol);
}

export async function fetchParibuTicker(symbol = "BTC/TRY"): Promise<Ticker | null> {
  return fetchTicker("paribu", symbol);
}
