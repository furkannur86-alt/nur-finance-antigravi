/**
 * NUR FINANCE — PAYMENT VERIFICATION UNIT TESTS
 *
 * Validates:
 * - Permanent rejection of deprecated crypto wallet settlements (USDT/USDC/BTC)
 * - Stripe Checkout session & B2B invoice reference format validation
 * - Fail-closed UNVERIFIABLE safeguard when STRIPE_SECRET_KEY is absent
 */

import { describe, it, expect } from "vitest";
import {
  verifyOnChainTransaction,
  verifyPaymentReference,
  DEPRECATED_CRYPTO_NETWORKS,
} from "./onchain";

describe("Verification: Stripe SaaS & B2B Invoice Payment Verification", () => {
  it("permanently rejects all deprecated crypto wallet settlement networks", async () => {
    for (const networkId of DEPRECATED_CRYPTO_NETWORKS) {
      const res = await verifyOnChainTransaction({
        networkId,
        txHash: "0x" + "a".repeat(64),
      });

      expect(res.ok).toBe(false);
      expect(res.status).toBe("DEPRECATED_CRYPTO_DISABLED");
    }
  });

  it("rejects invalid Stripe session and B2B invoice formats immediately", async () => {
    const badStripe = await verifyPaymentReference({
      rail: "stripe_session",
      referenceId: "invalid-session",
    });
    expect(badStripe.ok).toBe(false);
    expect(badStripe.status).toBe("INVALID_FORMAT");

    const badInvoice = await verifyPaymentReference({
      rail: "b2b_invoice",
      referenceId: "INV-123",
    });
    expect(badInvoice.ok).toBe(false);
    expect(badInvoice.status).toBe("INVALID_FORMAT");
  });

  it("fails closed with UNVERIFIABLE when STRIPE_SECRET_KEY is missing", async () => {
    const oldKey = process.env.STRIPE_SECRET_KEY;
    delete process.env.STRIPE_SECRET_KEY;

    const res = await verifyPaymentReference({
      rail: "stripe_session",
      referenceId: "cs_test_" + "a".repeat(24),
      expectedMinEur: 49,
    });

    expect(res.ok).toBe(false);
    expect(res.status).toBe("UNVERIFIABLE");
    expect(res.detail).toContain("STRIPE_SECRET_KEY");

    if (oldKey) process.env.STRIPE_SECRET_KEY = oldKey;
  });

  it("routes valid B2B invoice references to manual accounting review (UNVERIFIABLE)", async () => {
    const res = await verifyPaymentReference({
      rail: "b2b_invoice",
      referenceId: "B2B-INV-2026-0042",
    });

    expect(res.ok).toBe(false);
    expect(res.status).toBe("UNVERIFIABLE");
  });
});
