/**
 * YouTube Data API v3 client with OAuth2 refresh-token flow.
 *
 * ONE-TIME SETUP (to get YOUTUBE_REFRESH_TOKEN):
 *   1. https://console.cloud.google.com → create / pick a project
 *      → Enable "YouTube Data API v3"
 *      → Credentials → Create OAuth 2.0 Client ID ("Desktop app")
 *      → Copy Client ID + Client Secret to .env.local
 *
 *   2. https://developers.google.com/oauthplayground
 *      → Gear icon → tick "Use your own OAuth credentials" → paste ID+Secret
 *      → Select scopes under "YouTube Data API v3":
 *          https://www.googleapis.com/auth/youtube
 *          https://www.googleapis.com/auth/youtube.upload
 *          https://www.googleapis.com/auth/youtube.readonly
 *      → Authorize APIs (sign in with the channel owner's Google account)
 *      → Exchange authorization code for tokens
 *      → Copy the REFRESH TOKEN → .env.local as YOUTUBE_REFRESH_TOKEN
 *
 *   3. Restart dev server for the env to reload.
 *
 * All functions silently return null / [] when credentials are missing or
 * Google returns a non-2xx, so routes consuming this helper stay 200.
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ChannelInfo {
  id: string;
  title: string;
  description: string;
  subscriberCount: number;
  videoCount: number;
  viewCount: number;
}

export interface VideoInfo {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  thumbnailUrl: string;
}

export interface UploadInput {
  title: string;
  description?: string;
  tags?: string[];
  categoryId?: string;             // 25 = News & Politics, 22 = People & Blogs (default)
  privacyStatus?: "private" | "unlisted" | "public";
  scheduledPublishAt?: string;     // ISO timestamp — requires privacyStatus="private"
  fileBuffer: ArrayBuffer | Uint8Array;
  mimeType?: string;
}

export interface UploadResult {
  videoId: string;
  url: string;
}

export interface LiveBroadcastInput {
  title: string;
  description?: string;
  scheduledStartTime: string;      // ISO timestamp
  scheduledEndTime?: string;
  privacyStatus?: "private" | "unlisted" | "public";
  latencyPreference?: "normal" | "low" | "ultraLow";
  enableDvr?: boolean;
  enableAutoStart?: boolean;
  enableAutoStop?: boolean;
  resolution?: "1080p" | "720p" | "480p";
  frameRate?: "30fps" | "60fps";
}

export interface LiveBroadcast {
  id: string;
  title: string;
  lifeCycleStatus: string;
  streamId: string;
  rtmpUrl: string;                 // point OBS / Mux ingest here
  streamKey: string;
  watchUrl: string;
}

export interface CommentInfo {
  id: string;
  author: string;
  text: string;
  likeCount: number;
  publishedAt: string;
}

// ─── OAuth token refresh (with in-memory cache) ───────────────────────────────

interface TokenCache {
  token: string;
  expiresAt: number;
}

let tokenCache: TokenCache | null = null;

export async function getAccessToken(): Promise<string | null> {
  const clientId = process.env.YOUTUBE_CLIENT_ID;
  const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
  const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) return null;

  // Reuse cached token if still valid (with 60s safety margin)
  if (tokenCache && tokenCache.expiresAt > Date.now() + 60_000) {
    return tokenCache.token;
  }

  try {
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { access_token: string; expires_in: number };
    tokenCache = {
      token: data.access_token,
      expiresAt: Date.now() + data.expires_in * 1000,
    };
    return data.access_token;
  } catch {
    return null;
  }
}

async function ytCall<T>(
  path: string,
  init: {
    method?: string;
    headers?: Record<string, string>;
    body?: BodyInit | null;
  } = {},
): Promise<T | null> {
  const token = await getAccessToken();
  if (!token) return null;

  try {
    const r = await fetch(`https://www.googleapis.com/youtube/v3${path}`, {
      method: init.method ?? "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        ...init.headers,
      },
      body: init.body ?? undefined,
    });
    if (!r.ok) return null;
    // Some endpoints return 204 No Content
    if (r.status === 204) return {} as T;
    return (await r.json()) as T;
  } catch {
    return null;
  }
}

// ─── Channel ──────────────────────────────────────────────────────────────────

export async function getMyChannel(): Promise<ChannelInfo | null> {
  const data = await ytCall<{
    items?: Array<{
      id: string;
      snippet: { title: string; description: string };
      statistics: {
        subscriberCount: string;
        videoCount: string;
        viewCount: string;
      };
    }>;
  }>("/channels?part=snippet,statistics&mine=true");

  const c = data?.items?.[0];
  if (!c) return null;
  return {
    id: c.id,
    title: c.snippet.title,
    description: c.snippet.description,
    subscriberCount: Number(c.statistics.subscriberCount) || 0,
    videoCount: Number(c.statistics.videoCount) || 0,
    viewCount: Number(c.statistics.viewCount) || 0,
  };
}

// ─── Video discovery ──────────────────────────────────────────────────────────

export async function searchVideos(query: string, maxResults = 10): Promise<VideoInfo[]> {
  const params = new URLSearchParams({
    part: "snippet",
    q: query,
    type: "video",
    maxResults: String(maxResults),
  });
  const data = await ytCall<{
    items?: Array<{
      id: { videoId: string };
      snippet: {
        title: string;
        description: string;
        publishedAt: string;
        thumbnails: { medium?: { url: string } };
      };
    }>;
  }>(`/search?${params}`);

  return (data?.items ?? []).map((item) => ({
    id: item.id.videoId,
    title: item.snippet.title,
    description: item.snippet.description,
    publishedAt: item.snippet.publishedAt,
    thumbnailUrl: item.snippet.thumbnails.medium?.url ?? "",
  }));
}

export async function listMyVideos(maxResults = 25): Promise<VideoInfo[]> {
  const channelData = await ytCall<{
    items?: Array<{ contentDetails: { relatedPlaylists: { uploads: string } } }>;
  }>("/channels?part=contentDetails&mine=true");

  const uploadsPlaylist =
    channelData?.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsPlaylist) return [];

  const data = await ytCall<{
    items?: Array<{
      snippet: {
        resourceId: { videoId: string };
        title: string;
        description: string;
        publishedAt: string;
        thumbnails: { medium?: { url: string } };
      };
    }>;
  }>(
    `/playlistItems?part=snippet&playlistId=${uploadsPlaylist}&maxResults=${maxResults}`,
  );

  return (data?.items ?? []).map((item) => ({
    id: item.snippet.resourceId.videoId,
    title: item.snippet.title,
    description: item.snippet.description,
    publishedAt: item.snippet.publishedAt,
    thumbnailUrl: item.snippet.thumbnails.medium?.url ?? "",
  }));
}

// ─── Resumable upload (metadata → URL → PUT bytes) ───────────────────────────

export async function uploadVideo(input: UploadInput): Promise<UploadResult | null> {
  const token = await getAccessToken();
  if (!token) return null;

  const metadata = {
    snippet: {
      title: input.title,
      description: input.description ?? "",
      tags: input.tags ?? [],
      categoryId: input.categoryId ?? "22",
    },
    status: {
      privacyStatus: input.privacyStatus ?? "private",
      ...(input.scheduledPublishAt && { publishAt: input.scheduledPublishAt }),
      selfDeclaredMadeForKids: false,
    },
  };

  const mimeType = input.mimeType ?? "video/mp4";

  try {
    // 1. Initiate resumable upload — Google returns an upload URL in Location
    const initRes = await fetch(
      "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json; charset=UTF-8",
          "X-Upload-Content-Type": mimeType,
        },
        body: JSON.stringify(metadata),
      },
    );
    if (!initRes.ok) return null;
    const uploadUrl = initRes.headers.get("Location");
    if (!uploadUrl) return null;

    // 2. PUT the bytes
    const uploadRes = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": mimeType },
      body: input.fileBuffer as BodyInit,
    });
    if (!uploadRes.ok) return null;
    const result = (await uploadRes.json()) as { id: string };
    return {
      videoId: result.id,
      url: `https://www.youtube.com/watch?v=${result.id}`,
    };
  } catch {
    return null;
  }
}

// ─── Live broadcast (for NUR TV 24/7 streams) ─────────────────────────────────

/**
 * Creates a liveBroadcast + liveStream + binds them in 3 API calls.
 * Returns RTMP URL + streamKey ready to point OBS / Mux / ffmpeg at.
 */
export async function createLiveBroadcast(
  input: LiveBroadcastInput,
): Promise<LiveBroadcast | null> {
  // 1. Create broadcast
  const broadcastBody = {
    snippet: {
      title: input.title,
      description: input.description ?? "",
      scheduledStartTime: input.scheduledStartTime,
      ...(input.scheduledEndTime && { scheduledEndTime: input.scheduledEndTime }),
    },
    contentDetails: {
      enableAutoStart: input.enableAutoStart ?? true,
      enableAutoStop: input.enableAutoStop ?? true,
      enableDvr: input.enableDvr ?? true,
      latencyPreference: input.latencyPreference ?? "low",
    },
    status: {
      privacyStatus: input.privacyStatus ?? "public",
      selfDeclaredMadeForKids: false,
    },
  };

  const broadcastData = await ytCall<{
    id: string;
    snippet: { title: string };
    status: { lifeCycleStatus: string };
  }>("/liveBroadcasts?part=snippet,contentDetails,status", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(broadcastBody),
  });
  if (!broadcastData) return null;

  // 2. Create stream
  const streamBody = {
    snippet: { title: `${input.title} — stream` },
    cdn: {
      format: input.resolution ?? "1080p",
      ingestionType: "rtmp",
      resolution: input.resolution ?? "1080p",
      frameRate: input.frameRate ?? "30fps",
    },
  };

  const streamData = await ytCall<{
    id: string;
    cdn: { ingestionInfo: { ingestionAddress: string; streamName: string } };
  }>("/liveStreams?part=snippet,cdn", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(streamBody),
  });
  if (!streamData) return null;

  // 3. Bind broadcast ↔ stream
  const bindResult = await ytCall(
    `/liveBroadcasts/bind?part=id&id=${broadcastData.id}&streamId=${streamData.id}`,
    { method: "POST" },
  );
  if (!bindResult) return null;

  return {
    id: broadcastData.id,
    title: broadcastData.snippet.title,
    lifeCycleStatus: broadcastData.status.lifeCycleStatus,
    streamId: streamData.id,
    rtmpUrl: streamData.cdn.ingestionInfo.ingestionAddress,
    streamKey: streamData.cdn.ingestionInfo.streamName,
    watchUrl: `https://www.youtube.com/watch?v=${broadcastData.id}`,
  };
}

export async function transitionBroadcast(
  broadcastId: string,
  status: "testing" | "live" | "complete",
): Promise<boolean> {
  const r = await ytCall(
    `/liveBroadcasts/transition?part=status&id=${broadcastId}&broadcastStatus=${status}`,
    { method: "POST" },
  );
  return r !== null;
}

// ─── Community engagement (comments) ──────────────────────────────────────────

export async function listVideoComments(
  videoId: string,
  maxResults = 20,
): Promise<CommentInfo[]> {
  const data = await ytCall<{
    items?: Array<{
      id: string;
      snippet: {
        topLevelComment: {
          snippet: {
            authorDisplayName: string;
            textDisplay: string;
            likeCount: number;
            publishedAt: string;
          };
        };
      };
    }>;
  }>(`/commentThreads?part=snippet&videoId=${videoId}&maxResults=${maxResults}`);

  return (data?.items ?? []).map((item) => ({
    id: item.id,
    author: item.snippet.topLevelComment.snippet.authorDisplayName,
    text: item.snippet.topLevelComment.snippet.textDisplay,
    likeCount: item.snippet.topLevelComment.snippet.likeCount,
    publishedAt: item.snippet.topLevelComment.snippet.publishedAt,
  }));
}

export async function replyToComment(
  parentId: string,
  text: string,
): Promise<boolean> {
  const r = await ytCall("/comments?part=snippet", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ snippet: { parentId, textOriginal: text } }),
  });
  return r !== null;
}

// ─── Setup helper (prints the OAuth-playground recipe) ───────────────────────

export function getOAuthSetupInstructions(): string {
  return `
To get YOUTUBE_REFRESH_TOKEN:

1. Google Cloud Console (https://console.cloud.google.com):
   - Create / select a project
   - Enable "YouTube Data API v3"
   - APIs & Services → Credentials → Create Credentials → OAuth 2.0 Client ID
     - Application type: Desktop app
     - Copy the Client ID + Client Secret to .env.local

2. OAuth Playground (https://developers.google.com/oauthplayground):
   - Gear icon (top right) → tick "Use your own OAuth credentials"
   - Paste Client ID + Secret
   - Left panel → find "YouTube Data API v3" → select scopes:
       https://www.googleapis.com/auth/youtube
       https://www.googleapis.com/auth/youtube.upload
       https://www.googleapis.com/auth/youtube.readonly
   - "Authorize APIs" → sign in with the account that owns the channel
   - "Exchange authorization code for tokens"
   - Copy the REFRESH TOKEN to .env.local as YOUTUBE_REFRESH_TOKEN

3. Restart the dev server for the env to reload.
`.trim();
}
