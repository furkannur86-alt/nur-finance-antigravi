import { NextRequest, NextResponse } from "next/server";
import { fetchRecentFilings } from "@/lib/api/sec";
import {
  FALLBACK_MA_8K_SCANNER,
  GLOBAL_REAL_ESTATE_HEATMAP,
  MINERAL_COLOR_MAP,
  REGTECH_OBLIGATION_RADAR,
  SOVEREIGN_MARITIME_CHOKEPOINTS,
  SPRINT4_ESG_UNIVERSE,
  SQUAWK_EMERGENCY_CODES,
  buildSubsurfaceGeoJson,
  classifySecEightKItem,
  computeSevenPillarSovereignRisk,
  type MaEightKSignal,
} from "@/lib/verticals/sprint4Verticals";
import {
  PHASE2_CARBON_NDVI_PROJECTS,
  PHASE2_INSURANCE_POLICIES,
  PHASE2_SATELLITE_SITES,
  PHASE2_SUPPLY_CHAIN_RISKS,
} from "@/lib/verticals/phase2Verticals";

const MA_TICKERS = [
  { ticker: "MSFT", companyName: "Microsoft Corp." },
  { ticker: "AAPL", companyName: "Apple Inc." },
  { ticker: "NVDA", companyName: "NVIDIA Corp." },
];

async function fetchLiveEightKSignals(): Promise<{
  signals: MaEightKSignal[];
  liveSecEdgar: boolean;
}> {
  try {
    const settled = await Promise.all(
      MA_TICKERS.map(async (item) => {
        const filings = await Promise.race([
          fetchRecentFilings(item.ticker, ["8-K"]),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("SEC_TIMEOUT")), 2500)
          ),
        ]);
        const latest = filings[0];
        if (!latest) return null;
        const classified = classifySecEightKItem(latest.primaryDocDescription || latest.form);
        return {
          ticker: item.ticker,
          companyName: item.companyName,
          form: "8-K" as const,
          itemCode: classified.itemCode,
          category: classified.category,
          headline:
            latest.primaryDocDescription ||
            `Form 8-K Filing (${latest.accessionNumber})`,
          filingDate: latest.filingDate,
          accessionNumber: latest.accessionNumber,
          eventSeverity: classified.eventSeverity,
        };
      })
    );

    const liveRows = settled.filter((row): row is MaEightKSignal => row !== null);
    if (liveRows.length > 0) {
      return { signals: liveRows, liveSecEdgar: true };
    }
  } catch {
    // Graceful structural fallback when SEC EDGAR rate-limits or offline
  }

  return { signals: FALLBACK_MA_8K_SCANNER, liveSecEdgar: false };
}

export async function GET(req: NextRequest) {
  const domain = new URL(req.url).searchParams.get("domain") || "all";
  const includeMa = domain === "all" || domain === "ma-8k";
  const maData = includeMa
    ? await fetchLiveEightKSignals()
    : { signals: FALLBACK_MA_8K_SCANNER, liveSecEdgar: false };

  return NextResponse.json(
    {
      version: "NUR-Sprint4-Verticals-v8.1",
      esgRadar: SPRINT4_ESG_UNIVERSE,
      regTechRadar: REGTECH_OBLIGATION_RADAR,
      realEstateHeatmap: GLOBAL_REAL_ESTATE_HEATMAP,
      maEightKScanner: {
        liveSecEdgar: maData.liveSecEdgar,
        signals: maData.signals,
      },
      subsurfaceLite: {
        mineralColors: MINERAL_COLOR_MAP,
        geoJson: buildSubsurfaceGeoJson(),
      },
      sovereignOsintTier1: {
        maritimeChokepoints: SOVEREIGN_MARITIME_CHOKEPOINTS,
        emergencySquawkCodes: SQUAWK_EMERGENCY_CODES,
          sampleCountryAssessment: {
          country: "Eurozone / DE Aggregate",
          ...computeSevenPillarSovereignRisk({
            politicalStability: 79,
            debtToGdpHealth: 71,
            fxReserveAdequacy: 86,
            energyIndependence: 54,
            foodWaterResilience: 82,
            cyberResilience: 78,
            borderConflictSafety: 84,
          }),
        },
      },
      phase2Verticals: {
        satelliteActivity: PHASE2_SATELLITE_SITES,
        supplyChainCorridors: PHASE2_SUPPLY_CHAIN_RISKS,
        carbonNdviProjects: PHASE2_CARBON_NDVI_PROJECTS,
        parametricInsurance: PHASE2_INSURANCE_POLICIES,
      },
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
}

