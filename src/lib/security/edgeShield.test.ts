import { describe, it, expect, beforeEach } from "vitest";
import {
  checkSlidingWindowRateLimit,
  constantTimeEqual,
  hasValidSessionOrKey,
  isCrossOriginCsrfViolation,
  isMaliciousProbe,
  isPaidOrRestrictedApi,
  resetRateLimitStore,
} from "./edgeShield";

describe("edgeShield — Anti-Hacking & Paid-API Protection", () => {
  beforeEach(() => {
    resetRateLimitStore();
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

  it("strictly locks paid/proprietary APIs while keeping public Observer & health APIs open", () => {
    expect(isPaidOrRestrictedApi("/api/quant/sovereign-v6")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/verticals")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/fcds/audit")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/ai/analyze")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/media/distribute")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/media/pipeline")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/backtest")).toBe(true);
    expect(isPaidOrRestrictedApi("/api/trading/order")).toBe(true);

    // Public free Observer / billing / health endpoints stay accessible
    expect(isPaidOrRestrictedApi("/api/market/keyless")).toBe(false);
    expect(isPaidOrRestrictedApi("/api/system-health")).toBe(false);
    expect(isPaidOrRestrictedApi("/api/billing/checkout")).toBe(false);
    expect(isPaidOrRestrictedApi("/api/webhooks/stripe")).toBe(false);
  });

  it("verifies Supabase auth cookie or constant-time sovereign API key", () => {
    const validCookie = "sb-abcdefghij-auth-token=" + "x".repeat(48);
    expect(hasValidSessionOrKey(null, null, "secret-key")).toBe(false);
    expect(hasValidSessionOrKey("sb-short=123", null, "secret-key")).toBe(false);
    expect(hasValidSessionOrKey(validCookie, null, "secret-key")).toBe(true);
    expect(hasValidSessionOrKey(null, "wrong-key", "secret-key")).toBe(false);
    expect(hasValidSessionOrKey(null, "secret-key", "secret-key")).toBe(true);
    expect(constantTimeEqual("abc", "abc")).toBe(true);
    expect(constantTimeEqual("abc", "abd")).toBe(false);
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
    expect(
      isCrossOriginCsrfViolation("GET", "/api/market/keyless", "https://other.example", "nurfinance.com")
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

    // Different IP is unaffected
    expect(checkSlidingWindowRateLimit("5.6.7.8", "test", now + 400, 3, 60_000).allowed).toBe(true);
  });
});
