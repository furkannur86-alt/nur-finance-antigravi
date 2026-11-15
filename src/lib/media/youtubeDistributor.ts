/**
 * NUR Broadcast Network — YouTube Data API v3 Multi-Channel Distributor
 *
 * Abstracts video upload, playlist management, and synchronized multi-channel
 * publishing for the 28-channel NUR network (15 main + 13 individual).
 *
 * Offline/mock mode activates when YOUTUBE_API_KEY is unset or in test.
 */

import type { MediaLanguageCode } from "./omnichannelCatalog";

// ── Interfaces ───────────────────────────────────────────────────────────────

export interface YouTubeUploadParams {
  channelId: string;
  title: string;
  description: string;
  tags: string[];
  language: MediaLanguageCode;
  categoryId: string;
  privacyStatus: "private" | "unlisted" | "public";
  scheduledPublishAt?: string;
  videoFilePath?: string;
  thumbnailFilePath?: string;
  playlistId?: string;
  defaultAudioLanguage?: string;
}

export interface YouTubeUploadResult {
  success: boolean;
  youtubeVideoId?: string;
  channelId: string;
  publishedAt?: string;
  error?: string;
  isMock: boolean;
}

export interface YouTubeChannelCredentials {
  channelId: string;
  youtubeChannelId: string;
  accessToken?: string;
  refreshToken?: string;
}

export interface MultiChannelDistributionResult {
  sessionId: string;
  totalChannels: number;
  successful: number;
  failed: number;
  results: YouTubeUploadResult[];
}

// ── Channel credential map (env-driven) ──────────────────────────────────────

const CHANNEL_YOUTUBE_MAP: Record<string, string> = {
  "nur-global": "UC_NUR_GLOBAL",
  "nur-usa": "UC_NUR_USA",
  "nur-turkey": "UC_NUR_TURKEY",
  "nur-deutsch": "UC_NUR_DEUTSCH",
  "nur-france": "UC_NUR_FRANCE",
  "nur-arabic": "UC_NUR_ARABIC",
  "nur-japan": "UC_NUR_JAPAN",
  "nur-china": "UC_NUR_CHINA",
  "nur-india": "UC_NUR_INDIA",
  "nur-korea": "UC_NUR_KOREA",
  "nur-brazil": "UC_NUR_BRAZIL",
  "nur-latam": "UC_NUR_LATAM",
  "nur-sea": "UC_NUR_SEA",
  "nur-africa": "UC_NUR_AFRICA",
  "nur-russia": "UC_NUR_RUSSIA",
  "individual-umay": "UC_NUR_IND_UMAY",
  "individual-victoria": "UC_NUR_IND_VICTORIA",
  "individual-nadia": "UC_NUR_IND_NADIA",
  "individual-maya": "UC_NUR_IND_MAYA",
  "individual-katharina": "UC_NUR_IND_KATHARINA",
  "individual-defne": "UC_NUR_IND_DEFNE",
  "individual-serena": "UC_NUR_IND_SERENA",
  "individual-eloise": "UC_NUR_IND_ELOISE",
  "individual-misaki": "UC_NUR_IND_MISAKI",
  "individual-mingyu": "UC_NUR_IND_MINGYU",
  "individual-ananya": "UC_NUR_IND_ANANYA",
  "individual-lucia": "UC_NUR_IND_LUCIA",
  "individual-rania": "UC_NUR_IND_RANIA",
};

const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";

function isMockMode(): boolean {
  const key = process.env.YOUTUBE_API_KEY;
  return !key || key.startsWith("mock_") || process.env.NODE_ENV === "test";
}

function mockId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

// ── Public API ───────────────────────────────────────────────────────────────

export function getChannelCredentials(channelId: string): YouTubeChannelCredentials {
  const ytId = CHANNEL_YOUTUBE_MAP[channelId] || `UC_UNKNOWN_${channelId}`;
  const envPrefix = channelId.toUpperCase().replace(/-/g, "_");
  return {
    channelId,
    youtubeChannelId: process.env[`YOUTUBE_CHANNEL_${envPrefix}`] || ytId,
    accessToken: process.env[`YOUTUBE_TOKEN_${envPrefix}`],
    refreshToken: process.env[`YOUTUBE_REFRESH_${envPrefix}`],
  };
}

export async function uploadVideo(params: YouTubeUploadParams): Promise<YouTubeUploadResult> {
  if (isMockMode()) {
    return {
      success: true,
      youtubeVideoId: mockId("yt_mock"),
      channelId: params.channelId,
      publishedAt: params.scheduledPublishAt || new Date().toISOString(),
      isMock: true,
    };
  }

  const creds = getChannelCredentials(params.channelId);
  if (!creds.accessToken) {
    return {
      success: false,
      channelId: params.channelId,
      error: `No access token for channel ${params.channelId}`,
      isMock: false,
    };
  }

  const metadata = {
    snippet: {
      title: params.title,
      description: params.description,
      tags: params.tags,
      categoryId: params.categoryId,
      defaultLanguage: params.language.toLowerCase(),
      defaultAudioLanguage: params.defaultAudioLanguage || params.language.toLowerCase(),
    },
    status: {
      privacyStatus: params.privacyStatus,
      publishAt: params.scheduledPublishAt,
      selfDeclaredMadeForKids: false,
    },
  };

  try {
    const res = await fetch(
      `${YOUTUBE_API_BASE}/videos?uploadType=resumable&part=snippet,status`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${creds.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(metadata),
      },
    );

    if (!res.ok) {
      const errText = await res.text().catch(() => "Unknown YouTube API error");
      return {
        success: false,
        channelId: params.channelId,
        error: `YouTube API error (${res.status}): ${errText}`,
        isMock: false,
      };
    }

    const data = await res.json();
    return {
      success: true,
      youtubeVideoId: data.id,
      channelId: params.channelId,
      publishedAt: data.snippet?.publishedAt || new Date().toISOString(),
      isMock: false,
    };
  } catch (err) {
    return {
      success: false,
      channelId: params.channelId,
      error: err instanceof Error ? err.message : "Upload failed",
      isMock: false,
    };
  }
}

export async function distributeToMultipleChannels(
  sessionId: string,
  uploads: YouTubeUploadParams[],
): Promise<MultiChannelDistributionResult> {
  const results: YouTubeUploadResult[] = [];

  for (const params of uploads) {
    const result = await uploadVideo(params);
    results.push(result);
  }

  const successful = results.filter((r) => r.success).length;
  return {
    sessionId,
    totalChannels: uploads.length,
    successful,
    failed: uploads.length - successful,
    results,
  };
}

export async function scheduleVideoPublish(
  params: YouTubeUploadParams,
  publishAt: string,
): Promise<YouTubeUploadResult> {
  return uploadVideo({
    ...params,
    privacyStatus: "private",
    scheduledPublishAt: publishAt,
  });
}

export async function createPlaylist(
  channelId: string,
  title: string,
  description: string,
): Promise<{ playlistId: string; isMock: boolean }> {
  if (isMockMode()) {
    return { playlistId: mockId("pl_mock"), isMock: true };
  }

  const creds = getChannelCredentials(channelId);
  if (!creds.accessToken) {
    throw new Error(`No access token for channel ${channelId}`);
  }

  const res = await fetch(`${YOUTUBE_API_BASE}/playlists?part=snippet,status`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${creds.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      snippet: { title, description, defaultLanguage: "en" },
      status: { privacyStatus: "public" },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "Playlist creation failed");
    throw new Error(`YouTube Playlist API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  return { playlistId: data.id, isMock: false };
}

export async function addToPlaylist(playlistId: string, videoId: string): Promise<boolean> {
  if (isMockMode()) {
    return true;
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  const res = await fetch(`${YOUTUBE_API_BASE}/playlistItems?part=snippet`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      snippet: {
        playlistId,
        resourceId: { kind: "youtube#video", videoId },
      },
    }),
  });

  return res.ok;
}
