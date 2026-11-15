/**
 * NUR Broadcast Network — Synchronized Posting Scheduler
 *
 * Implements the "Flood the Algorithm" strategy:
 *   Wave 1 (T+0):  15 main channels publish simultaneously
 *   Wave 2 (T+15): 13 individual channels publish simultaneously
 *   Wave 3 (T+30): 28 Shorts published simultaneously
 *
 * Breaking-news mode collapses the cascade to T+0/+2/+5 minutes.
 */

import type { MediaLanguageCode } from "./omnichannelCatalog";

// ─── Types ───────────────────────────────────────────────────────────────────

export type ScheduleWave = "main" | "individual" | "shorts";
export type ScheduleMode = "normal" | "breaking";

export interface ScheduledPost {
  postId: string;
  channelId: string;
  wave: ScheduleWave;
  scheduledAt: string;
  videoTitle: string;
  language: MediaLanguageCode;
  status: "pending" | "scheduled" | "published" | "failed";
  youtubeVideoId?: string;
  retryCount: number;
}

export interface SyncScheduleConfig {
  mode: ScheduleMode;
  baseTimeUTC: string;
  waveOffsets: Record<ScheduleWave, number>;
  maxRetries: number;
  retryDelayMs: number;
}

export interface BreakingNewsOverride {
  eventId: string;
  detectedAt: string;
  priority: "critical" | "high" | "medium";
  overrideBaseTime: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const NORMAL_OFFSETS: Record<ScheduleWave, number> = {
  main: 0,
  individual: 15,
  shorts: 30,
};

const BREAKING_OFFSETS: Record<ScheduleWave, number> = {
  main: 0,
  individual: 2,
  shorts: 5,
};

// ─── Config Factories ────────────────────────────────────────────────────────

export function createDefaultScheduleConfig(): SyncScheduleConfig {
  return {
    mode: "normal",
    baseTimeUTC: "07:00",
    waveOffsets: { ...NORMAL_OFFSETS },
    maxRetries: 3,
    retryDelayMs: 10_000,
  };
}

export function createBreakingNewsConfig(
  eventId: string,
  priority: BreakingNewsOverride["priority"],
): SyncScheduleConfig {
  void eventId;
  const delayMs = priority === "critical" ? 5_000 : priority === "high" ? 8_000 : 12_000;
  return {
    mode: "breaking",
    baseTimeUTC: new Date().toISOString(),
    waveOffsets: { ...BREAKING_OFFSETS },
    maxRetries: 5,
    retryDelayMs: delayMs,
  };
}

// ─── Scheduling ──────────────────────────────────────────────────────────────

function parseBaseTime(baseTimeUTC: string): Date {
  if (baseTimeUTC.includes("T")) {
    return new Date(baseTimeUTC);
  }
  const [hours, minutes] = baseTimeUTC.split(":").map(Number);
  const now = new Date();
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), hours, minutes, 0, 0));
  if (d.getTime() < now.getTime()) {
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return d;
}

export function getNextWaveTime(wave: ScheduleWave, config: SyncScheduleConfig): Date {
  const base = parseBaseTime(config.baseTimeUTC);
  return new Date(base.getTime() + config.waveOffsets[wave] * 60_000);
}

export function generateScheduledPosts(
  sessionId: string,
  config: SyncScheduleConfig,
  channelIds: string[],
  language: MediaLanguageCode,
): ScheduledPost[] {
  const waves: ScheduleWave[] = ["main", "individual", "shorts"];
  const posts: ScheduledPost[] = [];

  for (const channelId of channelIds) {
    for (const wave of waves) {
      const scheduledAt = getNextWaveTime(wave, config);
      posts.push({
        postId: `${sessionId}_${channelId}_${wave}`,
        channelId,
        wave,
        scheduledAt: scheduledAt.toISOString(),
        videoTitle: `NUR ${wave === "shorts" ? "Short" : "Broadcast"} — ${channelId}`,
        language,
        status: "pending",
        retryCount: 0,
      });
    }
  }

  return posts;
}

// ─── Queries & Mutations ─────────────────────────────────────────────────────

export function getPostsByWave(posts: ScheduledPost[], wave: ScheduleWave): ScheduledPost[] {
  return posts.filter((p) => p.wave === wave);
}

export function markPostPublished(post: ScheduledPost, youtubeVideoId: string): ScheduledPost {
  return { ...post, status: "published", youtubeVideoId };
}
