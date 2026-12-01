import { NextResponse } from "next/server";

const GROUP_ORDER = ["CORE", "MARKETS", "TRADING", "ANALYSIS", "RISK", "MEDIA", "SOCIAL"] as const;

export async function GET() {
  return NextResponse.json({
    status: "operational",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
    panels_count: 170,
    api_routes: 20,
    groups: GROUP_ORDER,
    tiers: ["retail", "professional", "institutional"],
    infrastructure: {
      framework: "Next.js 16.3.3",
      state: "Zustand",
      database: "Supabase PostgreSQL",
      market_data: "EODHD API",
      deploy: "Vercel",
    },
  });
}
