/**
 * Price cache — Supabase-backed, TTL-aware.
 *
 * Any route or helper can use these to cut external API calls.
 * Reads use `public.get_price_cache(k)` which returns NULL when the
 * entry is stale, so callers get cache-miss semantics for free.
 *
 * Writes go through the service_role client (bypasses RLS).
 *
 * When Supabase is not configured, every call is a safe no-op:
 *   - get → null (cache miss)
 *   - set → resolves silently
 * So the cache can be wired into routes before Supabase credentials
 * are set up, without the routes falling over.
 */

import { getSupabaseAdmin, isSupabaseAdminConfigured } from "@/lib/db/supabase";

export async function getPriceCache<T = unknown>(key: string): Promise<T | null> {
  if (!isSupabaseAdminConfigured()) return null;
  try {
    const { data, error } = await getSupabaseAdmin().rpc("get_price_cache", { k: key });
    if (error || data == null) return null;
    return data as T;
  } catch {
    return null;
  }
}

export async function setPriceCache<T = unknown>(
  key: string,
  payload: T,
  source: string,
  ttlSeconds: number = 60
): Promise<void> {
  if (!isSupabaseAdminConfigured()) return;
  try {
    await getSupabaseAdmin().from("price_cache").upsert(
      {
        cache_key: key,
        payload: payload as unknown as Record<string, unknown>,
        source,
        ttl_seconds: ttlSeconds,
        fetched_at: new Date().toISOString(),
      },
      { onConflict: "cache_key" }
    );
  } catch {
    // Cache write failures must never break a route — they're an optimization.
  }
}

/**
 * Convenience wrapper: try cache first, otherwise run `producer`, write the
 * result back to the cache, and return it. Producer errors are propagated so
 * callers can still implement their own fallback chains.
 */
export async function withPriceCache<T>(
  key: string,
  source: string,
  ttlSeconds: number,
  producer: () => Promise<T | null>
): Promise<T | null> {
  const cached = await getPriceCache<T>(key);
  if (cached != null) return cached;
  const fresh = await producer();
  if (fresh != null) {
    void setPriceCache(key, fresh, source, ttlSeconds);
  }
  return fresh;
}
