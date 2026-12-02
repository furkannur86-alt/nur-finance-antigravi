import { NextRequest, NextResponse } from "next/server";
import { getAllChannels, getMainChannels } from "@/lib/media/channelNetworkConfig";
import {
  REGIONAL_DISTRIBUTION_MATRIX,
  type MarketRegionCode,
  type MediaLanguageCode,
} from "@/lib/media/omnichannelCatalog";
import {
  SOCIAL_PLATFORM_SPECS,
  buildOmnichannelBundle,
  dispatchOmnichannelBundle,
  getPlatformReadinessStatus,
  type SocialPlatformId,
} from "@/lib/media/socialDistributor";
import {
  createBreakingNewsConfig,
  createDefaultScheduleConfig,
  generateScheduledPosts,
} from "@/lib/media/syncScheduler";

export async function GET() {
  const allChannels = getAllChannels();
  const mainChannels = getMainChannels();

  return NextResponse.json(
    {
      version: "NUR-Omnichannel-Distributor-v1.0",
      platforms: SOCIAL_PLATFORM_SPECS,
      readiness: getPlatformReadinessStatus(),
      youtubeNetwork: {
        totalChannels: allChannels.length,
        mainChannels: mainChannels.length,
        individualAnchorChannels: allChannels.length - mainChannels.length,
      },
      regionalMatrix: REGIONAL_DISTRIBUTION_MATRIX,
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      ticker?: string;
      headline?: string;
      summary?: string;
      language?: MediaLanguageCode;
      region?: MarketRegionCode;
      platforms?: SocialPlatformId[];
      mode?: "dry-run" | "live";
      channelId?: string;
      scheduleMode?: "normal" | "breaking";
    };

    const headline = body.headline?.trim();
    const summary = body.summary?.trim();
    if (!headline || !summary) {
      return NextResponse.json(
        { error: "headline and summary are required" },
        { status: 400 }
      );
    }

    const language: MediaLanguageCode = body.language ?? "EN";
    const platforms: SocialPlatformId[] =
      Array.isArray(body.platforms) && body.platforms.length > 0
        ? body.platforms
        : ["youtube_shorts", "tiktok", "instagram_reels", "x_twitter", "linkedin", "telegram"];

    const bundle = buildOmnichannelBundle({
      ticker: body.ticker || "NVDA",
      headline,
      summary,
      language,
      region: body.region,
      platforms,
      channelId: body.channelId,
    });

    const dispatch = await dispatchOmnichannelBundle(
      bundle,
      body.mode === "live" ? "live" : "dry-run",
      body.channelId || "nur-global"
    );

    const scheduleCfg =
      body.scheduleMode === "breaking"
        ? createBreakingNewsConfig(bundle.bundleId, "critical")
        : createDefaultScheduleConfig();

    const targetChannelIds = getAllChannels()
      .filter((ch) => ch.language === language)
      .map((ch) => ch.id);

    const schedule = generateScheduledPosts(
      bundle.bundleId,
      scheduleCfg,
      targetChannelIds.length > 0 ? targetChannelIds : ["nur-global"],
      language
    );

    return NextResponse.json({
      ok: true,
      bundle,
      dispatch,
      scheduleMode: scheduleCfg.mode,
      scheduledPostsCount: schedule.length,
      scheduledPostsPreview: schedule.slice(0, 9),
    });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}

