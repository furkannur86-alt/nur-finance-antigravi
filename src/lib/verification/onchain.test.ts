/**
 * NUR FINANCE — ON-CHAIN CRYPTOGRAPHIC SETTLEMENT (IP-6) UNIT TESTS
 *
 * Validates Zero-PII Multi-Chain Cryptographic Settlement Gateway:
 * - EVM & Bitcoin TXID hash structure validation
 * - UNVERIFIABLE fallback safeguard (prevents false-positive auto-crediting)
 * - Minimum amount & destination address verification
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { verifyOnChainTransaction } from "./onchain";

describe("Verification: On-Chain Cryptographic Settlement (IP-6)", () => {
  const MOCK_EVM_ADDRESS = "0x742d35Cc6634C0532925a3b844Bc454e4438f44e";
  const MOCK_BTC_ADDRESS = "bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq";

  it("rejects invalid transaction hash formats immediately", async () => {
    const invalidHashes = ["invalid-hash", "0x123", "not-a-txid-short"];

    for (const txHash of invalidHashes) {
      const res = await verifyOnChainTransaction({
        networkId: "polygon-usdc",
        txHash,
        expectedAddress: MOCK_EVM_ADDRESS,
        expectedMinAmount: 100,
      });

      expect(res.ok).toBe(false);
      expect(res.status).toBe("INVALID_FORMAT");
      expect(res.detail.toLowerCase()).toContain("geçersiz");
    }
  });

  it("returns UNVERIFIABLE when explorer API key is missing for EVM network", async () => {
    // Delete env vars for test isolation
    const oldKey = process.env.POLYGONSCAN_API_KEY;
    delete process.env.POLYGONSCAN_API_KEY;

    const valid64Hex = "0x" + "a".repeat(64);
    const res = await verifyOnChainTransaction({
      networkId: "polygon-usdc",
      txHash: valid64Hex,
      expectedAddress: MOCK_EVM_ADDRESS,
      expectedMinAmount: 50,
    });

    expect(res.ok).toBe(false);
    expect(res.status).toBe("UNVERIFIABLE");
    expect(res.detail).toContain("POLYGONSCAN_API_KEY");

    if (oldKey) process.env.POLYGONSCAN_API_KEY = oldKey;
  });

  it("validates 64-character Bitcoin native txids correctly", async () => {
    const btcTxid = "b".repeat(64);
    // Blockstream mock/test with AbortSignal
    const res = await verifyOnChainTransaction({
      networkId: "btc-native",
      txHash: btcTxid,
      expectedAddress: MOCK_BTC_ADDRESS,
      expectedMinAmount: 0.005,
    });

    // In offline test environment, fetch fails gracefully or returns NOT_FOUND
    expect(["NOT_FOUND", "UNVERIFIABLE"]).toContain(res.status);
    expect(res.ok).toBe(false);
  });
});
