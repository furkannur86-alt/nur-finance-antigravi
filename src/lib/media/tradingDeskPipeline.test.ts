import { describe, it, expect } from "vitest";
import {
  createDeskSession,
  generateDistributionPlan,
  estimateSessionCredits,
  buildDubbingParams,
  mapSessionToBroadcastStage,
} from "./tradingDeskPipeline";

describe("tradingDeskPipeline", () => {
  it("createDeskSession creates a session with 5 core anchors and 5 segments", () => {
    const session = createDeskSession("Fed Rate Decision", "FOMC Meeting");
    expect(session.anchors.length).toBe(5);
    expect(session.segments.length).toBe(5);
    expect(session.topic).toBe("Fed Rate Decision");
    expect(session.marketEvent).toBe("FOMC Meeting");
    expect(session.status).toBe("draft");
    expect(session.originalLanguage).toBe("EN");
  });

  it("session includes all 8 target languages by default", () => {
    const session = createDeskSession("Oil Shock");
    expect(session.targetLanguages).toEqual(
      expect.arrayContaining(["TR", "EN", "DE", "ZH", "JA", "AR", "ES", "HI"]),
    );
    expect(session.targetLanguages.length).toBe(8);
  });

  it("session duration is calculated from segment durations", () => {
    const session = createDeskSession("Market Open");
    const totalSec = session.segments.reduce((s, seg) => s + seg.durationSeconds, 0);
    expect(session.durationMinutes).toBe(Math.ceil(totalSec / 60));
  });

  it("generateDistributionPlan produces channels and shorts clips", () => {
    const session = createDeskSession("Earnings Season");
    const plan = generateDistributionPlan(session);
    expect(plan.sessionId).toBe(session.sessionId);
    expect(plan.channels.length).toBeGreaterThan(0);
    expect(plan.shortsClips.length).toBeGreaterThan(0);
    expect(plan.totalCreditsEstimate).toBeGreaterThan(0);
  });

  it("distribution plan includes individual channels for each anchor", () => {
    const session = createDeskSession("CPI Report");
    const plan = generateDistributionPlan(session);
    const indChannels = plan.channels.filter((c) => c.channelId.startsWith("ind-"));
    expect(indChannels.length).toBeGreaterThanOrEqual(4);
  });

  it("estimateSessionCredits returns positive avatar and dubbing credits", () => {
    const session = createDeskSession("ECB Decision");
    const credits = estimateSessionCredits(session);
    expect(credits.avatarCredits).toBeGreaterThan(0);
    expect(credits.dubbingCredits).toBeGreaterThan(0);
    expect(credits.total).toBe(credits.avatarCredits + credits.dubbingCredits);
  });

  it("buildDubbingParams excludes original language from targets", () => {
    const session = createDeskSession("BoJ Meeting");
    const params = buildDubbingParams(session, "https://example.com/video.mp4");
    expect(params.sourceLanguage).toBe("en");
    expect(params.targetLanguages).not.toContain("en");
    expect(params.targetLanguages.length).toBe(7);
    expect(params.numSpeakers).toBe(5);
  });

  it("mapSessionToBroadcastStage maps all statuses correctly", () => {
    expect(mapSessionToBroadcastStage("draft")).toBe("INITIATED");
    expect(mapSessionToBroadcastStage("recording")).toBe("AVATAR_RENDER");
    expect(mapSessionToBroadcastStage("dubbing")).toBe("DUBBING_DISPATCH");
    expect(mapSessionToBroadcastStage("published")).toBe("DISTRIBUTION_READY");
  });

  it("shorts clips are capped at 60 seconds", () => {
    const session = createDeskSession("Tech Earnings");
    const plan = generateDistributionPlan(session);
    for (const clip of plan.shortsClips) {
      expect(clip.endSec - clip.startSec).toBeLessThanOrEqual(60);
    }
  });
});
