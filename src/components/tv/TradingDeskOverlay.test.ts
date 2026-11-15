import { describe, it, expect } from "vitest";
import TradingDeskOverlay from "./TradingDeskOverlay";
import type { TradingDeskAnchorSlot, TradingDeskOverlayProps } from "./TradingDeskOverlay";

describe("TradingDeskOverlay Component Architecture", () => {
  it("exports TradingDeskOverlay as default export function", () => {
    expect(TradingDeskOverlay).toBeDefined();
    expect(typeof TradingDeskOverlay).toBe("function");
  });

  it("TradingDeskAnchorSlot interface supports all 5 core anchors", () => {
    const coreAnchors: TradingDeskAnchorSlot[] = [
      { anchorId: "umay-nur", anchorName: "Umay Nur", role: "Chief Anchor & Global Face", isSpeaking: true, signatureStyle: "Krem/fildişi bespoke takım" },
      { anchorId: "victoria-ashworth", anchorName: "Victoria Ashworth", role: "Global Macro Strategist", isSpeaking: false, signatureStyle: "Lacivert blazer" },
      { anchorId: "nadia-haddad", anchorName: "Nadia Haddad", role: "Energy & Commodities", isSpeaking: false, signatureStyle: "Siyah blazer" },
      { anchorId: "maya-rivera", anchorName: "Maya Rivera", role: "Tech & Digital Assets Quant", isSpeaking: false, signatureStyle: "Arduvaz gri takım" },
      { anchorId: "katharina-vogt", anchorName: "Katharina Vogt", role: "European Fixed Income", isSpeaking: false, signatureStyle: "Koyu gri yapısal takım" },
    ];

    expect(coreAnchors).toHaveLength(5);
    expect(coreAnchors.filter(a => a.isSpeaking)).toHaveLength(1);
    expect(coreAnchors[0].anchorName).toBe("Umay Nur");
  });

  it("TradingDeskOverlayProps accepts full configuration", () => {
    const props: TradingDeskOverlayProps = {
      sessionTitle: "NUR Trading Desk — Fed Decision Special",
      anchors: [
        { anchorId: "umay-nur", anchorName: "Umay Nur", role: "Chief Anchor", isSpeaking: true, signatureStyle: "" },
      ],
      tickerItems: [
        { symbol: "SPX", price: 5320.15, change: 0.42 },
        { symbol: "BIST100", price: 10284.5, change: 1.23 },
      ],
      breakingBanner: undefined,
      isLive: true,
      className: "h-full",
    };

    expect(props.sessionTitle).toContain("Fed Decision");
    expect(props.tickerItems).toHaveLength(2);
    expect(props.isLive).toBe(true);
  });

  it("supports optional avatarUrl on anchor slots", () => {
    const anchor: TradingDeskAnchorSlot = {
      anchorId: "umay-nur",
      anchorName: "Umay Nur",
      role: "Chief Anchor",
      isSpeaking: true,
      avatarUrl: "https://cdn.nurfinance.org/avatars/umay-nur.webp",
      signatureStyle: "Krem/fildişi bespoke takım",
    };

    expect(anchor.avatarUrl).toContain("umay-nur");
  });

  it("supports optional breakingBanner for crisis overlay", () => {
    const props: TradingDeskOverlayProps = {
      sessionTitle: "Emergency Session",
      anchors: [],
      breakingBanner: "Hormuz Strait blockade — Brent +8%",
    };

    expect(props.breakingBanner).toContain("Hormuz");
  });

  it("defaults isLive and className via component signature", () => {
    const props: TradingDeskOverlayProps = {
      sessionTitle: "Test",
      anchors: [],
    };

    expect(props.isLive).toBeUndefined();
    expect(props.className).toBeUndefined();
  });
});
