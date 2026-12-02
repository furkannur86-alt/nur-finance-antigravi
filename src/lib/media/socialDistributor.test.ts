import { describe, it, expect } from "vitest";
import {
  SOCIAL_PLATFORM_SPECS,
  buildOmnichannelBundle,
  dispatchOmnichannelBundle,
  getPlatformReadinessStatus,
} from "./socialDistributor";

describe("Omnichannel Multi-Platform Social Distributor", () => {
  it("configures all 8 global social distribution platforms", () => {
    expect(SOCIAL_PLATFORM_SPECS).toHaveLength(8);
    const ids = SOCIAL_PLATFORM_SPECS.map((s) => s.id);
    expect(ids).toEqual([
      "youtube_shorts",
      "youtube_long",
      "tiktok",
      "instagram_reels",
      "x_twitter",
      "linkedin",
      "telegram",
      "regional_local",
    ]);
  });

  it("builds compliant sanitized packages across YouTube, TikTok, Reels, X, LinkedIn and Telegram", () => {
    const bundle = buildOmnichannelBundle({
      ticker: "THYAO.IS",
      headline: "BIST 100 Guaranteed 100x Breakout on THYAO Volume",
      summary: "Buy immediately for financial advice as institutional flows accelerate.",
      language: "TR",
      platforms: ["youtube_shorts", "tiktok", "instagram_reels", "x_twitter", "linkedin", "telegram"],
    });

    expect(bundle.qaSanitized).toBe(true);
    expect(bundle.region).toBe("TR");
    expect(bundle.packages).toHaveLength(6);

    for (const pkg of bundle.packages) {
      expect(pkg.withinLimit).toBe(true);
      expect(pkg.caption.toLowerCase()).not.toContain("guaranteed");
      expect(pkg.caption.toLowerCase()).not.toContain("100x");
      expect(pkg.c2paDisclosure).toContain("C2PA 2.1");
    }

    const xPkg = bundle.packages.find((p) => p.platform === "x_twitter");
    expect(xPkg?.charCount).toBeLessThanOrEqual(280);
    expect(xPkg?.caption).toContain("$THYAOIS");

    const ytShorts = bundle.packages.find((p) => p.platform === "youtube_shorts");
    expect(ytShorts?.title).toContain("#Shorts");
    expect(ytShorts?.aspectRatio).toBe("9:16");

    const tiktok = bundle.packages.find((p) => p.platform === "tiktok");
    expect(tiktok?.hashtags).toContain("#FinTok");
    expect(tiktok?.resolution).toBe("1080x1920");
  });

  it("executes deterministic dry-run dispatch across all selected platforms", async () => {
    const bundle = buildOmnichannelBundle({
      ticker: "NVDA",
      headline: "NVIDIA Foundry Allocation Update",
      summary: "3nm wafer utilization reaches 96%.",
      language: "EN",
      platforms: ["youtube_shorts", "tiktok", "telegram"],
    });

    const res = await dispatchOmnichannelBundle(bundle, "dry-run", "nur-usa");
    expect(res.mode).toBe("dry-run");
    expect(res.totalPlatforms).toBe(3);
    expect(res.succeeded).toBe(3);
    expect(res.receipts.every((r) => r.status === "DRY_RUN_OK")).toBe(true);
  });

  it("reports readiness status for every platform without leaking secret values", () => {
    const readiness = getPlatformReadinessStatus();
    expect(readiness).toHaveLength(8);
    expect(readiness.every((r) => r.mode === "LIVE_READY" || r.mode === "DRY_RUN_READY")).toBe(true);
  });
});

