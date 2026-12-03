import { createHmac } from "node:crypto";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  buildIyzicoAuthHeader,
  CORPORATE_BANK_WIRE_DETAILS,
  createBankWireInvoice,
  createIyzicoCheckout,
  createKomojuCheckout,
  createLemonSqueezyCheckout,
  createPaddleCheckout,
  createPayPalCheckout,
  getPaymentProviderCatalog,
  verifyKomojuSignature,
  verifyLemonSqueezySignature,
  verifyPaddleSignature,
} from "./multiRailProviders";

describe("multiRailProviders — Paddle, Lemon Squeezy, iyzico & Stripe", () => {
  const savedEnv = { ...process.env };

  beforeEach(() => {
    delete process.env.PADDLE_API_KEY;
    delete process.env.PADDLE_PRICE_PRO_MONTH;
    delete process.env.LEMONSQUEEZY_API_KEY;
    delete process.env.LEMONSQUEEZY_STORE_ID;
    delete process.env.LEMONSQUEEZY_VARIANT_PRO_MONTH;
    delete process.env.IYZICO_API_KEY;
    delete process.env.IYZICO_SECRET_KEY;
  });

  afterEach(() => {
    process.env = { ...savedEnv };
  });

  it("exposes all 7 payment rails in provider catalog (including PayPal, KOMOJU JP & Live Bank Wire)", () => {
    const ids = getPaymentProviderCatalog().map((p) => p.id);
    expect(ids).toEqual(["paddle", "lemonsqueezy", "iyzico", "stripe", "paypal", "komoju", "bank_wire"]);
    const wire = getPaymentProviderCatalog().find((p) => p.id === "bank_wire");
    expect(wire?.configured).toBe(true);
  });

  it("verifies KOMOJU Japan HMAC-SHA256 webhook signature and fails closed when key unset", async () => {
    const secret = "kmj_whsec_test_789";
    const body = '{"type":"payment.captured"}';
    const sig = createHmac("sha256", secret).update(body).digest("hex");
    expect(verifyKomojuSignature(body, sig, secret)).toBe(true);
    expect(verifyKomojuSignature(body, "0".repeat(64), secret)).toBe(false);

    const k = await createKomojuCheckout({
      provider: "komoju",
      tierId: "pro",
      tierName: "Pro Charting",
      interval: "month",
      zoneId: "zone1_sovereign_usd",
      unitAmountCents: 4900,
      currency: "JPY",
      origin: "https://nurfinance.com",
    });
    expect(k.ok).toBe(false);
    expect(k.status).toBe(503);
  });

  it("generates a live Corporate Bank Wire / EFT / SWIFT invoice with verified İş Bankası IBAN", async () => {
    const baseInput = {
      tierId: "pro" as const,
      tierName: "Pro Charting",
      interval: "month" as const,
      zoneId: "zone2_eea_eur" as const,
      unitAmountCents: 3900,
      currency: "EUR",
      origin: "https://nurfinance.com",
    };

    const wire = createBankWireInvoice({ ...baseInput, provider: "bank_wire" });
    expect(wire.ok).toBe(true);
    expect(wire.referenceCode).toMatch(/^NUR-PRO-[A-F0-9]{8}$/);
    expect(wire.wireDetails.iban).toBe(CORPORATE_BANK_WIRE_DETAILS.iban);
    expect(wire.wireDetails.swiftBic).toBe("ISBKTRISXXX");

    const pp = await createPayPalCheckout({ ...baseInput, provider: "paypal" });
    expect(pp.ok).toBe(false);
    expect(pp.status).toBe(503);
  });

  it("verifies Paddle Billing v2 ts;h1 HMAC-SHA256 signatures and rejects tampered payloads", () => {
    const secret = "pdl_whsec_test_123";
    const body = '{"event_type":"transaction.completed"}';
    const ts = "1733220000";
    const h1 = createHmac("sha256", secret).update(`${ts}:${body}`).digest("hex");

    expect(verifyPaddleSignature(body, `ts=${ts};h1=${h1}`, secret)).toBe(true);
    expect(verifyPaddleSignature(body + "x", `ts=${ts};h1=${h1}`, secret)).toBe(false);
    expect(verifyPaddleSignature(body, null, secret)).toBe(false);
  });

  it("verifies Lemon Squeezy X-Signature HMAC-SHA256 and rejects forged headers", () => {
    const secret = "ls_whsec_test_456";
    const body = '{"meta":{"event_name":"subscription_created"}}';
    const sig = createHmac("sha256", secret).update(body).digest("hex");

    expect(verifyLemonSqueezySignature(body, sig, secret)).toBe(true);
    expect(verifyLemonSqueezySignature(body, "0".repeat(64), secret)).toBe(false);
    expect(verifyLemonSqueezySignature(body, "short", secret)).toBe(false);
  });

  it("builds valid IYZWSv2 base64 Authorization headers for iyzico", () => {
    const hdr = buildIyzicoAuthHeader("api-k", "sec-k", "/payment/test", '{"a":1}', "rnd123");
    expect(hdr.startsWith("IYZWSv2 ")).toBe(true);
    const decoded = Buffer.from(hdr.slice(8), "base64").toString("utf-8");
    expect(decoded).toContain("apiKey:api-k&randomKey:rnd123&signature:");
  });

  it("fails closed with HTTP 503 when provider keys are not configured", async () => {
    const baseInput = {
      tierId: "pro" as const,
      tierName: "Pro Charting",
      interval: "month" as const,
      zoneId: "zone2_eea_eur" as const,
      unitAmountCents: 3900,
      currency: "EUR",
      origin: "https://nurfinance.com",
    };

    const p = await createPaddleCheckout({ ...baseInput, provider: "paddle" });
    expect(p.ok).toBe(false);
    expect(p.status).toBe(503);

    const ls = await createLemonSqueezyCheckout({ ...baseInput, provider: "lemonsqueezy" });
    expect(ls.ok).toBe(false);
    expect(ls.status).toBe(503);

    const iy = await createIyzicoCheckout({ ...baseInput, provider: "iyzico" });
    expect(iy.ok).toBe(false);
    expect(iy.status).toBe(503);
  });

  it("creates checkout URLs cleanly when credentials & API responses succeed", async () => {
    process.env.PADDLE_API_KEY = "pdl_live_key";
    process.env.PADDLE_PRICE_PRO_MONTH = "pri_01abc";
    const p = await createPaddleCheckout({
      provider: "paddle",
      tierId: "pro",
      tierName: "Pro Charting",
      interval: "month",
      zoneId: "zone2_eea_eur",
      unitAmountCents: 3900,
      currency: "EUR",
      origin: "https://nurfinance.com",
      fetchImpl: (async () =>
        new Response(
          JSON.stringify({ data: { id: "txn_123", checkout: { url: "https://checkout.paddle.com/txn_123" } } }),
          { status: 200 }
        )) as unknown as typeof fetch,
    });
    expect(p.ok).toBe(true);
    expect(p.checkoutUrl).toBe("https://checkout.paddle.com/txn_123");
  });
});
