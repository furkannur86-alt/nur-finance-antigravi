/**
 * NUR Finance — Trading Desk Pipeline
 * 5-person desk recording → dubbing → clip cutting → distribution.
 * Coordinates the full lifecycle of a Trading Desk session from draft to publish.
 */

import type { MediaLanguageCode } from "./omnichannelCatalog";
import { getDeskCoreAnchors } from "./heygenAvatarRegistry";
import type { DubbingJobParams } from "./elevenLabsDubbingClient";
import type { BroadcastStage } from "./videoProductionOrchestrator";
import { getAllChannels, getIndividualChannel } from "./channelNetworkConfig";

export type TradingDeskStatus =
  | "draft"
  | "recording"
  | "editing"
  | "dubbing"
  | "distributing"
  | "published";

export interface TradingDeskSegment {
  segmentId: string;
  title: string;
  speakerId: string;
  durationSeconds: number;
  script?: string;
  clipUrl?: string;
}

export interface TradingDeskSession {
  sessionId: string;
  date: string;
  topic: string;
  marketEvent?: string;
  anchors: string[];
  originalLanguage: "EN" | "TR";
  targetLanguages: MediaLanguageCode[];
  durationMinutes: number;
  segments: TradingDeskSegment[];
  status: TradingDeskStatus;
}

export interface DeskDistributionPlan {
  sessionId: string;
  channels: {
    channelId: string;
    videoTitle: string;
    language: MediaLanguageCode;
    scheduledAt: string;
  }[];
  shortsClips: {
    channelId: string;
    clipTitle: string;
    startSec: number;
    endSec: number;
  }[];
  totalCreditsEstimate: number;
}

const DEFAULT_TARGET_LANGUAGES: MediaLanguageCode[] = [
  "TR", "EN", "DE", "ZH", "JA", "AR", "ES", "HI",
];

const HEYGEN_CREDITS_PER_MINUTE = 4; // Avatar III tier
const DUBBING_CREDITS_PER_MINUTE = 2000; // ElevenLabs Creator

export function createDeskSession(
  topic: string,
  marketEvent?: string,
): TradingDeskSession {
  const coreAnchors = getDeskCoreAnchors();
  const anchorIds = coreAnchors.map((a) => a.id);
  const sessionId = `desk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const segmentDurationSec = 120;

  const segments: TradingDeskSegment[] = coreAnchors.map((anchor, idx) => ({
    segmentId: `${sessionId}_seg${idx}`,
    title: `${anchor.anchorName} — ${topic}`,
    speakerId: anchor.id,
    durationSeconds: segmentDurationSec,
  }));

  return {
    sessionId,
    date: new Date().toISOString(),
    topic,
    marketEvent,
    anchors: anchorIds,
    originalLanguage: "EN",
    targetLanguages: [...DEFAULT_TARGET_LANGUAGES],
    durationMinutes: Math.ceil(
      segments.reduce((sum, s) => sum + s.durationSeconds, 0) / 60,
    ),
    segments,
    status: "draft",
  };
}

export function generateDistributionPlan(
  session: TradingDeskSession,
): DeskDistributionPlan {
  const allChannels = getAllChannels();
  const baseTime = new Date(session.date);
  const channels: DeskDistributionPlan["channels"] = [];
  const shortsClips: DeskDistributionPlan["shortsClips"] = [];

  for (const lang of session.targetLanguages) {
    const matching = allChannels.filter(
      (ch) => ch.language === lang && ch.type === "main",
    );
    for (const ch of matching) {
      const wave = ch.postingSchedule.tradingDeskWave;
      const offset = wave === "07:00" ? 0 : wave === "07:15" ? 15 : 30;
      const scheduled = new Date(baseTime.getTime() + offset * 60_000);

      channels.push({
        channelId: ch.id,
        videoTitle: `NUR Trading Desk: ${session.topic} [${lang}]`,
        language: lang,
        scheduledAt: scheduled.toISOString(),
      });
    }
  }

  // Individual channel distribution (Wave 2: 07:15)
  for (const anchorId of session.anchors) {
    const indCh = getIndividualChannel(anchorId);
    if (indCh) {
      const scheduled = new Date(baseTime.getTime() + 15 * 60_000);
      channels.push({
        channelId: indCh.id,
        videoTitle: `My Take: ${session.topic}`,
        language: indCh.language,
        scheduledAt: scheduled.toISOString(),
      });
    }
  }

  // Shorts clips: one per anchor, first 60s of their segment (Wave 3: 07:30)
  for (const segment of session.segments) {
    const indCh = getIndividualChannel(segment.speakerId);
    if (indCh) {
      shortsClips.push({
        channelId: indCh.id,
        clipTitle: `${segment.title} #shorts`,
        startSec: 0,
        endSec: Math.min(60, segment.durationSeconds),
      });
    }
  }

  const credits = estimateSessionCredits(session);

  return {
    sessionId: session.sessionId,
    channels,
    shortsClips,
    totalCreditsEstimate: credits.total,
  };
}

export function estimateSessionCredits(
  session: TradingDeskSession,
): { avatarCredits: number; dubbingCredits: number; total: number } {
  const avatarCredits = session.durationMinutes * HEYGEN_CREDITS_PER_MINUTE;
  const dubbingLanguages = session.targetLanguages.length - 1; // exclude original
  const dubbingCredits =
    session.durationMinutes * DUBBING_CREDITS_PER_MINUTE * dubbingLanguages;

  return {
    avatarCredits,
    dubbingCredits,
    total: avatarCredits + dubbingCredits,
  };
}

export function buildDubbingParams(
  session: TradingDeskSession,
  sourceVideoUrl: string,
): DubbingJobParams {
  const targetLangs = session.targetLanguages
    .filter((l) => l !== session.originalLanguage)
    .map((l) => l.toLowerCase());

  return {
    sourceUrl: sourceVideoUrl,
    sourceLanguage: session.originalLanguage.toLowerCase(),
    targetLanguages: targetLangs,
    highestResolution: true,
    dropBackgroundAudio: false,
    numSpeakers: session.anchors.length,
    watermark: false,
  };
}

export function mapSessionToBroadcastStage(
  status: TradingDeskStatus,
): BroadcastStage {
  const mapping: Record<TradingDeskStatus, BroadcastStage> = {
    draft: "INITIATED",
    recording: "AVATAR_RENDER",
    editing: "SPOKEN_NORMALIZATION",
    dubbing: "DUBBING_DISPATCH",
    distributing: "DISTRIBUTION_READY",
    published: "DISTRIBUTION_READY",
  };
  return mapping[status];
}
