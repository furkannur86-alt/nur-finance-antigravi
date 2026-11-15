import { describe, it, expect } from "vitest";
import {
  uploadVideo,
  distributeToMultipleChannels,
  scheduleVideoPublish,
  createPlaylist,
  addToPlaylist,
  getChannelCredentials,
  type YouTubeUploadParams,
} from "./youtubeDistributor";

const baseParams: YouTubeUploadParams = {
  channelId: "nur-global",
  title: "NUR Global Market Open – 2026-11-15",
  description: "Daily market analysis from the NUR Trading Desk.",
  tags: ["NUR Finance", "market analysis", "trading desk"],
  language: "EN",
  categoryId: "25",
  privacyStatus: "public",
};

describe("YouTube Distributor — Mock Mode", () => {
  it("returns a mock upload result with a realistic video ID", async () => {
    const result = await uploadVideo(baseParams);
    expect(result.success).toBe(true);
    expect(result.isMock).toBe(true);
    expect(result.youtubeVideoId).toBeDefined();
    expect(result.youtubeVideoId!.startsWith("yt_mock_")).toBe(true);
    expect(result.channelId).toBe("nur-global");
    expect(result.publishedAt).toBeDefined();
  });

  it("distributes across multiple channels and tallies results", async () => {
    const uploads: YouTubeUploadParams[] = [
      { ...baseParams, channelId: "nur-global" },
      { ...baseParams, channelId: "nur-usa", language: "EN" },
      { ...baseParams, channelId: "nur-turkey", language: "TR" },
    ];

    const result = await distributeToMultipleChannels("session-001", uploads);
    expect(result.sessionId).toBe("session-001");
    expect(result.totalChannels).toBe(3);
    expect(result.successful).toBe(3);
    expect(result.failed).toBe(0);
    expect(result.results).toHaveLength(3);
    result.results.forEach((r) => {
      expect(r.isMock).toBe(true);
      expect(r.success).toBe(true);
    });
  });

  it("schedules a video publish with the given date", async () => {
    const publishAt = "2026-11-16T07:00:00Z";
    const result = await scheduleVideoPublish(baseParams, publishAt);
    expect(result.success).toBe(true);
    expect(result.isMock).toBe(true);
    expect(result.publishedAt).toBe(publishAt);
  });

  it("creates a playlist in mock mode", async () => {
    const result = await createPlaylist("nur-global", "NUR War Room 2026-11-15", "All segments.");
    expect(result.isMock).toBe(true);
    expect(result.playlistId.startsWith("pl_mock_")).toBe(true);
  });

  it("adds a video to a playlist in mock mode", async () => {
    const ok = await addToPlaylist("pl_mock_test", "yt_mock_test");
    expect(ok).toBe(true);
  });

  it("resolves channel credentials from the known map", () => {
    const creds = getChannelCredentials("nur-turkey");
    expect(creds.channelId).toBe("nur-turkey");
    expect(creds.youtubeChannelId).toBe("UC_NUR_TURKEY");
  });

  it("returns a fallback YouTube channel ID for unknown channels", () => {
    const creds = getChannelCredentials("some-unknown-channel");
    expect(creds.channelId).toBe("some-unknown-channel");
    expect(creds.youtubeChannelId).toContain("UC_UNKNOWN_");
  });

  it("generates unique mock IDs across sequential uploads", async () => {
    const r1 = await uploadVideo(baseParams);
    const r2 = await uploadVideo(baseParams);
    expect(r1.youtubeVideoId).not.toBe(r2.youtubeVideoId);
  });
});
