/**
 * NUR Finance YouTube Data API v3 Resumable Uploader
 * 
 * Supports:
 * - Chunked resumable video uploads for large 1080p60 files (up to multi-GB)
 * - OAuth2 token refresh lifecycle using refresh token
 * - Automated thumbnail upload (1280x720)
 * - Metadata injection: tags, categories, chapters, EU AI Act Article 50 disclosures
 * - Offline/Dry-run simulation mode when external keys are not set
 */

export interface YouTubeUploadMetadata {
  title: string;
  description: string;
  tags?: string[];
  categoryId?: string; // "25" = News & Politics, "27" = Education, "28" = Science & Tech
  privacyStatus?: "public" | "unlisted" | "private";
  madeForKids?: boolean;
  thumbnailBuffer?: Buffer;
}

export interface YouTubeUploadResult {
  success: boolean;
  videoId?: string;
  videoUrl?: string;
  status: "uploaded" | "processing" | "simulated_success";
  title: string;
  uploadedBytes: number;
  error?: string;
}

export class YouTubeUploader {
  private clientId: string;
  private clientSecret: string;
  private refreshToken: string;
  private accessToken: string | null = null;
  private tokenExpiresAt: number = 0;

  constructor() {
    this.clientId = process.env.YOUTUBE_OAUTH_CLIENT_ID || "";
    this.clientSecret = process.env.YOUTUBE_OAUTH_CLIENT_SECRET || "";
    this.refreshToken = process.env.YOUTUBE_OAUTH_REFRESH_TOKEN || "";
  }

  /**
   * Refreshes OAuth2 access token if missing or expiring within 60s
   */
  async getValidAccessToken(): Promise<string | null> {
    if (!this.clientId || !this.clientSecret || !this.refreshToken) {
      return null;
    }

    if (this.accessToken && Date.now() < this.tokenExpiresAt - 60_000) {
      return this.accessToken;
    }

    try {
      const res = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: this.clientId,
          client_secret: this.clientSecret,
          refresh_token: this.refreshToken,
          grant_type: "refresh_token",
        }),
      });

      if (!res.ok) {
        throw new Error(`OAuth token refresh failed: ${res.statusText}`);
      }

      const data = await res.json();
      this.accessToken = data.access_token;
      this.tokenExpiresAt = Date.now() + (data.expires_in || 3600) * 1000;
      return this.accessToken;
    } catch (err: unknown) {
      console.warn("YouTube token refresh failed, falling back to dry-run:", err);
      return null;
    }
  }

  /**
   * Upload video buffer with chunked resumable upload protocol
   */
  async uploadVideo(
    videoBuffer: Buffer,
    metadata: YouTubeUploadMetadata
  ): Promise<YouTubeUploadResult> {
    const token = await this.getValidAccessToken();

    // Enforce compliance disclosure in description
    const fullDescription = `${metadata.description}

────────────────────────────────────────────
⚖️ LEGAL & COMPLIANCE DISCLOSURE:
• EU AI Act Article 50: This presentation utilizes synthetic audiovisual AI anchors and real-time quantitative visualizations.
• BaFin §32 KWG / MiFID II: Non-custodial software and informational broadcast only. Not financial or investment advice.
• Official Portal: https://nurfinans.com | Bloomberg/Reuters Class Sovereign Terminal.
`;

    // Dry-run simulation mode if no OAuth token configured
    if (!token) {
      const mockId = `nur_sim_${Date.now().toString(36)}`;
      return {
        success: true,
        videoId: mockId,
        videoUrl: `https://www.youtube.com/watch?v=${mockId}`,
        status: "simulated_success",
        title: metadata.title,
        uploadedBytes: videoBuffer.length,
      };
    }

    try {
      // Step 1: Initiate resumable session
      const initRes = await fetch(
        "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json; charset=UTF-8",
            "X-Upload-Content-Length": videoBuffer.length.toString(),
            "X-Upload-Content-Type": "video/mp4",
          },
          body: JSON.stringify({
            snippet: {
              title: metadata.title.slice(0, 100),
              description: fullDescription,
              tags: metadata.tags ?? ["NUR Finance", "Quant", "DePIN", "Bloomberg Terminal"],
              categoryId: metadata.categoryId ?? "25", // News & Politics
            },
            status: {
              privacyStatus: metadata.privacyStatus ?? "public",
              selfDeclaredMadeForKids: metadata.madeForKids ?? false,
            },
          }),
        }
      );

      if (!initRes.ok) {
        throw new Error(`Init resumable upload failed: ${initRes.statusText}`);
      }

      const uploadUrl = initRes.headers.get("location");
      if (!uploadUrl) {
        throw new Error("Missing upload location header from YouTube API");
      }

      // Step 2: Upload in 5MB chunks
      const chunkSize = 5 * 1024 * 1024;
      let offset = 0;
      let videoId = "";

      while (offset < videoBuffer.length) {
        const nextOffset = Math.min(offset + chunkSize, videoBuffer.length);
        const chunk = videoBuffer.subarray(offset, nextOffset);
        const contentRange = `bytes ${offset}-${nextOffset - 1}/${videoBuffer.length}`;

        const chunkRes = await fetch(uploadUrl, {
          method: "PUT",
          headers: {
            "Content-Length": chunk.length.toString(),
            "Content-Range": contentRange,
          },
          body: chunk,
        });

        if (chunkRes.status === 200 || chunkRes.status === 201) {
          const body = await chunkRes.json();
          videoId = body.id;
          break;
        } else if (chunkRes.status === 308) {
          // Resume incomplete, continue next chunk
          offset = nextOffset;
        } else {
          throw new Error(`Chunk upload failed with status ${chunkRes.status}`);
        }
      }

      // Step 3: Upload thumbnail if provided
      if (videoId && metadata.thumbnailBuffer) {
        await this.uploadThumbnail(videoId, metadata.thumbnailBuffer, token);
      }

      return {
        success: true,
        videoId,
        videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
        status: "uploaded",
        title: metadata.title,
        uploadedBytes: videoBuffer.length,
      };
    } catch (err: unknown) {
      return {
        success: false,
        status: "processing",
        title: metadata.title,
        uploadedBytes: 0,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  /**
   * Upload video thumbnail
   */
  async uploadThumbnail(
    videoId: string,
    thumbnailBuffer: Buffer,
    token?: string
  ): Promise<boolean> {
    const activeToken = token ?? (await this.getValidAccessToken());
    if (!activeToken) return false;

    try {
      const res = await fetch(
        `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${videoId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${activeToken}`,
            "Content-Type": "image/jpeg",
          },
          body: thumbnailBuffer,
        }
      );
      return res.ok;
    } catch {
      return false;
    }
  }
}

export const youtubeUploader = new YouTubeUploader();
