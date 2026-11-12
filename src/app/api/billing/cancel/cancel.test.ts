import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

describe("POST /api/billing/cancel (§312k BGB statutory cancellation)", () => {
  const originalEnv = process.env;
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.STRIPE_SECRET_KEY;
  });

  afterEach(() => {
    process.env = originalEnv;
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("rejects invalid JSON and invalid email with 400", async () => {
    const badJson = await POST(
      new Request("http://localhost/api/billing/cancel", {
        method: "POST",
        body: "{bad",
      })
    );
    expect(badJson.status).toBe(400);

    const badEmail = await POST(
      new Request("http://localhost/api/billing/cancel", {
        method: "POST",
        body: JSON.stringify({ email: "not-an-email" }),
      })
    );
    expect(badEmail.status).toBe(400);
    const data = await badEmail.json();
    expect(data.code).toBe("INVALID_EMAIL");
  });

  it("issues verifiable KND receipt with pending_ops_verification when STRIPE_SECRET_KEY is unset", async () => {
    const res = await POST(
      new Request("http://localhost/api/billing/cancel", {
        method: "POST",
        body: JSON.stringify({
          email: "Analyst@Example.com",
          cancellationType: "ordinary_end_of_period",
        }),
      })
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.receipt.referenceId).toMatch(/^KND-/);
    expect(data.receipt.email).toBe("analyst@example.com");
    expect(data.receipt.stripeStatus).toBe("pending_ops_verification");
  });

  it("cancels matched active subscription at period end when STRIPE_SECRET_KEY is configured", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_mock_cancel";

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: [{ id: "cus_123" }] }), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: [{ id: "sub_abc" }] }), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: "sub_abc", cancel_at_period_end: true }), {
          status: 200,
        })
      );
    globalThis.fetch = fetchMock as typeof fetch;

    const res = await POST(
      new Request("http://localhost/api/billing/cancel", {
        method: "POST",
        body: JSON.stringify({
          email: "member@nurfinans.com",
          subscriptionId: "sub_abc",
          cancellationType: "ordinary_end_of_period",
        }),
      })
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.receipt.stripeStatus).toBe("stripe_cancel_at_period_end");
    expect(data.receipt.subscriptionId).toBe("sub_abc");
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("never modifies an unverified subscriptionId belonging to a different customer", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_mock_cancel";

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: [{ id: "cus_attacker" }] }), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: [{ id: "sub_owned_by_attacker" }] }), {
          status: 200,
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ url: "https://billing.stripe.com/session/abc" }), {
          status: 200,
        })
      );
    globalThis.fetch = fetchMock as typeof fetch;

    const res = await POST(
      new Request("http://localhost/api/billing/cancel", {
        method: "POST",
        body: JSON.stringify({
          email: "attacker@example.com",
          subscriptionId: "sub_victim_999",
          cancellationType: "ordinary_end_of_period",
        }),
      })
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.receipt.stripeStatus).toBe("stripe_portal_ready");
    expect(data.receipt.portalUrl).toBe("https://billing.stripe.com/session/abc");
    // Ensure POST /v1/subscriptions/sub_victim_999 was never called
    const calledUrls = fetchMock.mock.calls.map((c) => String(c[0]));
    expect(calledUrls.some((u) => u.includes("sub_victim_999"))).toBe(false);
  });

  it("cancels immediately via DELETE /v1/subscriptions/{id} for extraordinary_immediate", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_mock_cancel";

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: [{ id: "cus_imm" }] }), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: [{ id: "sub_imm" }] }), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: "sub_imm", status: "canceled" }), { status: 200 })
      );
    globalThis.fetch = fetchMock as typeof fetch;

    const res = await POST(
      new Request("http://localhost/api/billing/cancel", {
        method: "POST",
        headers: { "x-forwarded-for": "198.51.100.10" },
        body: JSON.stringify({
          email: "urgent@nurfinans.com",
          subscriptionId: "sub_imm",
          cancellationType: "extraordinary_immediate",
          reason: "Statutory cause §314 BGB",
        }),
      })
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.receipt.stripeStatus).toBe("stripe_cancelled_immediately");
    expect(data.receipt.subscriptionId).toBe("sub_imm");
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[2]?.[1]?.method).toBe("DELETE");
  });

  it("rejects malformed email addresses (double dots / missing TLD) with 400", async () => {
    for (const bad of ["user@domain..com", "bad@localhost"]) {
      const res = await POST(
        new Request("http://localhost/api/billing/cancel", {
          method: "POST",
          headers: { "x-forwarded-for": "198.51.100.11" },
          body: JSON.stringify({ email: bad }),
        })
      );
      expect(res.status).toBe(400);
      expect((await res.json()).code).toBe("INVALID_EMAIL");
    }
  });

  it("enforces per-IP rate limiting with HTTP 429", async () => {
    const testIp = "203.0.113.99";
    for (let i = 0; i < 15; i++) {
      const okRes = await POST(
        new Request("http://localhost/api/billing/cancel", {
          method: "POST",
          headers: { "x-forwarded-for": testIp },
          body: JSON.stringify({ email: "ratelimit@example.com" }),
        })
      );
      expect(okRes.status).toBe(200);
    }

    const limitedRes = await POST(
      new Request("http://localhost/api/billing/cancel", {
        method: "POST",
        headers: { "x-forwarded-for": testIp },
        body: JSON.stringify({ email: "ratelimit@example.com" }),
      })
    );
    expect(limitedRes.status).toBe(429);
    const limitedData = await limitedRes.json();
    expect(limitedData.code).toBe("RATE_LIMITED");
  });
});

