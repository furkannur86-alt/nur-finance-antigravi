import { describe, it, expect, beforeEach } from "vitest";
import {
  checkSlidingWindowRateLimit,
  constantTimeEqual,
  extractSupabaseJwt,
  hasValidSessionOrKey,
  isAutomatedScraperClient,
  isCrossOriginCsrfViolation,
  isMaliciousProbe,
  isPaidOrRestrictedApi,
  resetRateLimitStore,
  resetVerifiedJwtCache,
  verifyPaidSubscriberSession,
} from "./edgeShield";

const MOCK_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLTEyMyJ9.signaturepart1234567890";

describe("edgeShield — Kale Modu (Anti-Hacking, Anti-Parasite & Cryptographic JWT Gate)", () => {
  beforeEach(() => {
    resetRateLimitStore();
    resetVerifiedJwtCache();
  });

  it("blocks dotfile probes, WordPress scanner paths, path traversal, SQLi, XSS, and scanner UAs", () => {
    expect(isMaliciousProbe("/.env", "", "Mozilla/5.0").blocked).toBe(true);
    expect(isMaliciousProbe("/.git/config", "", "Mozilla/5.0").blocked).toBe(true);
    expect(isMaliciousProbe("/wp-login.php", "", "Mozilla/5.0").blocked).toBe(true);
    expect(isMaliciousProbe("/api/../../etc/passwd", "", "Mozilla/5.0").blocked).toBe(true);
    expect(isMaliciousProbe("/terminal", "?q=1 UNION SELECT * FROM users", "Mozilla/5.0").blocked).toBe(true);
    expect(isMaliciousProbe("/terminal", "?s=<script>alert(1)</script>", "Mozilla/5.0").blocked).toBe(true);
    expect(isMaliciousProbe("/", "", "sqlmap/1.8.2").blocked).toBe(true);
    expect(isMaliciousProbe("/", "", "Mozilla/5.0 Chrome/130").blocked).toBe(false);
    expect(isMaliciousProbe("/terminal", "?symbol=SAP.DE", "Mozilla/5.0").blocked).toBe(false);
  });

  it("blocks parasite scrapers, curl, python-requests, headless bots & AI crawlers", () => {
    expect(isAutomatedScraperClient("")).toBe(true);
    expect(isAutomatedScraperClient("curl/8.7.1")).toBe(true);
    expect(isAutomatedScraperClient("python-requests/2.32.3")).toBe(true);
    expect(isAutomatedScraperClient("Scrapy/2.11.0")).toBe(true);
    expect(isAutomatedScraperClient("HeadlessChrome/129.0")).toBe(true);
    expect(isAutomatedScraperClient("GPTBot/1.0")).toBe(true);
    expect(
      isAutomatedScraperClient(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36"
      )
    ).toBe(false);
  });

  it("enforces DEFAULT-DENY across ALL data APIs (zero free data pulling / zero parasites)", () => {
    expect(isPaidOrRestrictedApi("/api/market/keyless")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/market-data")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/global-markets")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/economic-data")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/news-feed")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/system-health")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/quant/sovereign-v6")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/verticals")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/fcds/audit")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/ai/analyze")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/media/distribute")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/reports/daily")).toBe(true);

    expect(isPaidOrRestrictedApi("/api/billing/checkout")).toBe(false);
    expect(isPaidOrRestrictedApi("/api/billing/cancel")).toBe(false);
    expect(isPaidOrRestrictedApi("/api/webhooks/stripe")).toBe(false);
    expect(isPaidOrRestrictedApi("/api/verify-invitation")).toBe(false);
    expect(isPaidOrRestrictedApi("/api/verify-payment")).toBe(false);
    expect(isPaidOrRestrictedApi("/api/verify-sovereign-key")).toBe(false);
  });

  it("rejects forged garbage cookies and extracts real 3-segment JWTs only", () => {
    expect(extractSupabaseJwt("sb-fake-auth-token=" + "a".repeat(64))).toBeNull();
    expect(extractSupabaseJwt(`sb-proj-auth-token=${MOCK_JWT}`)).toBe(MOCK_JWT);
    expect(
      extractSupabaseJwt(`sb-proj-auth-token=${encodeURIComponent(JSON.stringify({ access_token: MOCK_JWT }))}`)
    ).toBe(MOCK_JWT);
    expect(hasValidSessionOrKey("sb-fake-auth-token=" + "a".repeat(64), null, "secret")).toBe(false);
    expect(hasValidSessionOrKey(`sb-proj-auth-token=${MOCK_JWT}`, null, "secret")).toBe(true);
    expect(hasValidSessionOrKey(null, "secret", "secret")).toBe(true);
    expect(constantTimeEqual("abc", "abc")).toBe(true);
    expect(constantTimeEqual("abc", "abd")).toBe(false);
  });

  it("cryptographically verifies Supabase JWT and rejects free Observer accounts & forged JWTs", async () => {
    // 1. Forged / invalid JWT rejected by Supabase Auth (HTTP 401)
    const forgedFetch = (async () => new Response(JSON.stringify({ error: "invalid jwt" }), { status: 401 })) as unknown as typeof fetch;
    const rForged = await verifyPaidSubscriberSession({
      cookieHeader: `sb-proj-auth-token=${MOCK_JWT}`,
      sovereignKeyHeader: null,
      expectedInternalKey: "srv-secret",
      supabaseUrl: "https://example.supabase.co",
      supabaseAnonKey: "anon-key",
      fetchImpl: forgedFetch,
    });
    expect(rForged.authorized).toBe(false);
    expect(rForged.reason).toBe("INVALID_OR_EXPIRED_JWT");

    // 2. Real logged-in FREE Observer user (even trying to spoof user_metadata.tier!) is REJECTED
    const freeUserFetch = (async () =>
      new Response(
        JSON.stringify({
          id: "u-free-1",
          app_metadata: { tier: "observer" },
          user_metadata: { tier: "sovereign" },
        }),
        { status: 200 }
      )) as unknown as typeof fetch;
    const rFree = await verifyPaidSubscriberSession({
      cookieHeader: `sb-proj-auth-token=${MOCK_JWT}`,
      sovereignKeyHeader: null,
      expectedInternalKey: "srv-secret",
      supabaseUrl: "https://example.supabase.co",
      supabaseAnonKey: "anon-key",
      fetchImpl: freeUserFetch,
    });
    expect(rFree.authorized).toBe(false);
    expect(rFree.reason).toBe("FREE_OBSERVER_NO_API_ACCESS");

    resetVerifiedJwtCache();

    // 3. Verified PAID Pro subscriber (server-managed app_metadata.tier === "quant_pro") is AUTHORIZED
    const paidUserFetch = (async () =>
      new Response(
        JSON.stringify({
          id: "u-paid-1",
          app_metadata: { tier: "quant_pro" },
        }),
        { status: 200 }
      )) as unknown as typeof fetch;
    const rPaid = await verifyPaidSubscriberSession({
      cookieHeader: `sb-proj-auth-token=${MOCK_JWT}`,
      sovereignKeyHeader: null,
      expectedInternalKey: "srv-secret",
      supabaseUrl: "https://example.supabase.co",
      supabaseAnonKey: "anon-key",
      fetchImpl: paidUserFetch,
    });
    expect(rPaid.authorized).toBe(true);
    expect(rPaid.tier).toBe("quant_pro");
  });

  it("rejects cross-origin CSRF POSTs while allowing same-origin and Stripe webhooks", () => {
    expect(
      isCrossOriginCsrfViolation("POST", "/api/billing/checkout", "https://evil.example", "nurfinance.com")
    ).toBe(true);
    expect(
      isCrossOriginCsrfViolation("POST", "/api/billing/checkout", "https://nurfinance.com", "nurfinance.com")
    ).toBe(false);
    expect(
      isCrossOriginCsrfViolation("POST", "/api/webhooks/stripe", "https://stripe.com", "nurfinance.com")
    ).toBe(false);
  });

  it("enforces per-IP sliding-window rate limits with Retry-After", () => {
    const now = 1_000_000;
    for (let i = 0; i < 3; i++) {
      const res = checkSlidingWindowRateLimit("1.2.3.4", "test", now + i * 100, 3, 60_000);
      expect(res.allowed).toBe(true);
    }
    const blocked = checkSlidingWindowRateLimit("1.2.3.4", "test", now + 400, 3, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
    expect(checkSlidingWindowRateLimit("5.6.7.8", "test", now + 400, 3, 60_000).allowed).toBe(true);
  });
});
