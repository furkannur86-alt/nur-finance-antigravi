import { describe, it, expect } from "vitest";
import { generateThumbnailSvg } from "../src/lib/video/thumbnailGenerator";
import { buildC2PAManifest, serializeC2PAManifest } from "../src/lib/video/c2pa-injector";
import { YouTubeUploader } from "../src/lib/broadcast/youtubeUploader";

describe("Phase 5: Media & Video Pipeline", () => {
  it("generates 1280x720 SVG thumbnail with badges and eagle crest watermark", () => {
    const svg = generateThumbnailSvg({
      title: "NUR QUANT FLASH: S&P 500 BREAKOUT & GEX FLIP",
      subtitle: "DEALER GAMMA AT CRITICAL $5,850 INFLECTION POINT",
      category: "BREAKING FLASH",
      badges: [
        { symbol: "BTC", value: "$91,420", changePercent: 4.8 },
        { symbol: "NVDA", value: "$142.50", changePercent: -1.2 },
        { symbol: "XAU", value: "$2,785", changePercent: 0.6 },
      ],
      marketMood: "breaking",
    });

    expect(svg).toContain("width=\"1280\"");
    expect(svg).toContain("height=\"720\"");
    expect(svg).toContain("NUR QUANT FLASH: S&amp;P 500 BREAKOUT &amp; GEX FLIP");
    expect(svg).toContain("EU AI ACT ART. 50");
    expect(svg).toContain("BTC");
    expect(svg).toContain("$91,420");
    expect(svg).toContain("+4.8%");
  });

  it("builds C2PA provenance manifest with EU AI Act Art. 50 disclosure", () => {
    const dummyAsset = Buffer.from("test-audio-video-stream-buffer");
    const manifest = buildC2PAManifest(
      dummyAsset,
      "Daily Market Brief 2026-11-09",
      "DAILY_MARKET_BRIEF"
    );

    expect(manifest.manifestId).toMatch(/^urn:c2pa:nurfinans:/);
    expect(manifest.hashAlgorithm).toBe("sha256");
    expect(manifest.provenance.compliance.euAiActArticle50).toBe(true);
    expect(manifest.signature.algorithm).toBe("HMAC-SHA256");

    const json = serializeC2PAManifest(manifest);
    expect(json).toContain("NUR Media Network Sovereign Trust");
    expect(json).toContain("DAILY_MARKET_BRIEF");
  });

  it("simulates YouTube resumable uploader in dry-run mode when unauthenticated", async () => {
    const uploader = new YouTubeUploader();
    const result = await uploader.uploadVideo(Buffer.from("video-bytes"), {
      title: "NUR Finance Institutional Broadcast",
      description: "Autonomous morning recap",
      tags: ["quant", "bloomberg"],
    });

    expect(result.success).toBe(true);
    expect(result.status).toBe("simulated_success");
    expect(result.videoId).toBeDefined();
    expect(result.videoUrl).toContain("youtube.com/watch?v=");
  });
});
