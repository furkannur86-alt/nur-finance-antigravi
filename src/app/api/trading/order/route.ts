import { NextRequest, NextResponse } from "next/server";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";
import {
  UnifiedOrderRequest,
  executeUnifiedOrder,
  getUnifiedAccountSummaries,
  isNonSandboxExecutionAttempt,
} from "@/lib/trading/broker-gateway";

export async function GET() {
  try {
    const accounts = await getUnifiedAccountSummaries();
    const paper = accounts.find((a) => a.broker === "PAPER_SIMULATOR");
    return NextResponse.json({
      success: true,
      mode: "OPS_PAPER_SANDBOX",
      complianceNotice: LEGAL_ENTITY.tradingSandboxNotice,
      accounts,
      telemetry: {
        PAPER_SIMULATOR: {
          buyingPowerUsd: paper?.buyingPowerUsd ?? 500_000,
          cashUsd: paper?.cashUsd ?? 184_250,
          status: "PAPER_SANDBOX_ONLY",
          latencyMs: 1,
        },
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: (err as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as UnifiedOrderRequest;

    if (!body.symbol || !body.side || !body.quantity) {
      return NextResponse.json(
        { success: false, message: "Missing required order parameters (symbol, side, quantity)" },
        { status: 400 }
      );
    }

    if (isNonSandboxExecutionAttempt(body)) {
      return NextResponse.json(
        {
          success: false,
          code: "KWG_32_NON_CUSTODIAL_LOCK",
          complianceNotice: LEGAL_ENTITY.tradingSandboxNotice,
          message:
            "§32 KWG Non-Custodial Lock: Server-side live broker order routing is prohibited. Use PAPER_SIMULATOR or clientSideFixExport.",
        },
        { status: 403 }
      );
    }

    const result = await executeUnifiedOrder(body);
    if (result.code === "KWG_32_NON_CUSTODIAL_LOCK") {
      return NextResponse.json(result, { status: 403 });
    }
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { success: false, message: (err as Error).message },
      { status: 500 }
    );
  }
}
