/**
 * NUR FINANCE — GLOBAL MULTI-REGION SOVEREIGN DESKS API
 *
 * Implements Phase 9 of Master Bible v5.0:
 * Serves Dual-Focus (Global Macro + Native Sovereign Market) layers
 * across 7 major linguistic jurisdictions:
 * 🇬🇧/🇺🇸 EN | 🇩🇪 DE | 🇯🇵 JA | 🇨🇳 ZH | 🇦🇪/🇸🇦 AR | 🇪🇸/🇲🇽 ES | 🇹🇷 TR
 */

import { NextRequest, NextResponse } from "next/server";
import {
  RegionId,
  REGIONAL_DESKS,
  getRegionalDesk,
  listAvailableRegionalDesks,
  detectUserRegion,
} from "@/lib/market/regional-desks";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const requestedRegion = searchParams.get("region")?.toLowerCase() as RegionId | undefined;
    const listOnly = searchParams.get("list") === "true";

    const availableDesks = listAvailableRegionalDesks();

    if (listOnly) {
      return NextResponse.json({
        timestamp: new Date().toISOString(),
        total: availableDesks.length,
        desks: availableDesks,
      });
    }

    // Determine target region: explicit query param > accept-language header > default "en"
    let targetRegion: RegionId = "en";
    if (requestedRegion && requestedRegion in REGIONAL_DESKS) {
      targetRegion = requestedRegion;
    } else {
      const acceptLanguage = request.headers.get("accept-language") || undefined;
      targetRegion = detectUserRegion(acceptLanguage);
    }

    const deskData = getRegionalDesk(targetRegion);

    return NextResponse.json({
      timestamp: new Date().toISOString(),
      detectedRegion: targetRegion,
      desk: deskData,
      availableDesks,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: "Regional sovereign market desk query failed",
        detail: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

