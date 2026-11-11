import {
  LIVE_OSINT_DATABASE,
  ACTIVE_CYBER_ATTACK_ARCS,
} from "@/lib/geo/orbitalIntelligenceFeeds";
import { STRATEGIC_MINERAL_RESERVES } from "@/lib/geo/mineralResources";
import { SOVEREIGN_EXPLORATION_DEPOSITS } from "@/lib/geo/deepEarthExplorationEngine";
import { STRATEGIC_CHOKEPOINTS } from "@/lib/geo/maritime-ais";
import { GLOBAL_BOURSES } from "@/lib/geo/globalBourseData";

export type AssetCategory =
  | "ALL"
  | "EQUITIES"
  | "COMMODITIES"
  | "CRYPTO"
  | "FX_RATES"
  | "CYBER";

export type HistoricalCorrelation = "TYPICALLY_UP" | "TYPICALLY_DOWN" | "VOLATILE";

export interface GeoFinancialSignal {
  id: string;
  title: string;
  source: string;
  assetCategory: Exclude<AssetCategory, "ALL">;
  primaryTicker: string;
  relatedTickers: string[];
  affectedBourse: string;
  lat: number;
  lon: number;
  severity: number; // 0 - 100
  causalMechanism: string;
  historicalCorrelation: HistoricalCorrelation;
  satelliteMode: "OPTICAL_RGB" | "SAR_RADAR" | "THERMAL_FIRMS";
  timestampSec: number;
}

const NOW_UNIX_FALLBACK = Math.floor(Date.now() / 1000) - 3600 * 4;

/**
 * Normalize raw feed tickers (e.g., "BZ=F (Brent)" -> "BRENT") into `/api/market/ohlcv` symbols.
 */
export function normalizeSignalTicker(rawTicker: string): string {
  const head = rawTicker.split(" ")[0]?.trim().toUpperCase() || "NVDA";
  const alias: Record<string, string> = {
    "BZ=F": "BRENT",
    "CL=F": "WTI",
    "GC=F": "XAU/USD",
    "HG=F": "COPPER",
    "ZW=F": "CORN",
    "BTC": "BTC/USD",
    "BTC-USD": "BTC/USD",
    "ETH": "ETH/USD",
    "THYAO.IS": "THYAO",
    "ASELS.IS": "ASELS",
    "TUPRS.IS": "TUPRS",
    "^GDAXI": "DAX",
    "^GSPC": "SPX",
    "^TNX": "US10Y",
  };
  return alias[head] || head;
}

function classifyCategoryFromTicker(ticker: string): Exclude<AssetCategory, "ALL"> {
  const t = ticker.toUpperCase();
  if (["BRENT", "WTI", "XAU/USD", "COPPER", "LITHIUM", "URANIUM", "LIT", "CCJ", "GOLD", "TTF_GAS"].includes(t)) {
    return "COMMODITIES";
  }
  if (["BTC/USD", "ETH/USD", "SOL/USD", "COIN", "MSTR"].includes(t)) {
    return "CRYPTO";
  }
  if (["EUR/USD", "USD/TRY", "USD/JPY", "GBP/USD", "US10Y", "VIX"].includes(t)) {
    return "FX_RATES";
  }
  return "EQUITIES";
}

function inferHistoricalCorrelation(expectedMoveStr: string): HistoricalCorrelation {
  const s = expectedMoveStr.trim();
  if (s.startsWith("+")) return "TYPICALLY_UP";
  if (s.startsWith("-")) return "TYPICALLY_DOWN";
  return "VOLATILE";
}

/**
 * Synthesizes unified, compliance-safe GeoFinancialSignal feed spanning
 * Equities, Commodities, Crypto, FX/Rates, and Cyber Threat causality.
 */
export function buildGeoFinancialSignals(baseTimestampSec: number = NOW_UNIX_FALLBACK): GeoFinancialSignal[] {
  const signals: GeoFinancialSignal[] = [];

  // 1. OSINT / SIGINT / Chokepoints
  LIVE_OSINT_DATABASE.forEach((item, idx) => {
    const firstAsset = item.financialImpact?.correlatedAssets?.[0];
    const primary = normalizeSignalTicker(firstAsset?.ticker || "BRENT");
    const related = (item.financialImpact?.correlatedAssets || []).map((a) =>
      normalizeSignalTicker(a.ticker),
    );
    const cat = classifyCategoryFromTicker(primary);
    signals.push({
      id: `geo-${item.id}`,
      title: item.headline,
      source: item.source,
      assetCategory: cat,
      primaryTicker: primary,
      relatedTickers: related.length > 0 ? related : [primary],
      affectedBourse:
        cat === "COMMODITIES" ? "ICE Futures / COMEX" : cat === "FX_RATES" ? "ECB / Global FX" : "NYSE / BIST / TSE",
      lat: item.location.lat,
      lon: item.location.lon,
      severity: item.financialImpact?.immediateRiskLevel === "SEVERE" ? 94 : 84,
      causalMechanism: item.details,
      historicalCorrelation: inferHistoricalCorrelation(firstAsset?.expectedMove || ""),
      satelliteMode: item.category === "NASA_FIRMS_THERMAL" ? "THERMAL_FIRMS" : "SAR_RADAR",
      timestampSec: baseTimestampSec - idx * 3600,
    });
  });

  // 2. Cyber Attack Arcs -> Exchange / Semiconductor / Infra impact
  ACTIVE_CYBER_ATTACK_ARCS.forEach((arc, idx) => {
    const isNy = arc.targetCity.toLowerCase().includes("new york");
    const isTaiwan = arc.targetCity.toLowerCase().includes("hsinchu") || arc.targetCity.toLowerCase().includes("taiwan");
    const isFra = arc.targetCity.toLowerCase().includes("frankfurt");
    const primary = isTaiwan ? "TSM" : isFra ? "DAX" : isNy ? "NVDA" : "MSFT";
    const related = isTaiwan ? ["TSM", "NVDA", "ASML"] : isFra ? ["DAX", "EUR/USD"] : ["NVDA", "SPX", "BTC/USD"];
    signals.push({
      id: `cyber-${arc.id}`,
      title: `Siber Risk: ${arc.aptActor} → ${arc.targetCity}`,
      source: `CISA / BGP Monitor (${arc.cveIdentifier})`,
      assetCategory: "CYBER",
      primaryTicker: primary,
      relatedTickers: related,
      affectedBourse: isTaiwan ? "TWSE / PHLX Semi" : isFra ? "Deutsche Börse (Xetra)" : "NYSE / NASDAQ",
      lat: arc.targetCoords[0],
      lon: arc.targetCoords[1],
      severity: arc.severity === "EXTREME" ? 95 : 85,
      causalMechanism: `${arc.attackVector}: ${arc.liveDescription}`,
      historicalCorrelation: "VOLATILE",
      satelliteMode: "OPTICAL_RGB",
      timestampSec: baseTimestampSec - (idx + 1) * 1800,
    });
  });

  // 3. Strategic Subsurface Commodities & Mineral Concessions
  SOVEREIGN_EXPLORATION_DEPOSITS.slice(0, 4).forEach((dep, idx) => {
    const isLi = dep.domain === "CRITICAL_BATTERY";
    const isOil = dep.domain === "PETROLEUM_GAS";
    const isNuc = dep.domain === "STRATEGIC_NUCLEAR_DEFENSE";
    const primary = isLi ? "LITHIUM" : isOil ? "BRENT" : isNuc ? "URANIUM" : "COPPER";
    signals.push({
      id: `subsurface-${dep.id}`,
      title: `Jeofizik Rezerv: ${dep.name} (${dep.country})`,
      source: `USGS / ${dep.geologicalModel}`,
      assetCategory: "COMMODITIES",
      primaryTicker: primary,
      relatedTickers: [primary, isLi ? "TSLA" : isOil ? "XOM" : "XAU/USD"],
      affectedBourse: "LME / COMEX / ICE Energy",
      lat: dep.coordinates[0],
      lon: dep.coordinates[1],
      severity: Math.min(96, dep.drillingReadinessScore),
      causalMechanism: `${dep.provenReserves} | Tenör: ${dep.grade} | ${dep.geophysicalAnomaly}`,
      historicalCorrelation: dep.licenseStatus === "STRATEGIC_DISPUTE" ? "TYPICALLY_UP" : "VOLATILE",
      satelliteMode: "OPTICAL_RGB",
      timestampSec: baseTimestampSec - (idx + 2) * 2400,
    });
  });

  // 4. Strategic Mineral Reserves (Copper/Lithium/Cobalt)
  STRATEGIC_MINERAL_RESERVES.slice(0, 2).forEach((min, idx) => {
    const primary = min.element === "LITHIUM" ? "LITHIUM" : "COPPER";
    signals.push({
      id: `mineral-${min.id}`,
      title: `Kritik Maden Koridoru: ${min.name} (%${min.globalSharePct} Küresel Pay)`,
      source: "USGS MRDS & IEA Critical Minerals",
      assetCategory: "COMMODITIES",
      primaryTicker: primary,
      relatedTickers: [primary, "TSLA", "XAU/USD"],
      affectedBourse: "LME / COMEX",
      lat: min.lat,
      lon: min.lon,
      severity: min.geopoliticalRisk === "HIGH_CONFLICT" ? 90 : 78,
      causalMechanism: min.details,
      historicalCorrelation: "TYPICALLY_UP",
      satelliteMode: "OPTICAL_RGB",
      timestampSec: baseTimestampSec - (idx + 4) * 3000,
    });
  });

  // 5. Crypto Liquidity & Regulatory Node Signals (Zug, Singapore, Washington, Frankfurt)
  const cryptoHubs: Array<{
    id: string;
    title: string;
    lat: number;
    lon: number;
    ticker: string;
    related: string[];
    detail: string;
    severity: number;
  }> = [
    {
      id: "crypto-zug-miCA",
      title: "İsviçre (Zug Crypto Valley) & AB MiCA Likidite Koridoru",
      lat: 47.1724,
      lon: 8.5173,
      ticker: "BTC/USD",
      related: ["BTC/USD", "ETH/USD", "SOL/USD"],
      detail: "Kurumsal spot ETF net girişleri ve MiCA regülasyon uyumlu stablecoin takas hacmi artışı.",
      severity: 82,
    },
    {
      id: "crypto-sg-apac",
      title: "Singapur MAS & Asya Kripto Türev Takas Akışı",
      lat: 1.2839,
      lon: 103.8515,
      ticker: "ETH/USD",
      related: ["ETH/USD", "BTC/USD", "SOL/USD"],
      detail: "Asya seansında Binance/CME açık pozisyon fonlama oranı farkları ve kurumsal L1 akışı.",
      severity: 79,
    },
  ];
  cryptoHubs.forEach((hub, idx) => {
    signals.push({
      id: hub.id,
      title: hub.title,
      source: "Binance Public Klines & MiCA Monitor",
      assetCategory: "CRYPTO",
      primaryTicker: hub.ticker,
      relatedTickers: hub.related,
      affectedBourse: "CME / Spot Crypto L1",
      lat: hub.lat,
      lon: hub.lon,
      severity: hub.severity,
      causalMechanism: hub.detail,
      historicalCorrelation: "VOLATILE",
      satelliteMode: "OPTICAL_RGB",
      timestampSec: baseTimestampSec - (idx + 1) * 1500,
    });
  });

  // 6. Central Bank / FX & Global Bourse Signals (ECB Frankfurt, Fed NY, CBRT Istanbul)
  GLOBAL_BOURSES.slice(0, 4).forEach((b, idx) => {
    const isFra = b.id.includes("fra");
    const isIst = b.city.toLowerCase().includes("istanbul") || b.country.toLowerCase().includes("turk");
    const fxTicker = isFra ? "EUR/USD" : isIst ? "USD/TRY" : b.currency === "GBP" ? "EUR/USD" : "US10Y";
    signals.push({
      id: `fx-bourse-${b.id}`,
      title: `${b.centralBank} Politika & ${b.shortCode} Likidite Radarı`,
      source: `ECB / Central Bank Stress Monitor`,
      assetCategory: "FX_RATES",
      primaryTicker: fxTicker,
      relatedTickers: [fxTicker, isIst ? "THYAO" : isFra ? "DAX" : "SPX"],
      affectedBourse: `${b.name} (${b.primaryIndex})`,
      lat: b.lat,
      lon: b.lng,
      severity: b.geopoliticalRiskSensitivity === "EXTREME" ? 89 : 76,
      causalMechanism: `Politika Faizi: %${b.policyRatePercent} | 10Y Tahvil: %${b.yield10YPercent} | Sektörler: ${b.keySectors.slice(0, 2).join(", ")}`,
      historicalCorrelation: b.change24h >= 0 ? "TYPICALLY_UP" : "VOLATILE",
      satelliteMode: "OPTICAL_RGB",
      timestampSec: baseTimestampSec - (idx + 2) * 2100,
    });
  });

  // 7. Maritime Chokepoints -> Energy/Freight Equity Signals
  STRATEGIC_CHOKEPOINTS.slice(0, 2).forEach((chk, idx) => {
    signals.push({
      id: `choke-${chk.id}`,
      title: `${chk.name}: ${chk.dailyCrudeThroughputMbpd}M varil/gün Enerji Darboğazı`,
      source: "Maritime AIS & JWC War-Risk Feed",
      assetCategory: "COMMODITIES",
      primaryTicker: "BRENT",
      relatedTickers: ["BRENT", "WTI", "XAU/USD"],
      affectedBourse: "ICE Futures Europe / Tanker Freight",
      lat: chk.lat,
      lon: chk.lng,
      severity: chk.currentRiskLevel === "HIGH_ALERT" ? 93 : 80,
      causalMechanism: `${chk.lastIncidentReport} (Savaş sigorta primi: +%${chk.insuranceWarRiskPremiumPct})`,
      historicalCorrelation: "TYPICALLY_UP",
      satelliteMode: "SAR_RADAR",
      timestampSec: baseTimestampSec - (idx + 1) * 2700,
    });
  });

  return signals.sort((a, b) => b.severity - a.severity);
}

export function filterGeoSignalsByCategory(
  signals: GeoFinancialSignal[],
  category: AssetCategory,
): GeoFinancialSignal[] {
  if (category === "ALL") return signals;
  return signals.filter((s) => s.assetCategory === category);
}

export function getNextAutoDirectorSignal(
  signals: GeoFinancialSignal[],
  currentId?: string | null,
): GeoFinancialSignal | null {
  if (signals.length === 0) return null;
  if (!currentId) return signals[0];
  const idx = signals.findIndex((s) => s.id === currentId);
  if (idx === -1) return signals[0];
  return signals[(idx + 1) % signals.length];
}
