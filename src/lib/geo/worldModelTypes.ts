/**
 * NUR Finance v8.3 — Digital Twin Geo-Financial World Model Ontology.
 * Hierarchical world graph: CountryObject -> SectorObject -> CompanyObject
 * connected via SupplyChainEdge, TradeAgreementEdge, FxCurrencyZone, and CentralBankPolicyNode.
 */

export type RolloutTier = "PHASE_1_G7_CN_EU_TR" | "PHASE_2_G29" | "PHASE_3_GLOBAL";
export type PolicyStance = "HAWKISH" | "NEUTRAL" | "DOVISH" | "EMERGENCY_TIGHTENING";
export type CapitalFlightPressure = "NORMAL" | "ELEVATED" | "SEVERE";
export type SanctionStatus = "NONE" | "TARGETED" | "COMPREHENSIVE";

export type SupplyCommodity =
  | "CRUDE_OIL"
  | "LNG"
  | "SEMICONDUCTOR"
  | "LITHIUM"
  | "RARE_EARTH"
  | "GRAIN"
  | "CAPITAL"
  | "NICKEL"
  | "PLATINUM"
  | "COPPER"
  | "GOLD"
  | "BITCOIN";

export type DisruptionStatus = "FLOWING" | "CONGESTED" | "REROUTED" | "SEVERED";

export interface CountryObject {
  iso3: string;
  iso2: string;
  name: string;
  rolloutTier: RolloutTier;
  centroid: { lat: number; lon: number; zoomLevel: number };
  currencyZoneId: string;
  centralBankNodeId: string;
  bourseIds: string[];
  macroState: {
    gdpNominalUsdBn: number;
    cpiYoYPct: number;
    sovereign10YYieldPct: number;
    debtToGdpPct: number;
    fxReservesUsdBn: number;
    capitalFlightPressure: CapitalFlightPressure;
  };
  geopoliticalState: {
    defconRating: 1 | 2 | 3 | 4 | 5;
    sanctionStatus: SanctionStatus;
    chokepointDependencyIds: string[];
    compositeRiskScore: number; // 0-100
  };
  sectorIds: string[];
  updatedAtUnix: number;
}

export interface SectorObject {
  id: string; // e.g. "USA:ENERGY", "DEU:INDUSTRIALS"
  countryIso3: string;
  gicsCode: string;
  name: string;
  benchmarkTicker: string;
  healthScore: number; // 0-100
  supplyChainVulnerability: number; // 0-100
  dailyReturnPct: number;
  chokepointExposure: number; // 0-100
  /** Positive = benefits from commodity/chokepoint supply tightening; Negative = hurt by input cost shock */
  supplyShockBeta: number; // -1.0 to +1.0
  companyIds: string[];
  updatedAtUnix: number;
}

export interface CompanyObject {
  id: string;
  ticker: string;
  isin?: string;
  countryIso3: string;
  sectorId: string;
  name: string;
  hqCoords: { lat: number; lon: number };
  fabOrAssetCoords?: Array<{ name: string; lat: number; lon: number; capacitySharePct: number }>;
  marketCapUsdBn: number;
  lastPrice: number;
  currency: string;
  change24hPct: number;
  impliedVol30d?: number;
  lastFilingUnix?: number;
  updatedAtUnix: number;
}

export interface CentralBankPolicyNode {
  id: string;
  acronym: string;
  jurisdictionIso3s: string[];
  coords: { lat: number; lon: number };
  policyRatePct: number;
  inflationTargetPct: number;
  balanceSheetUsdTn: number;
  stance: PolicyStance;
  nextMeetingUnix: number;
  swapLineTargets: string[];
  updatedAtUnix: number;
}

export interface FxCurrencyZone {
  id: string;
  currencyCode: string;
  anchorPair: string;
  spotRateVsUsd: number;
  change24hPct: number;
  pulseIntensity: number; // 0-100 drives 3D organism breathing/glow
  memberCountryIso3s: string[];
  centralBankNodeId: string;
}

export interface SupplyChainEdge {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  commodityOrInput: SupplyCommodity;
  dependencyWeight: number; // 0-1
  chokepointIds: string[];
  annualVolumeUsdBn: number;
  disruptionStatus: DisruptionStatus;
  latencyDaysDelta: number;
}

export interface TradeAgreementEdge {
  id: string;
  name: string;
  memberIso3s: string[];
  tariffShieldPct: number;
  sanctionOverrideActive: boolean;
}

export interface WorldModelSnapshot {
  version: "v8.3-phase1" | "v8.3-g29";
  capturedAtUnix: number;
  countries: Record<string, CountryObject>;
  sectors: Record<string, SectorObject>;
  companies: Record<string, CompanyObject>;
  centralBanks: Record<string, CentralBankPolicyNode>;
  currencyZones: Record<string, FxCurrencyZone>;
  supplyEdges: SupplyChainEdge[];
  tradeAgreements: TradeAgreementEdge[];
}

export interface ShockImpactEntity {
  entityType: "INDEX" | "SECTOR" | "STOCK" | "COUNTRY" | "FX" | "COMMODITY";
  id: string;
  label: string;
  ticker?: string;
  countryIso3: string;
  causalWeight: number; // 0-100
  projectedDeltaPct: number;
  hopDepth: 1 | 2 | 3;
  mechanism: string;
}

export interface ShockPropagationResult {
  eventId: string;
  chokepointId: string;
  shockIntensity: number;
  propagatedAtUnix: number;
  tailwinds: ShockImpactEntity[]; // ▲ Artanlar (suppressed at UI when VIX >= 30)
  headwinds: ShockImpactEntity[]; // ▼ Düşenler
  affectedEdgeIds: string[];
  mutatedSnapshot: WorldModelSnapshot;
}

export interface WorldStateTick {
  tsBucketIso: string;
  reason: "PERIODIC_5M" | "EVENT_SHOCK" | "MANUAL_SNAPSHOT";
  eventId?: string;
  countryRisks: Record<string, number>;
  fxRates: Record<string, number>;
  activeEdgeShocks: Array<{ edgeId: string; status: DisruptionStatus; latencyDaysDelta: number }>;
}

