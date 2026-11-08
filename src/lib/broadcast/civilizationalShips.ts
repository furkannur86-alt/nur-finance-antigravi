/**
 * NUR DePIN Node Fleet Adapter
 *
 * Thin adapter over the canonical 5-region DePIN registry
 * (see src/lib/mining/regions.ts). Replaces the legacy 36-vessel
 * "civilizational" fantasy codename roster with institutional
 * node codes derived from the regional mining clusters:
 *
 *   TR-NORTH    Istanbul   (Eurasia Sovereign)
 *   EU-CENTRAL  Frankfurt  (Continental Financial)
 *   US-EAST     New York   (Wall Street Execution)
 *   APAC-SOUTH  Singapore  (Asia-Pacific Gateway)
 *   GLOBAL-HUB  Distributed Edge Mesh
 *
 * Each region exposes two logical node roles that preserve the
 * existing CivilizationalShip surface expected by downstream
 * consumers (UmayMasterTerminalPanel, UmayBossTerminal,
 * MasterFleetMiningAdminPanel, FleetMinerPanel, trading & api
 * routes):
 *
 *   - validator  (faction: "conservative")  settlement / validator rail
 *   - gateway    (faction: "liberal")       edge gateway / liquidity rail
 *
 * Field names (id, name, faction, alliance, orbitalCoordinates,
 * telemetry, ...) are preserved verbatim for backwards type
 * compatibility — only the values are rewritten to institutional
 * regional node codes.
 */

import { listDePINRegions, type DePINRegion } from "../mining/regions";

export type ShipFaction = "conservative" | "liberal";
export type ShipType =
  | "wing"
  | "gothic"
  | "dome"
  | "pagoda"
  | "torii"
  | "vimana"
  | "yacht"
  | "neon_cube"
  | "citadel"
  | "bamboo"
  | "temple"
  | "barge";
export type DefenseAlliance =
  | "NATO"
  | "SCO_BRICS"
  | "QUAD_PACIFIC"
  | "GCC_ARAB"
  | "AU_AFRICA"
  | "LATAM_MERCOSUR"
  | "ASEAN_PACIFIC";

export interface CivilizationalShip {
  id: string;
  name: string;
  faction: ShipFaction;
  shipType: ShipType;
  alliance: DefenseAlliance;
  allianceName: string;
  civilization: string;
  civilizationKey: string;
  architecture: string;
  anchors: string[];
  theme: string;
  targetRegion: string;
  primaryMission: string;
  terminalUrl: string;
  hullColor: string;
  accentColor: string;
  marketIndex: string;
  marketIndexName: string;
  primarySymbol: string;
  orbitalCoordinates: {
    lat: number;
    lon: number;
    altitudeKm: number;
    speed: number;
  };
  telemetry: {
    reactorCore: string;
    shieldStatus: number;
    warpDriveTier: string;
    quantumEntropy: number;
  };
}

interface RegionNodeProfile {
  alliance: DefenseAlliance;
  allianceName: string;
  accentColor: string;
  hullColor: string;
  marketIndex: string;
  marketIndexName: string;
  primarySymbol: string;
  anchors: [string, string];
  targetRegion: string;
  theme: string;
}

const REGION_PROFILES: Record<string, RegionNodeProfile> = {
  "TR-NORTH": {
    alliance: "NATO",
    allianceName: "Eurasia Sovereign Validator Group",
    accentColor: "#dc2626",
    hullColor: "#0a0a0f",
    marketIndex: "BIST 100",
    marketIndexName: "Borsa Istanbul National 100",
    primarySymbol: "ASELS.IS",
    anchors: ["Istanbul Primary", "Ankara Failover"],
    targetRegion: "Istanbul / Ankara",
    theme: "Eurasia Core Routing & Settlement",
  },
  "EU-CENTRAL": {
    alliance: "NATO",
    allianceName: "Continental Financial Validator Network",
    accentColor: "#4b5563",
    hullColor: "#111827",
    marketIndex: "DAX 40",
    marketIndexName: "Frankfurt Borse DAX Performance Index",
    primarySymbol: "SAP.DE",
    anchors: ["Frankfurt Primary", "Zurich Mirror"],
    targetRegion: "Frankfurt / Zurich",
    theme: "EU Clearing, Custody & Settlement",
  },
  "US-EAST": {
    alliance: "NATO",
    allianceName: "Americas Execution Validator Mesh",
    accentColor: "#1d4ed8",
    hullColor: "#0f172a",
    marketIndex: "NASDAQ 100",
    marketIndexName: "Nasdaq Composite Top 100",
    primarySymbol: "NVDA",
    anchors: ["NY4 Primary", "NY5 Failover"],
    targetRegion: "New York / New Jersey",
    theme: "Wall Street Ultra-Low-Latency Execution",
  },
  "APAC-SOUTH": {
    alliance: "QUAD_PACIFIC",
    allianceName: "Asia-Pacific Liquidity Gateway",
    accentColor: "#0284c7",
    hullColor: "#09090b",
    marketIndex: "SGX",
    marketIndexName: "Singapore Exchange Composite",
    primarySymbol: "D05.SI",
    anchors: ["Singapore Primary", "Tokyo Mirror"],
    targetRegion: "Singapore / Tokyo",
    theme: "APAC Liquidity Hub & Cross-Border Routing",
  },
  "GLOBAL-HUB": {
    alliance: "NATO",
    allianceName: "Decentralized Edge Validator Mesh",
    accentColor: "#059669",
    hullColor: "#022c22",
    marketIndex: "GLOBAL-IDX",
    marketIndexName: "Decentralized Edge Composite",
    primarySymbol: "GLOBAL",
    anchors: ["Edge Mesh Alpha", "Edge Mesh Beta"],
    targetRegion: "Distributed Edge",
    theme: "Globally Distributed Validator & Telemetry Mesh",
  },
};

function toCivilizationKey(code: string): string {
  return code.toLowerCase().replace(/-/g, "_");
}

function toShipId(code: string, role: "VALIDATOR" | "GATEWAY"): string {
  return `${code.replace(/-/g, "_")}_${role}`;
}

function buildValidatorNode(region: DePINRegion, profile: RegionNodeProfile): CivilizationalShip {
  return {
    id: toShipId(region.code, "VALIDATOR"),
    name: `${region.code} VALIDATOR NODE`,
    faction: "conservative",
    shipType: "citadel",
    alliance: profile.alliance,
    allianceName: profile.allianceName,
    civilization: `${region.name} Validator`,
    civilizationKey: toCivilizationKey(region.code),
    architecture: "Tier-III Datacenter Validator Rack",
    anchors: [...profile.anchors],
    theme: profile.theme,
    targetRegion: profile.targetRegion,
    primaryMission: `Validator consensus & settlement operations for ${region.code}`,
    terminalUrl: `/depin/${region.code.toLowerCase()}-validator.html`,
    hullColor: profile.hullColor,
    accentColor: profile.accentColor,
    marketIndex: profile.marketIndex,
    marketIndexName: profile.marketIndexName,
    primarySymbol: profile.primarySymbol,
    orbitalCoordinates: {
      lat: region.coordinates.lat,
      lon: region.coordinates.lon,
      altitudeKm: 418.0,
      speed: 0.0035,
    },
    telemetry: {
      reactorCore: `Edge Compute Cluster ${region.totalHashrateMhs.toLocaleString()} MH/s`,
      shieldStatus: 99.0,
      warpDriveTier: "Tier A",
      quantumEntropy: 0.0012,
    },
  };
}

function buildGatewayNode(region: DePINRegion, profile: RegionNodeProfile): CivilizationalShip {
  return {
    id: toShipId(region.code, "GATEWAY"),
    name: `${region.code} GATEWAY NODE`,
    faction: "liberal",
    shipType: "yacht",
    alliance: profile.alliance,
    allianceName: profile.allianceName,
    civilization: `${region.name} Gateway`,
    civilizationKey: toCivilizationKey(region.code),
    architecture: "Edge Gateway & Liquidity Router",
    anchors: [...profile.anchors],
    theme: `${profile.theme} — Public Liquidity Rail`,
    targetRegion: profile.targetRegion,
    primaryMission: `Client liquidity routing & telemetry fan-out for ${region.code}`,
    terminalUrl: `/depin/${region.code.toLowerCase()}-gateway.html`,
    hullColor: profile.hullColor,
    accentColor: profile.accentColor,
    marketIndex: profile.marketIndex,
    marketIndexName: profile.marketIndexName,
    primarySymbol: profile.primarySymbol,
    orbitalCoordinates: {
      lat: region.coordinates.lat,
      lon: region.coordinates.lon,
      altitudeKm: 426.0,
      speed: 0.0042,
    },
    telemetry: {
      reactorCore: `Edge Gateway ${Math.round(region.totalHashrateMhs * 0.35).toLocaleString()} MH/s`,
      shieldStatus: 96.5,
      warpDriveTier: "Tier B",
      quantumEntropy: 0.0032,
    },
  };
}

function buildFleet(): CivilizationalShip[] {
  const ships: CivilizationalShip[] = [];
  for (const region of listDePINRegions()) {
    const profile = REGION_PROFILES[region.code];
    if (!profile) continue;
    ships.push(buildValidatorNode(region, profile));
    ships.push(buildGatewayNode(region, profile));
  }
  return ships;
}

export const CIVILIZATIONAL_FLEET: CivilizationalShip[] = buildFleet();

export const CIVILIZATIONS_LIST = listDePINRegions().map((region) => ({
  key: toCivilizationKey(region.code),
  name: region.name,
  region: region.city,
  flag: "",
  defAlliance: REGION_PROFILES[region.code]?.alliance ?? "NATO",
}));

export const allFleet = CIVILIZATIONAL_FLEET;

export function getFleetStats() {
  const totalShips = CIVILIZATIONAL_FLEET.length;
  const liberalShips = CIVILIZATIONAL_FLEET.filter((s) => s.faction === "liberal").length;
  const conservativeShips = CIVILIZATIONAL_FLEET.filter((s) => s.faction === "conservative").length;
  const natoShips = CIVILIZATIONAL_FLEET.filter((s) => s.alliance === "NATO").length;
  const scoBricsShips = CIVILIZATIONAL_FLEET.filter((s) => s.alliance === "SCO_BRICS").length;
  const quadShips = CIVILIZATIONAL_FLEET.filter((s) => s.alliance === "QUAD_PACIFIC").length;
  const civilizationsCount = CIVILIZATIONS_LIST.length;

  return {
    totalShips,
    liberalShips,
    conservativeShips,
    civilizations: civilizationsCount,
    alliances: {
      nato: natoShips,
      scoBrics: scoBricsShips,
      quad: quadShips,
      gcc: CIVILIZATIONAL_FLEET.filter((s) => s.alliance === "GCC_ARAB").length,
      au: CIVILIZATIONAL_FLEET.filter((s) => s.alliance === "AU_AFRICA").length,
      latam: CIVILIZATIONAL_FLEET.filter((s) => s.alliance === "LATAM_MERCOSUR").length,
      asean: CIVILIZATIONAL_FLEET.filter((s) => s.alliance === "ASEAN_PACIFIC").length,
    },
  };
}
