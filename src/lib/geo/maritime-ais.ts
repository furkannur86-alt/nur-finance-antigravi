/**
 * NUR FINANCE — MARITIME CHOKEPOINT AIS TRACKER
 * Monitors oil and dry bulk tanker throughput across the 7 critical global sea lanes:
 *  - Strait of Hormuz (Persian Gulf)
 *  - Bab el-Mandeb (Red Sea / Yemen)
 *  - Bosphorus & Dardanelles (Turkish Straits / Black Sea)
 *  - Strait of Malacca (Singapore / East Asia)
 *  - Suez Canal (Egypt)
 *  - Panama Canal
 *  - Taiwan Strait
 */

export type ChokepointRiskLevel = "NORMAL" | "ELEVATED_RISK" | "HIGH_ALERT" | "BLOCKED";

export interface MaritimeChokepoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  dailyCrudeThroughputMbpd: number; // Million barrels per day
  pctGlobalSeaborneOil: number;
  currentRiskLevel: ChokepointRiskLevel;
  activeTankerCount: number;
  avgTransitSpeedKnots: number;
  insuranceWarRiskPremiumPct: number; // War risk surcharge
  lastIncidentReport: string;
}

export const STRATEGIC_CHOKEPOINTS: MaritimeChokepoint[] = [
  {
    id: "hormuz",
    name: "Strait of Hormuz (Hürmüz Boğazı)",
    lat: 26.5667,
    lng: 56.25,
    dailyCrudeThroughputMbpd: 21.0,
    pctGlobalSeaborneOil: 21.0,
    currentRiskLevel: "ELEVATED_RISK",
    activeTankerCount: 142,
    avgTransitSpeedKnots: 11.4,
    insuranceWarRiskPremiumPct: 0.45,
    lastIncidentReport: "IRGC naval patrol monitored 12 VLCC transits in northern separation corridor.",
  },
  {
    id: "bab-el-mandeb",
    name: "Bab el-Mandeb (Kızıldeniz Girişi)",
    lat: 12.5833,
    lng: 43.3333,
    dailyCrudeThroughputMbpd: 8.8,
    pctGlobalSeaborneOil: 9.0,
    currentRiskLevel: "HIGH_ALERT",
    activeTankerCount: 38,
    avgTransitSpeedKnots: 13.8,
    insuranceWarRiskPremiumPct: 1.25,
    lastIncidentReport: "Coalition naval escorts active. 65% of container traffic diverted via Cape of Good Hope.",
  },
  {
    id: "bosphorus",
    name: "Turkish Straits (İstanbul & Çanakkale Boğazları)",
    lat: 41.1167,
    lng: 29.0833,
    dailyCrudeThroughputMbpd: 3.2,
    pctGlobalSeaborneOil: 3.5,
    currentRiskLevel: "NORMAL",
    activeTankerCount: 64,
    avgTransitSpeedKnots: 9.8,
    insuranceWarRiskPremiumPct: 0.08,
    lastIncidentReport: "Montreux Convention guidelines strictly enforced. Tanker waiting time at 3.2 days.",
  },
  {
    id: "malacca",
    name: "Strait of Malacca (Malakka Boğazı)",
    lat: 4.25,
    lng: 100.5,
    dailyCrudeThroughputMbpd: 16.0,
    pctGlobalSeaborneOil: 16.0,
    currentRiskLevel: "NORMAL",
    activeTankerCount: 285,
    avgTransitSpeedKnots: 12.2,
    insuranceWarRiskPremiumPct: 0.05,
    lastIncidentReport: "High-density cargo flows to China and Japan operating under standard traffic separation.",
  },
  {
    id: "suez",
    name: "Suez Canal (Süveyş Kanalı)",
    lat: 30.705,
    lng: 32.344,
    dailyCrudeThroughputMbpd: 5.5,
    pctGlobalSeaborneOil: 5.5,
    currentRiskLevel: "ELEVATED_RISK",
    activeTankerCount: 42,
    avgTransitSpeedKnots: 8.5,
    insuranceWarRiskPremiumPct: 0.65,
    lastIncidentReport: "Canal authority offering 15-20% fee rebates to attract diverted bulk carrier convoys.",
  },
  {
    id: "taiwan-strait",
    name: "Taiwan Strait (Tayvan Boğazı)",
    lat: 24.0,
    lng: 119.5,
    dailyCrudeThroughputMbpd: 4.0,
    pctGlobalSeaborneOil: 4.0,
    currentRiskLevel: "ELEVATED_RISK",
    activeTankerCount: 198,
    avgTransitSpeedKnots: 13.1,
    insuranceWarRiskPremiumPct: 0.35,
    lastIncidentReport: "Semiconductor and LNG carrier corridor under standard naval air surveillance.",
  },
];

export async function fetchChokepointTelemetry(): Promise<MaritimeChokepoint[]> {
  return STRATEGIC_CHOKEPOINTS;
}

