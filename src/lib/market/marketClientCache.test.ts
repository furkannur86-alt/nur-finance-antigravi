import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  clearMarketClientCache,
  fetchMarketCached,
  getMarketCacheStats,
  isTabHidden,
} from "./marketClientCache";

describe("market/marketClientCache", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-11T12:00:00Z"));
    clearMarketClientCache();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("serves fresh cached payloads within ttlMs and refetches after TTL expiry", async () => {
    const fetcher = vi
      .fn<[string], Promise<{ price: number }>>()
      .mockResolvedValueOnce({ price: 91000 })
      .mockResolvedValueOnce({ price: 91500 });

    const url = "/api/market/quote?symbol=BTCUSDT";

    const first = await fetchMarketCached(url, { ttlMs: 10_000, fetcher });
    expect(first).toEqual({ price: 91000 });
    expect(fetcher).toHaveBeenCalledTimes(1);

    // Within TTL window (9.999s <= 10s)
    vi.advanceTimersByTime(9_999);
    const second = await fetchMarketCached(url, { ttlMs: 10_000, fetcher });
    expect(second).toEqual({ price: 91000 });
    expect(fetcher).toHaveBeenCalledTimes(1);

    // Past TTL window (10.001s > 10s)
    vi.advanceTimersByTime(2);
    const third = await fetchMarketCached(url, { ttlMs: 10_000, fetcher });
    expect(third).toEqual({ price: 91500 });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("coalesces concurrent callers on the same key into a single inflight fetch", async () => {
    let resolveDeferred!: (value: { price: number }) => void;
    const deferred = new Promise<{ price: number }>((resolve) => {
      resolveDeferred = resolve;
    });

    const fetcher = vi.fn(() => deferred);

    const p1 = fetchMarketCached("/api/market/quote?symbol=NVDA", { fetcher });
    const p2 = fetchMarketCached("  /api/market/quote?symbol=NVDA  ", { fetcher });

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(getMarketCacheStats().inflight).toBe(1);

    resolveDeferred({ price: 125.5 });
    const [r1, r2] = await Promise.all([p1, p2]);

    expect(r1).toEqual({ price: 125.5 });
    expect(r2).toEqual({ price: 125.5 });
    expect(getMarketCacheStats()).toEqual({ entries: 1, inflight: 0 });
  });

  it("serves bounded stale data when document is hidden and skipIfHidden is true", async () => {
    const fetcher = vi
      .fn<[string], Promise<{ price: number }>>()
      .mockResolvedValueOnce({ price: 100 })
      .mockResolvedValueOnce({ price: 105 });

    const url = "/api/market/quote?symbol=DAX";

    const initial = await fetchMarketCached(url, {
      ttlMs: 5_000,
      staleMaxAgeMs: 60_000,
      skipIfHidden: true,
      fetcher,
    });
    expect(initial).toEqual({ price: 100 });
    expect(fetcher).toHaveBeenCalledTimes(1);

    // Expire TTL, stay within staleMaxAgeMs, and mark browser tab hidden
    vi.advanceTimersByTime(10_000);
    vi.stubGlobal("document", { visibilityState: "hidden" });
    expect(isTabHidden()).toBe(true);

    const hiddenRes = await fetchMarketCached(url, {
      ttlMs: 5_000,
      staleMaxAgeMs: 60_000,
      skipIfHidden: true,
      fetcher,
    });
    expect(hiddenRes).toEqual({ price: 100 });
    expect(fetcher).toHaveBeenCalledTimes(1);

    // When tab becomes visible again, background refresh proceeds
    vi.stubGlobal("document", { visibilityState: "visible" });
    expect(isTabHidden()).toBe(false);

    const visibleRes = await fetchMarketCached(url, {
      ttlMs: 5_000,
      staleMaxAgeMs: 60_000,
      skipIfHidden: true,
      fetcher,
    });
    expect(visibleRes).toEqual({ price: 105 });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("falls back to bounded stale data on network error and throws once staleMaxAgeMs expires", async () => {
    const fetcher = vi
      .fn<[string], Promise<{ price: number }>>()
      .mockResolvedValueOnce({ price: 200 })
      .mockRejectedValueOnce(new Error("Network timeout"))
      .mockRejectedValueOnce(new Error("Network timeout"));

    const url = "/api/market/quote?symbol=SAP.DE";

    const seeded = await fetchMarketCached(url, {
      ttlMs: 5_000,
      staleMaxAgeMs: 60_000,
      fetcher,
    });
    expect(seeded).toEqual({ price: 200 });

    // Past TTL (10s > 5s), within staleMaxAgeMs (10s <= 60s): returns stale data on error
    vi.advanceTimersByTime(10_000);
    const staleFallback = await fetchMarketCached(url, {
      ttlMs: 5_000,
      staleMaxAgeMs: 60_000,
      fetcher,
    });
    expect(staleFallback).toEqual({ price: 200 });
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(getMarketCacheStats().inflight).toBe(0);

    // Past staleMaxAgeMs (65s > 60s): propagates error cleanly
    vi.advanceTimersByTime(55_000);
    await expect(
      fetchMarketCached(url, {
        ttlMs: 5_000,
        staleMaxAgeMs: 60_000,
        fetcher,
      }),
    ).rejects.toThrow("Network timeout");
    expect(getMarketCacheStats().inflight).toBe(0);
  });
});
