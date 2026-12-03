/**
 * NUR FINANCE — BILLING & CHECKOUT SECURITY UNIT TESTS (v8.1 Sprint 0)
 *
 * Validates:
 * - Missing tierId / unknown tierId / unsupported provider ("lemonsqueezy") -> 400
 * - Observer (and legacy "free") tier instant activation -> 200
 * - Sovereign tier fail-closed HMAC-SHA256 verification via SOVEREIGN_INVITE_SECRET
 * - Unauthenticated ncc_credits bypass blocked -> 403
 * - Missing STRIPE_SECRET_KEY on paid tiers returns 503 (checkoutUnavailable: true), never 200 free unlock
 * - Stripe checkout integration with tierCatalog amounts + idempotent replay
 */

import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn(() => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: "usr_ssr_001", email: "ssr-user@nurfinans.com" } },
      }),
    },
  })),
}));

import { POST } from "./route";

describe("Billing: Hardened Checkout Flow & v8.1 Tier Catalog", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("rejects request with missing tierId with 400", async () => {
    const req = new NextRequest("http://localhost:3000/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({}),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.success).toBe(false);
  });

  it("rejects unsupported provider with 400 and fails closed (503) for unconfigured multi-rail providers", async () => {
    const unsupportedReq = new NextRequest("http://localhost:3000/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({ tierId: "pro", provider: "unknown_gateway_xyz" }),
    });
    const unsupportedRes = await POST(unsupportedReq);
    expect(unsupportedRes.status).toBe(400);
    expect((await unsupportedRes.json()).success).toBe(false);

    const lsReq = new NextRequest("http://localhost:3000/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({ tierId: "pro", provider: "lemonsqueezy" }),
    });
    const lsRes = await POST(lsReq);
    expect(lsRes.status).toBe(503);
    expect((await lsRes.json()).checkoutUnavailable).toBe(true);
  });

  it("rejects unknown tierId with 400", async () => {
    const req = new NextRequest("http://localhost:3000/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({ tierId: "managed-portfolio-scam" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("activates Observer (and legacy free) tier without payment", async () => {
    const req = new NextRequest("http://localhost:3000/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({ tierId: "free" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.tierId).toBe("observer");
    expect(data.mode).toBe("INSTANT_ACTIVATION");
    expect(data.redirectUrl).toBe("/terminal");
  });

  it("blocks Sovereign tier when inviteToken or SOVEREIGN_INVITE_SECRET is missing or forged (403)", async () => {
    // 1. Missing token
    const missingRes = await POST(
      new NextRequest("http://localhost:3000/api/billing/checkout", {
        method: "POST",
        body: JSON.stringify({ tierId: "sovereign" }),
      })
    );
    expect(missingRes.status).toBe(403);
    expect((await missingRes.json()).requiresInvite).toBe(true);

    // 2. Arbitrary string when secret is unset
    vi.stubEnv("SOVEREIGN_INVITE_SECRET", "");
    const unsetSecretRes = await POST(
      new NextRequest("http://localhost:3000/api/billing/checkout", {
        method: "POST",
        body: JSON.stringify({ tierId: "sovereign", inviteToken: "NUR-SOVEREIGN-HMAC-KEY" }),
      })
    );
    expect(unsetSecretRes.status).toBe(403);

    // 3. Forged HMAC when secret is set
    vi.stubEnv("SOVEREIGN_INVITE_SECRET", "super-secret-sovereign-key-2026");
    const forgedSig = "0".repeat(64);
    const forgedRes = await POST(
      new NextRequest("http://localhost:3000/api/billing/checkout", {
        method: "POST",
        body: JSON.stringify({ tierId: "sovereign", inviteToken: `cohort-1.${forgedSig}` }),
      })
    );
    expect(forgedRes.status).toBe(403);
  });

  it("authorizes Sovereign tier when valid HMAC-SHA256 inviteToken is provided", async () => {
    const secret = "super-secret-sovereign-key-2026";
    vi.stubEnv("SOVEREIGN_INVITE_SECRET", secret);
    const payload = "b2b-fund@nurfinans.com:tier1";
    const sig = createHmac("sha256", secret).update(payload).digest("hex");

    const req = new NextRequest("http://localhost:3000/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({ tierId: "sovereign", inviteToken: `${payload}.${sig}` }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.tierId).toBe("sovereign");
    expect(data.redirectUrl).toBe("/terminal?tier=sovereign");
  });

  it("blocks unauthenticated ncc_credits bypass with 403", async () => {
    const req = new NextRequest("http://localhost:3000/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({ tierId: "pro", provider: "ncc_credits" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.success).toBe(false);
    expect(data.code).toBe("NCC_LEDGER_AUTH_REQUIRED");
  });

  it("returns 503 checkoutUnavailable on paid tiers when STRIPE_SECRET_KEY is missing", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    vi.stubEnv("NUR_CHECKOUT_TEST_MOCK", "");

    for (const tierId of ["pro", "quant_pro", "institutional", "enterprise_team"]) {
      const req = new NextRequest("http://localhost:3000/api/billing/checkout", {
        method: "POST",
        body: JSON.stringify({ tierId, provider: "stripe" }),
      });

      const res = await POST(req);
      expect(res.status).toBe(503);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.checkoutUnavailable).toBe(true);
    }
  });

  it("creates Stripe session using tierCatalog pricing and replays idempotently", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_nur_mock_key");

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ id: "cs_test_123", url: "https://checkout.stripe.com/pay/cs_test_123" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const req = new NextRequest("http://localhost:3000/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({
        tierId: "professional", // legacy alias -> quant_pro
        interval: "year",
        zoneId: "zone2_eea_eur",
        provider: "stripe",
        idempotencyKey: "quant-annual-idem-1",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.tierId).toBe("quant_pro");
    expect(data.amount).toBe(1188);
    expect(data.unitAmountCents).toBe(118800);
    expect(data.currency).toBe("EUR");
    expect(data.checkoutUrl).toBe("https://checkout.stripe.com/pay/cs_test_123");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const sentBody = new URLSearchParams(String(fetchMock.mock.calls[0]?.[1]?.body ?? ""));
    expect(sentBody.get("success_url")).toBe(
      "http://localhost:3000/terminal?tier=quant_pro&status=success"
    );
    expect(sentBody.get("cancel_url")).toBe(
      "http://localhost:3000/terminal?view=pricing&status=cancelled"
    );
    expect(sentBody.get("metadata[tierId]")).toBe("quant_pro");
    expect(sentBody.get("subscription_data[metadata][tierId]")).toBe("quant_pro");
    expect(sentBody.get("subscription_data[metadata][interval]")).toBe("year");
    expect(sentBody.get("subscription_data[metadata][zoneId]")).toBe("zone2_eea_eur");

    // Replaying identical idempotency key returns cached result without calling Stripe again
    const replayReq = new NextRequest("http://localhost:3000/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({
        tierId: "professional",
        interval: "year",
        zoneId: "zone2_eea_eur",
        provider: "stripe",
        idempotencyKey: "quant-annual-idem-1",
      }),
    });
    const replayRes = await POST(replayReq);
    expect(replayRes.status).toBe(200);
    const replayData = await replayRes.json();
    expect(replayData.idempotentReplay).toBe(true);
    expect(replayData.amount).toBe(1188);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("forwards authenticated SSR userId in session and subscription_data metadata and uses /terminal mock URL", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    vi.stubEnv("NUR_CHECKOUT_TEST_MOCK", "true");

    const mockRes = await POST(
      new NextRequest("http://localhost:3000/api/billing/checkout", {
        method: "POST",
        body: JSON.stringify({ tierId: "pro", provider: "stripe" }),
      })
    );
    expect(mockRes.status).toBe(200);
    const mockData = await mockRes.json();
    expect(mockData.checkoutUrl).toBe("/terminal?tier=pro&mock=1");

    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_nur_mock_key");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-test-key");

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ id: "cs_test_auth", url: "https://checkout.stripe.com/pay/cs_test_auth" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const authRes = await POST(
      new NextRequest("http://localhost:3000/api/billing/checkout", {
        method: "POST",
        body: JSON.stringify({ tierId: "quant_pro", interval: "month", zoneId: "zone2_eea_eur" }),
      })
    );
    expect(authRes.status).toBe(200);

    const sentBody = new URLSearchParams(String(fetchMock.mock.calls[0]?.[1]?.body ?? ""));
    expect(sentBody.get("client_reference_id")).toBe("usr_ssr_001");
    expect(sentBody.get("metadata[userId]")).toBe("usr_ssr_001");
    expect(sentBody.get("subscription_data[metadata][userId]")).toBe("usr_ssr_001");
    expect(sentBody.get("subscription_data[metadata][tierId]")).toBe("quant_pro");
    expect(sentBody.get("customer_email")).toBe("ssr-user@nurfinans.com");
  });

  it("rejects invalid interval and invalid pricing zone with 400", async () => {
    const badIntervalRes = await POST(
      new NextRequest("http://localhost:3000/api/billing/checkout", {
        method: "POST",
        body: JSON.stringify({ tierId: "pro", interval: "weekly" }),
      })
    );
    expect(badIntervalRes.status).toBe(400);

    const badZoneRes = await POST(
      new NextRequest("http://localhost:3000/api/billing/checkout", {
        method: "POST",
        body: JSON.stringify({ tierId: "pro", zoneId: "zone99_mars" }),
      })
    );
    expect(badZoneRes.status).toBe(400);
  });
});
