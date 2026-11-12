/**
 * NUR FINANCE — SPRINT 5 / PHASE 2 INSTITUTIONAL VERTICALS
 * (#3 Satellite Economic Activity, #8 Supply Chain Chokepoint Risk,
 *  #9 Carbon Credits & Copernicus NDVI, #10 Parametric Insurance Underwriting)
 *
 * Truthfulness constraint (§2 / Gate A):
 * Uses realistic 10m Sentinel-2 optical/NDVI and public AIS/freight telemetry —
 * NEVER makes unpayable 0.15m commercial SAR claims.
 */

// ─── #3 Satellite Economic Activity (Sentinel-2 10m + Nighttime Radiance) ────

export interface SatelliteEconomicSite {
  siteId: string;
  facilityName: string;
  region: string;
  sensorSource: "ESA_SENTINEL_2_10M" | "NASA_VIIRS_DNB" | "USGS_PORT_AIS";
  activityIndex: number; // 0..150 (100 = 12m baseline)
  baselineDeltaPct: number;
  linkedEquities: string[];
}

export const PHASE2_SATELLITE_SITES: SatelliteEconomicSite[] = [
  {
    siteId: "rotterdam-europort",
    facilityName: "Port of Rotterdam Berth Occupancy",
    region: "NL / EU",
    sensorSource: "ESA_SENTINEL_2_10M",
    activityIndex: 108.4,
    baselineDeltaPct: 8.4,
    linkedEquities: ["MAERSK-B.CO", "HLAG.DE", "ASML"],
  },
  {
    siteId: "tuzla-gebze-auto",
    facilityName: "Marmara Automotive & Logistics Corridor",
    region: "TR",
    sensorSource: "NASA_VIIRS_DNB",
    activityIndex: 112.1,
    baselineDeltaPct: 12.1,
    linkedEquities: ["FROTO.IS", "TOASO.IS", "THYAO.IS"],
  },
  {
    siteId: "shanghai-yangshan",
    facilityName: "Yangshan Container Terminal Yard Density",
    region: "CN",
    sensorSource: "ESA_SENTINEL_2_10M",
    activityIndex: 96.2,
    baselineDeltaPct: -3.8,
    linkedEquities: ["FXI", "ZIM", "TSM"],
  },
];

// ─── #8 Supply Chain Bottleneck & Freight Delay Engine ────────────────────────

export interface SupplyChainCorridorRisk {
  corridorId: string;
  corridorName: string;
  tier1ExposureTickers: string[];
  avgTransitDelayDays: number;
  freightSpotMultiplier: number; // vs 5y median
  bottleneckScore: number; // 0..100
  status: "ELEVATED_DELAY" | "NORMAL" | "CRITICAL_REROUTE";
}

export function scoreSupplyChainBottleneck(
  avgTransitDelayDays: number,
  freightSpotMultiplier: number
): { bottleneckScore: number; status: SupplyChainCorridorRisk["status"] } {
  const delayTerm = Math.max(0, avgTransitDelayDays) * 4.5;
  const freightTerm = Math.max(0, freightSpotMultiplier - 1) * 35;
  const bottleneckScore = Math.min(100, +(delayTerm + freightTerm).toFixed(1));
  const status: SupplyChainCorridorRisk["status"] =
    bottleneckScore >= 65
      ? "CRITICAL_REROUTE"
      : bottleneckScore >= 30
        ? "ELEVATED_DELAY"
        : "NORMAL";
  return { bottleneckScore, status };
}

export const PHASE2_SUPPLY_CHAIN_RISKS: SupplyChainCorridorRisk[] = [
  {
    corridorId: "red-sea-suez-bypass",
    corridorName: "Bab-el-Mendeb -> Cape of Good Hope Diversion",
    tier1ExposureTickers: ["ZIM", "MAERSK-B.CO", "NKE", "TSLA"],
    avgTransitDelayDays: 11.5,
    freightSpotMultiplier: 1.72,
    ...scoreSupplyChainBottleneck(11.5, 1.72),
  },
  {
    corridorId: "taiwan-strait-fab",
    corridorName: "Hsinchu–Kaohsiung Subsea & Air-Cargo Semi Lane",
    tier1ExposureTickers: ["TSM", "NVDA", "AAPL", "ASML"],
    avgTransitDelayDays: 2.0,
    freightSpotMultiplier: 1.24,
    ...scoreSupplyChainBottleneck(2.0, 1.24),
  },
];

// ─── #9 Carbon Credits & Copernicus Sentinel-2 NDVI Verification ──────────────

export interface CarbonNdviProject {
  projectId: string;
  registry: "EU_ETS_PROXY" | "VERRA_VCS" | "GOLD_STANDARD";
  country: string;
  meanNdvi: number; // -1..+1 (healthy vegetation typically > 0.45)
  ndviYoYDelta: number;
  verifiedTco2e: number;
  integrityBand: "HIGH_INTEGRITY" | "MONITOR" | "BUFFER_HOLD";
}

export function evaluateCarbonProjectIntegrity(
  meanNdvi: number,
  ndviYoYDelta: number
): CarbonNdviProject["integrityBand"] {
  if (meanNdvi >= 0.48 && ndviYoYDelta >= -0.02) return "HIGH_INTEGRITY";
  if (meanNdvi >= 0.32 && ndviYoYDelta >= -0.08) return "MONITOR";
  return "BUFFER_HOLD";
}

export const PHASE2_CARBON_NDVI_PROJECTS: CarbonNdviProject[] = [
  {
    projectId: "de-bavaria-reforest",
    registry: "EU_ETS_PROXY",
    country: "DE",
    meanNdvi: 0.64,
    ndviYoYDelta: 0.03,
    verifiedTco2e: 185_000,
    integrityBand: evaluateCarbonProjectIntegrity(0.64, 0.03),
  },
  {
    projectId: "latam-agroforestry-12",
    registry: "VERRA_VCS",
    country: "CO",
    meanNdvi: 0.59,
    ndviYoYDelta: -0.01,
    verifiedTco2e: 420_000,
    integrityBand: evaluateCarbonProjectIntegrity(0.59, -0.01),
  },
  {
    projectId: "med-watershed-buffer",
    registry: "GOLD_STANDARD",
    country: "TR",
    meanNdvi: 0.37,
    ndviYoYDelta: -0.05,
    verifiedTco2e: 96_000,
    integrityBand: evaluateCarbonProjectIntegrity(0.37, -0.05),
  },
];

// ─── #10 Parametric Catastrophe & Crop Insurance Pricing Engine ──────────────

export interface ParametricInsuranceTrigger {
  policyId: string;
  peril: "SEISMIC_PGA" | "HURRICANE_CAT4_WIND" | "DROUGHT_NDVI_DEFICIT";
  region: string;
  triggerThreshold: string;
  currentObserved: string;
  notionalLimitUsd: number;
  modeledAnnualExpectedLossPct: number;
  fairTechnicalRateOnLinePct: number;
}

export function priceParametricRateOnLine(
  annualExpectedLossPct: number,
  riskLoadMultiple: number = 1.45,
  expenseRatioPct: number = 0.75
): number {
  const clampedEl = Math.max(0, annualExpectedLossPct);
  const raw = clampedEl * riskLoadMultiple + expenseRatioPct;
  return Math.round((raw + Number.EPSILON) * 100) / 100;
}

export const PHASE2_INSURANCE_POLICIES: ParametricInsuranceTrigger[] = [
  {
    policyId: "marmara-seismic-pga-2026",
    peril: "SEISMIC_PGA",
    region: "Marmara Industrial Corridor (TR)",
    triggerThreshold: "USGS ShakeMap PGA >= 0.35g",
    currentObserved: "0.02g (Nominal)",
    notionalLimitUsd: 25_000_000,
    modeledAnnualExpectedLossPct: 2.1,
    fairTechnicalRateOnLinePct: priceParametricRateOnLine(2.1),
  },
  {
    policyId: "gulf-wind-130kt-2026",
    peril: "HURRICANE_CAT4_WIND",
    region: "US Gulf Refining Hub",
    triggerThreshold: "Sustained >= 130 kt within 50nm",
    currentObserved: "18 kt (Nominal)",
    notionalLimitUsd: 50_000_000,
    modeledAnnualExpectedLossPct: 3.4,
    fairTechnicalRateOnLinePct: priceParametricRateOnLine(3.4),
  },
];

