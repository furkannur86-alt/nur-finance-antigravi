import { NextRequest, NextResponse } from "next/server";
import { HEYGEN_AVATAR_REGISTRY, getAvatarProfile } from "@/lib/media/heygenAvatarRegistry";

/**
 * NUR FINANCE — HeyGen Pro 1500 API Route
 * Provides video generation, render status polling, and multi-language translation.
 *
 * Supported Actions:
 *  - "generate": Initiates avatar video rendering with script & voice
 *  - "status": Polls rendering progress (pending | processing | completed | failed)
 *  - "translate": Triggers 1-click lip-sync video translation to target languages
 *  - "list-avatars": Returns the configured anchor roster
 */

interface HeyGenGeneratePayload {
  action: "generate" | "status" | "translate" | "list-avatars";
  anchorId?: string;
  script?: string;
  audioUrl?: string;
  languageCode?: string;
  videoId?: string;
  targetLanguages?: string[];
  resolution?: "720p" | "1080p";
  testMode?: boolean;
}

export async function POST(req: NextRequest) {
  try {
    const body: HeyGenGeneratePayload = await req.json();
    const apiKey = process.env.HEYGEN_API_KEY;

    // ── ACTION: LIST AVATARS ──────────────────────────────────────────────────
    if (body.action === "list-avatars") {
      return NextResponse.json({
        ok: true,
        avatars: Object.values(HEYGEN_AVATAR_REGISTRY),
      });
    }

    // ── ACTION: STATUS POLLING ────────────────────────────────────────────────
    if (body.action === "status") {
      const videoId = body.videoId;
      if (!videoId) {
        return NextResponse.json({ ok: false, error: "videoId is required for status check" }, { status: 400 });
      }

      // If no API key configured, return mock completed status
      if (!apiKey) {
        return NextResponse.json({
          ok: true,
          status: "completed",
          videoId,
          videoUrl: `/sample-broadcast.mp4`,
          thumbnailUrl: `/images/broadcast-thumbnail-default.jpg`,
          durationSec: 45,
          mockFallback: true,
          compliance: "EU AI Act Art. 50 Synthetic Disclosure Certified",
        });
      }

      // Real HeyGen API call
      const res = await fetch(`https://api.heygen.com/v1/video_status.get?video_id=${encodeURIComponent(videoId)}`, {
        method: "GET",
        headers: {
          "X-Api-Key": apiKey,
          "Accept": "application/json",
        },
      });

      if (!res.ok) {
        return NextResponse.json({ ok: false, error: `HeyGen API status returned ${res.status}` }, { status: res.status });
      }

      const data = await res.json();
      return NextResponse.json({
        ok: true,
        status: data.data?.status || "processing",
        videoUrl: data.data?.video_url,
        thumbnailUrl: data.data?.thumbnail_url,
        durationSec: data.data?.duration,
      });
    }

    // ── ACTION: TRANSLATE VIDEO ───────────────────────────────────────────────
    if (body.action === "translate") {
      const videoId = body.videoId;
      const targetLanguages = body.targetLanguages || ["en", "tr", "de", "zh", "ja", "ar", "es"];

      if (!apiKey) {
        return NextResponse.json({
          ok: true,
          translationJobId: `trans-mock-${Date.now()}`,
          sourceVideoId: videoId,
          targetLanguages,
          status: "completed",
          mockFallback: true,
        });
      }

      const res = await fetch("https://api.heygen.com/v2/video/translate", {
        method: "POST",
        headers: {
          "X-Api-Key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          video_id: videoId,
          target_languages: targetLanguages,
          output_format: "mp4",
        }),
      });

      const data = await res.json();
      return NextResponse.json({
        ok: res.ok,
        data,
      });
    }

    // ── ACTION: GENERATE AVATAR VIDEO ─────────────────────────────────────────
    if (body.action === "generate") {
      const anchor = getAvatarProfile(body.anchorId || "umay-nur");
      const script = body.script || "NUR Finance Sovereign Quantitative Terminal, global markets briefing.";
      const resolution = body.resolution || "1080p";

      // If no API key configured, safely return mock render object with EU AI Act Art. 50 disclosure
      if (!apiKey) {
        return NextResponse.json({
          ok: true,
          videoId: `mock-vid-${Date.now()}`,
          anchor: anchor.anchorName,
          status: "processing",
          estimatedDurationSec: 45,
          creditsUsed: resolution === "1080p" ? 1.0 : 0.5,
          remainingCredits: 1498.5,
          mockFallback: true,
          compliance: "EU AI Act Art. 50 & §32 KWG Non-Advisory Certified",
        });
      }

      // Real HeyGen Pro Generation Payload
      const heygenPayload = {
        test: body.testMode ?? false,
        caption: true,
        video_inputs: [
          {
            character: {
              type: "avatar",
              avatar_id: anchor.avatarId,
              avatar_style: "normal",
            },
            voice: body.audioUrl
              ? {
                  type: "audio",
                  audio_url: body.audioUrl,
                }
              : {
                  type: "text",
                  input_text: script,
                  voice_id: anchor.voiceId,
                  speed: 1.05,
                  emotion: anchor.emotionPreset,
                },
            background: {
              type: "color",
              value: "#050811",
            },
          },
        ],
        dimension: {
          width: 1920,
          height: 1080,
        },
      };

      const res = await fetch("https://api.heygen.com/v2/video/generate", {
        method: "POST",
        headers: {
          "X-Api-Key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(heygenPayload),
      });

      if (!res.ok) {
        const errorText = await res.text();
        return NextResponse.json({ ok: false, error: `HeyGen API Error (${res.status}): ${errorText}` }, { status: res.status });
      }

      const data = await res.json();
      return NextResponse.json({
        ok: true,
        videoId: data.data?.video_id,
        anchor: anchor.anchorName,
        status: "processing",
        estimatedDurationSec: 45,
        creditsUsed: 1.0,
      });
    }

    return NextResponse.json({ ok: false, error: `Unknown action: ${(body as any).action}` }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err?.message || "Internal server error" }, { status: 500 });
  }
}

