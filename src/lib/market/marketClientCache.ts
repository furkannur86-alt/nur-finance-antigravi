/**
 * NUR FINANCE — Client-Side Market Data SWR & Deduplication Cache
 * Eliminates the NurChart 5-second fetch storm by:
 * 1. Sharing inflight Promises across identical cache keys (request coalescing),
 * 2. Serving fresh/stale-while-revalidate cached payloads within configurable TTL windows,
 * 3. Pausing automatic background polling whenever `document.visibilityState === "hidden"`.
 */

interface CacheEntry<T = unknown> {
  data: T;
  fetchedAt: number;
  ttlMs: number;
}

const MEMORY_CACHE = new Map<string, CacheEntry>();
const INFLIGHT_REQUESTS = new Map<string, Promise<unknown>>();
const MAX_CACHE_ENTRIES = 250;

export function buildMarketCacheKey(url: string): string {
  return url.trim();
}

export function clearMarketClientCache(): void {
  MEMORY_CACHE.clear();
  INFLIGHT_REQUESTS.clear();
}

export function clearMarketCacheKey(urlOrKey: string): void {
  const key = buildMarketCacheKey(urlOrKey);
  MEMORY_CACHE.delete(key);
  INFLIGHT_REQUESTS.delete(key);
}

function touchCacheEntry(key: string, entry: CacheEntry): void {
  // Refresh Map insertion order so active hits behave as true LRU entries
  MEMORY_CACHE.delete(key);
  MEMORY_CACHE.set(key, entry);
}

export function getMarketCacheStats(): { entries: number; inflight: number } {
  return {
    entries: MEMORY_CACHE.size,
    inflight: INFLIGHT_REQUESTS.size,
  };
}

export function isTabHidden(): boolean {
  if (typeof document === "undefined") return false;
  return document.visibilityState === "hidden";
}

function pruneOldestIfFull(): void {
  while (MEMORY_CACHE.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = MEMORY_CACHE.keys().next().value;
    if (!oldestKey) break;
    MEMORY_CACHE.delete(oldestKey);
  }
}

/**
 * Fetches JSON via deduplicated inflight cache + SWR TTL.
 * Rejects/skips background refresh cleanly when `skipIfHidden` is true and tab is hidden.
 */
export async function fetchMarketCached<T>(
  url: string,
  options: {
    ttlMs?: number;
    staleMaxAgeMs?: number;
    skipIfHidden?: boolean;
    fetcher?: (targetUrl: string) => Promise<T>;
  } = {}
): Promise<T> {
  const {
    ttlMs = 15_000,
    staleMaxAgeMs = 120_000,
    skipIfHidden = false,
    fetcher,
  } = options;

  const key = buildMarketCacheKey(url);
  const now = Date.now();
  const cached = MEMORY_CACHE.get(key) as CacheEntry<T> | undefined;

  if (cached && now - cached.fetchedAt <= cached.ttlMs) {
    touchCacheEntry(key, cached);
    return cached.data;
  }

  // If browser tab is hidden and we have bounded stale data, avoid burning API quota
  if (skipIfHidden && isTabHidden() && cached && now - cached.fetchedAt <= staleMaxAgeMs) {
    touchCacheEntry(key, cached);
    return cached.data;
  }

  const existingInflight = INFLIGHT_REQUESTS.get(key) as Promise<T> | undefined;
  if (existingInflight) {
    return existingInflight;
  }

  const doFetch = (async (): Promise<T> => {
    try {
      const data = fetcher
        ? await fetcher(url)
        : await (async () => {
            const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
            if (!res.ok) {
              throw new Error(`Market fetch failed (${res.status}) for ${url}`);
            }
            return (await res.json()) as T;
          })();
      pruneOldestIfFull();
      MEMORY_CACHE.set(key, { data, fetchedAt: Date.now(), ttlMs });
      return data;
    } catch (err) {
      if (cached && Date.now() - cached.fetchedAt <= staleMaxAgeMs) {
        return cached.data;
      }
      throw err;
    } finally {
      INFLIGHT_REQUESTS.delete(key);
    }
  })();

  INFLIGHT_REQUESTS.set(key, doFetch);
  return doFetch;
}

