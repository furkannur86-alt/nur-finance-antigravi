import { NextResponse } from "next/server";
import { listDePINRegions, getDePINTotals } from "@/lib/mining/regions";

export async function GET() {
  try {
    const totals = getDePINTotals();
    const regions = listDePINRegions();

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      protocol: "NUR-DePIN-V3",
      telemetry: totals,
      regions,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
