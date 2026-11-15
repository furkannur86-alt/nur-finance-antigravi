import { describe, it, expect } from "vitest";
import {
  createDefaultScheduleConfig,
  createBreakingNewsConfig,
  generateScheduledPosts,
  getNextWaveTime,
  getPostsByWave,
  markPostPublished,
} from "./syncScheduler";

describe("syncScheduler", () => {
  it("creates a default config with normal wave offsets 0/15/30", () => {
    const cfg = createDefaultScheduleConfig();
    expect(cfg.mode).toBe("normal");
    expect(cfg.baseTimeUTC).toBe("07:00");
    expect(cfg.waveOffsets.main).toBe(0);
    expect(cfg.waveOffsets.individual).toBe(15);
    expect(cfg.waveOffsets.shorts).toBe(30);
    expect(cfg.maxRetries).toBe(3);
  });

  it("creates a breaking-news config with compressed offsets 0/2/5", () => {
    const cfg = createBreakingNewsConfig("evt-hormuz-001", "critical");
    expect(cfg.mode).toBe("breaking");
    expect(cfg.waveOffsets.main).toBe(0);
    expect(cfg.waveOffsets.individual).toBe(2);
    expect(cfg.waveOffsets.shorts).toBe(5);
    expect(cfg.retryDelayMs).toBe(5_000);
  });

  it("sets retry delay based on priority level", () => {
    expect(createBreakingNewsConfig("e1", "critical").retryDelayMs).toBe(5_000);
    expect(createBreakingNewsConfig("e2", "high").retryDelayMs).toBe(8_000);
    expect(createBreakingNewsConfig("e3", "medium").retryDelayMs).toBe(12_000);
  });

  it("generates 3 posts per channel (one per wave)", () => {
    const cfg = createDefaultScheduleConfig();
    const channels = ["nur-global", "nur-usa", "nur-turkey"];
    const posts = generateScheduledPosts("session-001", cfg, channels, "EN");
    expect(posts.length).toBe(9); // 3 channels × 3 waves

    for (const p of posts) {
      expect(p.status).toBe("pending");
      expect(p.retryCount).toBe(0);
      expect(p.language).toBe("EN");
    }
  });

  it("wave times are offset from base by the configured minutes", () => {
    const cfg = createDefaultScheduleConfig();
    cfg.baseTimeUTC = "2026-11-15T07:00:00.000Z";
    const mainTime = getNextWaveTime("main", cfg);
    const individualTime = getNextWaveTime("individual", cfg);
    const shortsTime = getNextWaveTime("shorts", cfg);

    expect(individualTime.getTime() - mainTime.getTime()).toBe(15 * 60_000);
    expect(shortsTime.getTime() - mainTime.getTime()).toBe(30 * 60_000);
  });

  it("filters posts by wave", () => {
    const cfg = createDefaultScheduleConfig();
    const posts = generateScheduledPosts("s1", cfg, ["ch-a", "ch-b"], "TR");
    const mainPosts = getPostsByWave(posts, "main");
    const shortPosts = getPostsByWave(posts, "shorts");

    expect(mainPosts.every((p) => p.wave === "main")).toBe(true);
    expect(mainPosts.length).toBe(2);
    expect(shortPosts.every((p) => p.wave === "shorts")).toBe(true);
    expect(shortPosts.length).toBe(2);
  });

  it("marks a post published with a YouTube video ID", () => {
    const cfg = createDefaultScheduleConfig();
    const posts = generateScheduledPosts("s2", cfg, ["nur-global"], "EN");
    const original = posts[0];
    expect(original.status).toBe("pending");

    const published = markPostPublished(original, "yt_abc123");
    expect(published.status).toBe("published");
    expect(published.youtubeVideoId).toBe("yt_abc123");
    expect(original.status).toBe("pending"); // immutable
  });
});
