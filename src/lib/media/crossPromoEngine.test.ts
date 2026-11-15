import { describe, it, expect } from "vitest";
import {
  generateCrossPromoLinks,
  generateEndScreenRecommendations,
  generateSEOKeywordCluster,
  generateDescriptionBlock,
} from "./crossPromoEngine";

describe("crossPromoEngine", () => {
  const channels = ["nur-global", "nur-usa", "nur-turkey", "nur-deutsch", "nur-japan"];

  it("generates cross-promo links for every source channel", () => {
    const links = generateCrossPromoLinks("session-001", channels, "EN");
    expect(links.length).toBeGreaterThan(0);

    const sources = new Set(links.map((l) => l.sourceChannelId));
    for (const ch of channels) {
      expect(sources.has(ch)).toBe(true);
    }
    for (const l of links) {
      expect(l.sourceChannelId).not.toBe(l.targetChannelId);
      expect(l.linkType).toBe("description");
      expect(l.language).toBe("EN");
    }
  });

  it("generates up to 4 end-screen recommendations excluding source", () => {
    const rec = generateEndScreenRecommendations("nur-global", "vid-123", channels);
    expect(rec.channelId).toBe("nur-global");
    expect(rec.videoId).toBe("vid-123");
    expect(rec.recommendations.length).toBeGreaterThan(0);
    expect(rec.recommendations.length).toBeLessThanOrEqual(4);

    for (const r of rec.recommendations) {
      expect(r.targetChannelId).not.toBe("nur-global");
    }
  });

  it("assigns unique positions to end-screen slots", () => {
    const rec = generateEndScreenRecommendations("nur-usa", "vid-456", channels);
    const positions = rec.recommendations.map((r) => r.position);
    const unique = new Set(positions);
    expect(unique.size).toBe(positions.length);
  });

  it("generates SEO keyword clusters with event + specialization", () => {
    const anchors = [
      { id: "umay-nur", specialization: "EM impact" },
      { id: "nadia-haddad", specialization: "oil price" },
      { id: "victoria-ashworth", specialization: "central bank response" },
    ];
    const cluster = generateSEOKeywordCluster("Hormuz crisis", anchors);

    expect(cluster.eventKeyword).toBe("Hormuz crisis");
    expect(cluster.channelKeywords.length).toBe(3);
    expect(cluster.channelKeywords[0].keyword).toBe("Hormuz crisis EM impact");
    expect(cluster.channelKeywords[1].keyword).toBe("Hormuz crisis oil price");
  });

  it("generates a YouTube-ready description block", () => {
    const links = [
      {
        sourceChannelId: "nur-global",
        targetChannelId: "nur-usa",
        linkType: "description" as const,
        targetVideoId: "yt_abc",
        anchorText: "Wall Street perspective by Serena Blake",
        language: "EN" as const,
      },
      {
        sourceChannelId: "nur-global",
        targetChannelId: "nur-turkey",
        linkType: "description" as const,
        anchorText: "BIST analysis by Defne Aras",
        language: "EN" as const,
      },
    ];
    const block = generateDescriptionBlock(links);
    expect(block).toContain("NUR Finance Network");
    expect(block).toContain("Wall Street perspective by Serena Blake");
    expect(block).toContain("https://youtube.com/watch?v=yt_abc");
    expect(block).toContain("BIST analysis by Defne Aras");
    expect(block).toContain("#NURFinance");
  });

  it("returns empty string for empty link list", () => {
    expect(generateDescriptionBlock([])).toBe("");
  });
});
