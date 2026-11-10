import { NextRequest, NextResponse } from "next/server";
import { executeUnifiedOrder, getUnifiedAccountSummaries, UnifiedOrderRequest } from "@/lib/trading/broker-gateway";

export async function GET() {
  try {
    const accounts = await getUnifiedAccountSummaries();
    return NextResponse.json({ success: true, accounts, timestamp: new Date().toISOString() });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: (err as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body: UnifiedOrderRequest = await req.json();

    if (!body.symbol || !body.side || !body.quantity) {
      return NextResponse.json(
        { success: false, message: "Missing required order parameters (symbol, side, quantity)" },
        { status: 400 }
      );
    }

    const result = await executeUnifiedOrder(body);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { success: false, message: (err as Error).message },
      { status: 500 }
    );
  }
}

