import { NextResponse } from "next/server";
import { fetchKeylessGlobalPulse } from "@/lib/market/keyless-feeds";

export async function GET() {
  try {
    const pulse = await fetchKeylessGlobalPulse();
    return NextResponse.json({
      status: "OK",
      costUsd: 0,
      providers: [
        "Frankfurter ECB FX",
        "ECB SDMX (€STR)",
        "World Bank v2",
        "Binance Public / CoinCap",
        "Yahoo Chart v8 / Stooq CSV",
      ],
      pulse,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: "Keyless global pulse fetch failed",
        detail: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
