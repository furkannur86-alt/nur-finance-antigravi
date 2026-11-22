/**
 * NUR FINANCE — GLOBAL CONFLICT, NUCLEAR DETERRENCE, MARITIME CHOKEPOINTS & GEOFINANCIAL MATRIX
 * Comprehensive Intelligence aggregation inspired by CFR Global Conflict Tracker, ACLED,
 * Nuclear Threat Initiative (NTI), IAEA, Kpler Maritime AIS, TeleGeography, and USGS.
 */

export type ConflictTrajectory = "WORSENING" | "CRITICAL_ESCALATION" | "UNCHANGING" | "IMPROVING" | "DEVELOPING";
export type ThreatSeverity = "DEFCON_1" | "DEFCON_2" | "DEFCON_3" | "DEFCON_4" | "DEFCON_5";

export interface AssetHedgeRecommendation {
  assetTicker: string;
  assetName: string;
  direction: "LONG" | "SHORT";
  expectedImpactPct: string;
  hedgeRatio: number; // Beta-weighted fraction
  rationale: string;
}

export interface GeopoliticalConflictEvent {
  id: string;
  name: string;
  region: "MIDDLE_EAST" | "EASTERN_EUROPE" | "INDO_PACIFIC" | "AFRICA" | "LATIN_AMERICA" | "CENTRAL_ASIA";
  theater: string;
  lat: number;
  lon: number;
  trajectory: ConflictTrajectory;
  threatSeverity: ThreatSeverity;
  belligerents: string[];
  activePersonnelEstimate: string;
  fatalityCountYear: number;
  cfrCategory: "Interstate War" | "Civil War" | "Territorial Dispute" | "Political Instability" | "Terrorism" | "Maritime Blockade";
  tacticalSummary: string;
  keyChokepointsAffected: string[];
  financialHedges: AssetHedgeRecommendation[];
}

export interface NuclearFacilityTarget {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
  type: "POWER_PLANT" | "ENRICHMENT_FACILITY" | "PLUTONIUM_PRODUCTION" | "ICBM_SILO_FIELD" | "SSBN_SUBMARINE_BASE" | "WEAPONS_LAB";
  enrichmentLevel?: string; // e.g. "60% HEU", "Weapon-Grade 90%+", "3.5%-5% LEU"
  reactorCount?: number;
  warheadsEstimated?: number;
  iaeaInspectionStatus: "ACTIVE_INSPECTION" | "RESTRICTED" | "NON_COMPLIANT" | "UNMONITORED";
  riskScore: number; // 0 - 100
  details: string;
  financialHedges: AssetHedgeRecommendation[];
}

export interface MaritimeChokepointIntelligence {
  id: string;
  name: string;
  straitName: string;
  lat: number;
  lon: number;
  dailyCrudeThroughputMbpd: number; // Million barrels/day
  pctGlobalSeaborneCrude: number;
  dailyLngThroughputBcf: number; // Billion cubic feet/day
  activeTankersAIS: number;
  darkShipsDetectedSAR: number; // Disengaged AIS transponders
  avgTransitDelayDays: number;
  warRiskInsuranceSurchargeBps: number; // Basis points (e.g. 125 bps = 1.25%)
  status: "OPEN" | "RESTRICTED_CONVOY" | "CRITICAL_THREAT" | "BLOCKED";
  reroutingCapeGoodHopePct: number; // % diverted around Africa
  lastEventSummary: string;
  financialHedges: AssetHedgeRecommendation[];
}

export interface StrategicPipelineTarget {
  id: string;
  name: string;
  type: "OIL" | "NATURAL_GAS" | "LNG_CORRIDOR";
  capacityVolume: string;
  operator: string;
  fromCountry: string;
  toCountry: string;
  status: "FULL_CAPACITY" | "REDUCED_FLOW" | "SABOTAGED_OFFLINE" | "CONTESTED";
  coordinates: [number, number][]; // [lat, lon] line coordinates
  description: string;
  financialHedges: AssetHedgeRecommendation[];
}

export interface CriticalMineralDepositTarget {
  id: string;
  name: string;
  country: string;
  mineral: "LITHIUM" | "COBALT" | "RARE_EARTHS" | "URANIUM" | "COPPER" | "NICKEL" | "BORON";
  lat: number;
  lon: number;
  shareOfGlobalReservesPct: number;
  operator: string;
  significance: string;
  financialHedges: AssetHedgeRecommendation[];
}

export interface ElectronicWarfareJammingZone {
  id: string;
  name: string;
  centerLat: number;
  centerLon: number;
  radiusKm: number;
  severity: "SEVERE_GPS_DENIAL" | "ELEVATED_SPOOFING" | "MODERATE_INTERFERENCE";
  affectedAirspace: string;
  lastSignalIntelligenceReport: string;
  financialHedges: AssetHedgeRecommendation[];
}

/* ─────────────────────────────────────────────────────────────────────────────
   1. GLOBAL ARMED CONFLICTS & WAR THEATERS (CFR & ACLED INTEGRATED)
   ───────────────────────────────────────────────────────────────────────────── */
export const GLOBAL_CONFLICT_THEATERS: GeopoliticalConflictEvent[] = [
  {
    id: "cfr-ukraine-russia",
    name: "Russia-Ukraine Interstate War",
    region: "EASTERN_EUROPE",
    theater: "Donbas / Kursk / Dnieper / Black Sea Basin",
    lat: 48.3794,
    lon: 37.5847,
    trajectory: "CRITICAL_ESCALATION",
    threatSeverity: "DEFCON_2",
    belligerents: ["Armed Forces of Ukraine", "Russian Armed Forces", "NATO Logistics/ISR"],
    activePersonnelEstimate: "1,200,000 active combatants",
    fatalityCountYear: 148000,
    cfrCategory: "Interstate War",
    tacticalSummary:
      "High-intensity mechanized warfare, glide bomb barrages across Pokrovsk axis, long-range deep strikes on oil refining infrastructure, and FPV drone saturation.",
    keyChokepointsAffected: ["Turkish Straits (Bosphorus)", "Danube Delta", "Kerch Strait"],
    financialHedges: [
      { assetTicker: "TTF_GAS", assetName: "Dutch Title Transfer Facility Gas", direction: "LONG", expectedImpactPct: "+5.8%", hedgeRatio: 0.35, rationale: "European gas transit pipeline compression halts." },
      { assetTicker: "ZW=F", assetName: "CBOT Wheat Futures", direction: "LONG", expectedImpactPct: "+4.2%", hedgeRatio: 0.25, rationale: "Black Sea export grain corridor naval disruption." },
      { assetTicker: "EUR/USD", assetName: "Euro / US Dollar", direction: "SHORT", expectedImpactPct: "-0.9%", hedgeRatio: 0.40, rationale: "Macro capital flight to USD safe-haven assets." },
      { assetTicker: "RHM.DE", assetName: "Rheinmetall AG", direction: "LONG", expectedImpactPct: "+6.5%", hedgeRatio: 0.30, rationale: "Artillery 155mm munition and armored vehicle replenishment order book." },
    ],
  },
  {
    id: "cfr-israel-iran-levant",
    name: "Middle East Regional Conflict Escalation",
    region: "MIDDLE_EAST",
    theater: "Levant / Southern Lebanon / Red Sea / Iranian Plateau",
    lat: 33.2232,
    lon: 35.3789,
    trajectory: "WORSENING",
    threatSeverity: "DEFCON_2",
    belligerents: ["IDF (Israel Defense Forces)", "Hezbollah", "IRGC (Iran)", "Ansar Allah (Houthis)"],
    activePersonnelEstimate: "450,000 combatants deployed",
    fatalityCountYear: 58000,
    cfrCategory: "Interstate War",
    tacticalSummary:
      "Multi-front ballistic missile exchanges, high-altitude air defense interceptions (Arrow-3, David's Sling), cross-border artillery engagements, and naval missile threats.",
    keyChokepointsAffected: ["Strait of Hormuz", "Bab el-Mandeb", "Suez Canal"],
    financialHedges: [
      { assetTicker: "BZ=F", assetName: "Brent Crude Oil Futures", direction: "LONG", expectedImpactPct: "+8.4%", hedgeRatio: 0.50, rationale: "Middle East oil production shock and insurance risk escalation." },
      { assetTicker: "GC=F", assetName: "Comex Gold Futures", direction: "LONG", expectedImpactPct: "+3.6%", hedgeRatio: 0.30, rationale: "Sovereign reserve de-risking and systemic war hedge." },
      { assetTicker: "FRO", assetName: "Frontline plc (Tanker Day Rates)", direction: "LONG", expectedImpactPct: "+12.1%", hedgeRatio: 0.45, rationale: "VLCC tanker war risk premium and extended cape voyages." },
      { assetTicker: "ASELS.IS", assetName: "Aselsan Elektronik Sanayi", direction: "LONG", expectedImpactPct: "+4.8%", hedgeRatio: 0.20, rationale: "Regional radar and electro-optical air defense defense contracts." },
    ],
  },
  {
    id: "cfr-redsea-houthis",
    name: "Red Sea & Bab el-Mandeb Maritime Anti-Ship Campaign",
    region: "MIDDLE_EAST",
    theater: "Bab el-Mandeb / Gulf of Aden / Southern Red Sea",
    lat: 12.825,
    lon: 43.25,
    trajectory: "WORSENING",
    threatSeverity: "DEFCON_3",
    belligerents: ["Ansar Allah (Houthi Forces)", "Operation Prosperity Guardian Coalition", "EUNAVFOR Aspides"],
    activePersonnelEstimate: "65,000 littoral combatants",
    fatalityCountYear: 2800,
    cfrCategory: "Maritime Blockade",
    tacticalSummary:
      "Anti-ship ballistic missiles (ASBM), one-way unmanned surface vessels (USV), and Shahed loitering munitions targeting Western commercial shipping and tankers.",
    keyChokepointsAffected: ["Bab el-Mandeb", "Suez Canal"],
    financialHedges: [
      { assetTicker: "MAERSK.CO", assetName: "A.P. Møller - Mærsk A/S", direction: "LONG", expectedImpactPct: "+7.5%", hedgeRatio: 0.40, rationale: "Container spot freight rates surge as ships take 14-day detour via Africa." },
      { assetTicker: "ZIM", assetName: "ZIM Integrated Shipping", direction: "LONG", expectedImpactPct: "+11.2%", hedgeRatio: 0.35, rationale: "High operational leverage to trans-Suez rerouting freight surcharges." },
      { assetTicker: "BDI", assetName: "Baltic Dry Index", direction: "LONG", expectedImpactPct: "+5.1%", hedgeRatio: 0.25, rationale: "Dry bulk tonnage capacity absorption." },
    ],
  },
  {
    id: "cfr-taiwan-strait",
    name: "Taiwan Strait & Western Pacific Flashpoint",
    region: "INDO_PACIFIC",
    theater: "Taiwan Strait / Bashi Channel / First Island Chain",
    lat: 24.15,
    lon: 119.8,
    trajectory: "DEVELOPING",
    threatSeverity: "DEFCON_3",
    belligerents: ["PLA (People's Liberation Army)", "ROC Armed Forces", "US INDOPACOM Forward Fleet"],
    activePersonnelEstimate: "850,000 mobilization reserve",
    fatalityCountYear: 120,
    cfrCategory: "Territorial Dispute",
    tacticalSummary:
      "Joint Sword maritime quarantine rehearsals, continuous ADIZ incursions, electronic warfare jamming of radar transponders, and subsea cable cut simulations.",
    keyChokepointsAffected: ["Taiwan Strait", "Luzon Strait", "Strait of Malacca"],
    financialHedges: [
      { assetTicker: "TSM", assetName: "Taiwan Semiconductor Manufacturing Co.", direction: "SHORT", expectedImpactPct: "-6.2%", hedgeRatio: 0.45, rationale: "Concentration risk in Hsinchu and Tainan mega-fabs in case of blockade." },
      { assetTicker: "NVDA", assetName: "NVIDIA Corporation", direction: "SHORT", expectedImpactPct: "-4.5%", hedgeRatio: 0.30, rationale: "CoWoS packaging supply chain disruption." },
      { assetTicker: "INTC", assetName: "Intel Corporation", direction: "LONG", expectedImpactPct: "+4.8%", hedgeRatio: 0.20, rationale: "Onshoring catalyst for US CHIPS Act fab subsidies." },
      { assetTicker: "USD/TWD", assetName: "US Dollar / Taiwan Dollar", direction: "LONG", expectedImpactPct: "+2.8%", hedgeRatio: 0.35, rationale: "Local capital hedging into USD." },
    ],
  },
  {
    id: "cfr-korean-peninsula",
    name: "Korean Peninsula Nuclear Deterrence Crisis",
    region: "INDO_PACIFIC",
    theater: "38th Parallel DMZ / Sea of Japan (East Sea)",
    lat: 38.0,
    lon: 127.2,
    trajectory: "WORSENING",
    threatSeverity: "DEFCON_3",
    belligerents: ["KPA (Korean People's Army)", "ROK Armed Forces", "US Forces Korea (USFK)"],
    activePersonnelEstimate: "1,400,000 standing combatants",
    fatalityCountYear: 85,
    cfrCategory: "Interstate War",
    tacticalSummary:
      "Solid-fuel ICBM tests (Hwasong-18), hypersonic glide vehicle demonstrations, artillery GPS jamming across Northwest Islands, and tactical nuclear doctrine codification.",
    keyChokepointsAffected: ["Korea Strait", "Tsushima Strait"],
    financialHedges: [
      { assetTicker: "005930.KS", assetName: "Samsung Electronics", direction: "SHORT", expectedImpactPct: "-3.5%", hedgeRatio: 0.30, rationale: "Pyeongtaek memory fab perimeter geopolitical risk." },
      { assetTicker: "USD/KRW", assetName: "US Dollar / Korean Won", direction: "LONG", expectedImpactPct: "+2.2%", hedgeRatio: 0.40, rationale: "Won depreciation under Peninsula missile alerts." },
      { assetTicker: "LMT", assetName: "Lockheed Martin (THAAD / PAC-3)", direction: "LONG", expectedImpactPct: "+3.8%", hedgeRatio: 0.25, rationale: "Anti-ballistic missile defense deployment contracts." },
    ],
  },
  {
    id: "cfr-sudan-civil-war",
    name: "Sudan Civil War & Port Sudan Red Sea Access",
    region: "AFRICA",
    theater: "Khartoum / Darfur / Port Sudan Corridor",
    lat: 15.5007,
    lon: 32.5599,
    trajectory: "CRITICAL_ESCALATION",
    threatSeverity: "DEFCON_3",
    belligerents: ["Sudanese Armed Forces (SAF)", "Rapid Support Forces (RSF)"],
    activePersonnelEstimate: "280,000 combatants",
    fatalityCountYear: 32000,
    cfrCategory: "Civil War",
    tacticalSummary:
      "Urban artillery shelling, severe food security crisis, control over Port Sudan crude export pipelines originating from South Sudan Heglig fields.",
    keyChokepointsAffected: ["Bab el-Mandeb", "Red Sea Oil Terminals"],
    financialHedges: [
      { assetTicker: "CL=F", assetName: "WTI Crude Oil", direction: "LONG", expectedImpactPct: "+1.9%", hedgeRatio: 0.15, rationale: "Nile Blend crude export outages via Port Sudan." },
      { assetTicker: "GC=F", assetName: "Gold Futures", direction: "LONG", expectedImpactPct: "+1.2%", hedgeRatio: 0.20, rationale: "Darfur artisanal gold illicit supply chain bottlenecks." },
    ],
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   2. NUCLEAR THREAT & NON-PROLIFERATION MATRIX (IAEA / NTI / SIPRI)
   ───────────────────────────────────────────────────────────────────────────── */
export const GLOBAL_NUCLEAR_FACILITIES: NuclearFacilityTarget[] = [
  {
    id: "nuc-zaporizhzhia",
    name: "Zaporizhzhia Nuclear Power Plant (6x VVER-1000)",
    country: "Ukraine (Russian-Occupied Zone)",
    lat: 47.5086,
    lon: 34.5844,
    type: "POWER_PLANT",
    enrichmentLevel: "3.5%-4.4% LEU (6,000 MWe Installed)",
    reactorCount: 6,
    iaeaInspectionStatus: "ACTIVE_INSPECTION",
    riskScore: 98,
    details:
      "Europe's largest nuclear power plant. Following destruction of Kakhovka dam, cooling reservoirs and external 750kV/330kV power lines remain under sustained military strain. IAEA Support & Assistance Mission (ISAMZ) active on site.",
    financialHedges: [
      { assetTicker: "TTF_GAS", assetName: "European TTF Gas", direction: "LONG", expectedImpactPct: "+6.8%", hedgeRatio: 0.40, rationale: "European electrical grid shifts base load to natural gas plants upon nuclear safety alert." },
      { assetTicker: "ZW=F", assetName: "Wheat Futures", direction: "LONG", expectedImpactPct: "+3.8%", hedgeRatio: 0.25, rationale: "Quarantine and logistics disruption risk for Ukrainian grain cultivation basins in event of contamination." },
      { assetTicker: "EUR/USD", assetName: "EUR/USD", direction: "SHORT", expectedImpactPct: "-1.1%", hedgeRatio: 0.35, rationale: "Continental capital flight to US Dollar upon regional radiological emergency." },
    ],
  },
  {
    id: "nuc-natanz",
    name: "Natanz Fuel Enrichment Complex (FEP / PFEP)",
    country: "Iran (Isfahan Province)",
    lat: 33.7244,
    lon: 51.7275,
    type: "ENRICHMENT_FACILITY",
    enrichmentLevel: "60% HEU (IR-4 & IR-6 Centrifuge Cascades)",
    iaeaInspectionStatus: "RESTRICTED",
    riskScore: 96,
    details:
      "Subterranean mountain cascades deploying advanced IR-6 centrifuges. 60% HEU stockpile accumulation (weapons-grade breakout window < 7 days). Hardened S-300 and Tor-M1 air defense umbrella.",
    financialHedges: [
      { assetTicker: "BZ=F", assetName: "Brent Crude", direction: "LONG", expectedImpactPct: "+9.2%", hedgeRatio: 0.50, rationale: "Strait of Hormuz closure risk premium priced into crude futures upon kinetic strikes on Iranian nuclear assets." },
      { assetTicker: "GC=F", assetName: "Gold Futures", direction: "LONG", expectedImpactPct: "+4.5%", hedgeRatio: 0.35, rationale: "Gold serves as primary institutional safe haven in Middle East military escalation." },
      { assetTicker: "USO", assetName: "United States Oil Fund", direction: "LONG", expectedImpactPct: "+8.0%", hedgeRatio: 0.30, rationale: "Spot crude spread widening on maritime supply chain dislocation." },
    ],
  },
  {
    id: "nuc-fordow",
    name: "Fordow Subterranean Enrichment Plant (FFEP)",
    country: "Iran (Qom)",
    lat: 34.884,
    lon: 50.996,
    type: "ENRICHMENT_FACILITY",
    enrichmentLevel: "60% HEU (Hardened Subterranean Silo)",
    iaeaInspectionStatus: "RESTRICTED",
    riskScore: 94,
    details:
      "Deeply buried (80m sub-surface) enrichment hall carved into mountain granite. Heavily reinforced against conventional bunker-buster munitions (GBU-57 MOP).",
    financialHedges: [
      { assetTicker: "BZ=F", assetName: "Brent Crude", direction: "LONG", expectedImpactPct: "+7.8%", hedgeRatio: 0.45, rationale: "Pre-emptive strike risk pricing on Gulf energy infrastructure." },
      { assetTicker: "TUPRS.IS", assetName: "Tupras Refinery", direction: "LONG", expectedImpactPct: "+3.2%", hedgeRatio: 0.20, rationale: "Refinery crack spread expansion on regional feedstock tightness." },
    ],
  },
  {
    id: "nuc-dimona",
    name: "Shimon Peres Negev Nuclear Research Center (Dimona)",
    country: "Israel (Negev Desert)",
    lat: 31.002,
    lon: 35.145,
    type: "PLUTONIUM_PRODUCTION",
    warheadsEstimated: 90,
    iaeaInspectionStatus: "UNMONITORED",
    riskScore: 90,
    details:
      "Heavy water reactor and subterranean plutonium reprocessing complex. Estimated 90-200 nuclear warheads, protected by Jericho-3 ICBM silos, Patriot and Arrow-3 multi-tier batteries.",
    financialHedges: [
      { assetTicker: "ILS=X", assetName: "Israeli Shekel", direction: "SHORT", expectedImpactPct: "-3.5%", hedgeRatio: 0.30, rationale: "Military escalation pressure on domestic currency." },
      { assetTicker: "RTX", assetName: "RTX Corporation (Raytheon)", direction: "LONG", expectedImpactPct: "+4.1%", hedgeRatio: 0.25, rationale: "Interceptor missile replenishment demand for Arrow and Tamir defense systems." },
    ],
  },
  {
    id: "nuc-akkuyu",
    name: "Akkuyu Nuclear Power Plant (4x VVER-1200)",
    country: "Turkey (Gulnar, Mersin)",
    lat: 36.1436,
    lon: 33.5386,
    type: "POWER_PLANT",
    enrichmentLevel: "4.9% LEU Pressurized Water Reactor",
    reactorCount: 4,
    iaeaInspectionStatus: "ACTIVE_INSPECTION",
    riskScore: 35,
    details:
      "4,800 MWe total capacity Mediterranean nuclear hub designed to generate 10% of national electricity needs. Unit 1 nuclear fuel loading complete. Protected by S-400 air defense corridor.",
    financialHedges: [
      { assetTicker: "XU100", assetName: "BIST 100 Index", direction: "LONG", expectedImpactPct: "+1.8%", hedgeRatio: 0.25, rationale: "Long-term reduction in national energy import bill and current account deficit." },
      { assetTicker: "AKSEN.IS", assetName: "Aksa Energy", direction: "LONG", expectedImpactPct: "+2.4%", hedgeRatio: 0.20, rationale: "Domestic baseload power capacity balancing." },
    ],
  },
  {
    id: "nuc-incirlik",
    name: "Incirlik Air Base NATO B61 Nuclear Munitions Vault",
    country: "Turkey (Adana)",
    lat: 37.0019,
    lon: 35.4258,
    type: "WEAPONS_LAB",
    warheadsEstimated: 50,
    details:
      "Estimated 50 B61-12 tactical nuclear gravity bombs stored in WS3 underground vaults under NATO Nuclear Sharing Architecture.",
    iaeaInspectionStatus: "UNMONITORED",
    riskScore: 42,
    financialHedges: [
      { assetTicker: "USD/TRY", assetName: "USD / TRY", direction: "SHORT", expectedImpactPct: "-0.5%", hedgeRatio: 0.15, rationale: "Strategic NATO collective defense stability guarantee." },
    ],
  },
  {
    id: "nuc-severomorsk",
    name: "Severomorsk Northern Fleet Nuclear Submarine Base",
    country: "Russia (Kola Peninsula)",
    lat: 69.068,
    lon: 33.416,
    type: "SSBN_SUBMARINE_BASE",
    warheadsEstimated: 600,
    details:
      "Primary base for Borei and Delta IV-class SSBN nuclear ballistic submarines and Bulava submarine-launched ballistic missile (SLBM) stockpile.",
    iaeaInspectionStatus: "UNMONITORED",
    riskScore: 88,
    financialHedges: [
      { assetTicker: "LMT", assetName: "Lockheed Martin", direction: "LONG", expectedImpactPct: "+3.2%", hedgeRatio: 0.30, rationale: "Demand catalyst for P-8 Poseidon anti-submarine warfare aircraft." },
    ],
  },
  {
    id: "nuc-malmstrom",
    name: "Malmstrom Air Force Base (Minuteman III ICBM Silo Field)",
    country: "United States (Great Falls, Montana)",
    lat: 47.505,
    lon: -111.183,
    type: "ICBM_SILO_FIELD",
    warheadsEstimated: 150,
    details:
      "341st Missile Wing: Operating 150 Minuteman III ICBM silos across 23,000 square miles, anchoring US strategic nuclear triad.",
    iaeaInspectionStatus: "UNMONITORED",
    riskScore: 50,
    financialHedges: [
      { assetTicker: "NOC", assetName: "Northrop Grumman (Sentinel ICBM)", direction: "LONG", expectedImpactPct: "+4.2%", hedgeRatio: 0.35, rationale: "LGM-35A Sentinel next-generation ICBM modernization funding catalyst." },
    ],
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   3. MARITIME TANKER AIS & GLOBAL CHOKEPOINT FLEET (KPLER / VORTEXA)
   ───────────────────────────────────────────────────────────────────────────── */
export const COMPREHENSIVE_MARITIME_CHOKEPOINTS: MaritimeChokepointIntelligence[] = [
  {
    id: "chk-hormuz",
    name: "Strait of Hormuz",
    straitName: "Persian Gulf -> Gulf of Oman",
    lat: 26.5667,
    lon: 56.25,
    dailyCrudeThroughputMbpd: 21.0,
    pctGlobalSeaborneCrude: 21.0,
    dailyLngThroughputBcf: 11.2,
    activeTankersAIS: 142,
    darkShipsDetectedSAR: 14,
    avgTransitDelayDays: 1.4,
    warRiskInsuranceSurchargeBps: 45,
    status: "RESTRICTED_CONVOY",
    reroutingCapeGoodHopePct: 4.2,
    lastEventSummary: "IRGC fast-attack naval craft challenged 4 VLCC crude tankers via VHF radio in northern separation lane.",
    financialHedges: [
      { assetTicker: "BZ=F", assetName: "Brent Crude", direction: "LONG", expectedImpactPct: "+6.5%", hedgeRatio: 0.50, rationale: "Chokepoint transit risk for 21% of global seaborne petroleum." },
      { assetTicker: "FRO", assetName: "Frontline Tankers", direction: "LONG", expectedImpactPct: "+8.9%", hedgeRatio: 0.40, rationale: "Spot VLCC day-rates exceed $120,000 threshold." },
      { assetTicker: "TUPRS.IS", assetName: "Tupras Refinery", direction: "LONG", expectedImpactPct: "+2.8%", hedgeRatio: 0.25, rationale: "Refining product crack spread widening." },
    ],
  },
  {
    id: "chk-bab-el-mandeb",
    name: "Bab el-Mandeb (Southern Red Sea)",
    straitName: "Red Sea -> Gulf of Aden",
    lat: 12.5833,
    lon: 43.3333,
    dailyCrudeThroughputMbpd: 8.8,
    pctGlobalSeaborneCrude: 9.0,
    dailyLngThroughputBcf: 4.6,
    activeTankersAIS: 38,
    darkShipsDetectedSAR: 22,
    avgTransitDelayDays: 5.8,
    warRiskInsuranceSurchargeBps: 135,
    status: "CRITICAL_THREAT",
    reroutingCapeGoodHopePct: 68.0,
    lastEventSummary: "Anti-ship cruise missile launch targeted 2 container vessels; intercepted by naval air defense.",
    financialHedges: [
      { assetTicker: "MAERSK.CO", assetName: "Maersk", direction: "LONG", expectedImpactPct: "+7.2%", hedgeRatio: 0.45, rationale: "Cape of Good Hope diversion absorbs global vessel capacity, spiking container freight rates." },
      { assetTicker: "ZIM", assetName: "ZIM Shipping", direction: "LONG", expectedImpactPct: "+10.5%", hedgeRatio: 0.40, rationale: "Spot container index (SCFI) rally." },
      { assetTicker: "BRENT", assetName: "Brent Crude", direction: "LONG", expectedImpactPct: "+3.2%", hedgeRatio: 0.30, rationale: "Higher landed Mediterranean crude delivery costs." },
    ],
  },
  {
    id: "chk-bosphorus",
    name: "Turkish Straits (Bosphorus & Dardanelles)",
    straitName: "Black Sea -> Mediterranean",
    lat: 41.1167,
    lon: 29.0833,
    dailyCrudeThroughputMbpd: 3.2,
    pctGlobalSeaborneCrude: 3.5,
    dailyLngThroughputBcf: 0.4,
    activeTankersAIS: 64,
    darkShipsDetectedSAR: 8,
    avgTransitDelayDays: 3.4,
    warRiskInsuranceSurchargeBps: 12,
    status: "OPEN",
    reroutingCapeGoodHopePct: 0.0,
    lastEventSummary: "Montreux Convention implemented at full capacity. CPC Kazakh and Russian Urals crude flows monitored under convoy protocol.",
    financialHedges: [
      { assetTicker: "THYAO.IS", assetName: "Turkish Airlines", direction: "LONG", expectedImpactPct: "+1.9%", hedgeRatio: 0.20, rationale: "Regional logistics transit hub advantage." },
      { assetTicker: "TUPRS.IS", assetName: "Tupras", direction: "LONG", expectedImpactPct: "+2.1%", hedgeRatio: 0.25, rationale: "Uninterrupted Black Sea crude feed to Izmit and Aliaga refineries." },
    ],
  },
  {
    id: "chk-malacca",
    name: "Strait of Malacca",
    straitName: "Indian Ocean -> South China Sea",
    lat: 2.5,
    lon: 101.5,
    dailyCrudeThroughputMbpd: 16.0,
    pctGlobalSeaborneCrude: 16.0,
    dailyLngThroughputBcf: 14.8,
    activeTankersAIS: 285,
    darkShipsDetectedSAR: 5,
    avgTransitDelayDays: 0.8,
    warRiskInsuranceSurchargeBps: 8,
    status: "OPEN",
    reroutingCapeGoodHopePct: 1.0,
    lastEventSummary: "Critical lifeline for East Asian energy supply. Over 280+ commercial vessel movements daily operating without disruption.",
    financialHedges: [
      { assetTicker: "SHEL", assetName: "Shell plc", direction: "LONG", expectedImpactPct: "+1.8%", hedgeRatio: 0.25, rationale: "Asian LNG and crude oil cargo arbitrage capture." },
    ],
  },
  {
    id: "chk-suez",
    name: "Suez Canal",
    straitName: "Red Sea -> Mediterranean Sea",
    lat: 30.705,
    lon: 32.344,
    dailyCrudeThroughputMbpd: 5.5,
    pctGlobalSeaborneCrude: 5.5,
    dailyLngThroughputBcf: 3.8,
    activeTankersAIS: 42,
    darkShipsDetectedSAR: 12,
    avgTransitDelayDays: 4.1,
    warRiskInsuranceSurchargeBps: 68,
    status: "RESTRICTED_CONVOY",
    reroutingCapeGoodHopePct: 55.0,
    lastEventSummary: "Suez Canal Authority revenues down 50% due to Bab el-Mandeb security bypasses; incentive tariffs active.",
    financialHedges: [
      { assetTicker: "BDI", assetName: "Baltic Dry Index", direction: "LONG", expectedImpactPct: "+4.5%", hedgeRatio: 0.30, rationale: "Ton-mile demand expansion across dry bulk shipping." },
    ],
  },
  {
    id: "chk-taiwan-strait",
    name: "Taiwan Strait",
    straitName: "East China Sea -> South China Sea",
    lat: 24.0,
    lon: 119.5,
    dailyCrudeThroughputMbpd: 4.0,
    pctGlobalSeaborneCrude: 4.0,
    dailyLngThroughputBcf: 8.5,
    activeTankersAIS: 110,
    darkShipsDetectedSAR: 18,
    avgTransitDelayDays: 1.2,
    warRiskInsuranceSurchargeBps: 35,
    status: "RESTRICTED_CONVOY",
    reroutingCapeGoodHopePct: 8.0,
    lastEventSummary: "Naval and air exercise zones established. Commercial container fleets opting for eastern Philippine Sea routing.",
    financialHedges: [
      { assetTicker: "TSM", assetName: "TSMC", direction: "SHORT", expectedImpactPct: "-4.8%", hedgeRatio: 0.40, rationale: "Maritime logistics friction and port quarantine risks for advanced wafer exports." },
    ],
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   4. CRITICAL MINERAL CONCESSIONS & RARE EARTH STRATEGIC MINES (USGS)
   ───────────────────────────────────────────────────────────────────────────── */
export const STRATEGIC_MINERAL_CONCESSIONS: CriticalMineralDepositTarget[] = [
  {
    id: "min-atacama",
    name: "Salar de Atacama Lithium Reserve",
    country: "Chile",
    mineral: "LITHIUM",
    lat: -23.5,
    lon: -68.3,
    shareOfGlobalReservesPct: 35.0,
    operator: "SQM / Albemarle",
    significance: "World's highest-grade and lowest-cost brine lithium production basin (EV battery supply chain).",
    financialHedges: [
      { assetTicker: "ALB", assetName: "Albemarle Corp", direction: "LONG", expectedImpactPct: "+6.8%", hedgeRatio: 0.40, rationale: "Lithium carbonate pricing shocks multiply producer operating margins." },
      { assetTicker: "TSLA", assetName: "Tesla Inc", direction: "SHORT", expectedImpactPct: "-2.4%", hedgeRatio: 0.25, rationale: "Battery pack bill-of-materials margin compression." },
    ],
  },
  {
    id: "min-katanga",
    name: "Tenke Fungurume & Kamoto Cobalt-Copper Belt",
    country: "DR Congo (Haut-Katanga)",
    mineral: "COBALT",
    lat: -10.57,
    lon: 26.18,
    shareOfGlobalReservesPct: 68.0,
    operator: "CMOC / Glencore",
    significance: "Nearly 70% of global refined cobalt originates from this concentrated geological basin. High sovereign risk.",
    financialHedges: [
      { assetTicker: "GLEN.L", assetName: "Glencore plc", direction: "LONG", expectedImpactPct: "+4.5%", hedgeRatio: 0.35, rationale: "Cobalt and copper commodity supply squeeze." },
    ],
  },
  {
    id: "min-bayanobo",
    name: "Bayan Obo Rare Earth Elements Mine",
    country: "China (Inner Mongolia)",
    mineral: "RARE_EARTHS",
    lat: 41.78,
    lon: 109.97,
    shareOfGlobalReservesPct: 45.0,
    operator: "China Northern Rare Earth Group",
    significance: "Global monopoly source for Neodymium (Nd), Praseodymium (Pr), and Samarium (Sm) critical for permanent magnets and defense radars.",
    financialHedges: [
      { assetTicker: "MP", assetName: "MP Materials Corp", direction: "LONG", expectedImpactPct: "+12.5%", hedgeRatio: 0.50, rationale: "Primary Western scaled rare earth producer benefiting from Chinese export quotas." },
    ],
  },
  {
    id: "min-kirka-boron",
    name: "Eti Maden Kirka Boron & Tincal Reserve",
    country: "Turkey (Eskisehir)",
    mineral: "BORON",
    lat: 39.29,
    lon: 30.52,
    shareOfGlobalReservesPct: 73.0,
    operator: "Eti Maden Directorate",
    significance: "73% of global boron reserves. Crucial input for specialized glass fiber, nuclear radiation shields, and defense ceramics.",
    financialHedges: [
      { assetTicker: "SISE.IS", assetName: "Sisecam", direction: "LONG", expectedImpactPct: "+3.2%", hedgeRatio: 0.30, rationale: "Domestic boron cost advantage driving global industrial glass market share." },
    ],
  },
  {
    id: "min-inkai-uranium",
    name: "Inkai In-Situ Recovery Uranium Mine",
    country: "Kazakhstan",
    mineral: "URANIUM",
    lat: 44.5,
    lon: 67.5,
    shareOfGlobalReservesPct: 22.0,
    operator: "Kazatomprom / Cameco",
    significance: "World's largest low-cost uranium extraction hub (U3O8). Core feedstock artery for global commercial nuclear reactors.",
    financialHedges: [
      { assetTicker: "CCJ", assetName: "Cameco Corporation", direction: "LONG", expectedImpactPct: "+8.2%", hedgeRatio: 0.45, rationale: "Spot uranium price surge above $100/lb threshold." },
    ],
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   5. ELECTRONIC WARFARE & GPS SPOOFING / JAMMING ZONES (GPSJAM / OPSGROUP)
   ───────────────────────────────────────────────────────────────────────────── */
export const GLOBAL_EW_JAMMING_ZONES: ElectronicWarfareJammingZone[] = [
  {
    id: "ew-eastmed-cyprus",
    name: "Eastern Mediterranean & Cyprus L-Band GPS Jamming Corridor",
    centerLat: 34.8,
    centerLon: 34.0,
    radiusKm: 420,
    severity: "SEVERE_GPS_DENIAL",
    affectedAirspace: "Larnaca (LCCC), Tel Aviv (LLBG), Beirut (OLBA) FIR zones",
    lastSignalIntelligenceReport: "78% of commercial flights reported spoofed GPS positions towards Cairo or Beirut; INS backup navigation engaged.",
    financialHedges: [
      { assetTicker: "THYAO.IS", assetName: "Turkish Airlines", direction: "SHORT", expectedImpactPct: "-1.2%", hedgeRatio: 0.15, rationale: "Flight corridor diversion and excess fuel consumption burn." },
      { assetTicker: "LMT", assetName: "Lockheed Martin", direction: "LONG", expectedImpactPct: "+2.5%", hedgeRatio: 0.20, rationale: "Anti-jamming GPS and ring-laser gyroscope INS procurement." },
    ],
  },
  {
    id: "ew-blacksea-crimea",
    name: "Crimea & Western Black Sea Krasukha-4 EW Zone",
    centerLat: 44.8,
    centerLon: 34.2,
    radiusKm: 380,
    severity: "SEVERE_GPS_DENIAL",
    affectedAirspace: "Simferopol FIR, Odesa maritime approach corridor",
    lastSignalIntelligenceReport: "Russian Krasukha-4 and Murmansk-BN land-based EW complexes active, degrading satellite datalinks on maritime drones.",
    financialHedges: [
      { assetTicker: "RTX", assetName: "RTX Corp", direction: "LONG", expectedImpactPct: "+3.1%", hedgeRatio: 0.25, rationale: "Electronic warfare countermeasure hardware delivery." },
    ],
  },
  {
    id: "ew-baltic-kaliningrad",
    name: "Baltic Sea & Suwalki Gap GPS Denial Zone",
    centerLat: 54.7,
    centerLon: 20.5,
    radiusKm: 320,
    severity: "ELEVATED_SPOOFING",
    affectedAirspace: "Vilnius, Riga, Gdansk civil aviation airspace",
    lastSignalIntelligenceReport: "Over 1,200 commercial aircraft reported loss of primary GNSS signal integrity across the Baltic basin over the last 48 hours.",
    financialHedges: [
      { assetTicker: "SAAB.ST", assetName: "Saab AB (Gripen EW)", direction: "LONG", expectedImpactPct: "+4.5%", hedgeRatio: 0.30, rationale: "Baltic defense and signal intelligence capital spending boost." },
    ],
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   6. REAL-TIME COMPREHENSIVE SHOCK & HEDGE ENGINE
   ───────────────────────────────────────────────────────────────────────────── */

export interface SystemicShockCalculation {
  globalTensionIndex: number; // 0 - 100
  activeHotspotsCount: number;
  crudeAtRiskMbpd: number;
  nuclearThreatLevel: ThreatSeverity;
  recommendedHedgePortfolio: Array<{
    ticker: string;
    name: string;
    action: "BUY_CALL" | "BUY_SPOT" | "SHORT_EQUITY" | "BUY_CDS";
    weightPct: number;
    expectedMove: string;
  }>;
}

export function calculateGlobalGeopoliticalShock(): SystemicShockCalculation {
  const crudeAtRisk = COMPREHENSIVE_MARITIME_CHOKEPOINTS.reduce((acc, c) => {
    if (c.status === "CRITICAL_THREAT" || c.status === "RESTRICTED_CONVOY") {
      return acc + c.dailyCrudeThroughputMbpd * (c.warRiskInsuranceSurchargeBps / 100);
    }
    return acc;
  }, 0);

  // Weighted Tension Index
  const conflictScore = GLOBAL_CONFLICT_THEATERS.length * 7.5;
  const nuclearScore = GLOBAL_NUCLEAR_FACILITIES.filter((n) => n.riskScore > 80).length * 8.2;
  const maritimeScore = COMPREHENSIVE_MARITIME_CHOKEPOINTS.reduce((sum, chk) => sum + chk.warRiskInsuranceSurchargeBps * 0.12, 0);

  const tensionIndex = Math.min(100, Math.round((conflictScore + nuclearScore + maritimeScore) / 2.2));

  return {
    globalTensionIndex: tensionIndex,
    activeHotspotsCount: GLOBAL_CONFLICT_THEATERS.length + GLOBAL_NUCLEAR_FACILITIES.length + COMPREHENSIVE_MARITIME_CHOKEPOINTS.length,
    crudeAtRiskMbpd: Number(crudeAtRisk.toFixed(1)),
    nuclearThreatLevel: tensionIndex > 85 ? "DEFCON_2" : tensionIndex > 65 ? "DEFCON_3" : "DEFCON_4",
    recommendedHedgePortfolio: [
      { ticker: "BZ=F", name: "Brent Ham Petrol Vadeli", action: "BUY_CALL", weightPct: 30, expectedMove: "+7.4%" },
      { ticker: "GC=F", name: "Ons Altın Külçe", action: "BUY_SPOT", weightPct: 25, expectedMove: "+3.8%" },
      { ticker: "FRO", name: "Frontline VLCC Tanker", action: "BUY_CALL", weightPct: 20, expectedMove: "+11.5%" },
      { ticker: "TSM", name: "TSMC Yarı İletken", action: "SHORT_EQUITY", weightPct: 15, expectedMove: "-5.2%" },
      { ticker: "EUR/USD", name: "Euro Dolar Paritesi", action: "SHORT_EQUITY", weightPct: 10, expectedMove: "-1.2%" },
    ],
  };
}

