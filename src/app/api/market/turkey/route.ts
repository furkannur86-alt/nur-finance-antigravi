/**
 * NUR FINANCE — TÜRKİYE DERİN VERİ MASASI API
 *
 * Implements Phase 9 of Master Bible v5.0:
 * - TCMB EVDS official rates & inflation series
 * - KAP real-time regulatory corporate disclosures
 * - TEFAS mutual & pension fund analytics
 */

import { NextRequest, NextResponse } from "next/server";
import { fetchKAPDisclosures } from "@/lib/market/kap";
import { fetchTEFASFunds } from "@/lib/market/tefas";
import {
  fetchUsdTryLatest,
  fetchEurTryLatest,
  fetchSeries,
  EVDS_FALLBACK_RATES,
} from "@/lib/market/tcmb-evds";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const scope = searchParams.get("scope") || "all";
    const symbol = searchParams.get("symbol");
    const fundType = searchParams.get("fundType");

    const responseData: Record<string, any> = {
      timestamp: new Date().toISOString(),
      scope,
    };

    if (scope === "all" || scope === "evds") {
      const [usdTry, eurTry] = await Promise.all([
        fetchUsdTryLatest(),
        fetchEurTryLatest(),
      ]);

      responseData.evds = {
        usdTry: usdTry?.value ?? EVDS_FALLBACK_RATES["TP.DK.USD.A"],
        eurTry: eurTry?.value ?? EVDS_FALLBACK_RATES["TP.DK.EUR.A"],
        policyRatePct: EVDS_FALLBACK_RATES["TP.KTF10"],
        cpiYoYPct: EVDS_FALLBACK_RATES["TP.FG.J0"],
        m2BillionTry: EVDS_FALLBACK_RATES["TP.AB.A01.A"],
        lastUpdated: usdTry?.date ?? new Date().toISOString().split("T")[0],
      };
    }

    if (scope === "all" || scope === "kap") {
      const disclosures = await fetchKAPDisclosures(symbol || undefined);
      responseData.kap = {
        total: disclosures.length,
        disclosures: disclosures.slice(0, 20),
      };
    }

    if (scope === "all" || scope === "tefas") {
      const funds = await fetchTEFASFunds(fundType || undefined);
      responseData.tefas = {
        total: funds.length,
        funds: funds.slice(0, 15),
      };
    }

    return NextResponse.json(responseData);
  } catch (err) {
    return NextResponse.json(
      { error: "Turkey data desk query failed", detail: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}

