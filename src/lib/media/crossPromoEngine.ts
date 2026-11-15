/**
 * NUR Broadcast Network — Cross-Promotion Engine
 *
 * Generates cross-reference links, end-screen recommendations, and
 * SEO keyword clusters across the 28-channel NUR YouTube network.
 *
 * Every video description links related content from other NUR channels,
 * end screens recommend a different character's take on the same topic,
 * and keyword clusters are unified so the algorithm surfaces NUR as a block.
 */

import type { MediaLanguageCode } from "./omnichannelCatalog";

// ─── Types ───────────────────────────────────────────────────────────────────

export type PromoLinkType = "description" | "end-screen" | "card" | "pinned-comment";
export type EndScreenPosition = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export interface CrossPromoLink {
  sourceChannelId: string;
  targetChannelId: string;
  linkType: PromoLinkType;
  targetVideoId?: string;
  anchorText: string;
  language: MediaLanguageCode;
}

export interface EndScreenRecommendation {
  channelId: string;
  videoId: string;
  recommendations: {
    position: EndScreenPosition;
    targetChannelId: string;
    targetVideoTitle: string;
    reason: string;
  }[];
}

export interface SEOKeywordCluster {
  eventKeyword: string;
  channelKeywords: { channelId: string; anchorId: string; keyword: string }[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const POSITIONS: EndScreenPosition[] = ["top-left", "top-right", "bottom-left", "bottom-right"];

function pickOtherChannels(sourceId: string, allIds: string[], max: number): string[] {
  const others = allIds.filter((id) => id !== sourceId);
  const shuffled = others.slice().sort(() => Math.random() - 0.5);
  return shuffled.slice(0, max);
}

// ─── Cross-Promo Link Generation ─────────────────────────────────────────────

export function generateCrossPromoLinks(
  sessionId: string,
  channelIds: string[],
  language: MediaLanguageCode,
): CrossPromoLink[] {
  const links: CrossPromoLink[] = [];

  for (const sourceId of channelIds) {
    const targets = pickOtherChannels(sourceId, channelIds, 3);
    for (const targetId of targets) {
      links.push({
        sourceChannelId: sourceId,
        targetChannelId: targetId,
        linkType: "description",
        anchorText: `[${sessionId}] See also: ${targetId}`,
        language,
      });
    }
  }

  return links;
}

// ─── End Screen Recommendations ──────────────────────────────────────────────

export function generateEndScreenRecommendations(
  channelId: string,
  videoId: string,
  allChannelIds: string[],
): EndScreenRecommendation {
  const targets = pickOtherChannels(channelId, allChannelIds, POSITIONS.length);
  const recommendations = targets.map((targetId, i) => ({
    position: POSITIONS[i],
    targetChannelId: targetId,
    targetVideoTitle: `NUR — ${targetId} perspective`,
    reason: i === 0 ? "same-topic-different-language" : "same-anchor-individual",
  }));

  return { channelId, videoId, recommendations };
}

// ─── SEO Keyword Cluster ─────────────────────────────────────────────────────

export function generateSEOKeywordCluster(
  eventKeyword: string,
  anchors: { id: string; specialization: string }[],
): SEOKeywordCluster {
  return {
    eventKeyword,
    channelKeywords: anchors.map((a) => ({
      channelId: a.id,
      anchorId: a.id,
      keyword: `${eventKeyword} ${a.specialization}`,
    })),
  };
}

// ─── Description Block ───────────────────────────────────────────────────────

export function generateDescriptionBlock(links: CrossPromoLink[]): string {
  if (links.length === 0) return "";

  const lines: string[] = [
    "━━━ NUR Finance Network ━━━",
    "",
  ];

  for (const link of links) {
    lines.push(`▸ ${link.anchorText}`);
    if (link.targetVideoId) {
      lines.push(`  https://youtube.com/watch?v=${link.targetVideoId}`);
    }
  }

  lines.push("");
  lines.push("#NURFinance #GlobalMarkets #TradingDesk");

  return lines.join("\n");
}
