/**
 * NUR Broadcast Network — Character-Based Thumbnail Template System
 *
 * Defines standardized thumbnail layouts for the 28-channel NUR network.
 * Produces layer descriptors that feed into a Canvas/Sharp render pipeline.
 * No actual image generation — only data structures and composition logic.
 */

import type { MediaLanguageCode } from "./omnichannelCatalog";

// ── Types ────────────────────────────────────────────────────────────────────

export type ThumbnailStyle = "trading-desk" | "market-update" | "breaking-news" | "individual-take" | "shorts";

export interface ThumbnailLayer {
  type: "background" | "character" | "text" | "badge" | "logo" | "gradient";
  zIndex: number;
  position: { x: number; y: number; width: number; height: number };
  content: string;
  style?: {
    fontSize?: number;
    fontWeight?: string;
    color?: string;
    backgroundColor?: string;
    borderRadius?: number;
    opacity?: number;
  };
}

export interface ThumbnailTemplate {
  style: ThumbnailStyle;
  width: number;
  height: number;
  layers: ThumbnailLayer[];
}

export interface ThumbnailGenerationRequest {
  style: ThumbnailStyle;
  anchorId: string;
  anchorName: string;
  title: string;
  subtitle?: string;
  language: MediaLanguageCode;
  marketIndicator?: { symbol: string; change: number };
  isBreaking?: boolean;
  sessionDate?: string;
}

// ── Brand palette ────────────────────────────────────────────────────────────

export function getNURBrandColors() {
  return {
    primary: "#0055ff",
    accent: "#00d4ff",
    background: "#0a0c10",
    text: "#e8eaf0",
    breaking: "#ff4d6a",
  } as const;
}

const COLORS = getNURBrandColors();

// ── Helpers ──────────────────────────────────────────────────────────────────

function bg(color: string, w: number, h: number): ThumbnailLayer {
  return {
    type: "background",
    zIndex: 0,
    position: { x: 0, y: 0, width: w, height: h },
    content: color,
  };
}

function gradient(w: number, h: number): ThumbnailLayer {
  return {
    type: "gradient",
    zIndex: 1,
    position: { x: 0, y: h * 0.6, width: w, height: h * 0.4 },
    content: `linear-gradient(transparent, ${COLORS.background})`,
    style: { opacity: 0.85 },
  };
}

function logo(w: number): ThumbnailLayer {
  return {
    type: "logo",
    zIndex: 10,
    position: { x: w - 140, y: 20, width: 120, height: 40 },
    content: "nur-finance-logo.svg",
  };
}

function titleLayer(text: string, y: number, w: number, fontSize: number, color: string): ThumbnailLayer {
  return {
    type: "text",
    zIndex: 8,
    position: { x: 40, y, width: w - 80, height: fontSize + 16 },
    content: text,
    style: { fontSize, fontWeight: "800", color },
  };
}

function characterLayer(anchorId: string, x: number, y: number, w: number, h: number, z = 5): ThumbnailLayer {
  return {
    type: "character",
    zIndex: z,
    position: { x, y, width: w, height: h },
    content: `anchors/${anchorId}.png`,
  };
}

// ── Template generators ──────────────────────────────────────────────────────

export function getTradingDeskTemplate(anchors: string[], title: string): ThumbnailTemplate {
  const W = 1280;
  const H = 720;
  const slotWidth = Math.floor(W / Math.max(anchors.length, 1));
  const layers: ThumbnailLayer[] = [
    bg(COLORS.background, W, H),
    gradient(W, H),
    logo(W),
    titleLayer(title, H - 100, W, 42, COLORS.text),
    {
      type: "badge",
      zIndex: 9,
      position: { x: 40, y: 20, width: 200, height: 36 },
      content: "TRADING DESK",
      style: { fontSize: 16, fontWeight: "700", color: COLORS.text, backgroundColor: COLORS.primary, borderRadius: 4 },
    },
  ];

  anchors.forEach((id, i) => {
    layers.push(characterLayer(id, i * slotWidth, 60, slotWidth, H - 160));
  });

  return { style: "trading-desk", width: W, height: H, layers };
}

export function getBreakingNewsTemplate(anchorName: string, headline: string): ThumbnailTemplate {
  const W = 1280;
  const H = 720;
  return {
    style: "breaking-news",
    width: W,
    height: H,
    layers: [
      bg(COLORS.background, W, H),
      {
        type: "gradient",
        zIndex: 1,
        position: { x: 0, y: 0, width: W, height: H },
        content: `radial-gradient(ellipse at 30% 50%, ${COLORS.breaking}33, transparent 70%)`,
        style: { opacity: 0.9 },
      },
      logo(W),
      {
        type: "badge",
        zIndex: 9,
        position: { x: 40, y: 20, width: 260, height: 44 },
        content: "BREAKING NEWS",
        style: { fontSize: 20, fontWeight: "900", color: COLORS.text, backgroundColor: COLORS.breaking, borderRadius: 4 },
      },
      titleLayer(headline, H - 140, W, 48, COLORS.text),
      titleLayer(anchorName, H - 80, W, 24, COLORS.accent),
      characterLayer("breaking-anchor", W * 0.55, 40, W * 0.45, H - 80, 5),
    ],
  };
}

export function getIndividualTakeTemplate(
  anchorId: string,
  anchorName: string,
  topic: string,
  language: MediaLanguageCode,
): ThumbnailTemplate {
  const W = 1280;
  const H = 720;
  return {
    style: "individual-take",
    width: W,
    height: H,
    layers: [
      bg(COLORS.background, W, H),
      gradient(W, H),
      logo(W),
      characterLayer(anchorId, W * 0.55, 0, W * 0.45, H, 3),
      titleLayer(topic, H - 140, W, 44, COLORS.text),
      titleLayer(anchorName, H - 80, W, 22, COLORS.accent),
      {
        type: "badge",
        zIndex: 9,
        position: { x: 40, y: 20, width: 60, height: 30 },
        content: language,
        style: { fontSize: 14, fontWeight: "700", color: COLORS.text, backgroundColor: COLORS.primary, borderRadius: 4 },
      },
    ],
  };
}

export function getShortsTemplate(anchorName: string, hookText: string): ThumbnailTemplate {
  const W = 720;
  const H = 1280;
  return {
    style: "shorts",
    width: W,
    height: H,
    layers: [
      bg(COLORS.background, W, H),
      gradient(W, H),
      {
        type: "logo",
        zIndex: 10,
        position: { x: W / 2 - 60, y: 30, width: 120, height: 40 },
        content: "nur-finance-logo.svg",
      },
      characterLayer("shorts-anchor", 0, H * 0.15, W, H * 0.55, 3),
      titleLayer(hookText, H - 200, W, 36, COLORS.text),
      titleLayer(anchorName, H - 140, W, 20, COLORS.accent),
    ],
  };
}

function getMarketUpdateTemplate(request: ThumbnailGenerationRequest): ThumbnailTemplate {
  const W = 1280;
  const H = 720;
  const layers: ThumbnailLayer[] = [
    bg(COLORS.background, W, H),
    gradient(W, H),
    logo(W),
    characterLayer(request.anchorId, W * 0.6, 0, W * 0.4, H, 3),
    titleLayer(request.title, H - 140, W, 40, COLORS.text),
  ];

  if (request.subtitle) {
    layers.push(titleLayer(request.subtitle, H - 85, W, 22, COLORS.accent));
  }

  if (request.marketIndicator) {
    const isUp = request.marketIndicator.change >= 0;
    layers.push({
      type: "badge",
      zIndex: 9,
      position: { x: 40, y: 20, width: 180, height: 36 },
      content: `${request.marketIndicator.symbol} ${isUp ? "▲" : "▼"} ${Math.abs(request.marketIndicator.change).toFixed(2)}%`,
      style: {
        fontSize: 16,
        fontWeight: "700",
        color: COLORS.text,
        backgroundColor: isUp ? "#00c896" : COLORS.breaking,
        borderRadius: 4,
      },
    });
  }

  return { style: "market-update", width: W, height: H, layers };
}

// ── Router ───────────────────────────────────────────────────────────────────

export function generateThumbnailTemplate(request: ThumbnailGenerationRequest): ThumbnailTemplate {
  if (request.isBreaking) {
    return getBreakingNewsTemplate(request.anchorName, request.title);
  }

  switch (request.style) {
    case "trading-desk":
      return getTradingDeskTemplate([request.anchorId], request.title);
    case "breaking-news":
      return getBreakingNewsTemplate(request.anchorName, request.title);
    case "individual-take":
      return getIndividualTakeTemplate(request.anchorId, request.anchorName, request.title, request.language);
    case "shorts":
      return getShortsTemplate(request.anchorName, request.title);
    case "market-update":
    default:
      return getMarketUpdateTemplate(request);
  }
}
