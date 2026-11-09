import { describe, it, expect } from "vitest";
import { logAuditEvent, verifyChainIntegrity, computeBlockHash } from "./audit-logger";

describe("Phase 6: Compliance Audit Logger & WORM Hash Chaining", () => {
  it("creates cryptographically chained audit events with valid HMAC signatures", async () => {
    const entry1 = await logAuditEvent({
      actorEmail: "compliance@nurfinans.com",
      actionType: "TIER_UPGRADE",
      resourceType: "user_entitlements",
      resourceId: "usr_test_101",
      payload: { fromTier: "FREE", toTier: "REUTERS", approvalHash: "0xabc123" },
    });

    const entry2 = await logAuditEvent({
      actorEmail: "trader@nomura.com",
      actionType: "ORDER_SUBMITTED",
      resourceType: "order_ticket",
      resourceId: "ord_777",
      payload: { symbol: "BTC/USD", side: "BUY", quantity: 0.25, router: "TWAP" },
    });

    expect(entry1.prevHash).toBeDefined();
    expect(entry2.prevHash).toBe(entry1.currentHash);
    expect(entry2.hmacSignature).toHaveLength(64);

    const isChainValid = verifyChainIntegrity();
    expect(isChainValid).toBe(true);
  });

  it("detects tampering when payload is manipulated", () => {
    const prevHash = "0000000000000000000000000000000000000000000000000000000000000000";
    const ts = new Date().toISOString();
    const originalPayload = { balance: 10000 };
    const tamperedPayload = { balance: 999999 };

    const originalHash = computeBlockHash(prevHash, originalPayload, "ORDER_SUBMITTED", ts);
    const tamperedHash = computeBlockHash(prevHash, tamperedPayload, "ORDER_SUBMITTED", ts);

    expect(originalHash).not.toBe(tamperedHash);
  });
});

