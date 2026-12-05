/**
 * NUR FINANCE — RESILIENT INSTITUTIONAL DATA CLIENT
 *
 * Shared fetch layer providing:
 *  - In-memory TTL caching (instant 0ms cache hits on panel switch)
 *  - In-flight request deduplication (prevents rate-limit bursts across panels)
 *  - Timeout & exponential retry for flaky public institutional feeds
 */

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
  cachedAt: number;
}

export interface ResilientFetchOptions {
  ttlMs?: number;
  retries?: number;
  timeoutMs?: number;
  init?: RequestInit;
  bypassCache?: boolean;
  fetcher?: typeof fetch;
}

const cache = new Map<string, CacheEntry<unknown>>();
const inFlight = new Map<string, Promise<unknown>>();

export function clearResilientCache(prefix?: string): void {
  if (!prefix) {
    cache.clear();
    return;
  }
  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) cache.delete(key);
  }
}

export function getResilientCacheSize(): number {
  return cache.size;
}

export async function fetchResilientJson<T>(
  url: string,
  options: ResilientFetchOptions = {}
): Promise<T> {
  const {
    ttlMs = 30_000,
    retries = 1,
    timeoutMs = 8_000,
    init,
    bypassCache = false,
    fetcher = fetch,
  } = options;

  const method = (init?.method ?? "GET").toUpperCase();
  const cacheKey = `${method}:${url}:${typeof init?.body === "string" ? init.body : ""}`;
  const now = Date.now();

  if (!bypassCache && ttlMs > 0) {
    const existing = cache.get(cacheKey);
    if (existing && existing.expiresAt > now) {
      return existing.data as T;
    }
  }

  if (!bypassCache && inFlight.has(cacheKey)) {
    return inFlight.get(cacheKey) as Promise<T>;
  }

  const run = (async (): Promise<T> => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), timeoutMs);
      try {
        const res = await fetcher(url, {
          ...init,
          signal: init?.signal ?? ctrl.signal,
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} (${url})`);
        }
        const json = (await res.json()) as T;
        if (ttlMs > 0) {
          cache.set(cacheKey, {
            data: json,
            cachedAt: Date.now(),
            expiresAt: Date.now() + ttlMs,
          });
        }
        return json;
      } catch (err) {
        lastError = err;
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, 250 * Math.pow(2, attempt)));
        }
      } finally {
        clearTimeout(timer);
      }
    }
    throw lastError instanceof Error ? lastError : new Error("Resilient fetch failed");
  })();

  inFlight.set(cacheKey, run);
  try {
    return await run;
  } finally {
    inFlight.delete(cacheKey);
  }
}
