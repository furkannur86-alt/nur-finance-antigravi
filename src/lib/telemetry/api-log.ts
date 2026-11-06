/**
 * API call log — cost accounting for outbound requests.
 *
 * Fire-and-forget by design: callers do not await, so a failed log write
 * never slows a route. When Supabase is not configured the call silently
 * drops, so this helper is safe to sprinkle across the codebase before
 * credentials are in place.
 */

import { getSupabaseAdmin, isSupabaseAdminConfigured } from "@/lib/db/supabase";

export interface ApiCallRecord {
  provider: string;              // 'finnhub' | 'marketaux' | 'openai' | ...
  endpoint: string;              // '/quote?symbol=AAPL'
  status?: number;
  tokens_in?: number;
  tokens_out?: number;
  bytes_in?: number;
  latency_ms?: number;
  cost_usd_est?: number;
  user_id?: string | null;       // null means system-level call
}

export function logApiCall(rec: ApiCallRecord): void {
  if (!isSupabaseAdminConfigured()) return;
  // Fire and forget — never await, never block.
  queueMicrotask(async () => {
    try {
      await getSupabaseAdmin().from("api_log").insert({
        provider: rec.provider,
        endpoint: rec.endpoint,
        status: rec.status ?? null,
        tokens_in: rec.tokens_in ?? 0,
        tokens_out: rec.tokens_out ?? 0,
        bytes_in: rec.bytes_in ?? 0,
        latency_ms: rec.latency_ms ?? 0,
        cost_usd_est: rec.cost_usd_est ?? 0,
        user_id: rec.user_id ?? null,
      });
    } catch {
      // Swallow — logging is an optimization.
    }
  });
}

/**
 * Timing wrapper: run `fn`, record how long it took and the HTTP status if
 * the result has one. The return value is passed through unchanged.
 */
export async function timed<T>(
  provider: string,
  endpoint: string,
  fn: () => Promise<T>
): Promise<T> {
  const t0 = Date.now();
  let status: number | undefined;
  try {
    const result = await fn();
    const maybeStatus = (result as unknown as { status?: number })?.status;
    if (typeof maybeStatus === "number") status = maybeStatus;
    logApiCall({ provider, endpoint, status, latency_ms: Date.now() - t0 });
    return result;
  } catch (err) {
    logApiCall({ provider, endpoint, status: 0, latency_ms: Date.now() - t0 });
    throw err;
  }
}
