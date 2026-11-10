import { describe, it, expect } from "vitest";
import { validatePreTradeRisk } from "./pre-trade-risk";

describe("Pre-Trade Risk & Compliance Guard (§32 KWG / MiFID II)", () => {
  it("allows compliant order within 5% NAV and 2% ADV thresholds", () => {
    const res = validatePreTradeRisk(
      {
        symbol: "NVDA",
        side: "BUY",
        type: "LIMIT",
        quantity: 100,
        price: 122.35,
      },
      122.35,
      {
        accountNavUsd: 1_000_000,
        currentVix: 18,
        adv20Usd: 50_000_000,
      }
    );

    expect(res.allowed).toBe(true);
    expect(res.navSharePct).toBeCloseTo(1.22, 2);
    expect(res.advSharePct).toBeLessThan(1.0);
    expect(res.isVixBrakeActive).toBe(false);
  });

  it("blocks order exceeding 5% NAV threshold", () => {
    const res = validatePreTradeRisk(
      {
        symbol: "AAPL",
        side: "BUY",
        type: "MARKET",
        quantity: 500, // 500 * $200 = $100,000 (10% of $1M NAV)
      },
      200,
      {
        accountNavUsd: 1_000_000,
        currentVix: 18,
        adv20Usd: 100_000_000,
      }
    );

    expect(res.allowed).toBe(false);
    expect(res.reason).toContain("Risk Guard Sınırı");
    expect(res.navSharePct).toBe(10);
  });

  it("activates volatility circuit breaker when VIX > 30 and cuts limit by 50%", () => {
    const nav = 1_000_000;
    // Normal limit = 5% of $1M = $50,000
    // Under VIX > 30, limit = $25,000
    const res = validatePreTradeRisk(
      {
        symbol: "SPY",
        side: "BUY",
        type: "LIMIT",
        quantity: 60, // 60 * $500 = $30,000 (exceeds $25k VIX-reduced limit)
        price: 500,
      },
      500,
      {
        accountNavUsd: nav,
        currentVix: 35, // Trigger circuit breaker!
        adv20Usd: 200_000_000,
      }
    );

    expect(res.allowed).toBe(false);
    expect(res.isVixBrakeActive).toBe(true);
    expect(res.dynamicMaxUsd).toBe(25_000);
    expect(res.reason).toContain("VIX > 30 freni devrede");
  });

  it("detects and blocks fat-finger limit price deviation (>= 3%)", () => {
    const res = validatePreTradeRisk(
      {
        symbol: "MSFT",
        side: "BUY",
        type: "LIMIT",
        quantity: 10,
        price: 480, // Market is $400 -> 20% deviation!
      },
      400,
      {
        accountNavUsd: 1_000_000,
        currentVix: 18,
        adv20Usd: 50_000_000,
      }
    );

    expect(res.allowed).toBe(false);
    expect(res.fatFingerDeviationPct).toBe(20);
    expect(res.reason).toContain("Fat-Finger Koruması");
  });

  it("blocks order exceeding 2% ADV liquidity threshold", () => {
    const res = validatePreTradeRisk(
      {
        symbol: "SMALLCAP",
        side: "BUY",
        type: "LIMIT",
        quantity: 2000, // 2000 * $20 = $40,000
        price: 20,
      },
      20,
      {
        accountNavUsd: 2_000_000, // NAV limit is $100k
        currentVix: 18,
        adv20Usd: 1_000_000, // 2% ADV is only $20k!
      }
    );

    expect(res.allowed).toBe(false);
    expect(res.reason).toContain("Likidite Sınırı Aşıldı");
  });
});
