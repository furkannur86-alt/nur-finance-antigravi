/**
 * NUR FINANCE — BILLING & CHECKOUT (PHASE 1) UNIT TESTS
 *
 * Validates 5-tier pricing checkout flow:
 * - Free tier instant activation
 * - Sovereign tier cryptographic gatekeeping (403 on missing token)
 * - NCC credits discount payment (MiCA limited network deduction)
 * - Missing tierId validation (400)
 */

import { describe, it, expect } from "vitest";
import { POST } from "./route";
import { NextRequest } from "next/server";

describe("Billing: 5-Tier Checkout Flow & NCC Payment", () => {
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

  it("activates Free tier instantly without payment", async () => {
    const req = new NextRequest("http://localhost:3000/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({ tierId: "free" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.mode).toBe("INSTANT_ACTIVATION");
    expect(data.redirectUrl).toBe("/terminal/pro");
  });

  it("blocks Sovereign tier when inviteToken is missing (403)", async () => {
    const req = new NextRequest("http://localhost:3000/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({ tierId: "sovereign" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.success).toBe(false);
    expect(data.requiresInvite).toBe(true);
  });

  it("authorizes Sovereign tier when valid inviteToken is provided", async () => {
    const req = new NextRequest("http://localhost:3000/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({ tierId: "sovereign", inviteToken: "NUR-SOVEREIGN-HMAC-KEY" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.tierId).toBe("sovereign");
  });

  it("processes NCC Credits payment and deducts correct compute points", async () => {
    const req = new NextRequest("http://localhost:3000/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({ tierId: "pro", provider: "ncc_credits" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.provider).toBe("ncc_credits");
    expect(data.creditsDeducted).toBe(490);
  });

  it("rejects unknown tierId with 400", async () => {
    const req = new NextRequest("http://localhost:3000/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({ tierId: "managed-portfolio-scam" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("supports Prop Challenge one-time evaluation checkout ($179/$359/$579/$1089)", async () => {
    const req = new NextRequest("http://localhost:3000/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({ tierId: "prop-50k", provider: "stripe", idempotencyKey: "prop-idem-1" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.amount).toBe(359);
    expect(data.currency).toBe("USD");
    expect(data.billingMode).toBe("ONE_TIME_EVALUATION");

    // Replaying identical idempotency key returns cached result cleanly
    const replayReq = new NextRequest("http://localhost:3000/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({ tierId: "prop-50k", provider: "stripe", idempotencyKey: "prop-idem-1" }),
    });
    const replayRes = await POST(replayReq);
    const replayData = await replayRes.json();
    expect(replayData.idempotentReplay).toBe(true);
    expect(replayData.amount).toBe(359);
  });
});
