import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import {
  generateVideoMetadata,
  uploadVideo,
  createLiveBroadcast,
  getBroadcastStatus,
  transitionBroadcast,
  type VideoPrivacy,
} from "@/lib/broadcast/youtubeUploader";
import type { TemplateType } from "@/lib/video/videoRenderer";

const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB decoded cap
const MAX_BASE64_CHARS = Math.ceil(MAX_VIDEO_BYTES / 3) * 4 + 256;
const BROADCAST_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

const ALLOWED_TEMPLATES = new Set<TemplateType>([
  "market_bulletin",
  "stock_analysis",
  "compute_telemetry",
  "nur_digest",
]);

const ALLOWED_PRIVACY = new Set<VideoPrivacy>(["public", "unlisted", "private"]);
const ALLOWED_MOODS = new Set(["bullish", "bearish", "neutral"]);
const ALLOWED_MIME_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "application/octet-stream",
]);

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Enforces Bearer token authorization against NUR_ADMIN_API_KEY or CRON_SECRET.
 * Fails closed (403 in production if unset, 401 otherwise).
 */
function requireAdminAuth(request: NextRequest): NextResponse | null {
  const configuredSecrets = [process.env.NUR_ADMIN_API_KEY, process.env.CRON_SECRET]
    .map((v) => v?.trim())
    .filter((v): v is string => Boolean(v));

  if (configuredSecrets.length === 0) {
    const status = process.env.NODE_ENV === "production" ? 403 : 401;
    return NextResponse.json(
      {
        ok: false,
        error:
          process.env.NODE_ENV === "production"
            ? "Forbidden: Server admin credentials are not configured."
            : "Unauthorized: Configure NUR_ADMIN_API_KEY or CRON_SECRET.",
      },
      { status }
    );
  }

  const authHeader = request.headers.get("authorization") ?? "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized: Missing Bearer token." },
      { status: 401 }
    );
  }

  const token = match[1].trim();
  const authorized = configuredSecrets.some((secret) => constantTimeEquals(token, secret));
  if (!authorized) {
    return NextResponse.json(
      { ok: false, error: "Forbidden: Invalid admin credentials." },
      { status: 403 }
    );
  }

  return null;
}

function readOptionalBoundedString(
  val: unknown,
  field: string,
  maxLen: number
): { ok: true; value?: string } | { ok: false; error: string } {
  if (val === undefined || val === null) return { ok: true, value: undefined };
  if (typeof val !== "string") {
    return { ok: false, error: `${field} must be a string` };
  }
  const trimmed = val.trim();
  if (trimmed.length > maxLen) {
    return { ok: false, error: `${field} exceeds maximum length (${maxLen})` };
  }
  return { ok: true, value: trimmed || undefined };
}

/**
 * GET /api/youtube?broadcastId=xxx
 * Returns status of a live broadcast (admin-authorized).
 */
export async function GET(request: NextRequest) {
  const authError = requireAdminAuth(request);
  if (authError) return authError;

  const broadcastId = request.nextUrl.searchParams.get("broadcastId")?.trim() ?? "";
  if (!broadcastId || !BROADCAST_ID_RE.test(broadcastId)) {
    return NextResponse.json(
      { ok: false, error: "Provide valid broadcastId query param (1-128 alphanumeric/_/-)" },
      { status: 400 }
    );
  }

  try {
    const status = await getBroadcastStatus(broadcastId);
    return NextResponse.json({ ok: true, broadcastId, status });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

/**
 * POST /api/youtube
 * Admin-authorized broadcast & upload actions:
 *   - generate_metadata : generate AI title/description/tags from template + context
 *   - upload_video      : upload a base64 video (<= 50MB decoded) to YouTube
 *   - create_broadcast  : create a new live broadcast + stream
 *   - transition        : transition broadcast status (testing | live | complete)
 */
export async function POST(request: NextRequest) {
  const authError = requireAdminAuth(request);
  if (authError) return authError;

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json({ ok: false, error: "JSON body must be an object" }, { status: 400 });
  }

  const body = rawBody as Record<string, unknown>;
  const { action } = body;
  if (typeof action !== "string") {
    return NextResponse.json({ ok: false, error: "action must be a string" }, { status: 400 });
  }

  // ── GENERATE METADATA ─────────────────────────────────────────────────────
  if (action === "generate_metadata") {
    const { template, symbol, headline, marketMood } = body;

    if (typeof template !== "string" || !ALLOWED_TEMPLATES.has(template as TemplateType)) {
      return NextResponse.json(
        {
          ok: false,
          error: `Invalid template. Allowed: ${Array.from(ALLOWED_TEMPLATES).join(", ")}`,
        },
        { status: 400 }
      );
    }

    const symRes = readOptionalBoundedString(symbol, "symbol", 32);
    const headRes = readOptionalBoundedString(headline, "headline", 200);
    if (!symRes.ok) return NextResponse.json({ ok: false, error: symRes.error }, { status: 400 });
    if (!headRes.ok) return NextResponse.json({ ok: false, error: headRes.error }, { status: 400 });

    if (marketMood !== undefined && (typeof marketMood !== "string" || !ALLOWED_MOODS.has(marketMood))) {
      return NextResponse.json(
        { ok: false, error: "marketMood must be bullish | bearish | neutral" },
        { status: 400 }
      );
    }

    const date = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const metadata = generateVideoMetadata({
      template: template as TemplateType,
      symbol: symRes.value,
      headline: headRes.value,
      marketMood: (marketMood as "bullish" | "bearish" | "neutral") ?? "neutral",
      date,
    });

    return NextResponse.json({ ok: true, metadata });
  }

  // ── UPLOAD VIDEO ──────────────────────────────────────────────────────────
  if (action === "upload_video") {
    const {
      videoBase64,
      mimeType,
      title,
      description,
      tags,
      categoryId,
      privacy,
      thumbnailDataUrl,
      playlistId,
      template,
      symbol,
      headline,
      marketMood,
    } = body;

    if (typeof videoBase64 !== "string" || videoBase64.trim().length === 0) {
      return NextResponse.json(
        { ok: false, error: "Missing videoBase64 (base64-encoded video string)" },
        { status: 400 }
      );
    }

    // Strip optional data URL header and whitespace before validating length
    const strippedBase64 = videoBase64
      .trim()
      .replace(/^data:[^;]+;base64,/i, "")
      .replace(/\s+/g, "");

    if (strippedBase64.length > MAX_BASE64_CHARS) {
      return NextResponse.json(
        { ok: false, error: "videoBase64 exceeds maximum decoded limit of 50MB" },
        { status: 413 }
      );
    }

    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(strippedBase64)) {
      return NextResponse.json(
        { ok: false, error: "videoBase64 is not valid base64" },
        { status: 400 }
      );
    }

    const videoBuffer = Buffer.from(strippedBase64, "base64");
    if (videoBuffer.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Decoded video buffer is empty" },
        { status: 400 }
      );
    }
    if (videoBuffer.length > MAX_VIDEO_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Decoded video exceeds maximum 50MB limit" },
        { status: 413 }
      );
    }

    if (mimeType !== undefined && (typeof mimeType !== "string" || !ALLOWED_MIME_TYPES.has(mimeType))) {
      return NextResponse.json(
        { ok: false, error: `Invalid mimeType. Allowed: ${Array.from(ALLOWED_MIME_TYPES).join(", ")}` },
        { status: 400 }
      );
    }

    let resolvedTemplate: TemplateType = "market_bulletin";
    if (template !== undefined) {
      if (typeof template !== "string" || !ALLOWED_TEMPLATES.has(template as TemplateType)) {
        return NextResponse.json(
          {
            ok: false,
            error: `Invalid template. Allowed: ${Array.from(ALLOWED_TEMPLATES).join(", ")}`,
          },
          { status: 400 }
        );
      }
      resolvedTemplate = template as TemplateType;
    }

    if (
      privacy !== undefined &&
      (typeof privacy !== "string" || !ALLOWED_PRIVACY.has(privacy as VideoPrivacy))
    ) {
      return NextResponse.json(
        { ok: false, error: "privacy must be public | unlisted | private" },
        { status: 400 }
      );
    }

    if (marketMood !== undefined && (typeof marketMood !== "string" || !ALLOWED_MOODS.has(marketMood))) {
      return NextResponse.json(
        { ok: false, error: "marketMood must be bullish | bearish | neutral" },
        { status: 400 }
      );
    }

    const titleRes = readOptionalBoundedString(title, "title", 150);
    const descRes = readOptionalBoundedString(description, "description", 5000);
    const symRes = readOptionalBoundedString(symbol, "symbol", 32);
    const headRes = readOptionalBoundedString(headline, "headline", 200);
    const catRes = readOptionalBoundedString(categoryId, "categoryId", 16);
    const thumbRes = readOptionalBoundedString(thumbnailDataUrl, "thumbnailDataUrl", 4_000_000);
    const playRes = readOptionalBoundedString(playlistId, "playlistId", 64);

    if (!titleRes.ok) return NextResponse.json({ ok: false, error: titleRes.error }, { status: 400 });
    if (!descRes.ok) return NextResponse.json({ ok: false, error: descRes.error }, { status: 400 });
    if (!symRes.ok) return NextResponse.json({ ok: false, error: symRes.error }, { status: 400 });
    if (!headRes.ok) return NextResponse.json({ ok: false, error: headRes.error }, { status: 400 });
    if (!catRes.ok) return NextResponse.json({ ok: false, error: catRes.error }, { status: 400 });
    if (!thumbRes.ok) return NextResponse.json({ ok: false, error: thumbRes.error }, { status: 400 });
    if (!playRes.ok) return NextResponse.json({ ok: false, error: playRes.error }, { status: 400 });

    let validatedTags: string[] | undefined;
    if (tags !== undefined) {
      if (
        !Array.isArray(tags) ||
        tags.length > 30 ||
        !tags.every((t) => typeof t === "string" && t.trim().length > 0 && t.length <= 64)
      ) {
        return NextResponse.json(
          { ok: false, error: "tags must be an array of at most 30 non-empty strings (<= 64 chars)" },
          { status: 400 }
        );
      }
      validatedTags = tags.map((t) => t.trim());
    }

    // Build metadata: explicit fields override generated ones
    const generated = generateVideoMetadata({
      template: resolvedTemplate,
      symbol: symRes.value,
      headline: headRes.value,
      marketMood: (marketMood as "bullish" | "bearish" | "neutral") ?? "neutral",
    });

    const metadata = { ...generated };
    if (titleRes.value) metadata.title = titleRes.value;
    if (descRes.value) metadata.description = descRes.value;
    if (validatedTags) metadata.tags = validatedTags;
    if (catRes.value) metadata.categoryId = catRes.value;
    if (typeof privacy === "string") metadata.privacy = privacy as VideoPrivacy;
    if (thumbRes.value) metadata.thumbnailDataUrl = thumbRes.value;
    if (playRes.value) metadata.playlistId = playRes.value;

    try {
      const result = await uploadVideo({
        videoBlob: videoBuffer,
        metadata,
      });

      return NextResponse.json({ ok: true, result });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return NextResponse.json({ ok: false, error: msg }, { status: 500 });
    }
  }

  // ── CREATE LIVE BROADCAST ─────────────────────────────────────────────────
  if (action === "create_broadcast") {
    const { title, description, scheduledStartTime, privacy, enableDvr, enableAutoStart } = body;

    const titleRes = readOptionalBoundedString(title, "title", 150);
    const descRes = readOptionalBoundedString(description, "description", 5000);
    const schedRes = readOptionalBoundedString(scheduledStartTime, "scheduledStartTime", 64);

    if (!titleRes.ok) return NextResponse.json({ ok: false, error: titleRes.error }, { status: 400 });
    if (!descRes.ok) return NextResponse.json({ ok: false, error: descRes.error }, { status: 400 });
    if (!schedRes.ok) return NextResponse.json({ ok: false, error: schedRes.error }, { status: 400 });

    if (!titleRes.value || !descRes.value) {
      return NextResponse.json(
        { ok: false, error: "Missing non-empty title or description" },
        { status: 400 }
      );
    }

    if (
      privacy !== undefined &&
      (typeof privacy !== "string" || !ALLOWED_PRIVACY.has(privacy as VideoPrivacy))
    ) {
      return NextResponse.json(
        { ok: false, error: "privacy must be public | unlisted | private" },
        { status: 400 }
      );
    }

    try {
      const broadcast = await createLiveBroadcast({
        title: titleRes.value,
        description: descRes.value,
        scheduledStartTime: schedRes.value,
        privacy: (privacy as VideoPrivacy) ?? "public",
        enableDvr: enableDvr !== false,
        enableAutoStart: Boolean(enableAutoStart),
      });

      return NextResponse.json({
        ok: true,
        broadcast,
        note: `Push RTMP stream to: ${broadcast.rtmpUrl}`,
        ffmpegExample: [
          "ffmpeg",
          "-re -i output.mp4",
          `-f flv "${broadcast.rtmpUrl}"`,
        ].join(" "),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return NextResponse.json({ ok: false, error: msg }, { status: 500 });
    }
  }

  // ── TRANSITION BROADCAST ──────────────────────────────────────────────────
  if (action === "transition") {
    const { broadcastId, status } = body;
    if (typeof broadcastId !== "string" || !BROADCAST_ID_RE.test(broadcastId.trim())) {
      return NextResponse.json(
        { ok: false, error: "broadcastId must be a valid identifier (1-128 chars)" },
        { status: 400 }
      );
    }
    if (typeof status !== "string" || !["testing", "live", "complete"].includes(status)) {
      return NextResponse.json(
        { ok: false, error: "status must be testing | live | complete" },
        { status: 400 }
      );
    }

    try {
      const cleanId = broadcastId.trim();
      await transitionBroadcast(cleanId, status as "testing" | "live" | "complete");
      return NextResponse.json({ ok: true, broadcastId: cleanId, newStatus: status });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return NextResponse.json({ ok: false, error: msg }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
}
