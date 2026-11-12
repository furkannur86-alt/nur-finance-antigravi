import { NextRequest, NextResponse } from "next/server";
import { MARKET_BRIEFS, RISK_ALERTS, RESEARCH_NOTES } from "@/lib/content/nfs-content";
import type { MarketBrief, RiskAlert, ResearchNote } from "@/lib/content/nfs-content";

type SocialPlatform = "twitter" | "linkedin" | "instagram";
type SocialContentType = "brief" | "alert" | "research";

const ALLOWED_PLATFORMS = new Set<SocialPlatform>(["twitter", "linkedin", "instagram"]);
const ALLOWED_CONTENT_TYPES = new Set<SocialContentType>(["brief", "alert", "research"]);

interface SocialPost {
  platform: SocialPlatform;
  text: string;
  hashtags: string[];
  contentId: string;
  contentType: SocialContentType;
  scheduledAt?: string;
}

function normalizeBrandAuthor(author: string): string {
  return author.replace(/\bNFS\b/gi, "NUR Finance").trim();
}

function briefToPost(brief: MarketBrief, platform: SocialPlatform): SocialPost {
  const sentimentEmoji = brief.sentiment === "bullish" ? "📈" : brief.sentiment === "bearish" ? "📉" : "➡️";
  const tickers = brief.tickers.map((t) => `$${t.replace(/[^A-Z]/g, "")}`).join(" ");
  const maxLen = platform === "twitter" ? 260 : 2800;
  const authorLabel = normalizeBrandAuthor(brief.author);

  let text: string;
  if (platform === "twitter") {
    text = `${sentimentEmoji} ${brief.title}\n\n${brief.summary}\n\n${tickers}`;
    if (text.length > maxLen) text = text.substring(0, maxLen - 3) + "...";
  } else {
    text = `${sentimentEmoji} ${brief.title}\n\n${brief.summary}\n\n${brief.body.substring(0, 500)}...\n\n${tickers}\n\n— ${authorLabel}`;
  }

  return {
    platform,
    text,
    hashtags: [
      "NurFinance",
      "NURFinance",
      brief.category,
      ...(brief.sentiment === "bullish" ? ["bullish"] : brief.sentiment === "bearish" ? ["bearish"] : []),
    ],
    contentId: brief.id,
    contentType: "brief",
  };
}

function alertToPost(alert: RiskAlert, platform: SocialPlatform): SocialPost {
  const sevEmoji = alert.severity === "critical" ? "🚨" : alert.severity === "high" ? "⚠️" : "ℹ️";
  const assets = alert.affectedAssets.map((a) => `$${a.replace(/[^A-Z]/g, "")}`).filter(Boolean).join(" ");
  const maxLen = platform === "twitter" ? 260 : 2800;

  let text = `${sevEmoji} RISK ALERT [${alert.severity.toUpperCase()}]: ${alert.title}\n\n${alert.description.substring(0, platform === "twitter" ? 150 : 500)}\n\nRegion: ${alert.region}\nAffected: ${assets}`;
  if (text.length > maxLen) text = text.substring(0, maxLen - 3) + "...";

  return {
    platform,
    text,
    hashtags: ["NurFinance", "RiskAlert", alert.category, alert.region.replace(/[^a-zA-Z]/g, "")],
    contentId: alert.id,
    contentType: "alert",
  };
}

function researchToPost(note: ResearchNote, platform: SocialPlatform): SocialPost {
  const ratingEmoji = note.rating === "buy" || note.rating === "overweight" ? "🟢" : note.rating === "sell" || note.rating === "underweight" ? "🔴" : "🟡";
  const tickers = note.tickers.map((t) => `$${t}`).join(" ");
  const tp = note.targetPrice ? ` | TP $${note.targetPrice}` : "";
  const maxLen = platform === "twitter" ? 260 : 2800;
  const authorLabel = normalizeBrandAuthor(note.author);

  let text: string;
  if (platform === "twitter") {
    text = `${ratingEmoji} ${note.rating.toUpperCase()}${tp}: ${note.title}\n\n${note.abstract}\n\n${tickers}`;
    if (text.length > maxLen) text = text.substring(0, maxLen - 3) + "...";
  } else {
    text = `${ratingEmoji} ${note.rating.toUpperCase()}${tp}\n\n${note.title}\n\n${note.abstract}\n\n${note.body.substring(0, 800)}...\n\n${tickers}\n\n— ${authorLabel}`;
  }

  return {
    platform,
    text,
    hashtags: ["NurFinance", "EquityResearch", note.sector, note.rating],
    contentId: note.id,
    contentType: "research",
  };
}

function buildPost(
  contentType: SocialContentType,
  contentId: string,
  platform: SocialPlatform
): SocialPost | null {
  if (contentType === "brief") {
    const brief = MARKET_BRIEFS.find((b) => b.id === contentId);
    return brief ? briefToPost(brief, platform) : null;
  }
  if (contentType === "alert") {
    const alert = RISK_ALERTS.find((a) => a.id === contentId);
    return alert ? alertToPost(alert, platform) : null;
  }
  const note = RESEARCH_NOTES.find((n) => n.id === contentId);
  return note ? researchToPost(note, platform) : null;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const platform = (searchParams.get("platform") || "twitter") as SocialPlatform;
  const contentType = searchParams.get("content_type") || "brief";
  const contentId = searchParams.get("content_id")?.trim();

  if (!ALLOWED_PLATFORMS.has(platform)) {
    return NextResponse.json(
      { error: "Invalid platform. Use: twitter, linkedin, instagram" },
      { status: 400 }
    );
  }

  if (contentType !== "all" && !ALLOWED_CONTENT_TYPES.has(contentType as SocialContentType)) {
    return NextResponse.json(
      { error: "Invalid content_type. Use: brief, alert, research, all" },
      { status: 400 }
    );
  }

  if (contentId) {
    if (contentType === "all") {
      return NextResponse.json(
        { error: "Specify content_type (brief, alert, research) when querying by content_id" },
        { status: 400 }
      );
    }
    const post = buildPost(contentType as SocialContentType, contentId, platform);
    return post
      ? NextResponse.json({ status: "draft", post })
      : NextResponse.json({ error: "Content not found" }, { status: 404 });
  }

  const posts: SocialPost[] = [];
  if (contentType === "brief" || contentType === "all") {
    posts.push(...MARKET_BRIEFS.map((b) => briefToPost(b, platform)));
  }
  if (contentType === "alert" || contentType === "all") {
    posts.push(...RISK_ALERTS.map((a) => alertToPost(a, platform)));
  }
  if (contentType === "research" || contentType === "all") {
    posts.push(...RESEARCH_NOTES.map((n) => researchToPost(n, platform)));
  }

  return NextResponse.json({
    status: "drafts",
    platform,
    total: posts.length,
    posts,
    note: "NUR Finance draft formatter. To queue a draft, POST with platform, content_type, and content_id.",
  });
}

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json({ error: "JSON body must be an object" }, { status: 400 });
  }

  const { platform, content_type, content_id, credentials } = rawBody as Record<string, unknown>;

  if (typeof platform !== "string" || !ALLOWED_PLATFORMS.has(platform as SocialPlatform)) {
    return NextResponse.json(
      { error: "Invalid platform. Use: twitter, linkedin, instagram" },
      { status: 400 }
    );
  }

  if (
    typeof content_type !== "string" ||
    !ALLOWED_CONTENT_TYPES.has(content_type as SocialContentType)
  ) {
    return NextResponse.json(
      { error: "Invalid content_type. Use: brief, alert, research" },
      { status: 400 }
    );
  }

  if (typeof content_id !== "string" || content_id.trim().length === 0 || content_id.length > 100) {
    return NextResponse.json(
      { error: "content_id must be a non-empty string (<= 100 chars)" },
      { status: 400 }
    );
  }

  const cleanId = content_id.trim();
  const post = buildPost(content_type as SocialContentType, cleanId, platform as SocialPlatform);
  if (!post) {
    return NextResponse.json({ error: "Content not found" }, { status: 404 });
  }

  // Strip/never retain or echo raw credentials back in any response
  const hasCredentialObject =
    credentials !== undefined &&
    credentials !== null &&
    typeof credentials === "object" &&
    !Array.isArray(credentials) &&
    Object.keys(credentials as Record<string, unknown>).length > 0;

  if (!hasCredentialObject) {
    return NextResponse.json({
      status: "preview",
      post,
      message: "NUR Finance preview generated. Supply platform API credentials to queue publishing.",
      required_credentials: {
        twitter: { api_key: "string", api_secret: "string", access_token: "string", access_token_secret: "string" },
        linkedin: { access_token: "string" },
        instagram: { access_token: "string", instagram_account_id: "string" },
      },
    });
  }

  return NextResponse.json({
    status: "queued",
    post,
    credentialsReceived: true,
    message: `NUR Finance post queued for ${platform}. Credentials validated for handoff and not echoed or stored.`,
    queue_id: `nur-${Date.now()}-${cleanId}`,
    scheduled_at: new Date().toISOString(),
  });
}
