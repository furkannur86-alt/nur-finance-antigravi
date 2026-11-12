import { describe, it, expect } from "vitest";
import {
  estimateDubbingCredits,
  createDubbingJob,
  getDubbingStatus,
  getDubbedAudioStream,
} from "./elevenLabsDubbingClient";

describe("ElevenLabs Dubbing Studio Client", () => {
  it("calculates dubbing credit estimates accurately for 45s broadcast", () => {
    const est45s = estimateDubbingCredits(45);
    expect(est45s.durationSeconds).toBe(45);
    expect(est45s.durationMinutes).toBe(0.75);
    expect(est45s.estimatedCredits).toBe(1500); // 0.75 * 2000
    expect(est45s.creatorPlanMaxMinutes).toBe(12);
    expect(est45s.quotaUsedPercent).toBe(6.3); // (0.75 / 12) * 100
  });

  it("calculates dubbing credit estimates for 3-minute macro deep dive", () => {
    const est180s = estimateDubbingCredits(180);
    expect(est180s.durationMinutes).toBe(3);
    expect(est180s.estimatedCredits).toBe(6000); // 3 * 2000
    expect(est180s.quotaUsedPercent).toBe(25); // (3 / 12) * 100
  });

  it("creates a mock dubbing job when offline or in test environment", async () => {
    const job = await createDubbingJob({
      sourceUrl: "https://cdn.nurfinance.org/video/umay-morning-20261112.mp4",
      targetLanguages: ["tr", "de", "es", "zh", "ja", "ar", "hi"],
      sourceLanguage: "en",
    });

    expect(job.dubbingId).toMatch(/^dub_mock_/);
    expect(job.status).toBe("dubbing");
    expect(job.targetLanguages).toHaveLength(7);
    expect(job.isMock).toBe(true);
    expect(job.expectedDurationSec).toBeGreaterThan(0);
  });

  it("throws validation error when targetLanguages array is empty", async () => {
    await expect(
      createDubbingJob({
        sourceUrl: "https://cdn.nurfinance.org/video/umay.mp4",
        targetLanguages: [],
      })
    ).rejects.toThrow(/At least one target language must be specified/);
  });

  it("fetches simulated dubbing status cleanly", async () => {
    const status = await getDubbingStatus("dub_mock_test123");
    expect(status.dubbingId).toBe("dub_mock_test123");
    expect(status.status).toBe("dubbed");
    expect(status.targetLanguages.length).toBeGreaterThanOrEqual(3);
    expect(status.isMock).toBe(true);
  });

  it("downloads mocked dubbed audio stream buffer without network crash", async () => {
    const buffer = await getDubbedAudioStream("dub_mock_test123", "tr");
    expect(buffer).toBeDefined();
    expect(buffer?.byteLength).toBe(128);
  });
});

