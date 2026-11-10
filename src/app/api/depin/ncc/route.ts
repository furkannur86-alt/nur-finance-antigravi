import { NextRequest, NextResponse } from "next/server";
import {
  calculateNccComputeCredits,
  redeemNccCredits,
  verifyNccRegulatoryCompliance,
  NccAccountBalance,
} from "@/lib/depin/ncc-engine";

export async function GET() {
  // Returns user's simulated or live NCC telemetry
  const mockAccount: NccAccountBalance = {
    nodeId: "node-local-worker",
    totalNccCredits: 750, // Enough for Pro (€49 = 490 NCC)
    totalHoursContributed: 48.5,
    totalTasksCompleted: 342,
    euroEquivalentValue: 75.0, // 750 / 10 = €75.00
    tierEligible: "PRO",
  };

  const compliance = verifyNccRegulatoryCompliance();

  return NextResponse.json({
    success: true,
    account: mockAccount,
    compliance,
    timestamp: new Date().toISOString(),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, targetTier, currentBalance = 750 } = body;

    if (action === "REDEEM") {
      if (!targetTier || !["pro", "professional", "institutional"].includes(targetTier)) {
        return NextResponse.json(
          { success: false, message: "Invalid tier for NCC redemption." },
          { status: 400 }
        );
      }

      const result = redeemNccCredits(currentBalance, targetTier);
      return NextResponse.json(result);
    }

    return NextResponse.json(
      { success: false, message: "Unknown action. Supported: REDEEM" },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, message: (err as Error).message },
      { status: 500 }
    );
  }
}

