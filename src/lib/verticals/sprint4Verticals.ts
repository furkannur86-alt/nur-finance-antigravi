/**
 * NUR FINANCE — SPRINT 4 QUICK-WIN VERTICALS, SUBSURFACE COMMODITIES "LITE"
 * & SOVEREIGN OSINT TIER I ENGINES (NUR_FINANCE_MASTER.md v8.1 §10.3, §10.4, §14)
 */

// ─── #1 ESG & EU Taxonomy / CSRD Transition Risk Radar ────────────────────────

export interface EsgCompanyRating {
  symbol: string;
  companyName: string;
  sector: string;
  environmentScore: number;
  socialScore: number;
  governanceScore: number;
  compositeEsgScore: number;
  euTaxonomyAlignedPct: number;
  scope1Plus2IntensityTco2PerMUsd: number;
  csrdReadiness: "READY" | "PARTIAL" | "TRANSITION_GAP";
}

export function computeCompositeEsgScore(e: number, s: number, g: number): number {
  const clamp = (v: number) => Math.max(0, Math.min(100, v));
  return +(0.4 * clamp(e) + 0.3 * clamp(s) + 0.3 * clamp(g)).toFixed(1);
}

export const SPRINT4_ESG_UNIVERSE: EsgCompanyRating[] = [
  {
    symbol: "SAP.DE",
    companyName: "SAP SE",
    sector: "Enterprise Software",
    environmentScore: 86,
    socialScore: 84,
    governanceScore: 88,
    compositeEsgScore: computeCompositeEsgScore(86, 84, 88),
    euTaxonomyAlignedPct: 78,
    scope1Plus2IntensityTco2PerMUsd: 4.2,
    csrdReadiness: "READY",
  },
  {
    symbol: "NVDA",
    companyName: "NVIDIA Corp.",
    sector: "Semiconductors",
    environmentScore: 76,
    socialScore: 81,
    governanceScore: 83,
    compositeEsgScore: computeCompositeEsgScore(76, 81, 83),
    euTaxonomyAlignedPct: 62,
    scope1Plus2IntensityTco2PerMUsd: 7.9,
    csrdReadiness: "READY",
  },
  {
    symbol: "THYAO.IS",
    companyName: "Turkish Airlines",
    sector: "Aviation",
    environmentScore: 54,
    socialScore: 72,
    governanceScore: 71,
    compositeEsgScore: computeCompositeEsgScore(54, 72, 71),
    euTaxonomyAlignedPct: 29,
    scope1Plus2IntensityTco2PerMUsd: 412.5,
    csrdReadiness: "PARTIAL",
  },
  {
    symbol: "XOM",
    companyName: "Exxon Mobil",
    sector: "Integrated Oil & Gas",
    environmentScore: 34,
    socialScore: 63,
    governanceScore: 74,
    compositeEsgScore: computeCompositeEsgScore(34, 63, 74),
    euTaxonomyAlignedPct: 14,
    scope1Plus2IntensityTco2PerMUsd: 388.0,
    csrdReadiness: "TRANSITION_GAP",
  },
];

// ─── #4 RegTech Radar (EU DORA, MiCA, EU AI Act Art. 50, BaFin) ──────────────

export interface RegTechObligation {
  id: string;
  jurisdiction: "EU" | "DE" | "US" | "TR" | "UK";
  framework: "DORA" | "MiCA" | "EU_AI_ACT_ART50" | "KWG_32" | "SEC_EDGAR";
  title: string;
  enforcementStatus: "ENFORCED" | "ACTIVE_MONITORING" | "PHASE_IN";
  nurArchitectureControl: string;
  readinessPct: number;
}

export const REGTECH_OBLIGATION_RADAR: RegTechObligation[] = [
  {
    id: "eu-dora-ict",
    jurisdiction: "EU",
    framework: "DORA",
    title: "Regulation (EU) 2022/2554 — ICT Incident & Third-Party Risk Telemetry",
    enforcementStatus: "ENFORCED",
    nurArchitectureControl: "CIRCUIT_BREAKER_AND_BGP_RPKI_MONITOR",
    readinessPct: 92,
  },
  {
    id: "de-kwg-32",
    jurisdiction: "DE",
    framework: "KWG_32",
    title: "BaFin §32 KWG — Non-Custodial Software & Zero Server Order Routing",
    enforcementStatus: "ENFORCED",
    nurArchitectureControl: "OPS_PAPER_SANDBOX_403_LOCK",
    readinessPct: 100,
  },
  {
    id: "eu-ai-act-50",
    jurisdiction: "EU",
    framework: "EU_AI_ACT_ART50",
    title: "EU AI Act Art. 50 — Synthetic Audio/Video Watermark & C2PA Provenance",
    enforcementStatus: "ACTIVE_MONITORING",
    nurArchitectureControl: "C2PA_21_AND_FAIL_CLOSED_MEDIA_QA",
    readinessPct: 96,
  },
  {
    id: "eu-mica-boundary",
    jurisdiction: "EU",
    framework: "MiCA",
    title: "Regulation (EU) 2023/1114 — MiCA Title II/III Non-Issuance Boundary",
    enforcementStatus: "ENFORCED",
    nurArchitectureControl: "ZERO_ONCHAIN_TOKEN_STRIPE_EUR_ONLY",
    readinessPct: 100,
  },
];

// ─── #6 Global Real Estate Cap-Rate & Rate-Spread Heatmap ─────────────────────

export interface RealEstateMetroMetric {
  metro: string;
  countryCode: string;
  benchmarkTicker: string;
  primeCapRatePct: number;
  sovereign10yYieldPct: number;
  spreadBps: number;
  occupancyPct: number;
  stressRegime: "ATTRACTIVE_CARRY" | "COMPRESSED" | "RATE_STRESSED";
}

export function buildRealEstateMetro(
  metro: string,
  countryCode: string,
  benchmarkTicker: string,
  primeCapRatePct: number,
  sovereign10yYieldPct: number,
  occupancyPct: number
): RealEstateMetroMetric {
  const spreadBps = Math.round((primeCapRatePct - sovereign10yYieldPct) * 100);
  const stressRegime: RealEstateMetroMetric["stressRegime"] =
    spreadBps < 100 ? "RATE_STRESSED" : spreadBps < 200 ? "COMPRESSED" : "ATTRACTIVE_CARRY";

  return {
    metro,
    countryCode,
    benchmarkTicker,
    primeCapRatePct,
    sovereign10yYieldPct,
    spreadBps,
    occupancyPct,
    stressRegime,
  };
}

export const GLOBAL_REAL_ESTATE_HEATMAP: RealEstateMetroMetric[] = [
  buildRealEstateMetro("New York (Prime Office / Logistics)", "US", "VNQ", 5.85, 4.35, 87.4),
  buildRealEstateMetro("Frankfurt (Grade-A Logistics)", "DE", "VNA.DE", 4.65, 2.38, 95.1),
  buildRealEstateMetro("London (West End / Industrial)", "UK", "SGRO.L", 4.95, 4.18, 93.2),
  buildRealEstateMetro("Tokyo (Central Residential REIT)", "JP", "8951.T", 3.45, 0.98, 97.6),
  buildRealEstateMetro("Istanbul (Logistics & Retail GYO)", "TR", "EKGYO.IS", 8.90, 27.5, 94.0),
  buildRealEstateMetro("Dubai (DIFC Grade-A Commercial)", "AE", "EMAAR.AE", 7.15, 4.45, 96.4),
];

// ─── #7 M&A & SEC Form 8-K Special-Situations Scanner ────────────────────────

export interface MaEightKSignal {
  ticker: string;
  companyName: string;
  form: "8-K";
  itemCode: "1.01" | "2.01" | "5.02" | "7.01";
  category: "M&A_DEFINITIVE" | "ACQUISITION_CLOSING" | "LEADERSHIP_CHANGE" | "GUIDANCE_UPDATE";
  headline: string;
  filingDate: string;
  accessionNumber: string;
  eventSeverity: "HIGH" | "MEDIUM";
}

export function classifySecEightKItem(description: string): {
  itemCode: MaEightKSignal["itemCode"];
  category: MaEightKSignal["category"];
  eventSeverity: MaEightKSignal["eventSeverity"];
} {
  const text = description.toLowerCase();
  if (text.includes("2.01") || text.includes("acquisition") || text.includes("merger")) {
    return { itemCode: "2.01", category: "ACQUISITION_CLOSING", eventSeverity: "HIGH" };
  }
  if (text.includes("1.01") || text.includes("material definitive")) {
    return { itemCode: "1.01", category: "M&A_DEFINITIVE", eventSeverity: "HIGH" };
  }
  if (text.includes("5.02") || text.includes("director") || text.includes("officer")) {
    return { itemCode: "5.02", category: "LEADERSHIP_CHANGE", eventSeverity: "MEDIUM" };
  }
  return { itemCode: "7.01", category: "GUIDANCE_UPDATE", eventSeverity: "MEDIUM" };
}

export const FALLBACK_MA_8K_SCANNER: MaEightKSignal[] = [
  {
    ticker: "MSFT",
    companyName: "Microsoft Corp.",
    form: "8-K",
    itemCode: "1.01",
    category: "M&A_DEFINITIVE",
    headline: "Item 1.01 Material Definitive Agreement & Cloud Capacity Commitment",
    filingDate: "2026-11-08",
    accessionNumber: "0000789019-26-000112",
    eventSeverity: "HIGH",
  },
  {
    ticker: "NVDA",
    companyName: "NVIDIA Corp.",
    form: "8-K",
    itemCode: "7.01",
    category: "GUIDANCE_UPDATE",
    headline: "Item 7.01 Regulation FD — Sovereign AI Compute Deployment Update",
    filingDate: "2026-11-07",
    accessionNumber: "0001045810-26-000094",
    eventSeverity: "MEDIUM",
  },
];

// ─── Subsurface Commodities "Lite" (§10.3 — 6 Canonical Mineral Hex Codes) ───

export type SubsurfaceMineralType =
  | "LITHIUM"
  | "COBALT"
  | "RARE_EARTHS"
  | "COPPER"
  | "GOLD"
  | "OIL_LNG";

export const MINERAL_COLOR_MAP: Record<SubsurfaceMineralType, string> = {
  LITHIUM: "#06B6D4",
  COBALT: "#3B82F6",
  RARE_EARTHS: "#A855F7",
  COPPER: "#F97316",
  GOLD: "#EAB308",
  OIL_LNG: "#EF4444",
};

export interface CommodityReserveDeposit {
  id: string;
  siteName: string;
  country: string;
  mineral: SubsurfaceMineralType;
  colorHex: string;
  lat: number;
  lon: number;
  sourceAgency: "USGS" | "ESA_COPERNICUS_STAC" | "NASA_ASTER_SRTM" | "EIA_V2" | "IEA";
  proxyTickers: string[];
}

export const COMMODITY_RESERVE_DEPOSITS: CommodityReserveDeposit[] = [
  {
    id: "atacama-lithium",
    siteName: "Salar de Atacama Brine Complex",
    country: "CL",
    mineral: "LITHIUM",
    colorHex: MINERAL_COLOR_MAP.LITHIUM,
    lat: -23.5,
    lon: -68.25,
    sourceAgency: "USGS",
    proxyTickers: ["SQM", "ALB", "LIT"],
  },
  {
    id: "katanga-cobalt",
    siteName: "Katanga Copper-Cobalt Belt",
    country: "CD",
    mineral: "COBALT",
    colorHex: MINERAL_COLOR_MAP.COBALT,
    lat: -10.71,
    lon: 26.2,
    sourceAgency: "USGS",
    proxyTickers: ["GLEN.L", "FCX"],
  },
  {
    id: "bayan-obo-ree",
    siteName: "Bayan Obo Rare Earth Complex",
    country: "CN",
    mineral: "RARE_EARTHS",
    colorHex: MINERAL_COLOR_MAP.RARE_EARTHS,
    lat: 41.79,
    lon: 109.96,
    sourceAgency: "ESA_COPERNICUS_STAC",
    proxyTickers: ["MP", "REMX"],
  },
  {
    id: "escondida-copper",
    siteName: "Escondida Porphyry Copper Belt",
    country: "CL",
    mineral: "COPPER",
    colorHex: MINERAL_COLOR_MAP.COPPER,
    lat: -24.27,
    lon: -69.07,
    sourceAgency: "NASA_ASTER_SRTM",
    proxyTickers: ["HG=F", "BHP", "COPX"],
  },
  {
    id: "muruntau-gold",
    siteName: "Muruntau Gold District",
    country: "UZ",
    mineral: "GOLD",
    colorHex: MINERAL_COLOR_MAP.GOLD,
    lat: 41.49,
    lon: 64.57,
    sourceAgency: "USGS",
    proxyTickers: ["GC=F", "GLD", "NEM"],
  },
  {
    id: "north-field-lng",
    siteName: "North Field / South Pars LNG Basin",
    country: "QA",
    mineral: "OIL_LNG",
    colorHex: MINERAL_COLOR_MAP.OIL_LNG,
    lat: 26.35,
    lon: 52.15,
    sourceAgency: "EIA_V2",
    proxyTickers: ["NG=F", "CL=F", "TTE"],
  },
];

export function buildSubsurfaceGeoJson() {
  return {
    type: "FeatureCollection" as const,
    features: COMMODITY_RESERVE_DEPOSITS.map((d) => ({
      type: "Feature" as const,
      id: d.id,
      geometry: {
        type: "Point" as const,
        coordinates: [d.lon, d.lat],
      },
      properties: {
        siteName: d.siteName,
        country: d.country,
        mineral: d.mineral,
        colorHex: d.colorHex,
        sourceAgency: d.sourceAgency,
        proxyTickers: d.proxyTickers,
      },
    })),
  };
}

// ─── Sovereign OSINT Tier I (§10.4 — 6 Maritime Chokepoints + 7-Pillar Risk) ──

export const SQUAWK_EMERGENCY_CODES: Record<string, string> = {
  "7400": "Unmanned Aircraft Lost-Link",
  "7500": "Aircraft Hijacking / Unlawful Interference",
  "7600": "Radio Communication Failure",
  "7700": "General Aviation Emergency",
};

export interface MaritimeChokepointStatus {
  id: string;
  name: string;
  lat: number;
  lon: number;
  warRiskPremiumBps: number;
  congestionIndex: number; // 0..100
  proxyAssets: string[];
}

export const SOVEREIGN_MARITIME_CHOKEPOINTS: MaritimeChokepointStatus[] = [
  { id: "hormuz", name: "Strait of Hormuz", lat: 26.56, lon: 56.25, warRiskPremiumBps: 75, congestionIndex: 68, proxyAssets: ["CL=F", "BZ=F"] },
  { id: "bab-el-mandeb", name: "Bab-el-Mendeb", lat: 12.58, lon: 43.33, warRiskPremiumBps: 95, congestionIndex: 82, proxyAssets: ["ZIM", "BZ=F"] },
  { id: "suez", name: "Suez Canal", lat: 30.58, lon: 32.27, warRiskPremiumBps: 55, congestionIndex: 61, proxyAssets: ["ZIM", "EUR/USD"] },
  { id: "malacca", name: "Strait of Malacca", lat: 2.5, lon: 101.2, warRiskPremiumBps: 18, congestionIndex: 59, proxyAssets: ["TSM", "BDRY"] },
  { id: "turkish-straits", name: "Turkish Straits (Bosphorus/Dardanelles)", lat: 41.12, lon: 29.08, warRiskPremiumBps: 42, congestionIndex: 64, proxyAssets: ["ZW=F", "XU100.IS"] },
  { id: "panama", name: "Panama Canal", lat: 9.08, lon: -79.68, warRiskPremiumBps: 12, congestionIndex: 54, proxyAssets: ["LNG", "BDRY"] },
];

export interface SevenPillarSovereignInput {
  politicalStability: number;
  debtToGdpHealth: number;
  fxReserveAdequacy: number;
  energyIndependence: number;
  foodWaterResilience: number;
  cyberResilience: number;
  borderConflictSafety: number;
}

export function computeSevenPillarSovereignRisk(
  pillars: SevenPillarSovereignInput
): { resilienceScore: number; sovereignRiskScore: number; band: "LOW" | "ELEVATED" | "HIGH" } {
  const vals = [
    pillars.politicalStability,
    pillars.debtToGdpHealth,
    pillars.fxReserveAdequacy,
    pillars.energyIndependence,
    pillars.foodWaterResilience,
    pillars.cyberResilience,
    pillars.borderConflictSafety,
  ].map((v) => Math.max(0, Math.min(100, v)));

  const resilienceScore = +(vals.reduce((acc, v) => acc + v, 0) / vals.length).toFixed(1);
  const sovereignRiskScore = +(100 - resilienceScore).toFixed(1);
  const band = sovereignRiskScore >= 55 ? "HIGH" : sovereignRiskScore >= 35 ? "ELEVATED" : "LOW";
  return { resilienceScore, sovereignRiskScore, band };
}

