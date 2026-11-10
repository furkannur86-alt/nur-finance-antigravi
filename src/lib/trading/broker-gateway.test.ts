import { describe, it, expect } from "vitest";
import {
  validatePreTradeRisk,
  executeUnifiedOrder,
  getUnifiedAccountSummaries,
} from "./broker-gateway";

describe("Broker Connection Bridge & Dynamic Pre-Trade Risk Guard (§32 KWG / MiFID II)", () => {
  it("approves compliant orders within 5% NAV threshold", () => {
    const risk = validatePreTradeRisk(
      {
        broker: "ALPACA",
        symbol: "NVDA",
        side: "BUY",
        type: "LIMIT",
        quantity: 100,
        price: 140,
      },
      140,
      { accountNavUsd: 1_000_000, currentVix: 16 }
    );

    // 100 * 140 = $14,000 <= $50,000 (5% of 1M)
    expect(risk.allowed).toBe(true);
    expect(risk.dynamicMaxUsd).toBe(50_000);
  });

  it("rejects orders exceeding 5% NAV threshold", () => {
    const risk = validatePreTradeRisk(
      {
        broker: "ALPACA",
        symbol: "NVDA",
        side: "BUY",
        type: "MARKET",
        quantity: 500, // 500 * 140 = $70,000 > $50,000
      },
      140,
      { accountNavUsd: 1_000_000, currentVix: 16 }
    );

    expect(risk.allowed).toBe(false);
    expect(risk.reason).toContain("exceeds dynamic NAV/volatility risk threshold");
  });

  it("halves maximum order threshold when VIX > 30 (volatility circuit breaker)", () => {
    const calmRisk = validatePreTradeRisk(
      {
        broker: "ALPACA",
        symbol: "AAPL",
        side: "BUY",
        type: "MARKET",
        quantity: 100,
      },
      200,
      { accountNavUsd: 1_000_000, currentVix: 15 }
    );
    expect(calmRisk.dynamicMaxUsd).toBe(50_000);

    const volatileRisk = validatePreTradeRisk(
      {
        broker: "ALPACA",
        symbol: "AAPL",
        side: "BUY",
        type: "MARKET",
        quantity: 100,
      },
      200,
      { accountNavUsd: 1_000_000, currentVix: 35 }
    );
    // VIX 35 > 30 -> 50,000 * 0.5 = 25,000
    expect(volatileRisk.dynamicMaxUsd).toBe(25_000);
  });

  it("triggers fat-finger guard when limit price deviates >3% from market reference", () => {
    const fatFingerRisk = validatePreTradeRisk(
      {
        broker: "ALPACA",
        symbol: "AAPL",
        side: "BUY",
        type: "LIMIT",
        quantity: 10,
        price: 250, // Reference is 200, +25% deviation
      },
      200,
      { accountNavUsd: 1_000_000, currentVix: 16 }
    );

    expect(fatFingerRisk.allowed).toBe(false);
    expect(fatFingerRisk.reason).toContain("Fat-finger guard");
  });

  it("executes unified orders on Paper Simulator sandbox with realistic fill and timestamp", async () => {
    const res = await executeUnifiedOrder({
      broker: "PAPER_SIMULATOR",
      symbol: "MSFT",
      side: "BUY",
      type: "MARKET",
      quantity: 50,
    });

    expect(res.success).toBe(true);
    expect(res.status).toBe("FILLED");
    expect(res.broker).toBe("PAPER_SIMULATOR");
    expect(res.executedQuantity).toBe(50);
    expect(res.executedPrice).toBeGreaterThan(0);
    expect(res.timestamp).toBeDefined();
  });

  it("returns multi-broker account summaries", async () => {
    const accounts = await getUnifiedAccountSummaries();
    expect(accounts.length).toBeGreaterThanOrEqual(3);

    const paperAcc = accounts.find((a) => a.broker === "PAPER_SIMULATOR");
    expect(paperAcc).toBeDefined();
    expect(paperAcc?.status).toBe("CONNECTED");
    expect(paperAcc?.buyingPowerUsd).toBeGreaterThan(0);
  });
});

