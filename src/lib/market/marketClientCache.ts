/**
 * MarketClientCache - SWR-tarzi istemci cache
 * Sprint 2 - Tab gorunurluk duraklama ve istek dedup destegi
 *
 * NurChart ve terminal bilesenleri bu modulu kullanarak
 * gereksiz API cagrilarini onler ve tab gizli iken veri cekmez.
 */

/* ---------- Konfigürasyon ---------- */

/** Ayni sembol icin cache gecerlilik suresi (ms) */
const DEDUP_WINDOW_MS = 5_000;

/** Stale verinin max yasam suresi (ms) - sonrasinda yeniden cekilir */
const STALE_TTL_MS = 30_000;

/** Tab gizli iken fetch yapilmaz */
let tabVisible = true;

/* ---------- Cache yapisi ---------- */

interface CacheEntry<T = unknown> {
  data: T;
  fetchedAt: number;
  /** Devam eden fetch varsa Promise referansi (dedup icin) */
  inflight?: Promise<T>;
}

const cache = new Map<string, CacheEntry>();

/* ---------- Tab visibility yonetimi ---------- */

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    tabVisible = document.visibilityState === "visible";
  });
}

/* ---------- Cache yardimcilari ---------- */

function cacheKey(symbol: string, endpoint: string): string {
  return `${symbol}::${endpoint}`;
}

function isStale(entry: CacheEntry): boolean {
  return Date.now() - entry.fetchedAt > STALE_TTL_MS;
}

function isWithinDedupWindow(entry: CacheEntry): boolean {
  return Date.now() - entry.fetchedAt < DEDUP_WINDOW_MS;
}

/* ---------- Ana export ---------- */

export interface FetchWithCacheOptions {
  /** Ozel stale TTL (ms) */
  staleTtl?: number;
  /** Ozel dedup penceresi (ms) */
  dedupWindow?: number;
  /** Tab gizli iken bile fetch yap */
  ignoreVisibility?: boolean;
  /** fetch icin opsiyonel headers */
  headers?: Record<string, string>;
  /** Next.js revalidate suresi */
  revalidate?: number;
}

/**
 * SWR-tarzi cache ile veri ceker.
 *
 * - Ayni (symbol, endpoint) icin DEDUP_WINDOW_MS icerisindeki tekrar istek cache'den doner
 * - Stale veri varsa once cache doner, arka planda yenilenir (stale-while-revalidate)
 * - Tab gizli iken fetch durdurulur (opsiyonel olarak atlanabilir)
 *
 * @param symbol - Sembol kodu (orn: "AAPL", "THYAO.IS")
 * @param endpoint - API endpoint URL'i
 * @param options - Opsiyonel konfigürasyon
 */
export async function fetchWithCache<T = unknown>(
  symbol: string,
  endpoint: string,
  options: FetchWithCacheOptions = {}
): Promise<T> {
  const key = cacheKey(symbol, endpoint);
  const dedupMs = options.dedupWindow ?? DEDUP_WINDOW_MS;
  const staleMs = options.staleTtl ?? STALE_TTL_MS;

  const existing = cache.get(key) as CacheEntry<T> | undefined;

  // Dedup: Ayni istek kisa sure once yapildiysa cache'den don
  if (existing && Date.now() - existing.fetchedAt < dedupMs) {
    // Devam eden istek varsa onu bekle
    if (existing.inflight) return existing.inflight;
    return existing.data;
  }

  // Tab gizli ise ve stale veri varsa onu don, yoksa bos bekle
  if (!tabVisible && !options.ignoreVisibility) {
    if (existing) return existing.data;
    // Tab gizli ve cache yok - gorunur olana kadar bekle
    return new Promise<T>((resolve) => {
      const check = (): void => {
        if (tabVisible) {
          resolve(fetchWithCache<T>(symbol, endpoint, options));
        } else {
          setTimeout(check, 500);
        }
      };
      setTimeout(check, 500);
    });
  }

  // Stale-while-revalidate: Stale veri varsa hemen don, arka planda yenile
  if (existing && Date.now() - existing.fetchedAt < staleMs) {
    // Arka planda sessiz yenileme baslat
    if (!existing.inflight) {
      existing.inflight = doFetch<T>(key, endpoint, options).catch(() => existing.data);
    }
    return existing.data;
  }

  // Devam eden istek varsa onu bekle (dedup)
  if (existing?.inflight) {
    return existing.inflight;
  }

  // Yeni fetch
  return doFetch<T>(key, endpoint, options);
}

async function doFetch<T>(
  key: string,
  endpoint: string,
  options: FetchWithCacheOptions
): Promise<T> {
  const fetchPromise = (async (): Promise<T> => {
    const fetchOptions: RequestInit & { next?: { revalidate?: number } } = {
      headers: {
        "User-Agent": "Mozilla/5.0",
        ...options.headers,
      },
    };
    if (options.revalidate !== undefined) {
      fetchOptions.next = { revalidate: options.revalidate };
    }

    const res = await fetch(endpoint, fetchOptions);
    if (!res.ok) throw new Error(`Cache fetch hatasi: ${res.status} ${res.statusText}`);
    const data = (await res.json()) as T;

    // Cache'i guncelle
    cache.set(key, { data, fetchedAt: Date.now() });
    return data;
  })();

  // Inflight referansini kaydet (dedup icin)
  const entry = cache.get(key);
  if (entry) {
    entry.inflight = fetchPromise;
  } else {
    cache.set(key, { data: null as T, fetchedAt: 0, inflight: fetchPromise });
  }

  try {
    return await fetchPromise;
  } finally {
    // Inflight temizle
    const current = cache.get(key);
    if (current?.inflight === fetchPromise) {
      delete current.inflight;
    }
  }
}

/* ---------- Cache yonetim fonksiyonlari ---------- */

/** Belirli bir sembol/endpoint cache'ini temizle */
export function invalidateCache(symbol: string, endpoint: string): void {
  cache.delete(cacheKey(symbol, endpoint));
}

/** Tum cache'i temizle */
export function clearCache(): void {
  cache.clear();
}

/** Cache istatistikleri */
export function cacheStats(): { size: number; staleCount: number } {
  let staleCount = 0;
  for (const entry of cache.values()) {
    if (isStale(entry)) staleCount++;
  }
  return { size: cache.size, staleCount };
}
