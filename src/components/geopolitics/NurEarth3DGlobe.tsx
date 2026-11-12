"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import EagleCrest from "@/components/ui/EagleCrest";
import GoogleEarth3DMapLibre from "./GoogleEarth3DMapLibre";
import * as THREE from "three";
import { useIDEStore } from "@/stores/useIDEStore";

import {
  GLOBAL_STRATEGIC_CITIES,
  GLOBAL_MILITARY_BASES,
  SUBMARINE_FIBER_CABLES,
  STRATEGIC_PIPELINES,
  TECTONIC_BOUNDARIES,
  MAJOR_OCEAN_CURRENTS,
  GLOBAL_ATMOSPHERIC_EVENTS,
  ACTIVE_CONFLICT_THEATERS,
} from "@/lib/geo/orbitalData";
import { COMPREHENSIVE_COUNTRY_BORDERS } from "@/lib/geo/countryBorders";
import { UN_COUNTRY_DOSSIERS, UNCountryDossier } from "@/lib/geo/unCountryData";
import {
  LIVE_OSINT_DATABASE,
  LIVE_MILITARY_FLIGHT_TRACKS,
  LIVE_CYBER_ATTACK_STREAM,
  ACTIVE_CYBER_ATTACK_ARCS,
  ORBITAL_SATELLITE_FLEET,
  ACTIVE_136_MILITARY_UNITS,
  TACTICAL_FRONTLINES,
} from "@/lib/geo/orbitalIntelligenceFeeds";
import { createOceanSSTTexture, createWeatherRadarTexture, createTactical2DMapTexture } from "@/lib/geo/orbitalTextures";
import { fetchLiveISSPosition, generateISSOrbitTrack, ISSTelemetry } from "@/lib/geo/issTracker";

const orbitalAudio = {
  playTargetLock: () => {},
  playSatelliteScanChirp: () => {},
  playModeSwitch: () => {},
  playSacredHymnResonance: () => {},
  isMuted: false,
};

const createAtmosphericGlowMaterial = () =>
  new THREE.MeshBasicMaterial({
    color: 0x00d8ff,
    transparent: true,
    opacity: 0.12,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
  });

import {
  calculateAtmosphericWeather,
  SPACE_WEATHER_DATA,
  WeatherTelemetry,
} from "@/lib/geo/spaceWeather";
import {
  STRATEGIC_MINERAL_RESERVES,
  MineralDeposit,
} from "@/lib/geo/mineralResources";
import { SOVEREIGN_EXPLORATION_DEPOSITS } from "@/lib/geo/deepEarthExplorationEngine";
import { SOVEREIGN_INSTITUTIONAL_DOSSIERS } from "@/lib/geo/institutionalIntelligenceEngine";
import type { GeoFinancialSignal } from "@/lib/geo/geoFinancialBridge";
import { GLOBAL_BOURSES, GlobalBourse, GEOFINANCIAL_COMMODITY_SHOCKS } from "@/lib/geo/globalBourseData";
import { NUR_BROADCAST_STUDIOS } from "@/lib/geo/nurStudioLocations";
import {
  calculateGreatCircleDistanceKm,
  calculateAdaptiveFlightDuration,
  calculateApexAltitudeBoost,
  evaluateParabolicFlight,
  selectNextCinematicTarget,
  ParabolicFlightState,
  FlightTarget,
} from "@/lib/geo/cinematicFlight";
import { STRATEGIC_CHOKEPOINTS } from "@/lib/geo/maritime-ais";
import {
  SOVEREIGN_MARITIME_CHOKEPOINTS,
  COMMODITY_RESERVE_DEPOSITS,
  MINERAL_COLOR_MAP,
  buildSubsurfaceGeoJson,
} from "@/lib/verticals/sprint4Verticals";

export type SensorMode = "TRUE_COLOR" | "FLIR_THERMAL" | "CYBER_NIGHT" | "DEFCON_WAR_ROOM";
export type ViewportMode = "3D_GLOBE" | "GOOGLE_EARTH_3D" | "2D_TACTICAL_MAP" | "STARSHIP_BRIDGE";
export type CommandIntelligenceLayer = "PHYSICAL_DEFENSE" | "FINANCIAL_MATRIX" | "CYBER_WARFARE" | "SOVEREIGN_INSTITUTIONAL";

export interface GeoEntity {
  id: string;
  type: "FLIGHT" | "TANKER" | "HOTSPOT" | "CHOKEPOINT" | "FIBER" | "NUCLEAR" | "MILITARY" | "PIPELINE" | "SEISMIC" | "STORM" | "ISS" | "SATELLITE" | "ASTEROID" | "CITY" | "MILITARY_UNIT" | "MINERAL" | "COUNTRY" | "OSINT_EVENT" | "SIGINT_AIRCRAFT" | "BOURSE" | "STUDIO" | "CYBER_ATTACK";
  name: string;
  code: string;
  lat: number;
  lon: number;
  targetLat?: number;
  targetLon?: number;
  altitudeKm?: number;
  speed?: string;

  cargo?: string;
  cargoValueUSD?: string;
  origin?: string;
  destination?: string;
  riskScore?: number;
  riskLevel?: "CRITICAL" | "HIGH" | "ELEVATED" | "STABLE";
  details: string;
  correlatedAssets: string[];
  extraMeta?: Record<string, any>;
  countryCode?: string;
}

const NUCLEAR_SITES: GeoEntity[] = [
  {
    id: "nuc-1",
    type: "NUCLEAR",
    name: "Zaporizhzhia Nuclear Power Plant",
    code: "IAEA: ZNPP-01 • UKRAINE",
    lat: 47.51,
    lon: 34.58,
    riskScore: 98,
    riskLevel: "CRITICAL",
    details: "Europe's largest nuclear power plant (6x VVER-1000 reactors). Active IAEA conflict zone monitoring.",
    correlatedAssets: ["EUR/USD", "WHEAT=F", "ELECTRICITY_EU"],
    countryCode: "UKR",
  },
  {
    id: "nuc-2",
    type: "NUCLEAR",
    name: "Natanz Fuel Enrichment Plant",
    code: "IAEA: FEP-NATANZ • IRAN",
    lat: 33.72,
    lon: 51.73,
    riskScore: 96,
    riskLevel: "CRITICAL",
    details: "60% enriched uranium centrifuge cascade. Air defense perimeter and deep underground cascade halls.",
    correlatedAssets: ["BZ=F (Brent)", "GC=F (Gold)", "USO"],
    countryCode: "IRN",
  },
  {
    id: "nuc-3",
    type: "NUCLEAR",
    name: "Dimona Nuclear Research Center",
    code: "NEGEV-01 • ISRAEL",
    lat: 31.00,
    lon: 35.14,
    riskScore: 92,
    riskLevel: "CRITICAL",
    details: "Plutonium production reactor and hardened subterranean nuclear storage silos in the Negev desert.",
    correlatedAssets: ["ILS=X", "DEFENSE_ETF", "BRENT"],
    countryCode: "ISR",
  },
  {
    id: "nuc-4",
    type: "NUCLEAR",
    name: "Akkuyu Nuclear Power Plant",
    code: "AKKUYU-NPP • TURKEY",
    lat: 36.14,
    lon: 33.54,
    riskScore: 40,
    riskLevel: "STABLE",
    details: "4,800 MW capacity VVER-1200 reactors — Mediterranean nuclear baseload energy hub.",
    correlatedAssets: ["BIST100", "TRY=X", "AKSEN"],
    countryCode: "TUR",
  },
];

const LIVE_TANKERS: GeoEntity[] = [
  {
    id: "tk-1",
    type: "TANKER",
    name: "Front Altair (VLCC Supertanker)",
    code: "IMO: 9745124 • MARSHALL ISL",
    lat: 26.2,
    lon: 56.4,
    speed: "14.2 knots",
    cargo: "2,000,000 bbl Saudi Light Crude",
    cargoValueUSD: "$168,000,000",
    origin: "Ras Tanura (Saudi Arabia)",
    destination: "Ningbo-Zhoushan (China)",
    riskScore: 92,
    riskLevel: "CRITICAL",
    details: "Transiting Strait of Hormuz outbound under IRGC speed boat surveillance corridor.",
    correlatedAssets: ["BZ=F (Brent)", "CL=F (WTI)", "FRO"],
    countryCode: "SAU",
  },
  {
    id: "tk-2",
    type: "TANKER",
    name: "Advantage Sweet (Suezmax)",
    code: "IMO: 9587427 • MARSHALL ISL",
    lat: 12.8,
    lon: 43.3,
    speed: "12.8 knots",
    cargo: "1,000,000 bbl Kuwait Crude",
    cargoValueUSD: "$84,000,000",
    origin: "Mina Al Ahmadi (Kuwait)",
    destination: "Rotterdam (Netherlands)",
    riskScore: 95,
    riskLevel: "CRITICAL",
    details: "Transiting Bab el-Mandeb / Red Sea under Operation Prosperity Guardian naval escort.",
    correlatedAssets: ["BRENT", "MAERSK.DK", "ZIM"],
  },
  {
    id: "tk-3",
    type: "TANKER",
    name: "NUR Sovereign Trader (Aframax)",
    code: "IMO: 9812450 • LIBERIA",
    lat: 41.2,
    lon: 29.1,
    speed: "10.1 knots",
    cargo: "700,000 bbl Azeri Light Crude",
    cargoValueUSD: "$61,600,000",
    origin: "Ceyhan Terminal (Turkey)",
    destination: "Trieste (Italy)",
    riskScore: 35,
    riskLevel: "STABLE",
    details: "Bosphorus North Entrance transit under Turkish Coastal Safety pilotage.",
    correlatedAssets: ["BIST100", "PETKM", "TUPRS"],
    countryCode: "TUR",
  },
];

const parseHexColorNumber = (hex: string): number =>
  parseInt(hex.replace("#", ""), 16);

const resolveMineralHexNumber = (mineralOrDomain: string): number => {
  const key = mineralOrDomain.toUpperCase();
  if (key.includes("COPPER") || key.includes("CU")) return parseHexColorNumber(MINERAL_COLOR_MAP.COPPER);
  if (key.includes("COBALT") || key.includes("CO") || key.includes("DEEP_SEA")) return parseHexColorNumber(MINERAL_COLOR_MAP.COBALT);
  if (key.includes("RARE") || key.includes("NTE") || key.includes("REE") || key.includes("NDPR")) return parseHexColorNumber(MINERAL_COLOR_MAP.RARE_EARTHS);
  if (key.includes("OIL") || key.includes("LNG") || key.includes("PETROLEUM") || key.includes("GAS")) return parseHexColorNumber(MINERAL_COLOR_MAP.OIL_LNG);
  if (key.includes("LITHIUM") || key.includes("LI") || key.includes("BATTERY")) return parseHexColorNumber(MINERAL_COLOR_MAP.LITHIUM);
  return parseHexColorNumber(MINERAL_COLOR_MAP.GOLD);
};

// All 6 Sovereign Maritime Chokepoints from sprint4Verticals enriched with AIS risk telemetry
const CHOKEPOINTS: GeoEntity[] = SOVEREIGN_MARITIME_CHOKEPOINTS.map((cp, idx) => {
  const aisMatch = STRATEGIC_CHOKEPOINTS.find(
    (s) => s.id === cp.id || (cp.id === "turkish-straits" && s.id === "bosphorus")
  );
  const riskScore = Math.max(
    55,
    Math.min(99, Math.round(cp.congestionIndex * 0.55 + cp.warRiskPremiumBps * 0.55))
  );
  const riskLevel: GeoEntity["riskLevel"] =
    aisMatch?.currentRiskLevel === "BLOCKED" || riskScore >= 85
      ? "CRITICAL"
      : riskScore >= 65
        ? "ELEVATED"
        : "STABLE";
  return {
    id: `choke-${cp.id}`,
    type: "CHOKEPOINT",
    name: cp.name,
    code: `CHOKE-0${idx + 1} • WAR RISK: ${cp.warRiskPremiumBps}bps`,
    lat: cp.lat,
    lon: cp.lon,
    riskScore,
    riskLevel,
    details: aisMatch
      ? `${aisMatch.dailyCrudeThroughputMbpd}M bpd (${aisMatch.pctGlobalSeaborneOil}% seaborne) | Tankers: ${aisMatch.activeTankerCount} | ${aisMatch.lastIncidentReport}`
      : `Congestion Index: ${cp.congestionIndex}/100 | War-Risk Spread: ${cp.warRiskPremiumBps} bps | Sovereign maritime chokepoint telemetry.`,
    correlatedAssets: cp.proxyAssets,
    countryCode: cp.id === "turkish-straits" ? "TUR" : undefined,
  };
});

const LIVE_FLIGHTS: GeoEntity[] = [
  {
    id: "fl-1",
    type: "FLIGHT",
    name: "NUR Sovereign Trans-Atlantic",
    code: "NF-001 (LHR ➔ JFK)",
    lat: 51.5,
    lon: -0.12,
    targetLat: 40.71,
    targetLon: -74.0,
    altitudeKm: 11.5,
    speed: "Mach 0.85 (920 km/h)",
    origin: "London Heathrow (LHR)",
    destination: "New York (JFK)",
    details: "North Atlantic primary flight corridor. Corporate finance & diplomatic transit route.",
    correlatedAssets: ["BA", "DAL", "LHR=F"],
  },
  {
    id: "fl-2",
    type: "FLIGHT",
    name: "Pacific Tech Skyway Express",
    code: "TG-882 (HND ➔ SFO)",
    lat: 35.67,
    lon: 139.65,
    targetLat: 37.77,
    targetLon: -122.41,
    altitudeKm: 12.0,
    speed: "Mach 0.86 (940 km/h)",
    origin: "Tokyo Haneda (HND)",
    destination: "San Francisco (SFO)",
    details: "Asia–Silicon Valley semiconductor and high-tech cargo express.",
    correlatedAssets: ["NVDA", "TSM", "AAPL"],
  },
  {
    id: "fl-3",
    type: "FLIGHT",
    name: "Eurasia Silk Route Shuttle",
    code: "TK-009 (IST ➔ SIN)",
    lat: 41.0,
    lon: 28.97,
    targetLat: 1.35,
    targetLon: 103.81,
    altitudeKm: 11.8,
    speed: "Mach 0.84 (905 km/h)",
    origin: "Istanbul (IST)",
    destination: "Singapore Changi (SIN)",
    details: "Eurasia–Southeast Asia financial bridge route. Middle East airspace optimization.",
    correlatedAssets: ["THYAO", "SIA", "BIST100"],
    countryCode: "TUR",
  },
];

function latLonToVec3(lat: number, lon: number, radius = 1): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

export default function NurEarth3DGlobe() {
  const {
    focusedCoordinates,
    setFocusedCoordinates,
    openFloatingWindow,
    popoutToNativeWindow,
    setAutopilotPaused,
    activeGeoEvent,
    pauseThreeRender,
  } = useIDEStore();
  const pauseThreeRenderRef = useRef(pauseThreeRender);
  useEffect(() => {
    pauseThreeRenderRef.current = pauseThreeRender;
  }, [pauseThreeRender]);
  const mountRef = useRef<HTMLDivElement>(null);
  const [viewportMode, setViewportMode] = useState<ViewportMode>("3D_GLOBE");

  const [sensorMode, setSensorMode] = useState<SensorMode>("TRUE_COLOR");
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<GeoEntity | null>(null);
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>("TUR");
  const [selectedWeather, setSelectedWeather] = useState<WeatherTelemetry | null>(null);
  const [satTileUrl, setSatTileUrl] = useState<string | null>(null);
  const [isSatTileLoading, setIsSatTileLoading] = useState<boolean>(false);
  const [issTelemetry, setIssTelemetry] = useState<ISSTelemetry | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(autoRotate);
  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);
  const [zoom, setZoom] = useState(1.0);
  const rotationRef = useRef({ yaw: 0, pitch: 0.2 });
  const zoomRef = useRef(1.0);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const [showPlanetaryDefense, setShowPlanetaryDefense] = useState(false);
  const [showSpaceWeather, setShowSpaceWeather] = useState(false);
  const [showSacredTrinity, setShowSacredTrinity] = useState(false);
  const [showOSINTDrawer, setShowOSINTDrawer] = useState(false);
  const [osintFilter, setOsintFilter] = useState<"ALL" | "SIGINT" | "FIRMS" | "CYBER" | "NAVAL">("ALL");
  const [autonomousScannerActive, setAutonomousScannerActive] = useState(false);
  const [satelliteZoomLevel, setSatelliteZoomLevel] = useState<number>(13);
  const [satSpectralMode, setSatSpectralMode] = useState<"OPTICAL_RGB" | "SAR_RADAR" | "THERMAL_FIRMS">("OPTICAL_RGB");
  const [unitFilter, setUnitFilter] = useState<"ALL" | "ARMOR" | "AIRBORNE" | "DRONES" | "SPECIAL_FORCES">("ALL");
  const [activeOSINTTickerIndex, setActiveOSINTTickerIndex] = useState(0);

  // Layers
  const [activeLayers, setActiveLayers] = useState({
    borders: true,     // Layer 1: Country Borders + Cities
    oceanSST: true,    // Layer 2: Ocean Sea Surface Temp
    weather: true,     // Layer 3: Weather Radar & Typhoons
    conflicts: true,   // Layer 4: 136-Unit Battle Frontlines
    iss: true,         // Layer 5: ISS Live Tracker & Orbit
    wind: true,        // Layer 6: Wind / Jet Stream Particles
    military: true,    // Layer 7: Military Bases + Domes
    cables: true,      // Layer 8: Undersea Fiber Cables
    seismic: true,     // Layer 9: Tectonic Faults & Seismic
    energy: true,      // Layer 10: Oil & Gas Pipelines
    nuclear: true,     // Layer 11: Nuclear Facilities
    maritime: true,    // Layer 12: Tankers, Chokepoints, Flights
    satellites: true,  // Layer 13: Satellite Fleet & Starlink
    apophis: true,     // Layer 14: Apophis 2029 Planetary Defense
    minerals: true,    // Layer 15: Critical Minerals & Rare Earths
    osint: true,       // Layer 16: OSINT & SIGINT Feeds
    bourses: true,     // Layer 17: Global Stock Exchanges & Capital Anchors
    studios: true,     // Layer 18: NUR Virtual Broadcast Studios (17 Desks)
  });

  const [globeMasterMode, setGlobeMasterMode] = useState<"ALL" | "FINANCE" | "MEDIA_GEOPOLITICS">("ALL");

  const switchGlobeMasterMode = useCallback((mode: "ALL" | "FINANCE" | "MEDIA_GEOPOLITICS") => {
    setGlobeMasterMode(mode);
    orbitalAudio.playModeSwitch();
    if (mode === "FINANCE") {
      setActiveLayers((prev) => ({
        ...prev,
        bourses: true,
        energy: true,
        cables: true,
        minerals: true,
        borders: true,
        osint: true,
        studios: false,
        conflicts: false,
        military: false,
        nuclear: false,
      }));
    } else if (mode === "MEDIA_GEOPOLITICS") {
      setActiveLayers((prev) => ({
        ...prev,
        studios: true,
        conflicts: true,
        maritime: true,
        osint: true,
        military: true,
        borders: true,
        bourses: false,
        energy: false,
        minerals: false,
      }));
    } else {
      setActiveLayers((prev) => ({
        ...prev,
        borders: true,
        conflicts: true,
        military: true,
        bourses: true,
        studios: true,
        maritime: true,
        energy: true,
        cables: true,
        osint: true,
      }));
    }
  }, []);

  // Three.js Scene References (declared before layer sync effect)
  const threeRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    earth: THREE.Mesh;
    atmosphereMesh: THREE.Mesh;
    clouds: THREE.Mesh;
    cloudsOuter: THREE.Mesh;
    nightMesh: THREE.Mesh;
    bordersGroup: THREE.Group;
    militaryGroup: THREE.Group;
    defenseDomesGroup: THREE.Group;
    cablesGroup: THREE.Group;
    pipelinesGroup: THREE.Group;
    seismicGroup: THREE.Group;
    conflictsGroup: THREE.Group;
    frontlinesGroup: THREE.Group;
    nuclearGroup: THREE.Group;
    maritimeGroup: THREE.Group;
    movingPlanesGroup: THREE.Group;
    issGroup: THREE.Group;
    satellitesGroup: THREE.Group;
    apophisGroup: THREE.Group;
    mineralsGroup: THREE.Group;
    osintGroup: THREE.Group;
    boursesGroup: THREE.Group;
    studiosGroup: THREE.Group;
  } | null>(null);

  const activeLayersRef = useRef(activeLayers);
  useEffect(() => {
    activeLayersRef.current = activeLayers;
    const refs = threeRef.current;
    if (!refs) return;
    refs.bordersGroup.visible = activeLayers.borders;
    refs.conflictsGroup.visible = activeLayers.conflicts;
    refs.frontlinesGroup.visible = activeLayers.conflicts;
    refs.issGroup.visible = activeLayers.iss;
    refs.clouds.visible = activeLayers.weather;
    refs.cloudsOuter.visible = activeLayers.weather || activeLayers.wind;
    refs.militaryGroup.visible = activeLayers.military;
    refs.defenseDomesGroup.visible = activeLayers.military;
    refs.cablesGroup.visible = activeLayers.cables;
    refs.seismicGroup.visible = activeLayers.seismic;
    refs.pipelinesGroup.visible = activeLayers.energy;
    refs.nuclearGroup.visible = activeLayers.nuclear;
    refs.maritimeGroup.visible = activeLayers.maritime;
    refs.movingPlanesGroup.visible = activeLayers.maritime;
    refs.satellitesGroup.visible = activeLayers.satellites;
    refs.apophisGroup.visible = activeLayers.apophis;
    refs.mineralsGroup.visible = activeLayers.minerals;
    refs.osintGroup.visible = activeLayers.osint;
    if (refs.boursesGroup) refs.boursesGroup.visible = activeLayers.bourses;
    if (refs.studiosGroup) refs.studiosGroup.visible = activeLayers.studios;
  }, [activeLayers]);

  const isDragging = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const animFrameRef = useRef<number>(0);
  const targetCamRef = useRef<{ yaw: number; pitch: number; zoom: number } | null>(null);
  const activeFlightRef = useRef<ParabolicFlightState | null>(null);
  const clickableObjects = useRef<THREE.Object3D[]>([]);

  // Filtered 136 Units
  const filteredUnits = useMemo(() => {
    if (unitFilter === "ALL") return ACTIVE_136_MILITARY_UNITS;
    if (unitFilter === "ARMOR") return ACTIVE_136_MILITARY_UNITS.filter((u) => u.unitType === "ARMOR" || u.unitType === "MECHANIZED");
    if (unitFilter === "AIRBORNE") return ACTIVE_136_MILITARY_UNITS.filter((u) => u.unitType === "AIRBORNE");
    if (unitFilter === "DRONES") return ACTIVE_136_MILITARY_UNITS.filter((u) => u.unitType === "DRONE_SWARM");
    if (unitFilter === "SPECIAL_FORCES") return ACTIVE_136_MILITARY_UNITS.filter((u) => u.unitType === "SPECIAL_FORCES");
    return ACTIVE_136_MILITARY_UNITS;
  }, [unitFilter]);

  // Combine all interactive entities
  const allInteractiveEntities = useMemo<GeoEntity[]>(() => {
    const list: GeoEntity[] = [
      ...NUCLEAR_SITES,
      ...LIVE_TANKERS,
      ...CHOKEPOINTS,
      ...LIVE_FLIGHTS,
    ];

    // Live OSINT Events
    LIVE_OSINT_DATABASE.forEach((ev: any) => {
      list.push({
        id: ev.id,
        type: "OSINT_EVENT",
        name: `📡 ${ev.headline}`,
        code: `${ev.source} • ${ev.classification}`,
        lat: ev.location?.lat ?? 0,
        lon: ev.location?.lon ?? 0,
        riskScore: ev.financialImpact?.immediateRiskLevel === "SEVERE" ? 98 : 85,
        riskLevel: ev.financialImpact?.immediateRiskLevel === "SEVERE" ? "CRITICAL" : "HIGH",
        details: `${ev.details} | Affected: ${(ev.financialImpact?.affectedSectors || []).join(", ")}`,
        correlatedAssets: (ev.financialImpact?.correlatedAssets || []).map((a: any) => `${a.ticker} (${a.expectedMove})`),
      });
    });

    // SIGINT Military Aircraft Tracks
    LIVE_MILITARY_FLIGHT_TRACKS.forEach((ac: any) => {
      list.push({
        id: `sigint-${ac.icao24}`,
        type: "SIGINT_AIRCRAFT",
        name: `🛩️ ${ac.callsign} (${ac.type})`,
        code: `${ac.operator} • SQUAWK: ${ac.squawk}`,
        lat: Number(ac.lat ?? 0),
        lon: Number(ac.lon ?? 0),
        altitudeKm: (Number(ac.altitudeMeters ?? 0)) / 1000,
        speed: `${ac.speedKnots} kts (Hdg: ${ac.heading}°)`,
        riskScore: ac.interceptRisk === "CRITICAL" ? 96 : 75,
        riskLevel: ac.interceptRisk === "CRITICAL" ? "CRITICAL" : "HIGH",
        details: `Theater: ${ac.theater} | Profile: ${ac.missionProfile} | Altitude: ${ac.altitudeMeters?.toLocaleString() ?? 0}m`,
        correlatedAssets: ["DEFENSE_ETF", "BRENT", "BDI"],
      });
    });

    // 136 Units
    ACTIVE_136_MILITARY_UNITS.forEach((u) => {
      list.push({
        id: u.id,
        type: "MILITARY_UNIT",
        name: `${u.icon} ${u.name}`,
        code: `${u.designation} • READINESS: ${u.combatReadinessPct}%`,
        lat: u.lat,
        lon: u.lon,
        riskScore: u.combatReadinessPct < 75 ? 95 : 80,
        riskLevel: u.status === "ACTIVE_ENGAGED" ? "CRITICAL" : "HIGH",
        details: `${u.frontlineSector} | Cmdr: ${u.commander} | Personnel: ${u.personnelStrength.toLocaleString()} | Casualties: ${u.casualtyEstimate} | Equipment: ${u.equipment.join(", ")}`,
        correlatedAssets: u.correlatedAssets,
      });
    });

    // Conflict Theaters
    ACTIVE_CONFLICT_THEATERS.forEach((c) => {
      list.push({
        id: c.id,
        type: "HOTSPOT",
        name: c.name,
        code: `⚔️ THEATER: ${c.theater} • ${c.activeUnitsCount} UNITS`,
        lat: c.lat,
        lon: c.lon,
        riskScore: c.threatLevel === "EXTREME" ? 99 : 85,
        riskLevel: c.threatLevel === "EXTREME" ? "CRITICAL" : "HIGH",
        details: `${c.region} | Belligerents: ${c.belligerents.join(" vs ")} | Est. Fatalities: ${c.fatalityEstimate.toLocaleString()} | Status: ${c.tacticalStatus}`,
        correlatedAssets: c.correlatedAssets,
      });
    });

    // Critical Minerals & Global Exploration Concessions (€27,000/Mo Tier)
    COMMODITY_RESERVE_DEPOSITS.forEach((dep) => {
      list.push({
        id: `subsurface-${dep.id}`,
        type: "MINERAL",
        name: `💎 ${dep.siteName} (${dep.mineral})`,
        code: `AGENCY: ${dep.sourceAgency} • COLOR: ${dep.colorHex}`,
        lat: dep.lat,
        lon: dep.lon,
        riskScore: dep.mineral === "OIL_LNG" || dep.mineral === "RARE_EARTHS" ? 88 : 72,
        riskLevel: dep.mineral === "OIL_LNG" || dep.mineral === "RARE_EARTHS" ? "HIGH" : "STABLE",
        details: `Subsurface Deposit (${dep.country}) | Mineral: ${dep.mineral} | Source: ${dep.sourceAgency}`,
        correlatedAssets: dep.proxyTickers,
      });
    });

    STRATEGIC_MINERAL_RESERVES.forEach((m) => {
      list.push({
        id: m.id,
        type: "MINERAL",
        name: `💎 ${m.name} (${m.element})`,
        code: `RESERVE: ${m.estimatedReserveTons} • SHARE: ${m.globalSharePct}%`,
        lat: m.lat,
        lon: m.lon,
        riskScore: m.geopoliticalRisk === "HIGH_CONFLICT" ? 92 : 45,
        riskLevel: m.geopoliticalRisk === "HIGH_CONFLICT" ? "CRITICAL" : "STABLE",
        details: `${m.details} | Country: ${m.country} | Global Share: ${m.globalSharePct}% | Strategic Rank: ${m.strategicImportance}`,
        correlatedAssets: [`${m.element}_FUTURES`, "MINING_ETF"],
      });
    });

    // Deep Earth Petro-Hydrocarbon & PhD Exploration Concessions
    SOVEREIGN_EXPLORATION_DEPOSITS.forEach((d) => {
      list.push({
        id: `concession-${d.id}`,
        type: "MINERAL",
        name: `💎 ${d.name} [${d.domain}]`,
        code: `VALUATION: ${d.estimatedInSituValueUSD} • OPERATOR: ${d.currentOperator.split(" ")[0]}`,
        lat: d.coordinates[0],
        lon: d.coordinates[1],
        riskScore: d.drillingReadinessScore,
        riskLevel: d.licenseStatus === "STRATEGIC_DISPUTE" ? "CRITICAL" : "STABLE",
        details: `Model: ${d.geologicalModel} | Host: ${d.hostLithology} | Reserves: ${d.provenReserves} | Grade: ${d.grade} | NPV: $${d.commercialMetrics.npvBillionUSD}B | Capex: $${d.commercialMetrics.capexMillionUSD}M | Breakeven: ${d.commercialMetrics.breakevenCommodityPrice}`,
        correlatedAssets: [d.commodityType, ...d.primaryElements.map((e: any) => `${e}_SPOT`), "GLOBAL_MINING_MAJORS"],
      });
    });

    // Military Bases
    GLOBAL_MILITARY_BASES.forEach((mb) => {
      list.push({
        id: mb.id,
        type: "MILITARY",
        name: mb.name,
        code: `FACTION: ${mb.faction} • TYPE: ${mb.type}`,
        lat: mb.lat,
        lon: mb.lon,
        riskScore: mb.faction === "RUSSIA" || mb.faction === "CHINA" ? 88 : 45,
        riskLevel: mb.faction === "RUSSIA" ? "CRITICAL" : "ELEVATED",
        details: `${mb.strategicRole} | Radar Range: ${mb.radarRangeKm} km | Country: ${mb.country}`,
        correlatedAssets: ["DEFENSE_ETF", "LOCKHEED", "RAYTHEON"],
      });
    });

    // Energy Pipelines
    STRATEGIC_PIPELINES.forEach((pipe) => {
      const midCoord = pipe.coordinates[Math.floor(pipe.coordinates.length / 2)];
      list.push({
        id: pipe.id,
        type: "PIPELINE",
        name: pipe.name,
        code: `TYPE: ${pipe.type} • STATUS: ${pipe.status}`,
        lat: midCoord[0],
        lon: midCoord[1],
        riskScore: pipe.status === "RESTRICTED" ? 90 : 35,
        riskLevel: pipe.status === "RESTRICTED" ? "CRITICAL" : "STABLE",
        details: `Capacity: ${pipe.capacity} | Operator: ${pipe.operator} | Status: ${pipe.status}`,
        correlatedAssets: ["BRENT", "NATURAL_GAS", "ENERGY_SECTOR"],
      });
    });

    // Global Financial Bourses & Capital Anchors (20+ World Bourses)
    GLOBAL_BOURSES.forEach((b) => {
      list.push({
        id: b.id,
        type: "BOURSE",
        name: `${b.culturalIcon || "🏛️"} ${b.flag} ${b.name}`,
        code: `${b.shortCode} • MKT CAP: $${b.marketCapTrillionUSD}T • ${b.culturalEmblem || ""}`,
        lat: b.lat,
        lon: b.lng,
        riskScore: b.geopoliticalRiskSensitivity === "EXTREME" ? 90 : 45,
        riskLevel: b.geopoliticalRiskSensitivity === "EXTREME" ? "CRITICAL" : "STABLE",
        details: `Kültürel Simge: ${b.culturalIcon || "🏛️"} ${b.culturalEmblem || ""} | Rol: ${b.capitalRole || "Borsa"} | Ana Endeks: ${b.primaryIndex} (${b.indexValue}) | Politika Faizi: %${b.policyRatePercent} | 10Y Tahvil: %${b.yield10YPercent} | Para Birimi: ${b.currency} (${b.currencySymbol}) | Sektörler: ${b.keySectors.join(", ")}`,
        correlatedAssets: [b.currency, b.primaryIndex, "GC=F (Gold)", "BRENT"],
      });
    });

    // NUR Virtual Broadcast Studios (17 Multi-Lingual Desks)
    NUR_BROADCAST_STUDIOS.forEach((s) => {
      list.push({
        id: s.id,
        type: "STUDIO",
        name: `🎙️ ${s.flag} ${s.name}`,
        code: `NUR DESK • ${s.city.toUpperCase()} • ${s.culturalSymbol}`,
        lat: s.lat,
        lon: s.lon,
        riskScore: 20,
        riskLevel: "STABLE",
        details: `NUR Finans Küresel Canlı Yayın Stüdyosu | Dil: ${s.language} | Baş Spiker: ${s.currentAnchor} | Kültürel Simge: ${s.culturalSymbol} | Canlı Kuşak: ${s.dailyBroadcastWindow} | Bağlı Borsa: ${s.linkedBourseId} | ${s.description}`,
        correlatedAssets: [s.linkedBourseId, `${s.language} FX Desk`, "NUR TV Broadcast Feed"],
      });
    });

    // Cyber Warfare & State-Sponsored APT Vectors
    ACTIVE_CYBER_ATTACK_ARCS.forEach((c) => {
      list.push({
        id: c.id,
        type: "CYBER_ATTACK",
        name: `👾 ${c.aptActor} ➔ ${c.targetCity}`,
        code: `VECTOR: ${c.attackVector} • SECTOR: ${c.targetSector}`,
        lat: c.targetCoords[0],
        lon: c.targetCoords[1],
        targetLat: c.sourceCoords[0],
        targetLon: c.sourceCoords[1],
        riskScore: c.severity === "EXTREME" ? 99 : 85,
        riskLevel: c.severity === "EXTREME" ? "CRITICAL" : "HIGH",
        details: `${c.liveDescription} | MITRE Tactic: ${c.mitreTactic} | CVE: ${c.cveIdentifier || "N/A"} | Status: ${c.status}`,
        correlatedAssets: ["CYBER_SECURITY_INDEX", "TECH_SECTOR", "DEFENSE_ETF"],
      });
    });

    // Orbital Reconnaissance Satellites (Sentinel-1A SAR, WorldView-3, Suomi-NPP FIRMS, GÖKTÜRK-2, ICEYE)
    ORBITAL_SATELLITE_FLEET.forEach((sat) => {
      list.push({
        id: sat.id,
        type: "SATELLITE",
        name: `🛰️ ${sat.name}`,
        code: `${sat.code} • ${sat.resolutionGsd}`,
        lat: sat.lat,
        lon: sat.lon,
        altitudeKm: sat.altitudeKm,
        riskScore: 85,
        riskLevel: "HIGH",
        details: `Sensor: ${sat.sensorType} | Focus: ${sat.missionFocus} | Inclination: ${sat.inclinationDeg}°`,
        correlatedAssets: sat.correlatedAssets,
      });
    });

    // 7-Pillar Sovereign Institutional Suites ($8,500/Mo Tier)
    SOVEREIGN_INSTITUTIONAL_DOSSIERS.forEach((inst) => {
      list.push({
        id: `inst-${inst.countryCode}`,
        type: "COUNTRY",
        name: `${inst.flag} ${inst.countryName} (DEFCON-${inst.defconLevel})`,
        code: `SOVEREIGN MATRIX: ${inst.headOfState} • RISK: ${inst.compositeSovereignRiskScore}/100`,
        lat: inst.coordinates[0],
        lon: inst.coordinates[1],
        riskScore: inst.compositeSovereignRiskScore,
        riskLevel: inst.defconLevel === 1 ? "CRITICAL" : inst.defconLevel === 2 ? "HIGH" : "STABLE",
        details: `FX: $${inst.centralBank.fxReservesBillionUSD}B | Gold: ${inst.centralBank.goldHoldingsMetricTonnes}t | 5Y CDS: ${inst.centralBank.sovereignCDS5YSpreadBps}bps | Defense: $${inst.militaryDefense.defenseBudgetBillionUSD}B | BSL-4: ${inst.biosecurity.bsl4FacilitiesCount} | Cyber: ${inst.cyberWarfare.nationalCyberDefenseReadinessScore}/100 | Alignment: ${inst.electoral.geopoliticalAlignment}`,
        correlatedAssets: [inst.centralBank.centralBankName, "GC=F (Gold)", "BRENT", "SOVEREIGN_CDS"],
        countryCode: inst.countryCode,
      });
    });

    return list;
  }, []);


  // Cycle through live OSINT ticker & initialize default satellite target on load
  useEffect(() => {
    if (!selectedEntity && CHOKEPOINTS.length > 0) {
      const defaultTarget = CHOKEPOINTS[0];
      setSelectedEntity(defaultTarget);
      setSelectedWeather(calculateAtmosphericWeather(defaultTarget.lat, defaultTarget.lon));
      const latRad = (defaultTarget.lat * Math.PI) / 180;
      const n = Math.pow(2, 13);
      const x = Math.floor(((defaultTarget.lon + 180) / 360) * n);
      const y = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n);
      setSatTileUrl(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/13/${y}/${x}`);
      setIsSatTileLoading(true);
    }
    const timer = setInterval(() => {
      setActiveOSINTTickerIndex((prev) => (prev + 1) % Math.max(1, LIVE_OSINT_DATABASE.length));
    }, 22000);
    return () => clearInterval(timer);
  }, [selectedEntity]);

  // Update satellite image thumbnail
  const updateSatelliteTile = useCallback((lat: number, lon: number, zoomLevel = 13) => {
    const latRad = (lat * Math.PI) / 180;
    const n = Math.pow(2, zoomLevel);
    const x = Math.floor(((lon + 180) / 360) * n);
    const y = Math.floor(
      ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n
    );
    const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoomLevel}/${y}/${x}`;
    setIsSatTileLoading(true);
    setSatTileUrl(url);
  }, []);

  // Fly to Entity / Coordinates with Smooth Camera Interpolation
  const flyToEntity = useCallback(
    (entity: GeoEntity) => {
      setSelectedEntity(entity);
      if (entity.countryCode && UN_COUNTRY_DOSSIERS[entity.countryCode]) {
        setSelectedCountryCode(entity.countryCode);
      }
      orbitalAudio.playTargetLock();
      orbitalAudio.playSatelliteScanChirp();

      const weather = calculateAtmosphericWeather(entity.lat, entity.lon);
      setSelectedWeather(weather);
      updateSatelliteTile(entity.lat, entity.lon, satelliteZoomLevel);

      const phi = (90 - entity.lat) * (Math.PI / 180);
      const theta = (entity.lon + 180) * (Math.PI / 180);

      const targetYaw = -theta + Math.PI / 2;
      const targetPitch = Math.max(-0.8, Math.min(0.8, Math.PI / 2 - phi));
      const targetZoom = entity.type === "STUDIO" ? 2.85 : entity.type === "BOURSE" ? 2.65 : 2.2;

      // Current camera rotation and zoom
      const curYaw = rotationRef.current.yaw;
      const curPitch = rotationRef.current.pitch;
      const curZoom = zoomRef.current;

      // Shortest circular path for yaw
      let dYaw = (targetYaw - curYaw) % (Math.PI * 2);
      if (dYaw > Math.PI) dYaw -= Math.PI * 2;
      if (dYaw < -Math.PI) dYaw += Math.PI * 2;
      const adjustedTargetYaw = curYaw + dYaw;

      // Compute starting coordinates
      const curPhi = Math.PI / 2 - curPitch;
      const curLat = 90 - (curPhi * 180) / Math.PI;
      const curTheta = Math.PI / 2 - curYaw;
      const curLon = ((curTheta * 180) / Math.PI) - 180;

      const distKm = calculateGreatCircleDistanceKm(curLat, curLon, entity.lat, entity.lon);
      const durationMs = calculateAdaptiveFlightDuration(curLat, curLon, entity.lat, entity.lon);
      const apexZoomBoost = calculateApexAltitudeBoost(distKm);

      activeFlightRef.current = {
        startYaw: curYaw,
        startPitch: curPitch,
        startZoom: curZoom,
        targetYaw: adjustedTargetYaw,
        targetPitch,
        targetZoom,
        startTime: typeof performance !== "undefined" ? performance.now() : Date.now(),
        durationMs,
        apexZoomBoost,
      };

      targetCamRef.current = {
        yaw: adjustedTargetYaw,
        pitch: targetPitch,
        zoom: targetZoom,
      };
      setAutoRotate(false);
    },
    [updateSatelliteTile, satelliteZoomLevel]
  );

  // Select Country by Code
  const selectCountry = useCallback(
    (code: string) => {
      setSelectedCountryCode(code);
      const dossier = UN_COUNTRY_DOSSIERS[code];
      if (dossier) {
        orbitalAudio.playTargetLock();
        orbitalAudio.playSatelliteScanChirp();
        const weather = calculateAtmosphericWeather(dossier.lat, dossier.lon);
        setSelectedWeather(weather);
        updateSatelliteTile(dossier.lat, dossier.lon, satelliteZoomLevel);

        setSelectedEntity({
          id: `country-${code}`,
          type: "COUNTRY",
          name: dossier.name,
          code: `UN DOSSIER: ${dossier.officialName} • CAPITAL: ${dossier.capital}`,
          lat: dossier.lat,
          lon: dossier.lon,
          riskScore: dossier.defconRating === 1 ? 98 : dossier.defconRating === 2 ? 85 : 40,
          riskLevel: dossier.defconRating === 1 ? "CRITICAL" : dossier.defconRating === 2 ? "HIGH" : "STABLE",
          details: `${dossier.region} | UN Member since: ${dossier.unMemberSince} | Languages: ${dossier.languages.join(", ")} | Population: ${dossier.population} | GDP: ${dossier.gdpNominalUSD} | Defense: ${dossier.defenseReadiness.standingTroops} (${dossier.defenseReadiness.strategicAlliance})`,
          correlatedAssets: dossier.strategicAssets,
          countryCode: code,
        });

        const phi = (90 - dossier.lat) * (Math.PI / 180);
        const theta = (dossier.lon + 180) * (Math.PI / 180);

        const curYaw = rotationRef.current.yaw;
        const curPitch = rotationRef.current.pitch;
        const curZoom = zoomRef.current;
        let dYaw = (-theta + Math.PI / 2 - curYaw) % (Math.PI * 2);
        if (dYaw > Math.PI) dYaw -= Math.PI * 2;
        if (dYaw < -Math.PI) dYaw += Math.PI * 2;
        const adjustedTargetYaw = curYaw + dYaw;
        const targetPitch = Math.max(-0.8, Math.min(0.8, Math.PI / 2 - phi));
        const targetZoom = dossier.zoomLevel || 2.5;

        activeFlightRef.current = {
          startYaw: curYaw,
          startPitch: curPitch,
          startZoom: curZoom,
          targetYaw: adjustedTargetYaw,
          targetPitch,
          targetZoom,
          startTime: typeof performance !== "undefined" ? performance.now() : Date.now(),
          durationMs: 3800,
          apexZoomBoost: 0.6,
        };

        targetCamRef.current = {
          yaw: adjustedTargetYaw,
          pitch: targetPitch,
          zoom: targetZoom,
        };
        setAutoRotate(false);
      }
    },
    [updateSatelliteTile, satelliteZoomLevel]
  );

  // Autonomous Director & Hotspot Scanner (Smart Diverse Queue)
  useEffect(() => {
    if (!autonomousScannerActive) return;

    // Build rich, multi-thematic candidate targets
    const candidates: (FlightTarget & { rawEntity: GeoEntity })[] = allInteractiveEntities
      .filter((e) =>
        e.type === "BOURSE" ||
        e.type === "STUDIO" ||
        e.type === "CHOKEPOINT" ||
        e.type === "OSINT_EVENT" ||
        e.type === "NUCLEAR" ||
        e.riskLevel === "CRITICAL"
      )
      .map((e) => ({
        id: e.id,
        name: e.name,
        category: e.type,
        region: e.countryCode || (e.lat > 20 ? (e.lon > 60 ? "ASIA" : e.lon < -30 ? "AMERICAS" : "EUROPE") : "GLOBAL_SOUTH"),
        lat: e.lat,
        lon: e.lon,
        importanceScore: e.riskLevel === "CRITICAL" ? 95 : e.type === "STUDIO" ? 90 : e.type === "BOURSE" ? 85 : 70,
        rawEntity: e,
      }));

    if (candidates.length === 0) return;

    let lastTarget: (FlightTarget & { rawEntity: GeoEntity }) | null = null;
    const history: string[] = [];
    let isCancelled = false;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const scheduleNextFlight = () => {
      if (isCancelled) return;
      const next = selectNextCinematicTarget(candidates, lastTarget, history);
      if (next) {
        lastTarget = next;
        history.push(next.id);
        if (history.length > 20) history.shift();

        flyToEntity(next.rawEntity);

        const dwellMs = 11000;
        timerId = setTimeout(scheduleNextFlight, dwellMs + 4500);
      }
    };

    scheduleNextFlight();

    return () => {
      isCancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [autonomousScannerActive, allInteractiveEntities, flyToEntity]);

  const syncCameraToGeoSignal = useCallback(
    (signal: GeoFinancialSignal) => {
      setSelectedEntity({
        id: signal.id,
        type: signal.assetCategory === "CYBER" ? "CYBER_ATTACK" : "OSINT_EVENT",
        name: signal.title,
        code: `${signal.source} • ${signal.affectedBourse}`,
        lat: signal.lat,
        lon: signal.lon,
        riskScore: signal.severity,
        riskLevel: signal.severity >= 90 ? "CRITICAL" : "HIGH",
        details: signal.causalMechanism,
        correlatedAssets: signal.relatedTickers,
      });
      const phi = (90 - signal.lat) * (Math.PI / 180);
      const theta = (signal.lon + 180) * (Math.PI / 180);
      targetCamRef.current = {
        yaw: -theta + Math.PI / 2,
        pitch: Math.max(-0.8, Math.min(0.8, Math.PI / 2 - phi)),
        zoom: 2.35,
      };
      setAutoRotate(false);
      updateSatelliteTile(signal.lat, signal.lon, satelliteZoomLevel);
      setSelectedWeather(calculateAtmosphericWeather(signal.lat, signal.lon));
    },
    [updateSatelliteTile, satelliteZoomLevel]
  );

  // Sync Three.js camera smoothly when Auto-Director or category filter selects a GeoFinancialSignal
  useEffect(() => {
    if (!activeGeoEvent || pauseThreeRender) return;
    syncCameraToGeoSignal(activeGeoEvent);
  }, [activeGeoEvent, pauseThreeRender, syncCameraToGeoSignal]);

  // Teleport Camera when focusedCoordinates is set from other panels (e.g. Geophysics Concessions)
  useEffect(() => {
    if (focusedCoordinates) {
      const [lat, lon] = focusedCoordinates;
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lon + 180) * (Math.PI / 180);
      const targetYaw = -theta + Math.PI / 2;
      const targetPitch = Math.max(-0.8, Math.min(0.8, Math.PI / 2 - phi));

      targetCamRef.current = {
        yaw: targetYaw,
        pitch: targetPitch,
        zoom: 2.6,
      };
      setAutoRotate(false);
      orbitalAudio.playTargetLock();
      orbitalAudio.playSatelliteScanChirp();

      // Find matching entity or concession if available
      const matchingEntity = allInteractiveEntities.find(
        (e) => Math.abs(e.lat - lat) < 0.8 && Math.abs(e.lon - lon) < 0.8
      );
      if (matchingEntity) {
        setSelectedEntity(matchingEntity);
        if (matchingEntity.countryCode && UN_COUNTRY_DOSSIERS[matchingEntity.countryCode]) {
          setSelectedCountryCode(matchingEntity.countryCode);
        }
      }

      const weather = calculateAtmosphericWeather(lat, lon);
      setSelectedWeather(weather);
      updateSatelliteTile(lat, lon, satelliteZoomLevel);

      // Reset coordinates so it can be re-triggered
      setFocusedCoordinates(null);
    }
  }, [focusedCoordinates, allInteractiveEntities, updateSatelliteTile, satelliteZoomLevel, setFocusedCoordinates]);

  // Initial Setup: Three.js Scene Setup & Geometry Assembly
  useEffect(() => {
    if (viewportMode === "2D_TACTICAL_MAP" || viewportMode === "GOOGLE_EARTH_3D") return;
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth || 800;
    const height = mount.clientHeight || 600;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    mount.appendChild(renderer.domElement);

    // Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 3.2);

    // Deep Space Starfield
    const starGeo = new THREE.BufferGeometry();
    const starCount = 3500;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      const r = 80 + Math.random() * 120;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      starPos[i] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPos[i + 2] = r * Math.cos(phi);
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.8, transparent: true, opacity: 0.85 });
    scene.add(new THREE.Points(starGeo, starMat));

    // High-Resolution Tactical 2D Map on 3D Earth Sphere
    const tactical2D = createTactical2DMapTexture(COMPREHENSIVE_COUNTRY_BORDERS);

    const earthGeo = new THREE.SphereGeometry(1, 64, 64);
    const earthMat = new THREE.MeshStandardMaterial({
      map: tactical2D.texture,
      emissiveMap: tactical2D.texture,
      emissive: new THREE.Color(0x001a33),
      roughness: 0.45,
      metalness: 0.25,
    });
    const earth = new THREE.Mesh(earthGeo, earthMat);
    scene.add(earth);

    // Atmosphere Glow Layer
    const atmoGeo = new THREE.SphereGeometry(1.025, 64, 64);
    const atmoMat = createAtmosphericGlowMaterial();
    const atmosphereMesh = new THREE.Mesh(atmoGeo, atmoMat);
    scene.add(atmosphereMesh);

    // Cloud Layer
    const cloudGeo = new THREE.SphereGeometry(1.015, 64, 64);
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
    });
    const clouds = new THREE.Mesh(cloudGeo, cloudMat);
    scene.add(clouds);

    const cloudsOuter = new THREE.Mesh(cloudGeo.clone(), cloudMat.clone());
    scene.add(cloudsOuter);

    const nightMesh = new THREE.Mesh(earthGeo.clone(), new THREE.MeshBasicMaterial({ color: 0x001122, transparent: true, opacity: 0.3 }));

    // Group Layers
    const bordersGroup = new THREE.Group();
    const militaryGroup = new THREE.Group();
    const defenseDomesGroup = new THREE.Group();
    const cablesGroup = new THREE.Group();
    const pipelinesGroup = new THREE.Group();
    const seismicGroup = new THREE.Group();
    const conflictsGroup = new THREE.Group();
    const frontlinesGroup = new THREE.Group();
    const nuclearGroup = new THREE.Group();
    const maritimeGroup = new THREE.Group();
    const movingPlanesGroup = new THREE.Group();
    const issGroup = new THREE.Group();
    const satellitesGroup = new THREE.Group();
    const apophisGroup = new THREE.Group();
    const mineralsGroup = new THREE.Group();
    const osintGroup = new THREE.Group();
    const boursesGroup = new THREE.Group();
    const studiosGroup = new THREE.Group();

    scene.add(
      bordersGroup,
      militaryGroup,
      defenseDomesGroup,
      cablesGroup,
      pipelinesGroup,
      seismicGroup,
      conflictsGroup,
      frontlinesGroup,
      nuclearGroup,
      maritimeGroup,
      movingPlanesGroup,
      issGroup,
      satellitesGroup,
      apophisGroup,
      mineralsGroup,
      osintGroup,
      boursesGroup,
      studiosGroup
    );

    // Render Country Borders & Coasts with Distinct Physical Palette
    COMPREHENSIVE_COUNTRY_BORDERS.forEach((poly) => {
      const points: THREE.Vector3[] = [];
      poly.points.forEach((pt) => {
        points.push(latLonToVec3(pt[0], pt[1], 1.002));
      });
      const geo = new THREE.BufferGeometry().setFromPoints(points);
      const mat = new THREE.LineBasicMaterial({
        color: poly.colorNumeric || 0x00eeff,
        transparent: true,
        opacity: 0.85,
        linewidth: 2,
      });
      const line = new THREE.Line(geo, mat);
      bordersGroup.add(line);
    });

    // 136 Tactical Combat Units
    const clickableList: THREE.Object3D[] = [];
    ACTIVE_136_MILITARY_UNITS.forEach((unit) => {
      const pos = latLonToVec3(unit.lat, unit.lon, 1.006);
      const markerGeo = new THREE.SphereGeometry(0.012, 12, 12);
      const isBlueFaction = unit.faction === "US_COALITION" || unit.faction === "UKRAINE" || unit.faction === "TAIWAN" || unit.faction === "ISRAEL";
      const isRedFaction = unit.faction === "RUSSIA" || unit.faction === "CHINA" || unit.faction === "HEZBOLLAH" || unit.faction === "HOUTHI";
      const markerMat = new THREE.MeshBasicMaterial({
        color: isBlueFaction ? 0x00e5ff : isRedFaction ? 0xff3355 : 0xffaa00,
      });
      const marker = new THREE.Mesh(markerGeo, markerMat);
      marker.position.copy(pos);
      marker.userData = {
        entityId: unit.id,
        isClickable: true,
        type: "MILITARY_UNIT",
      };
      conflictsGroup.add(marker);
      clickableList.push(marker);

      const ringGeo = new THREE.RingGeometry(0.014, 0.02, 16);
      const ringMat = new THREE.MeshBasicMaterial({
        color: isBlueFaction ? 0x00e5ff : 0xff3355,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(pos);
      ring.lookAt(0, 0, 0);
      conflictsGroup.add(ring);
    });

    // SIGINT Military Aircraft Tracks (Layer 16)
    LIVE_MILITARY_FLIGHT_TRACKS.forEach((ac: any) => {
      const pos = latLonToVec3(Number(ac.lat ?? 0), Number(ac.lon ?? 0), 1.035);
      const planeGeo = new THREE.ConeGeometry(0.016, 0.04, 4);
      const planeMat = new THREE.MeshBasicMaterial({ color: 0x00ff88 });
      const planeMesh = new THREE.Mesh(planeGeo, planeMat);
      planeMesh.position.copy(pos);
      planeMesh.lookAt(0, 0, 0);
      osintGroup.add(planeMesh);

      // Radar Coverage Cone
      const radarConeGeo = new THREE.RingGeometry(0.02, 0.05, 16);
      const radarConeMat = new THREE.MeshBasicMaterial({
        color: 0x00ff88,
        transparent: true,
        opacity: 0.25,
        side: THREE.DoubleSide,
      });
      const radarMesh = new THREE.Mesh(radarConeGeo, radarConeMat);
      radarMesh.position.copy(pos);
      radarMesh.lookAt(0, 0, 0);
      osintGroup.add(radarMesh);
    });

    // NASA FIRMS Thermal Events
    LIVE_OSINT_DATABASE.filter((e: any) => e.category === "NASA_FIRMS_THERMAL").forEach((firm: any) => {
      const pos = latLonToVec3(Number(firm.location?.lat ?? 0), Number(firm.location?.lon ?? 0), 1.007);
      const fireGeo = new THREE.SphereGeometry(0.018, 8, 8);
      const fireMat = new THREE.MeshBasicMaterial({ color: 0xff3300 });
      const fireMesh = new THREE.Mesh(fireGeo, fireMat);
      fireMesh.position.copy(pos);
      osintGroup.add(fireMesh);
    });

    // Nuclear Silos
    NUCLEAR_SITES.forEach((nuc) => {
      const pos = latLonToVec3(nuc.lat, nuc.lon, 1.008);
      const nucGeo = new THREE.OctahedronGeometry(0.018);
      const nucMat = new THREE.MeshBasicMaterial({ color: 0xff0055 });
      const mesh = new THREE.Mesh(nucGeo, nucMat);
      mesh.position.copy(pos);
      mesh.userData = { entityId: nuc.id, isClickable: true, type: "NUCLEAR" };
      nuclearGroup.add(mesh);
      clickableList.push(mesh);
    });

    // Subsurface GeoJSON Deposits (6 Canonical Mineral Colors from MINERAL_COLOR_MAP)
    const subsurfaceGeo = buildSubsurfaceGeoJson();
    subsurfaceGeo.features.forEach((feat) => {
      const [lon, lat] = feat.geometry.coordinates;
      const pos = latLonToVec3(lat, lon, 1.008);
      const hexColor = parseHexColorNumber(feat.properties.colorHex);
      const geo = new THREE.OctahedronGeometry(0.017);
      const mat = new THREE.MeshBasicMaterial({ color: hexColor });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(pos);
      mesh.userData = {
        entityId: `subsurface-${feat.id}`,
        isClickable: true,
        type: "MINERAL",
      };
      mineralsGroup.add(mesh);
      clickableList.push(mesh);

      const haloGeo = new THREE.RingGeometry(0.02, 0.029, 20);
      const haloMat = new THREE.MeshBasicMaterial({
        color: hexColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.copy(pos);
      halo.lookAt(0, 0, 0);
      mineralsGroup.add(halo);
    });

    // Critical Mineral Deposits & Global Exploration Concessions
    STRATEGIC_MINERAL_RESERVES.forEach((min) => {
      const pos = latLonToVec3(min.lat, min.lon, 1.005);
      const minGeo = new THREE.DodecahedronGeometry(0.013);
      const minMat = new THREE.MeshBasicMaterial({ color: resolveMineralHexNumber(min.element) });
      const mesh = new THREE.Mesh(minGeo, minMat);
      mesh.position.copy(pos);
      mesh.userData = { entityId: min.id, isClickable: true, type: "MINERAL" };
      mineralsGroup.add(mesh);
      clickableList.push(mesh);
    });

    // Deep Earth Petro-Hydrocarbons & Mega-Mining Concessions
    SOVEREIGN_EXPLORATION_DEPOSITS.forEach((dep) => {
      const pos = latLonToVec3(dep.coordinates[0], dep.coordinates[1], 1.007);
      const colorHex = resolveMineralHexNumber(`${dep.domain} ${dep.commodityType}`);

      // 3D Diamond Concession Beacon
      const beaconGeo = new THREE.OctahedronGeometry(0.016);
      const beaconMat = new THREE.MeshBasicMaterial({ color: colorHex });
      const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
      beaconMesh.position.copy(pos);
      beaconMesh.userData = {
        entityId: `concession-${dep.id}`,
        isClickable: true,
        type: "MINERAL",
      };
      mineralsGroup.add(beaconMesh);
      clickableList.push(beaconMesh);

      // Concession boundary ring
      const ringGeo = new THREE.RingGeometry(0.018, 0.026, 16);
      const ringMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.5,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(pos);
      ring.lookAt(0, 0, 0);
      mineralsGroup.add(ring);
    });

    // Pipelines
    STRATEGIC_PIPELINES.forEach((pipe) => {
      const pipePoints = pipe.coordinates.map((c) => latLonToVec3(c[0], c[1], 1.003));
      const pipeGeo = new THREE.BufferGeometry().setFromPoints(pipePoints);
      const pipeMat = new THREE.LineBasicMaterial({
        color: pipe.type === "OIL" ? 0xff9900 : 0x00ffcc,
        linewidth: 2,
        transparent: true,
        opacity: 0.75,
      });
      pipelinesGroup.add(new THREE.Line(pipeGeo, pipeMat));
    });

    // Undersea Fiber Cables
    SUBMARINE_FIBER_CABLES.forEach((cab) => {
      const cabPoints = cab.coordinates.map((c) => latLonToVec3(c[0], c[1], 1.002));
      const cabGeo = new THREE.BufferGeometry().setFromPoints(cabPoints);
      const cabMat = new THREE.LineBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.65,
      });
      cablesGroup.add(new THREE.Line(cabGeo, cabMat));
    });

    // Tactical Frontlines
    TACTICAL_FRONTLINES.forEach((flot) => {
      const flotPoints = flot.points.map((pt) => latLonToVec3(pt[0], pt[1], 1.005));
      const flotGeo = new THREE.BufferGeometry().setFromPoints(flotPoints);
      const flotMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(flot.color),
        linewidth: 2,
      });
      frontlinesGroup.add(new THREE.Line(flotGeo, flotMat));
    });

    // Active Conflict Theaters (Pulsing Red Beacons)
    ACTIVE_CONFLICT_THEATERS.forEach((theater) => {
      const pos = latLonToVec3(theater.lat, theater.lon, 1.009);
      const thGeo = new THREE.SphereGeometry(0.016, 12, 12);
      const thMat = new THREE.MeshBasicMaterial({ color: 0xff2244 });
      const thMesh = new THREE.Mesh(thGeo, thMat);
      thMesh.position.copy(pos);
      thMesh.userData = { entityId: theater.id, isClickable: true, type: "HOTSPOT" };
      conflictsGroup.add(thMesh);
      clickableList.push(thMesh);
    });

    // Maritime Tankers & Chokepoints
    [...LIVE_TANKERS, ...CHOKEPOINTS].forEach((mEnt) => {
      const pos = latLonToVec3(mEnt.lat, mEnt.lon, 1.007);
      const mGeo = new THREE.BoxGeometry(0.016, 0.016, 0.016);
      const mMat = new THREE.MeshBasicMaterial({
        color: mEnt.type === "CHOKEPOINT" ? 0xf59e0b : 0x22d3ee,
      });
      const mMesh = new THREE.Mesh(mGeo, mMat);
      mMesh.position.copy(pos);
      mMesh.userData = { entityId: mEnt.id, isClickable: true, type: mEnt.type };
      maritimeGroup.add(mMesh);
      clickableList.push(mMesh);
    });

    // 3D Cyber Attack Quadratic Bezier Arcs
    ACTIVE_CYBER_ATTACK_ARCS.forEach((arc) => {
      const startVec = latLonToVec3(arc.sourceCoords[0], arc.sourceCoords[1], 1.006);
      const endVec = latLonToVec3(arc.targetCoords[0], arc.targetCoords[1], 1.006);
      const midVec = startVec.clone().add(endVec).multiplyScalar(0.5).normalize().multiplyScalar(1.32);
      const curve = new THREE.QuadraticBezierCurve3(startVec, midVec, endVec);
      const arcPoints = curve.getPoints(44);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPoints);
      const arcMat = new THREE.LineBasicMaterial({
        color: arc.severity === "EXTREME" ? 0xd946ef : 0x38bdf8,
        transparent: true,
        opacity: 0.85,
      });
      osintGroup.add(new THREE.Line(arcGeo, arcMat));

      const targetMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.014, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xd946ef })
      );
      targetMesh.position.copy(endVec);
      targetMesh.userData = { entityId: arc.id, isClickable: true, type: "CYBER_ATTACK" };
      osintGroup.add(targetMesh);
      clickableList.push(targetMesh);
    });

    // 3D Orbital Reconnaissance Satellites & Orbit Rings
    ORBITAL_SATELLITE_FLEET.forEach((sat, idx) => {
      const satRadius = 1.08 + idx * 0.012;
      const satPos = latLonToVec3(sat.lat, sat.lon, satRadius);
      const satGeo = new THREE.OctahedronGeometry(0.018);
      const satMat = new THREE.MeshBasicMaterial({ color: 0x00ffcc });
      const satMesh = new THREE.Mesh(satGeo, satMat);
      satMesh.position.copy(satPos);
      satMesh.userData = { entityId: sat.id, isClickable: true, type: "SATELLITE" };
      satellitesGroup.add(satMesh);
      clickableList.push(satMesh);

      // Orbital path ring
      const orbitCurve = new THREE.EllipseCurve(0, 0, satRadius, satRadius, 0, Math.PI * 2, false, 0);
      const orbitPts2D = orbitCurve.getPoints(64);
      const orbitPts3D = orbitPts2D.map((p) => new THREE.Vector3(p.x, p.y * Math.sin(idx + 0.6), p.y * Math.cos(idx + 0.6)));
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPts3D);
      const orbitMat = new THREE.LineBasicMaterial({ color: 0x00ffcc, transparent: true, opacity: 0.25 });
      satellitesGroup.add(new THREE.Line(orbitGeo, orbitMat));
    });

    // 3D Global Stock Exchanges: Vertical glowing beacon pillars
    GLOBAL_BOURSES.forEach((b) => {
      const pos = latLonToVec3(b.lat, b.lng, 1.008);
      const pillarGeo = new THREE.CylinderGeometry(0.006, 0.009, 0.045, 8);
      pillarGeo.rotateX(Math.PI / 2);
      const pillarMat = new THREE.MeshBasicMaterial({
        color: b.geopoliticalRiskSensitivity === "EXTREME" ? 0xf59e0b : 0x10b981,
      });
      const pillarMesh = new THREE.Mesh(pillarGeo, pillarMat);
      pillarMesh.position.copy(pos);
      pillarMesh.lookAt(new THREE.Vector3(0, 0, 0));
      pillarMesh.userData = { entityId: b.id, isClickable: true, type: "BOURSE" };
      boursesGroup.add(pillarMesh);
      clickableList.push(pillarMesh);
    });

    // 3D NUR Broadcast Studios: Golden beacon spheres with halo rings
    NUR_BROADCAST_STUDIOS.forEach((s) => {
      const pos = latLonToVec3(s.lat, s.lon, 1.010);
      const studioGeo = new THREE.SphereGeometry(0.013, 12, 12);
      const studioMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
      const studioMesh = new THREE.Mesh(studioGeo, studioMat);
      studioMesh.position.copy(pos);
      studioMesh.userData = { entityId: s.id, isClickable: true, type: "STUDIO" };
      studiosGroup.add(studioMesh);
      clickableList.push(studioMesh);

      // Glowing golden halo ring around studio
      const ringGeo = new THREE.RingGeometry(0.016, 0.022, 16);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.75,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.copy(pos);
      ringMesh.lookAt(new THREE.Vector3(0, 0, 0));
      studiosGroup.add(ringMesh);
    });

    // Lighting
    const sunLight = new THREE.DirectionalLight(0xffffff, 2.2);
    sunLight.position.set(5, 3, 5);
    scene.add(sunLight);

    const ambientLight = new THREE.AmbientLight(0x112244, 1.5);
    scene.add(ambientLight);

    clickableObjects.current = clickableList;

    threeRef.current = {
      renderer,
      scene,
      camera,
      earth,
      atmosphereMesh,
      clouds,
      cloudsOuter,
      nightMesh,
      bordersGroup,
      militaryGroup,
      defenseDomesGroup,
      cablesGroup,
      pipelinesGroup,
      seismicGroup,
      conflictsGroup,
      frontlinesGroup,
      nuclearGroup,
      maritimeGroup,
      movingPlanesGroup,
      issGroup,
      satellitesGroup,
      apophisGroup,
      mineralsGroup,
      osintGroup,
      boursesGroup,
      studiosGroup,
    };

    const initialLayers = activeLayersRef.current;
    bordersGroup.visible = initialLayers.borders;
    conflictsGroup.visible = initialLayers.conflicts;
    frontlinesGroup.visible = initialLayers.conflicts;
    issGroup.visible = initialLayers.iss;
    clouds.visible = initialLayers.weather;
    cloudsOuter.visible = initialLayers.weather || initialLayers.wind;
    militaryGroup.visible = initialLayers.military;
    defenseDomesGroup.visible = initialLayers.military;
    boursesGroup.visible = initialLayers.bourses;
    studiosGroup.visible = initialLayers.studios;
    cablesGroup.visible = initialLayers.cables;
    seismicGroup.visible = initialLayers.seismic;
    pipelinesGroup.visible = initialLayers.energy;
    nuclearGroup.visible = initialLayers.nuclear;
    maritimeGroup.visible = initialLayers.maritime;
    movingPlanesGroup.visible = initialLayers.maritime;
    satellitesGroup.visible = initialLayers.satellites;
    apophisGroup.visible = initialLayers.apophis;
    mineralsGroup.visible = initialLayers.minerals;
    osintGroup.visible = initialLayers.osint;

    // Animation Loop (Delta-time normalized; reads/mutates refs with zero 60fps React setState spam)
    let radarPhase = 0;
    let lastFrameTime = typeof performance !== "undefined" ? performance.now() : Date.now();
    let isDisposed = false;

    const animate = () => {
      if (isDisposed || (typeof document !== "undefined" && document.visibilityState === "hidden")) {
        animFrameRef.current = 0;
        return;
      }
      animFrameRef.current = requestAnimationFrame(animate);
      const now = typeof performance !== "undefined" ? performance.now() : Date.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;
      if (pauseThreeRenderRef.current) return;

      const rot = rotationRef.current;
      let curZoom = zoomRef.current;

      if (activeFlightRef.current) {
        const state = evaluateParabolicFlight(activeFlightRef.current, now);
        rot.yaw = state.yaw;
        rot.pitch = state.pitch;
        curZoom = state.zoom;
        zoomRef.current = state.zoom;

        if (state.isComplete) {
          activeFlightRef.current = null;
          targetCamRef.current = null;
          setZoom(Number(curZoom.toFixed(2)));
        }
      } else if (targetCamRef.current) {
        const camLerp = 1 - Math.exp(-2.2 * dt);
        rot.yaw += (targetCamRef.current.yaw - rot.yaw) * camLerp;
        rot.pitch += (targetCamRef.current.pitch - rot.pitch) * camLerp;
        curZoom += (targetCamRef.current.zoom - curZoom) * camLerp;
        zoomRef.current = curZoom;

        if (
          Math.abs(targetCamRef.current.yaw - rot.yaw) < 0.001 &&
          Math.abs(targetCamRef.current.pitch - rot.pitch) < 0.001 &&
          Math.abs(targetCamRef.current.zoom - curZoom) < 0.001
        ) {
          targetCamRef.current = null;
          setZoom(Number(curZoom.toFixed(2)));
        }
      } else if (autoRotateRef.current && !isDragging.current) {
        // Calm, deliberate ~0.014 rad/sec (~6.5x slower at 60Hz, ~13x slower on 120Hz)
        rot.yaw += 0.014 * dt;
      }

      radarPhase += 0.25 * dt;

      // Update dynamic 2D radar scan sweep on the 3D spherical texture
      tactical2D.updateRadar(radarPhase);

      const surfaceGroups = [
        earth,
        atmosphereMesh,
        bordersGroup,
        militaryGroup,
        defenseDomesGroup,
        cablesGroup,
        pipelinesGroup,
        seismicGroup,
        conflictsGroup,
        frontlinesGroup,
        nuclearGroup,
        maritimeGroup,
        movingPlanesGroup,
        issGroup,
        apophisGroup,
        mineralsGroup,
        osintGroup,
        boursesGroup,
        studiosGroup,
      ];
      surfaceGroups.forEach((grp) => {
        grp.rotation.y = rot.yaw;
        grp.rotation.x = rot.pitch;
      });

      clouds.rotation.y = rot.yaw * 1.05;
      clouds.rotation.x = rot.pitch;
      cloudsOuter.rotation.y = rot.yaw * 1.08;
      cloudsOuter.rotation.x = rot.pitch;

      satellitesGroup.rotation.y = rot.yaw * 1.25;
      satellitesGroup.rotation.x = rot.pitch;

      // Camera distance by zoom
      camera.position.z = 3.2 / curZoom;

      renderer.render(scene, camera);
    };

    if (typeof document === "undefined" || document.visibilityState !== "hidden") {
      animate();
    }

    const handleResize = () => {
      if (!mount) return;
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const handleVisibilityChange = () => {
      if (isDisposed) return;
      if (document.visibilityState === "hidden") {
        if (animFrameRef.current) {
          cancelAnimationFrame(animFrameRef.current);
          animFrameRef.current = 0;
        }
      } else if (!animFrameRef.current) {
        animate();
      }
    };

    window.addEventListener("resize", handleResize);
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibilityChange);
    }

    return () => {
      isDisposed = true;
      window.removeEventListener("resize", handleResize);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = 0;
      }
      if (mount && renderer.domElement && renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry && typeof mesh.geometry.dispose === "function") {
          mesh.geometry.dispose();
        }
        const material = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
        if (!material) return;
        const disposeMaterial = (mat: THREE.Material) => {
          const textured = mat as THREE.MeshStandardMaterial;
          textured.map?.dispose();
          textured.emissiveMap?.dispose();
          textured.bumpMap?.dispose();
          textured.roughnessMap?.dispose();
          mat.dispose();
        };
        if (Array.isArray(material)) {
          material.forEach(disposeMaterial);
        } else {
          disposeMaterial(material);
        }
      });
      tactical2D?.texture?.dispose();
      renderer.dispose();
    };
  }, [viewportMode]);

  // Handle Drag / Pan / Click-Raycast on 3D Globe
  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    setAutoRotate(false);
    setAutopilotPaused(true);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - lastMousePos.current.x;
    const dy = e.clientY - lastMousePos.current.y;
    lastMousePos.current = { x: e.clientX, y: e.clientY };

    if (targetCamRef.current) targetCamRef.current = null;
    if (activeFlightRef.current) activeFlightRef.current = null;

    rotationRef.current = {
      yaw: rotationRef.current.yaw + dx * 0.005,
      pitch: Math.max(-1.2, Math.min(1.2, rotationRef.current.pitch + dy * 0.005)),
    };
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    const wasDragging = isDragging.current;
    isDragging.current = false;
    if (!wasDragging) return;

    const dragDist = Math.hypot(
      e.clientX - dragStartPos.current.x,
      e.clientY - dragStartPos.current.y
    );
    if (dragDist >= 6 || !threeRef.current || !mountRef.current) return;

    const rect = mountRef.current.getBoundingClientRect();
    const pointer = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(pointer, threeRef.current.camera);
    const visibleTargets = clickableObjects.current.filter((obj) => {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (!cur.visible) return false;
        cur = cur.parent;
      }
      return true;
    });
    const hits = raycaster.intersectObjects(visibleTargets, false);
    const entityId = hits[0]?.object?.userData?.entityId as string | undefined;
    if (entityId) {
      const targetEntity = allInteractiveEntities.find((ent) => ent.id === entityId);
      if (targetEntity) flyToEntity(targetEntity);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setAutopilotPaused(true);
    if (targetCamRef.current) targetCamRef.current = null;
    if (activeFlightRef.current) activeFlightRef.current = null;
    const delta = -e.deltaY * 0.0015;
    const nextZoom = Math.max(0.7, Math.min(5.5, zoomRef.current + delta));
    zoomRef.current = nextZoom;
    setZoom(Number(nextZoom.toFixed(2)));
  };

  const handleSensorModeChange = (mode: SensorMode) => {
    setSensorMode(mode);
    orbitalAudio.playModeSwitch();
  };

  const handleViewportChange = (mode: ViewportMode) => {
    setViewportMode(mode);
    orbitalAudio.playModeSwitch();
  };

  const toggleAudio = () => {
    setIsAudioMuted(!isAudioMuted);
    orbitalAudio.isMuted = !isAudioMuted;
  };

  const activeCountryDossier = UN_COUNTRY_DOSSIERS[selectedCountryCode] || UN_COUNTRY_DOSSIERS["TUR"];
  const currentTickerAlert: any = (LIVE_OSINT_DATABASE[activeOSINTTickerIndex] || LIVE_OSINT_DATABASE[0]) ?? null;

  return (
    <div
      className="flex flex-col h-full w-full overflow-hidden select-none relative font-sans"
      style={{ background: "var(--ag-bg)", color: "var(--ag-text)" }}
    >
      {/* ── TOP ORBITAL COMMAND HEADER ────────────────────────────────────────── */}
      <div
        className="px-4 py-2.5 border-b shrink-0 flex flex-col gap-2 z-20"
        style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <EagleCrest size={30} animate={true} />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold font-serif text-cyan-300 tracking-wider">
                  NUR EARTH 3D — SOVEREIGN ORBITAL INTELLIGENCE & CYBERSECURITY RADAR
                </span>
                <span className="text-[9px] px-2 py-0.5 rounded font-mono font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
                  LIVE OSINT / SIGINT / CYBERINT
                </span>
                <span className="text-[9px] px-2 py-0.5 rounded font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  nurfinans.com
                </span>
              </div>
              <p className="text-[10px] text-[var(--ag-muted)] font-mono mt-0.5 flex items-center gap-2">
                <span>Global Military Intelligence • NASA FIRMS Thermal • CISA Cyber Defense</span>
                <span className="text-amber-400 font-bold bg-amber-500/10 px-1.5 py-0.2 rounded border border-amber-500/30">
                  NUR-NODE • Admin Validated
                </span>
              </p>
            </div>
          </div>

          {/* Controls: Viewport (3D/2D/Bridge) + OSINT Stream + Sacred Trinity + Scanner + Audio */}
          <div className="flex items-center gap-2">
            {/* OSINT Stream Drawer Button */}
            <button
              onClick={() => {
                setShowOSINTDrawer(!showOSINTDrawer);
                orbitalAudio.playModeSwitch();
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded bg-red-950/60 border border-red-500/50 text-[10px] font-mono font-bold text-red-200 hover:bg-red-900/60 transition-all shadow-md"
            >
              <span className="w-2 h-2 rounded-full bg-red-400 animate-ping" />
              <span>LIVE OSINT ({LIVE_OSINT_DATABASE.length})</span>
            </button>


            {/* Viewport Toggles */}
            <div className="flex items-center p-0.5 rounded bg-cyan-950/60 border border-cyan-500/40 text-[10px] font-mono">
              <button
                onClick={() => handleViewportChange("GOOGLE_EARTH_3D")}
                className={`px-2.5 py-1 rounded transition-all ${
                  viewportMode === "GOOGLE_EARTH_3D" ? "bg-cyan-500 text-black font-bold shadow-md" : "text-cyan-300 hover:text-white"
                }`}
              >
                🛰️ GOOGLE EARTH 3D
              </button>
              <button
                onClick={() => handleViewportChange("3D_GLOBE")}
                className={`px-2.5 py-1 rounded transition-all ${
                  viewportMode === "3D_GLOBE" ? "bg-cyan-500 text-black font-bold shadow-md" : "text-cyan-300 hover:text-white"
                }`}
              >
                🌐 ORBITAL MESH
              </button>
              <button
                onClick={() => handleViewportChange("2D_TACTICAL_MAP")}
                className={`px-2.5 py-1 rounded transition-all ${
                  viewportMode === "2D_TACTICAL_MAP" ? "bg-cyan-500 text-black font-bold shadow-md" : "text-cyan-300 hover:text-white"
                }`}
              >
                🗺️ 2D WAR MAP
              </button>
              <button
                onClick={() => handleViewportChange("STARSHIP_BRIDGE")}
                className={`px-2.5 py-1 rounded transition-all ${
                  viewportMode === "STARSHIP_BRIDGE" ? "bg-amber-500 text-black font-bold shadow-md" : "text-amber-300 hover:text-white"
                }`}
              >
                🚀 STARSHIP COCKPIT
              </button>
            </div>

            {/* Satellite Constellation Button */}
            <button
              onClick={() => {
                setShowSacredTrinity(!showSacredTrinity);
                orbitalAudio.playSatelliteScanChirp();
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded bg-gradient-to-r from-cyan-500/20 via-emerald-500/20 to-amber-500/20 border border-cyan-400/50 text-[10px] font-mono font-bold text-cyan-200 hover:text-white transition-all shadow-md"
            >
              <span>🛰️ SATELLITE &amp; SAR FLEET ({ORBITAL_SATELLITE_FLEET.length})</span>
            </button>

            {/* Autonomous Scanner Toggle */}
            <button
              onClick={() => {
                setAutonomousScannerActive(!autonomousScannerActive);
                orbitalAudio.playSatelliteScanChirp();
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-mono font-bold border transition-all ${
                autonomousScannerActive
                  ? "bg-emerald-500/20 border-emerald-400 text-emerald-300 animate-pulse"
                  : "bg-black/60 border-white/10 text-slate-400 hover:text-white"
              }`}
            >
              <span>📡 {autonomousScannerActive ? "AUTONOMOUS RECON: ON" : "AUTO RECON"}</span>
            </button>

            {/* Dual Globe Master Mode Switcher (Finance vs Media/Geopolitics) */}
            <div className="flex items-center rounded border border-white/10 bg-black/60 p-0.5 text-[10px] font-mono">
              <button
                onClick={() => switchGlobeMasterMode("ALL")}
                className={`px-2 py-0.5 rounded transition ${
                  globeMasterMode === "ALL"
                    ? "bg-cyan-500/30 text-cyan-200 border border-cyan-400 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                ALL
              </button>
              <button
                onClick={() => switchGlobeMasterMode("FINANCE")}
                title="Finance Mode: Bourses, 10Y Yields, Undersea Cables, Energy Corridors"
                className={`px-2 py-0.5 rounded transition flex items-center gap-1 ${
                  globeMasterMode === "FINANCE"
                    ? "bg-emerald-500/30 text-emerald-200 border border-emerald-400 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <span>🏛️</span>
                <span>FINANCE</span>
              </button>
              <button
                onClick={() => switchGlobeMasterMode("MEDIA_GEOPOLITICS")}
                title="Media & Geopolitics Mode: 17 Broadcast Studios, Maritime Chokepoints, Conflicts"
                className={`px-2 py-0.5 rounded transition flex items-center gap-1 ${
                  globeMasterMode === "MEDIA_GEOPOLITICS"
                    ? "bg-amber-500/30 text-amber-200 border border-amber-400 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <span>🎙️</span>
                <span>MEDIA / GEO</span>
              </button>
            </div>

            {/* Detach / Floating Window Button */}
            <button
              onClick={() => openFloatingWindow("geopolitics", "🌐 Nur Earth 3D & Planetary Recon")}
              title="Detach 3D Globe into a Movable, Resizable & Maximizable Floating Window"
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-cyan-500/20 hover:bg-cyan-500/40 border border-cyan-400 text-[10px] font-mono font-bold text-cyan-200 transition-all shadow-md"
            >
              <span>⤢</span>
              <span>DETACH WINDOW</span>
            </button>

            {/* Native Popout Dual-Screen Window */}
            <button
              onClick={() => popoutToNativeWindow("geopolitics")}
              title="Pop out 3D Globe to Dedicated Multi-Monitor Native Window"
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-white/5 hover:bg-white/15 border border-white/10 text-[10px] font-mono font-bold text-slate-300 hover:text-white transition-all"
            >
              <span>↗</span>
              <span>DUAL-SCREEN</span>
            </button>

            {/* Audio Toggle */}
            <button
              onClick={toggleAudio}
              className={`p-1.5 rounded border text-xs font-mono transition-all ${
                !isAudioMuted ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-300" : "bg-black/60 border-white/10 text-slate-500"
              }`}
            >
              {!isAudioMuted ? "🔊 ON" : "🔇 MUTED"}
            </button>
          </div>
        </div>


        {/* Live Real-Time OSINT Alert Ticker Bar */}
        {currentTickerAlert?.headline && (
        <div className="flex items-center justify-between px-3 py-1 bg-black/70 border-y border-red-500/30 text-[9px] font-mono">
          <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
            <span className="px-1.5 py-0.5 rounded bg-red-500 text-black font-bold shrink-0">
              🔴 LIVE OSINT WIRE
            </span>
            <span className="text-slate-400 shrink-0">[{currentTickerAlert.source}]</span>
            <span className="text-white font-bold truncate">{currentTickerAlert.headline}</span>
            <span className="text-amber-300 shrink-0">
              Market Impact: {currentTickerAlert.financialImpact?.correlatedAssets?.map((a: any) => `${a.ticker} ${a.expectedMove}`).join(", ")}
            </span>
          </div>
          <button
            onClick={() => {
              const ent = allInteractiveEntities.find((e) => e.id === currentTickerAlert.id);
              if (ent) flyToEntity(ent);
            }}
            className="px-2 py-0.5 rounded bg-red-500/20 border border-red-400 text-red-300 hover:text-white shrink-0 ml-2 font-bold"
          >
            TARGET IN 3D ➔
          </button>
        </div>
        )}

        {/* 16 Layer Toggle Grid */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {[
            { id: "osint", label: "🔴 Live OSINT/SIGINT", count: LIVE_OSINT_DATABASE.length + LIVE_MILITARY_FLIGHT_TRACKS.length, active: activeLayers.osint },
            { id: "conflicts", label: "⚔️ 136 Units (ORBAT)", count: 136, active: activeLayers.conflicts },
            { id: "weather", label: "🌩️ Weather Radar", count: "dBZ", active: activeLayers.weather },
            { id: "minerals", label: "💎 Lithium & REE", count: COMMODITY_RESERVE_DEPOSITS.length + STRATEGIC_MINERAL_RESERVES.length, active: activeLayers.minerals },
            { id: "oceanSST", label: "🌡️ Ocean SST Heat", count: "Temp", active: activeLayers.oceanSST },
            { id: "borders", label: "🗺️ UN Borders", count: 195, active: activeLayers.borders },
            { id: "military", label: "🏗️ Military Bases", count: GLOBAL_MILITARY_BASES.length, active: activeLayers.military },
            { id: "iss", label: "🛸 ISS Orbit", count: "LEO", active: activeLayers.iss },
            { id: "satellites", label: "🛰️ Starlink & GPS", count: ORBITAL_SATELLITE_FLEET.length + 12, active: activeLayers.satellites },
            { id: "apophis", label: "☄️ Apophis 2029", count: "31k km", active: activeLayers.apophis },
            { id: "wind", label: "🌬️ Jet Streams", count: "2.5k", active: activeLayers.wind },
            { id: "cables", label: "🔌 Subsea Cables", count: SUBMARINE_FIBER_CABLES.length, active: activeLayers.cables },
            { id: "seismic", label: "🌋 Tectonic Faults", count: TECTONIC_BOUNDARIES.length, active: activeLayers.seismic },
            { id: "energy", label: "🛢️ Oil & Gas Pipelines", count: STRATEGIC_PIPELINES.length, active: activeLayers.energy },
            { id: "nuclear", label: "☢️ Nuclear Facilities", count: NUCLEAR_SITES.length, active: activeLayers.nuclear },
            { id: "maritime", label: "🚢 Tankers & Chokepoints", count: CHOKEPOINTS.length + LIVE_TANKERS.length + LIVE_FLIGHTS.length, active: activeLayers.maritime },
            { id: "bourses", label: "🏛️ Global Bourses", count: GLOBAL_BOURSES.length, active: activeLayers.bourses },
            { id: "studios", label: "🎙️ NUR Studios", count: NUR_BROADCAST_STUDIOS.length, active: activeLayers.studios },
          ].map((layer) => (
            <button
              key={layer.id}
              onClick={() => {
                orbitalAudio.playModeSwitch();
                setActiveLayers((l) => ({ ...l, [layer.id]: !l[layer.id as keyof typeof l] }));
              }}
              className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold shrink-0 transition-all border ${
                layer.active
                  ? "bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-sm"
                  : "bg-black/50 border-white/10 text-slate-400 hover:text-white"
              }`}
            >
              {layer.label} <span className="opacity-70 text-[9px]">({layer.count})</span>
            </button>
          ))}

          {/* Quick Country Selector */}
          <div className="flex items-center gap-1 shrink-0 ml-2 border-l border-white/10 pl-2">
            <span className="text-[9px] font-mono text-slate-400">UN DOSSIER:</span>
            {Object.keys(UN_COUNTRY_DOSSIERS).map((cCode) => (
              <button
                key={cCode}
                onClick={() => selectCountry(cCode)}
                className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border transition-all ${
                  selectedCountryCode === cCode
                    ? "bg-amber-500 text-black border-amber-400 shadow-sm"
                    : "bg-black/40 border-white/10 text-slate-300 hover:text-white"
                }`}
              >
                {cCode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── VIEWPORT 1: 3D THREE.JS WEBGL GLOBE ───────────────────────────── */}
      {(viewportMode === "3D_GLOBE" || viewportMode === "STARSHIP_BRIDGE") && (
        <div
          className="flex-1 relative cursor-grab active:cursor-grabbing overflow-hidden"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={() => {
            isDragging.current = false;
          }}
          onWheel={handleWheel}
        >
          <div ref={mountRef} className="w-full h-full" />

          {/* Starship Cockpit Glass Canopy Frame Overlay */}
          {viewportMode === "STARSHIP_BRIDGE" && (
            <div className="absolute inset-0 pointer-events-none border-[16px] border-slate-950/90 shadow-[inset_0_0_80px_rgba(0,0,0,0.95)] flex flex-col justify-between p-6 z-10">
              <div className="flex justify-between items-center text-[10px] font-mono text-cyan-400 bg-black/60 px-4 py-2 rounded-xl border border-cyan-500/30 backdrop-blur-md">
                <span>🚀 SOVEREIGN STARSHIP BRIDGE CANOPY • REINFORCED QUANTUM GLASS</span>
                <span>EARTH ORBIT VELOCITY: 7.66 KM/S • ALTITUDE: 420 KM LEO</span>
                <span>ATTITUDE: STABILIZED • SHIELD: 100%</span>
              </div>
              <div className="flex justify-between items-end">
                <div className="p-3 rounded-xl bg-black/70 border border-white/10 text-[9px] font-mono text-slate-300 space-y-1">
                  <div className="text-amber-300 font-bold">LEFT VIEWPORT: DEEP SPACE NEBULA</div>
                  <div>Solar Radiation: Normal</div>
                  <div>Interstellar Guidance: Locked</div>
                </div>
                <div className="p-3 rounded-xl bg-black/70 border border-white/10 text-[9px] font-mono text-slate-300 space-y-1 text-right">
                  <div className="text-emerald-300 font-bold">RIGHT VIEWPORT: PLANETARY HORIZON</div>
                  <div>Atmospheric Limb: Glowing</div>
                  <div>Magnetic Field: 45 µT</div>
                </div>
              </div>
            </div>
          )}

          {/* Telemetry Pill */}
          <div className="absolute top-3 left-3 pointer-events-none text-[9px] font-mono text-slate-300 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/15 flex items-center gap-3 z-10">
            <span>🌐 Orbit: Drag & Click 3D Target</span>
            <span>•</span>
            <span>🔍 Zoom: {(zoom * 100).toFixed(0)}%</span>
            <span>•</span>
            <span className="text-cyan-400 font-bold">Global OSINT Feed Connected</span>
          </div>

          {/* Space Weather & Apophis Buttons */}
          <div className="absolute top-3 right-3 z-10 flex gap-2">
            <button
              onClick={() => {
                setShowSpaceWeather(!showSpaceWeather);
                orbitalAudio.playModeSwitch();
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-950/70 border border-amber-500/40 text-[10px] font-mono backdrop-blur-md hover:bg-amber-900/60 transition-all"
            >
              <span className="text-amber-300 font-bold">☀️ SPACE WEATHER (Kp {SPACE_WEATHER_DATA.kpIndex})</span>
            </button>
            <button
              onClick={() => {
                setShowPlanetaryDefense(!showPlanetaryDefense);
                orbitalAudio.playModeSwitch();
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-950/70 border border-red-500/40 text-[10px] font-mono backdrop-blur-md hover:bg-red-900/60 transition-all"
            >
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
              <span className="text-red-300 font-bold">☄️ APOPHIS 2029</span>
            </button>
          </div>
        </div>
      )}

      {/* ── VIEWPORT 2: 2D HIGH-RESOLUTION TACTICAL WAR MAP ───────────────── */}
      {viewportMode === "2D_TACTICAL_MAP" && (
        <div className="flex-1 relative overflow-hidden bg-[#050b14] flex flex-col">
          <div className="flex-1 relative overflow-auto p-4 flex items-center justify-center">
            <div className="relative w-full max-w-6xl aspect-[2/1] rounded-2xl border border-cyan-500/30 bg-[#071120] shadow-2xl overflow-hidden p-3">
              <div className="absolute inset-0 grid grid-cols-12 grid-rows-6 pointer-events-none opacity-20">
                {Array.from({ length: 72 }).map((_, i) => (
                  <div key={i} className="border-r border-b border-cyan-400" />
                ))}
              </div>

              {/* Frontlines on 2D Map */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
                {TACTICAL_FRONTLINES.map((flot: any) => {
                  const pathStr = (flot.points || [])
                    .map((p: any, idx: number) => {
                      const xPct = ((p[1] + 180) / 360) * 100;
                      const yPct = ((90 - p[0]) / 180) * 100;
                      return `${idx === 0 ? "M" : "L"} ${xPct}% ${yPct}%`;
                    })
                    .join(" ");
                  return (
                    <path
                      key={flot.id}
                      d={pathStr}
                      stroke={flot.color}
                      strokeWidth="2.5"
                      fill="none"
                      strokeDasharray="4 2"
                      opacity="0.85"
                    />
                  );
                })}
              </svg>

              {/* 136 Units Disposition Pins */}
              <div className="absolute inset-0 z-20">
                {filteredUnits.map((u) => {
                  const leftPct = ((u.lon + 180) / 360) * 100;
                  const topPct = ((90 - u.lat) / 180) * 100;
                  return (
                    <button
                      key={u.id}
                      onClick={() => {
                        const ent = allInteractiveEntities.find((e) => e.id === u.id);
                        if (ent) flyToEntity(ent);
                      }}
                      style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 group p-1"
                      title={`${u.name} - ${u.frontlineSector}`}
                    >
                      <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/80 border border-cyan-400/60 shadow-lg text-[9px] font-mono whitespace-nowrap hover:scale-125 transition-transform">
                        <span>{u.icon}</span>
                        <span className="text-cyan-300 font-bold">{u.designation.split(" ")[0]}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="absolute bottom-2 left-3 right-3 flex justify-between items-center text-[9px] font-mono text-slate-400 z-30 pointer-events-none">
                <span>EQUIRECTANGULAR TACTICAL RADAR • 136 COMBAT BRIGADES DEPLOYED</span>
                <span>SECTORS: UKRAINE EAST • LEVANT • RED SEA • TAIWAN STRAIT • SAHEL</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── VIEWPORT 3: PHOTOREALISTIC GOOGLE EARTH 3D + TERRAIN DEM ───────────────── */}
      {viewportMode === "GOOGLE_EARTH_3D" && (
        <div className="flex-1 relative overflow-hidden">
          <GoogleEarth3DMapLibre />
        </div>
      )}

      {/* ── OSINT & MILITARY INTELLIGENCE STREAM DRAWER ─────────────────────── */}
      {showOSINTDrawer && (
        <div className="absolute top-28 left-4 w-[420px] max-h-[75vh] rounded-2xl border border-red-500/60 bg-black/95 backdrop-blur-2xl p-4 shadow-2xl z-40 flex flex-col font-mono text-xs overflow-hidden">
          <div className="flex justify-between items-start border-b border-red-500/40 pb-2.5 shrink-0">
            <div>
              <div className="text-[9px] font-bold text-red-400 uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                <span>GLOBAL OPEN-SOURCE INTELLIGENCE FEED</span>
              </div>
              <h3 className="text-sm font-bold text-white mt-0.5">Tactical Military & Cyber Defense Wire</h3>
            </div>
            <button onClick={() => setShowOSINTDrawer(false)} className="text-slate-400 hover:text-white">✕</button>
          </div>

          {/* OSINT Category Filter */}
          <div className="flex gap-1 py-2 overflow-x-auto no-scrollbar shrink-0">
            {[
              { id: "ALL", label: "ALL INTELLIGENCE" },
              { id: "SIGINT", label: "🛩️ SIGINT AIR" },
              { id: "FIRMS", label: "🛰️ NASA FIRMS" },
              { id: "CYBER", label: "🛡️ CYBER THREATS" },
              { id: "NAVAL", label: "🚢 NAVAL AIS" },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setOsintFilter(f.id as any)}
                className={`px-2 py-0.5 rounded text-[9px] font-bold border transition-all ${
                  osintFilter === f.id
                    ? "bg-red-500 text-black border-red-400"
                    : "bg-black/60 border-white/10 text-slate-300 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* OSINT Alerts List */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {LIVE_OSINT_DATABASE.map((alert: any) => (
              <div
                key={alert.id}
                className="p-3 rounded-xl border border-white/10 bg-slate-950/80 hover:border-red-500/50 transition-all space-y-2 cursor-pointer"
                onClick={() => {
                  const ent = allInteractiveEntities.find((e) => e.id === alert.id);
                  if (ent) flyToEntity(ent);
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[8px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-300 font-bold border border-red-500/30">
                    {alert.classification}
                  </span>
                  <span className="text-[8px] text-slate-500">{alert.source}</span>
                </div>
                <div className="text-xs font-bold text-white leading-snug">{alert.headline}</div>
                <p className="text-[10px] text-slate-300 leading-relaxed">{alert.details}</p>
                <div className="pt-1 border-t border-white/5 space-y-1 text-[9px]">
                  <div className="text-slate-400">FINANCIAL CORRELATION & PRICING:</div>
                  <div className="flex flex-wrap gap-1">
                    {alert.financialImpact?.correlatedAssets?.map((ast: any, idx: number) => (
                      <span key={idx} className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30 font-bold">
                        {ast.ticker}: {ast.expectedMove}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}

            {/* Live Cyber Attacks */}
            <div className="pt-2 border-t border-red-500/30 space-y-2">
              <div className="text-[9px] font-bold text-purple-400 uppercase">🛡️ CISA / ZERO-DAY CYBER THREAT INTRUSIONS</div>
              {LIVE_CYBER_ATTACK_STREAM.map((cyb: any) => (
                <div key={cyb.id} className="p-2.5 rounded-lg bg-purple-950/20 border border-purple-500/30 space-y-1 text-[9px]">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-purple-300">{cyb.targetSector}</span>
                    <span className="text-red-400 font-bold">SEVERITY: {cyb.severityScore}/100</span>
                  </div>
                  <div className="text-slate-300">{cyb.details}</div>
                  <div className="text-slate-500">Vector: {cyb.attackVector} • Origin: {cyb.originCountry}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── SATELLITE & SAR RECONNAISSANCE CONSTELLATION MODAL ───────────── */}
      {showSacredTrinity && (
        <div className="absolute inset-0 bg-black/85 backdrop-blur-xl z-40 flex items-center justify-center p-6">
          <div className="max-w-5xl w-full rounded-2xl border border-cyan-500/50 bg-gradient-to-b from-slate-950 via-black to-slate-950 p-6 shadow-2xl space-y-5 font-mono text-xs">
            <div className="flex justify-between items-start border-b border-cyan-500/30 pb-3">
              <div className="flex items-center gap-3">
                <EagleCrest size={36} animate={true} />
                <div>
                  <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest">
                    SOVEREIGN ORBITAL RECONNAISSANCE &amp; MULTI-SPECTRAL SATELLITE CONSTELLATION
                  </div>
                  <h2 className="text-base font-bold font-serif text-white mt-0.5">
                    Live ESA Sentinel-2 Optical (10m GSD), Sentinel-1 SAR Radar &amp; NASA VIIRS Thermal Fleet
                  </h2>
                </div>
              </div>
              <button
                onClick={() => setShowSacredTrinity(false)}
                className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-bold"
              >
                ✕ CLOSE
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {ORBITAL_SATELLITE_FLEET.map((sat) => (
                <div
                  key={sat.id}
                  className="p-3.5 rounded-xl border border-cyan-500/30 bg-slate-950/90 space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-cyan-300">🛰️ {sat.name}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                        {sat.resolutionGsd}
                      </span>
                    </div>
                    <div className="text-[10px] text-amber-300">{sat.code}</div>
                    <div className="text-[10px] text-slate-300 leading-relaxed">{sat.sensorType}</div>
                    <div className="text-[10px] text-slate-400 leading-relaxed">{sat.missionFocus}</div>
                  </div>
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                    <span className="text-[9px] text-slate-400">
                      Sub-Point: {sat.lat.toFixed(2)}°N, {sat.lon.toFixed(2)}°E
                    </span>
                    <button
                      onClick={() => {
                        const ent = allInteractiveEntities.find((e) => e.id === sat.id);
                        if (ent) flyToEntity(ent);
                        setShowSacredTrinity(false);
                      }}
                      className="px-2.5 py-1 rounded bg-cyan-500 text-black font-bold text-[10px] hover:brightness-110"
                    >
                      LOCK &amp; VIEW FEED ➔
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── HIGH-RESOLUTION SATELLITE VIEWFINDER & UN INTELLIGENCE HUD ──────── */}
      {selectedEntity && (
        <div className="absolute bottom-3 right-3 w-96 max-h-[82vh] rounded-2xl border border-cyan-500/40 bg-black/95 backdrop-blur-2xl p-4 shadow-2xl flex flex-col justify-between overflow-y-auto z-30 font-mono text-[10px]">
          <div className="space-y-3">
            {/* Header with Target Reticle */}
            <div className="flex items-start justify-between border-b border-white/10 pb-2">
              <div>
                <div className="text-[9px] font-mono font-bold uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                  <span>SATELLITE RECON LOCK • {selectedEntity.type}</span>
                </div>
                <h3 className="text-xs font-bold text-white mt-0.5">{selectedEntity.name}</h3>
                <p className="text-[10px] text-amber-300">{selectedEntity.code}</p>
              </div>
              {selectedEntity.riskLevel && (
                <span
                  className={`text-[8px] px-2 py-0.5 rounded font-bold uppercase ${
                    selectedEntity.riskLevel === "CRITICAL"
                      ? "bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse"
                      : "bg-amber-500/20 text-amber-400 border border-amber-500/40"
                  }`}
                >
                  {selectedEntity.riskLevel}
                </span>
              )}
            </div>

            {/* Multi-Spectral Satellite Viewfinder with Targeting Reticle */}
            <div className="space-y-1.5 p-2 rounded-xl bg-slate-950 border border-cyan-500/30 relative">
              <div className="flex justify-between items-center text-[9px]">
                <span className="font-bold text-cyan-300 uppercase">📡 MULTI-SPECTRAL SATELLITE FEED</span>
                <div className="flex gap-1">
                  <span className="text-[8px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                    {satSpectralMode === "OPTICAL_RGB" ? "10m SENTINEL-2" : satSpectralMode === "SAR_RADAR" ? "5m C-BAND SAR" : "375m VIIRS IR"}
                  </span>
                  <span className="text-[8px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold">
                    ZOOM: {satelliteZoomLevel}x
                  </span>
                </div>
              </div>

              {/* Spectral Mode Selector (Optical RGB / Sentinel-1 SAR / NASA FIRMS Thermal IR) */}
              <div className="grid grid-cols-3 gap-1 py-0.5">
                {[
                  { id: "OPTICAL_RGB", label: "👁️ OPTICAL RGB" },
                  { id: "SAR_RADAR", label: "📡 SENTINEL SAR" },
                  { id: "THERMAL_FIRMS", label: "🔥 FIRMS THERMAL" },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setSatSpectralMode(m.id as any)}
                    className={`py-0.5 rounded text-[8px] font-bold border transition ${
                      satSpectralMode === m.id
                        ? "bg-cyan-500/30 border-cyan-400 text-cyan-200"
                        : "bg-black/60 border-white/10 text-slate-400 hover:text-white"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {satTileUrl ? (
                <div className="relative h-32 rounded-lg overflow-hidden border border-white/20 group bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={satTileUrl}
                    alt="Satellite Recon"
                    onLoad={() => setIsSatTileLoading(false)}
                    onError={() => setIsSatTileLoading(false)}
                    className={`w-full h-full object-cover transition-opacity duration-500 ${
                      isSatTileLoading ? "opacity-40" : "opacity-100"
                    }`}
                    style={{
                      filter:
                        satSpectralMode === "SAR_RADAR"
                          ? "grayscale(100%) contrast(185%) brightness(90%)"
                          : satSpectralMode === "THERMAL_FIRMS"
                          ? "sepia(100%) hue-rotate(-45deg) saturate(320%) contrast(150%)"
                          : "none",
                    }}
                  />
                  {isSatTileLoading && (
                    <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 border border-cyan-400/40 text-[8px] text-cyan-300 font-mono">
                      Uydu görüntüsü yükleniyor...
                    </div>
                  )}
                  {/* Optical Reticle Crosshairs */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-12 h-12 border border-cyan-400/80 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full" />
                    </div>
                    <div className="absolute w-full h-[1px] bg-cyan-400/30" />
                    <div className="absolute h-full w-[1px] bg-cyan-400/30" />
                  </div>
                  <div className="absolute bottom-1 left-2 right-2 flex justify-between text-[8px] text-white/90 bg-black/60 px-2 py-0.5 rounded">
                    <span>LAT: {selectedEntity.lat.toFixed(4)}° N</span>
                    <span>LON: {selectedEntity.lon.toFixed(4)}° E</span>
                    <span>AZ: 184°</span>
                  </div>
                </div>
              ) : (
                <div className="h-28 bg-slate-900 rounded flex items-center justify-center text-[9px] text-slate-500">
                  Acquiring orbital imagery feed...
                </div>
              )}

              {/* Optical Zoom Slider */}
              <div className="flex items-center gap-2 pt-1">
                <span className="text-[8px] text-slate-400">OPTICAL ZOOM:</span>
                <input
                  type="range"
                  min={8}
                  max={17}
                  value={satelliteZoomLevel}
                  onChange={(e) => {
                    const newZ = parseInt(e.target.value);
                    setSatelliteZoomLevel(newZ);
                    updateSatelliteTile(selectedEntity.lat, selectedEntity.lon, newZ);
                  }}
                  className="flex-1 accent-cyan-400 h-1"
                />
                <span className="text-[9px] font-bold text-cyan-300">{satelliteZoomLevel}x</span>
              </div>
            </div>

            {/* UN Geopolitical Dossier Panel (if Country attached) */}
            <div className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-500/30 space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="font-bold text-amber-300 uppercase text-[9px]">🏛️ UN GEOPOLITICAL DOSSIER</span>
                <span className="text-[8px] text-slate-400 font-bold">{activeCountryDossier.capital}</span>
              </div>
              <div className="grid grid-cols-2 gap-1 text-[9px]">
                <div className="p-1 rounded bg-black/40 border border-white/5">
                  <span className="text-slate-400">Languages:</span>
                  <div className="text-white font-bold truncate">{activeCountryDossier.languages.join(", ")}</div>
                </div>
                <div className="p-1 rounded bg-black/40 border border-white/5">
                  <span className="text-slate-400">Population:</span>
                  <div className="text-white font-bold">{activeCountryDossier.population}</div>
                </div>
                <div className="p-1 rounded bg-black/40 border border-white/5">
                  <span className="text-slate-400">GDP (Nominal):</span>
                  <div className="text-emerald-400 font-bold">{activeCountryDossier.gdpNominalUSD}</div>
                </div>
                <div className="p-1 rounded bg-black/40 border border-white/5">
                  <span className="text-slate-400">DEFCON Scale:</span>
                  <div className={`font-bold ${activeCountryDossier.defconRating <= 2 ? "text-red-400" : "text-amber-400"}`}>
                    DEFCON {activeCountryDossier.defconRating}
                  </div>
                </div>
                <div className="p-1 rounded bg-black/40 border border-white/5 col-span-2">
                  <span className="text-slate-400">Defense Force & Alliance:</span>
                  <div className="text-cyan-300 font-bold">
                    {activeCountryDossier.defenseReadiness.standingTroops} ({activeCountryDossier.defenseReadiness.strategicAlliance})
                  </div>
                </div>
              </div>
            </div>

            {/* Deep Atmospheric Weather Station Widget */}
            {selectedWeather && (
              <div className="p-2 rounded-xl bg-cyan-950/30 border border-cyan-500/30 space-y-1.5">
                <div className="flex justify-between items-center text-[9px]">
                  <span className="font-bold text-cyan-300 uppercase">🌩️ ATMOSPHERIC SENSOR</span>
                  <span className="text-[8px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 font-bold">
                    {selectedWeather.condition}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1 text-[9px]">
                  <div className="p-1 rounded bg-black/50 border border-white/5">
                    <span className="text-slate-400">TEMP:</span>
                    <div className="text-cyan-200 font-bold">{selectedWeather.temperatureC}°C</div>
                  </div>
                  <div className="p-1 rounded bg-black/50 border border-white/5">
                    <span className="text-slate-400">WIND:</span>
                    <div className="text-amber-300 font-bold">{selectedWeather.windSpeedKmh} km/h</div>
                  </div>
                  <div className="p-1 rounded bg-black/50 border border-white/5">
                    <span className="text-slate-400">PRESSURE:</span>
                    <div className="text-emerald-300 font-bold">{selectedWeather.pressureHpa} hPa</div>
                  </div>
                </div>
              </div>
            )}

            {/* Strategic Details & Intel */}
            {selectedEntity.type === "STUDIO" && (
              <div className="p-2.5 rounded-xl bg-gradient-to-r from-amber-950/80 via-slate-900 to-amber-950/80 border border-amber-500/50 space-y-2 shadow-lg">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="flex items-center gap-1.5 font-bold text-amber-300">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                    NUR CANLI YAYIN STÜDYOSU
                  </span>
                  <span className="px-2 py-0.5 rounded bg-red-600 text-white font-black text-[9px] tracking-wider animate-pulse">
                    ON AIR
                  </span>
                </div>
                <div className="text-[10px] text-slate-300">
                  Bu merkez NUR Finans küresel çok-dilli yayın ağının bölgesel stüdyosudur. Canlı yayın akışı ve piyasa şok simülasyonları bu merkez üzerinden aktarılmaktadır.
                </div>
                <button
                  onClick={() => flyToEntity(selectedEntity)}
                  className="w-full py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-[9px] transition"
                >
                  🔴 STÜDYO KAMERASINA CANLI BAĞLAN (3D)
                </button>
              </div>
            )}

            <div className="text-[9px] text-slate-300 leading-relaxed bg-white/5 p-2.5 rounded-xl border border-white/5 space-y-1">
              <div className="text-[8px] font-bold text-amber-400 uppercase">TACTICAL INTELLIGENCE SUMMARY:</div>
              <div>{selectedEntity.details}</div>
            </div>

            {/* Correlated Assets */}
            {selectedEntity.correlatedAssets && selectedEntity.correlatedAssets.length > 0 && (
              <div className="p-2 rounded-xl bg-slate-950 border border-white/10 space-y-1">
                <div className="text-[8px] font-bold text-slate-400 uppercase">CORRELATED FINANCIAL ASSETS & HEDGES:</div>
                <div className="flex flex-wrap gap-1">
                  {selectedEntity.correlatedAssets.map((ast, idx) => (
                    <span key={idx} className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[8px] font-bold">
                      {ast}
                    </span>
                  ))}
                </div>
              </div>
            )}

          </div>

          <button
            onClick={() => {
              setSelectedEntity(null);
              setSelectedWeather(null);
            }}
            className="mt-2 w-full py-1.5 rounded-xl text-[9px] text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 transition-colors border border-white/10 font-bold"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}
