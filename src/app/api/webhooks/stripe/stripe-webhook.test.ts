import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "./route";

function signPayload(rawBody: string, secret: string, timestampSec = Math.floor(Date.now() / 1000)): string {
  const sig = createHmac("sha256", secret).update(`${timestampSec}.${rawBody}`).digest("hex");
  return `t=${timestampSec},v1=${sig}`;
}

describe("Stripe Webhook (/api/webhooks/stripe)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns 503 when STRIPE_WEBHOOK_SECRET is missing", async () => {
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "");
    const req = new NextRequest("http://localhost:3000/api/webhooks/stripe", {
      method: "POST",
      body: JSON.stringify({ id: "evt_1", type: "checkout.session.completed" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(503);
  });

  it("rejects missing or forged Stripe-Signature with 400", async () => {
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_test_secret_123");
    const body = JSON.stringify({ id: "evt_bad", type: "checkout.session.completed" });

    const missingRes = await POST(
      new NextRequest("http://localhost:3000/api/webhooks/stripe", {
        method: "POST",
        body,
      })
    );
    expect(missingRes.status).toBe(400);

    const forgedRes = await POST(
      new NextRequest("http://localhost:3000/api/webhooks/stripe", {
        method: "POST",
        headers: { "stripe-signature": `t=${Math.floor(Date.now() / 1000)},v1=${"a".repeat(64)}` },
        body,
      })
    );
    expect(forgedRes.status).toBe(400);
  });

  it("rejects expired timestamps outside 300s replay window", async () => {
    const secret = "whsec_test_secret_123";
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", secret);
    const body = JSON.stringify({ id: "evt_old", type: "checkout.session.completed" });
    const oldTs = Math.floor(Date.now() / 1000) - 600;

    const res = await POST(
      new NextRequest("http://localhost:3000/api/webhooks/stripe", {
        method: "POST",
        headers: { "stripe-signature": signPayload(body, secret, oldTs) },
        body,
      })
    );
    expect(res.status).toBe(400);
  });

  it("processes verified checkout.session.completed and resolves tierCatalog TierId", async () => {
    const secret = "whsec_test_secret_123";
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", secret);
    const body = JSON.stringify({
      id: "evt_checkout_ok_1",
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_test_1",
          customer: "cus_123",
          subscription: "sub_123",
          customer_email: "quant@nurfinans.com",
          metadata: { tierId: "professional" },
        },
      },
    });

    const req = new NextRequest("http://localhost:3000/api/webhooks/stripe", {
      method: "POST",
      headers: { "stripe-signature": signPayload(body, secret) },
      body,
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.received).toBe(true);
    expect(data.resolvedTier).toBe("quant_pro");

    // Duplicate event replay is deduplicated cleanly
    const dupRes = await POST(
      new NextRequest("http://localhost:3000/api/webhooks/stripe", {
        method: "POST",
        headers: { "stripe-signature": signPayload(body, secret) },
        body,
      })
    );
    expect((await dupRes.json()).duplicate).toBe(true);
  });

  it("downgrades to observer on customer.subscription.deleted", async () => {
    const secret = "whsec_test_secret_123";
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", secret);
    const body = JSON.stringify({
      id: "evt_sub_del_1",
      type: "customer.subscription.deleted",
      data: {
        object: {
          id: "sub_123",
          customer: "cus_123",
          metadata: { tierId: "quant_pro" },
        },
      },
    });

    const res = await POST(
      new NextRequest("http://localhost:3000/api/webhooks/stripe", {
        method: "POST",
        headers: { "stripe-signature": signPayload(body, secret) },
        body,
      })
    );
    expect(res.status).toBe(200);
    expect((await res.json()).resolvedTier).toBe("observer");
  });

  it("resolves quant_pro, institutional, and enterprise_team from lookup_key or unit_amount without downgrading to pro", async () => {
    const secret = "whsec_test_secret_123";
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", secret);

    const cases = [
      {
        id: "evt_sub_lookup_quant",
        status: "active",
        items: { data: [{ price: { lookup_key: "quant_pro_annual" } }] },
        expectedTier: "quant_pro",
      },
      {
        id: "evt_sub_amt_inst",
        status: "active",
        items: { data: [{ price: { unit_amount: 44900 } }] },
        expectedTier: "institutional",
      },
      {
        id: "evt_sub_amt_ent",
        status: "active",
        items: { data: [{ price: { unit_amount: 958800 } }] },
        expectedTier: "enterprise_team",
      },
    ];

    for (const c of cases) {
      const body = JSON.stringify({
        id: c.id,
        type: "customer.subscription.updated",
        data: {
          object: {
            id: "sub_tier_keep",
            customer: "cus_tier_keep",
            status: c.status,
            items: c.items,
          },
        },
      });
      const res = await POST(
        new NextRequest("http://localhost:3000/api/webhooks/stripe", {
          method: "POST",
          headers: { "stripe-signature": signPayload(body, secret) },
          body,
        })
      );
      expect(res.status).toBe(200);
      expect((await res.json()).resolvedTier).toBe(c.expectedTier);
    }

    // Absent metadata + unknown price must return null, never silently downgrade to "pro"
    const unknownBody = JSON.stringify({
      id: "evt_sub_unknown_price",
      type: "customer.subscription.updated",
      data: {
        object: {
          id: "sub_unknown",
          customer: "cus_unknown",
          status: "active",
          items: { data: [{ price: { unit_amount: 123456 } }] },
        },
      },
    });
    const unknownRes = await POST(
      new NextRequest("http://localhost:3000/api/webhooks/stripe", {
        method: "POST",
        headers: { "stripe-signature": signPayload(unknownBody, secret) },
        body: unknownBody,
      })
    );
    expect(unknownRes.status).toBe(200);
    expect((await unknownRes.json()).resolvedTier).toBeNull();
  });

  it("handles past_due without silent pro downgrade and downgrades unpaid to observer", async () => {
    const secret = "whsec_test_secret_123";
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", secret);

    const pastDueBody = JSON.stringify({
      id: "evt_sub_past_due",
      type: "customer.subscription.updated",
      data: {
        object: {
          id: "sub_pd",
          customer: "cus_pd",
          status: "past_due",
          items: { data: [{ price: { unit_amount: 14900 } }] },
        },
      },
    });
    const pdRes = await POST(
      new NextRequest("http://localhost:3000/api/webhooks/stripe", {
        method: "POST",
        headers: { "stripe-signature": signPayload(pastDueBody, secret) },
        body: pastDueBody,
      })
    );
    expect(pdRes.status).toBe(200);
    const pdData = await pdRes.json();
    expect(pdData.resolvedTier).toBe("quant_pro");
    expect(pdData.billingStatus).toBe("past_due");

    const unpaidBody = JSON.stringify({
      id: "evt_sub_unpaid",
      type: "customer.subscription.updated",
      data: {
        object: {
          id: "sub_pd",
          customer: "cus_pd",
          status: "unpaid",
          metadata: { tierId: "quant_pro" },
        },
      },
    });
    const unpaidRes = await POST(
      new NextRequest("http://localhost:3000/api/webhooks/stripe", {
        method: "POST",
        headers: { "stripe-signature": signPayload(unpaidBody, secret) },
        body: unpaidBody,
      })
    );
    expect(unpaidRes.status).toBe(200);
    expect((await unpaidRes.json()).resolvedTier).toBe("observer");
  });

  it("handles invoice.payment_failed cleanly", async () => {
    const secret = "whsec_test_secret_123";
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", secret);

    const body = JSON.stringify({
      id: "evt_inv_fail_1",
      type: "invoice.payment_failed",
      data: {
        object: {
          id: "in_fail_1",
          customer: "cus_fail",
          subscription: "sub_fail",
          customer_email: "billing@nurfinans.com",
          attempt_count: 1,
          next_payment_attempt: 1799999999,
          subscription_details: { metadata: { tierId: "quant_pro" } },
        },
      },
    });

    const res = await POST(
      new NextRequest("http://localhost:3000/api/webhooks/stripe", {
        method: "POST",
        headers: { "stripe-signature": signPayload(body, secret) },
        body,
      })
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.received).toBe(true);
    expect(data.paymentFailed).toBe(true);
    expect(data.billingStatus).toBe("payment_failed");
    expect(data.resolvedTier).toBe("quant_pro");
  });
});

