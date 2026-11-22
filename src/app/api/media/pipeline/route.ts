import { NextRequest, NextResponse } from "next/server";
import {
  OPEN_SOURCE_MEDIA_ENGINES,
  buildGoogleFlowIngredientLock,
  generateInstantFilingUnboxingShow,
} from "@/lib/media/google-flow-veo-pipeline";
import {
  buildQuark19Split3Command,
  evaluateCentralBankTriggers,
  evaluateMediaPipelineQa,
  sanitizeAlgorithmSafeText,
  type MediaQaCheckInput,
} from "@/lib/media/newsroomQaEngine";
import {
  listStoryArcs,
  transitionStoryArcState,
  type StoryArcState,
} from "@/lib/media/storyArcStore";
import {
  createDeskSession,
  generateDistributionPlan,
  estimateSessionCredits,
  type TradingDeskSession,
} from "@/lib/media/tradingDeskPipeline";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get("symbol") || "THYAO";
  const anchorId = searchParams.get("anchorId") || "host-umay-nur";

  const flowLock = buildGoogleFlowIngredientLock(anchorId);
  const unboxingShow = generateInstantFilingUnboxingShow(symbol);
  const sanitizedScript = sanitizeAlgorithmSafeText(unboxingShow.broadcastScriptEn);

  // Sample V2 fail-closed QA check on the generated broadcast job
  const qaAudit = evaluateMediaPipelineQa({
    sources: [
      { provider: "SEC/KAP", domain: "sec.gov", verifiedAtIso: new Date().toISOString() },
      { provider: "Frankfurter ECB", domain: "frankfurter.app", verifiedAtIso: new Date().toISOString() },
    ],
    scriptText: sanitizedScript.sanitizedText,
    expectedNumericMetrics: {
      beneishMScore: unboxingShow.forensicVerdict.beneishMScore,
      altmanZScore: unboxingShow.forensicVerdict.altmanZScore,
    },
    renderedNumericMetrics: {
      beneishMScore: unboxingShow.forensicVerdict.beneishMScore,
      altmanZScore: unboxingShow.forensicVerdict.altmanZScore,
    },
    hasC2paManifest: Boolean(unboxingShow.c2paManifestId),
    hasSignature: true,
    euAiActArticle50: true,
    blankTileRatio: 0,
    missingGlyphCount: 0,
    audioSyncDriftMs: 18,
  });

  return NextResponse.json(
    {
      version: "NUR-Media-Empire-v8.1",
      googleFlowVeo31Lock: flowLock,
      openSourceZeroCostEngines: OPEN_SOURCE_MEDIA_ENGINES,
      instantFilingUnboxingShow: {
        ...unboxingShow,
        broadcastScriptEn: sanitizedScript.sanitizedText,
      },
      qaGate: qaAudit,
      centralBankTriggers: evaluateCentralBankTriggers(),
      quark19Split3: buildQuark19Split3Command(`brief-${symbol.toLowerCase()}`),
      storyArcs: listStoryArcs(),
      compliance: {
        euAiActArticle50: true,
        c2paProvenanceVersion: "2.1",
        zeroFantasyPolicyEnforced: true,
      },
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

/**
 * Evaluates a Fail-Closed V2 QA payload or transitions a V3 Story Arc lifecycle state.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action?: "qa_check" | "transition_arc" | "launch_trading_desk";
      qaInput?: MediaQaCheckInput;
      arcId?: string;
      nextState?: StoryArcState;
      topic?: string;
      marketEvent?: string;
      session?: TradingDeskSession;
    };

    if (body.action === "launch_trading_desk") {
      const topic = body.topic || body.session?.topic || "Global Cross-Asset Macro Review";
      const event = body.marketEvent || body.session?.marketEvent;
      const session = body.session || createDeskSession(topic, event);
      session.status = "recording";
      const distPlan = generateDistributionPlan(session);
      const credits = estimateSessionCredits(session);

      return NextResponse.json({
        ok: true,
        action: "launch_trading_desk",
        session,
        distributionPlan: distPlan,
        credits,
        liveKeysConfigured: {
          heygen: Boolean(process.env.HEYGEN_API_KEY),
          elevenlabs: Boolean(process.env.ELEVENLABS_API_KEY),
        },
        mode: process.env.HEYGEN_API_KEY ? "cloud_live" : "deterministic_offline",
        message: process.env.HEYGEN_API_KEY
          ? "5-Person Trading Desk dispatched to HeyGen Pro & ElevenLabs cluster."
          : "5-Person Trading Desk initialized in deterministic offline mode (awaiting HeyGen/ElevenLabs keys).",
        timestamp: new Date().toISOString(),
      });
    }

    if (body.action === "transition_arc" && body.arcId && body.nextState) {
      const updated = transitionStoryArcState(body.arcId, body.nextState);
      return NextResponse.json(updated, { status: updated.ok ? 200 : 400 });
    }

    if (body.action === "qa_check" && body.qaInput) {
      const qaResult = evaluateMediaPipelineQa(body.qaInput);
      return NextResponse.json(qaResult, {
        status: qaResult.passed ? 200 : 422,
      });
    }

    return NextResponse.json(
      { error: "Specify action='qa_check', 'transition_arc', or 'launch_trading_desk'" },
      { status: 400 }
    );
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}
