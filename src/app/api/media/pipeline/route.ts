import { NextRequest, NextResponse } from "next/server";
import {
  OPEN_SOURCE_MEDIA_ENGINES,
  buildGoogleFlowIngredientLock,
  generateInstantFilingUnboxingShow,
} from "@/lib/media/google-flow-veo-pipeline";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get("symbol") || "THYAO";
  const anchorId = searchParams.get("anchorId") || "host-umay-nur";

  const flowLock = buildGoogleFlowIngredientLock(anchorId);
  const unboxingShow = generateInstantFilingUnboxingShow(symbol);

  return NextResponse.json(
    {
      version: "NUR-Media-Empire-v6.5",
      googleFlowVeo31Lock: flowLock,
      openSourceZeroCostEngines: OPEN_SOURCE_MEDIA_ENGINES,
      instantFilingUnboxingShow: unboxingShow,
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

