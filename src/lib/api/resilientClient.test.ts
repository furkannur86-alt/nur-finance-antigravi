import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  fetchResilientJson,
  clearResilientCache,
  getResilientCacheSize,
} from "./resilientClient";

describe("Resilient Institutional Data Client", () => {
  beforeEach(() => {
    clearResilientCache();
  });

  it("caches responses within TTL and serves instant cache hits", async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: "OK", price: 230.5 }),
    });

    const first = await fetchResilientJson<{ price: number }>("/api/test-cache", {
      ttlMs: 60_000,
      fetcher: fetcher as unknown as typeof fetch,
    });
    const second = await fetchResilientJson<{ price: number }>("/api/test-cache", {
      ttlMs: 60_000,
      fetcher: fetcher as unknown as typeof fetch,
    });

    expect(first.price).toBe(230.5);
    expect(second.price).toBe(230.5);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(getResilientCacheSize()).toBe(1);
  });

  it("deduplicates concurrent in-flight requests to the same URL", async () => {
    let resolveFetch!: (v: unknown) => void;
    const pending = new Promise((r) => {
      resolveFetch = r;
    });
    const fetcher = vi.fn().mockReturnValue(pending);

    const p1 = fetchResilientJson<{ v: number }>("/api/dedup", {
      ttlMs: 10_000,
      fetcher: fetcher as unknown as typeof fetch,
    });
    const p2 = fetchResilientJson<{ v: number }>("/api/dedup", {
      ttlMs: 10_000,
      fetcher: fetcher as unknown as typeof fetch,
    });

    resolveFetch({ ok: true, json: async () => ({ v: 42 }) });
    const [r1, r2] = await Promise.all([p1, p2]);

    expect(r1.v).toBe(42);
    expect(r2.v).toBe(42);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("retries once on transient failure and recovers cleanly", async () => {
    const fetcher = vi
      .fn()
      .mockRejectedValueOnce(new Error("transient network drop"))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ recovered: true }),
      });

    const res = await fetchResilientJson<{ recovered: boolean }>("/api/retry-test", {
      retries: 1,
      ttlMs: 0,
      fetcher: fetcher as unknown as typeof fetch,
    });

    expect(res.recovered).toBe(true);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
