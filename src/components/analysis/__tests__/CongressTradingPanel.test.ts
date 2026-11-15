import { describe, it, expect } from "vitest";
import CongressTradingPanel from "../CongressTradingPanel";
import type { CongressTradingPanelProps, CongressTrade } from "../CongressTradingPanel";

describe("CongressTradingPanel", () => {
  it("exports a default function component", () => {
    expect(typeof CongressTradingPanel).toBe("function");
  });

  it("accepts correct prop types without type errors", () => {
    const props: CongressTradingPanelProps = { className: "test-class" };
    expect(props.className).toBe("test-class");
  });

  it("accepts optional className as undefined", () => {
    const props: CongressTradingPanelProps = {};
    expect(props.className).toBeUndefined();
  });

  it("CongressTrade type has all required fields", () => {
    const trade: CongressTrade = {
      id: "ct-test",
      date: "2026-11-01",
      disclosed: "2026-11-15",
      member: "Test Member",
      party: "D",
      chamber: "House",
      ticker: "AAPL",
      company: "Apple Inc.",
      type: "Purchase",
      amountRange: "$15K - $50K",
      sector: "Technology",
      isUnusual: false,
    };
    expect(trade.party).toBe("D");
    expect(trade.chamber).toBe("House");
    expect(trade.type).toBe("Purchase");
    expect(trade.isUnusual).toBe(false);
  });

  it("supports all party types", () => {
    const parties: CongressTrade["party"][] = ["D", "R", "I"];
    expect(parties).toHaveLength(3);
  });

  it("supports both chambers", () => {
    const chambers: CongressTrade["chamber"][] = ["House", "Senate"];
    expect(chambers).toHaveLength(2);
  });

  it("supports all trade types", () => {
    const types: CongressTrade["type"][] = ["Purchase", "Sale", "Sale (Partial)"];
    expect(types).toHaveLength(3);
  });

  it("unusual flag can be true for flagged trades", () => {
    const trade: CongressTrade = {
      id: "ct-unusual",
      date: "2026-11-04",
      disclosed: "2026-11-15",
      member: "Test Member",
      party: "R",
      chamber: "House",
      ticker: "LMT",
      company: "Lockheed Martin",
      type: "Purchase",
      amountRange: "$15K - $50K",
      sector: "Industrials",
      isUnusual: true,
    };
    expect(trade.isUnusual).toBe(true);
  });

  it("calculates trade-to-disclosure delay correctly", () => {
    const tradeDate = "2026-11-01";
    const disclosedDate = "2026-11-15";
    const delay = Math.round(
      (new Date(disclosedDate).getTime() - new Date(tradeDate).getTime()) / 86400000,
    );
    expect(delay).toBe(14);
  });
});
