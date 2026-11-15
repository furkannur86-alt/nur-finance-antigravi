import { describe, it, expect } from "vitest";
import {
  generateThumbnailTemplate,
  getTradingDeskTemplate,
  getBreakingNewsTemplate,
  getIndividualTakeTemplate,
  getShortsTemplate,
  getNURBrandColors,
  type ThumbnailGenerationRequest,
} from "./thumbnailTemplates";

describe("Thumbnail Templates", () => {
  it("returns NUR brand colors matching videoRenderer palette", () => {
    const colors = getNURBrandColors();
    expect(colors.primary).toBe("#0055ff");
    expect(colors.accent).toBe("#00d4ff");
    expect(colors.background).toBe("#0a0c10");
    expect(colors.text).toBe("#e8eaf0");
    expect(colors.breaking).toBe("#ff4d6a");
  });

  it("produces a trading desk template with character layers per anchor", () => {
    const anchors = ["umay-nur", "victoria-ashworth", "nadia-haddad", "maya-rivera", "katharina-vogt"];
    const tpl = getTradingDeskTemplate(anchors, "NUR Trading Desk — Asian Session");
    expect(tpl.style).toBe("trading-desk");
    expect(tpl.width).toBe(1280);
    expect(tpl.height).toBe(720);

    const charLayers = tpl.layers.filter((l) => l.type === "character");
    expect(charLayers).toHaveLength(5);

    const badge = tpl.layers.find((l) => l.type === "badge");
    expect(badge).toBeDefined();
    expect(badge!.content).toBe("TRADING DESK");
  });

  it("produces a breaking news template with red badge and urgency styling", () => {
    const tpl = getBreakingNewsTemplate("Umay Nur", "Hormuz Crisis: Oil Surges 8%");
    expect(tpl.style).toBe("breaking-news");

    const badge = tpl.layers.find((l) => l.type === "badge");
    expect(badge).toBeDefined();
    expect(badge!.content).toBe("BREAKING NEWS");
    expect(badge!.style?.backgroundColor).toBe("#ff4d6a");

    const textLayers = tpl.layers.filter((l) => l.type === "text");
    expect(textLayers.length).toBeGreaterThanOrEqual(2);
  });

  it("produces an individual take template with language badge", () => {
    const tpl = getIndividualTakeTemplate("defne-aras", "Defne Aras", "BIST 100 Haftalık Analiz", "TR");
    expect(tpl.style).toBe("individual-take");

    const langBadge = tpl.layers.find((l) => l.type === "badge" && l.content === "TR");
    expect(langBadge).toBeDefined();
    expect(langBadge!.style?.backgroundColor).toBe("#0055ff");
  });

  it("produces a Shorts template at 720×1280 (9:16 vertical)", () => {
    const tpl = getShortsTemplate("Maya Rivera", "Nvidia just broke $300 🚀");
    expect(tpl.style).toBe("shorts");
    expect(tpl.width).toBe(720);
    expect(tpl.height).toBe(1280);

    const logo = tpl.layers.find((l) => l.type === "logo");
    expect(logo).toBeDefined();
  });

  it("routes isBreaking=true to breaking-news style via generateThumbnailTemplate", () => {
    const req: ThumbnailGenerationRequest = {
      style: "market-update",
      anchorId: "umay-nur",
      anchorName: "Umay Nur",
      title: "Fed Acil Faiz İndirimi",
      language: "TR",
      isBreaking: true,
    };
    const tpl = generateThumbnailTemplate(req);
    expect(tpl.style).toBe("breaking-news");
  });

  it("includes a market indicator badge when provided", () => {
    const req: ThumbnailGenerationRequest = {
      style: "market-update",
      anchorId: "victoria-ashworth",
      anchorName: "Victoria Ashworth",
      title: "S&P 500 Daily Recap",
      language: "EN",
      marketIndicator: { symbol: "SPX", change: -1.32 },
    };
    const tpl = generateThumbnailTemplate(req);
    const badge = tpl.layers.find((l) => l.type === "badge");
    expect(badge).toBeDefined();
    expect(badge!.content).toContain("SPX");
    expect(badge!.content).toContain("▼");
    expect(badge!.content).toContain("1.32");
    expect(badge!.style?.backgroundColor).toBe("#ff4d6a");
  });

  it("shows green badge for positive market change", () => {
    const req: ThumbnailGenerationRequest = {
      style: "market-update",
      anchorId: "katharina-vogt",
      anchorName: "Katharina Vogt",
      title: "DAX Eröffnung",
      language: "DE",
      marketIndicator: { symbol: "DAX", change: 2.15 },
    };
    const tpl = generateThumbnailTemplate(req);
    const badge = tpl.layers.find((l) => l.type === "badge");
    expect(badge!.content).toContain("▲");
    expect(badge!.style?.backgroundColor).toBe("#00c896");
  });
});
