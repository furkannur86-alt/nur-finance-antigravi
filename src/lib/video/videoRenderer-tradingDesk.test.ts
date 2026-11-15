import { describe, it, expect } from "vitest";
import type { TradingDeskData, TradingDeskAnchorFeed, TemplateType, MarketEntry } from "./videoRenderer";

describe("videoRenderer — Trading Desk 5-PIP Composite", () => {
  it("includes 'trading_desk' in TemplateType union", () => {
    const t: TemplateType = "trading_desk";
    expect(t).toBe("trading_desk");
  });

  it("TradingDeskAnchorFeed interface accepts all required fields", () => {
    const feed: TradingDeskAnchorFeed = {
      anchorId: "umay-nur",
      anchorName: "Umay Nur",
      role: "Chief Anchor & Global Face",
      isSpeaking: true,
      feedUrl: "https://stream.example.com/umay",
    };
    expect(feed.anchorId).toBe("umay-nur");
    expect(feed.isSpeaking).toBe(true);
  });

  it("TradingDeskData supports exactly 5 anchors for desk composite", () => {
    const anchors: TradingDeskAnchorFeed[] = [
      { anchorId: "umay-nur", anchorName: "Umay Nur", role: "Chief Anchor", isSpeaking: true },
      { anchorId: "victoria-ashworth", anchorName: "Victoria Ashworth", role: "Macro Strategist", isSpeaking: false },
      { anchorId: "nadia-haddad", anchorName: "Nadia Haddad", role: "Energy Strategist", isSpeaking: false },
      { anchorId: "maya-rivera", anchorName: "Maya Rivera", role: "Tech Quant", isSpeaking: false },
      { anchorId: "katharina-vogt", anchorName: "Katharina Vogt", role: "Fixed Income", isSpeaking: false },
    ];

    const data: TradingDeskData = {
      sessionTitle: "NUR Morning War Room",
      marketEvent: "Fed Rate Decision",
      timestamp: new Date().toISOString(),
      anchors,
      tickerBar: [
        { symbol: "SPX", price: 5320.15, change: 0.42, changeAbs: 22.3 },
        { symbol: "DAX", price: 18245.30, change: -0.18, changeAbs: -32.8 },
      ],
      breakingBanner: undefined,
    };

    expect(data.anchors).toHaveLength(5);
    expect(data.anchors.filter(a => a.isSpeaking)).toHaveLength(1);
    expect(data.sessionTitle).toBe("NUR Morning War Room");
  });

  it("TradingDeskData tickerBar uses MarketEntry interface", () => {
    const entry: MarketEntry = { symbol: "BIST100", price: 10284.5, change: 1.23, changeAbs: 125.4 };
    expect(entry.symbol).toBe("BIST100");
    expect(entry.change).toBeGreaterThan(0);
  });

  it("supports optional breakingBanner for news overlays", () => {
    const data: TradingDeskData = {
      sessionTitle: "Emergency Session",
      timestamp: new Date().toISOString(),
      anchors: [
        { anchorId: "umay-nur", anchorName: "Umay Nur", role: "Chief Anchor", isSpeaking: true },
      ],
      tickerBar: [],
      breakingBanner: "Hormuz Strait blockade — oil surges 8%",
    };

    expect(data.breakingBanner).toContain("Hormuz");
  });

  it("supports optional marketEvent field", () => {
    const data: TradingDeskData = {
      sessionTitle: "Weekly Review",
      timestamp: new Date().toISOString(),
      anchors: [],
      tickerBar: [],
    };

    expect(data.marketEvent).toBeUndefined();
  });
});
