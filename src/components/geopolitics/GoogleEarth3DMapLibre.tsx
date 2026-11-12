"use client";

import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useIDEStore } from "@/stores/useIDEStore";
import {
  SUBMARINE_FIBER_CABLES,
  STRATEGIC_PIPELINES,
} from "@/lib/geo/orbitalData";
import {
  LIVE_MILITARY_FLIGHT_TRACKS,
  ACTIVE_CYBER_ATTACK_ARCS,
  ORBITAL_SATELLITE_FLEET,
  TACTICAL_FRONTLINES,
} from "@/lib/geo/orbitalIntelligenceFeeds";
import {
  GLOBAL_CONFLICT_THEATERS,
  GLOBAL_NUCLEAR_FACILITIES,
  COMPREHENSIVE_MARITIME_CHOKEPOINTS,
  STRATEGIC_MINERAL_CONCESSIONS,
  GLOBAL_EW_JAMMING_ZONES,
  calculateGlobalGeopoliticalShock,
  AssetHedgeRecommendation,
} from "@/lib/geo/globalConflictIntelligence";
import { getSolarTerminatorGeoJson } from "@/lib/geo/solarTerminator";
import { NUR_BROADCAST_STUDIOS } from "@/lib/geo/nurStudioLocations";
import { GLOBAL_BOURSES } from "@/lib/geo/globalBourseData";
import { getCountryBordersGeoJson } from "@/lib/geo/countryBorders";
import {
  calculateAdaptiveFlightDuration,
  preloadSatelliteTiles,
} from "@/lib/geo/cinematicFlight";

export interface SelectedEarthTarget {
  id: string;
  category:
    | "CONFLICT"
    | "NUCLEAR"
    | "CHOKEPOINT"
    | "MINERAL"
    | "JAMMING"
    | "SIGINT_AIR"
    | "SATELLITE"
    | "CYBER"
    | "PIPELINE"
    | "EXCHANGE"
    | "STUDIO";
  name: string;
  subtitle: string;
  lat: number;
  lon: number;
  zoom: number;
  pitch: number;
  riskLevel: "CRITICAL" | "HIGH" | "ELEVATED" | "STABLE";
  details: string;
  correlatedAssets: string[];
  financialHedges?: AssetHedgeRecommendation[];
  statsBadge?: string;
}

export interface WorldExchangeDef {
  id: string;
  name: string;
  code: string;
  city: string;
  lat: number;
  lon: number;
  indexName: string;
  indexChange: string;
  utcOpenHour: number;
  utcCloseHour: number;
  currency: string;
}

export const MAJOR_WORLD_EXCHANGES: WorldExchangeDef[] = [
  { id: "ex-tse", name: "Tokyo Stock Exchange (TSE)", code: "TYO", city: "Tokyo 🇯🇵", lat: 35.6828, lon: 139.7731, indexName: "NIKKEI 225", indexChange: "+1.2%", utcOpenHour: 0, utcCloseHour: 6, currency: "JPY" },
  { id: "ex-hkex", name: "Hong Kong Exchanges (HKEX)", code: "HKG", city: "Hong Kong 🇭🇰", lat: 22.2849, lon: 114.1582, indexName: "HANG SENG", indexChange: "+0.8%", utcOpenHour: 1.5, utcCloseHour: 8, currency: "HKD" },
  { id: "ex-bist", name: "Borsa İstanbul (BIST)", code: "IST", city: "İstanbul 🇹🇷", lat: 41.1092, lon: 29.0233, indexName: "BIST 100", indexChange: "+1.4%", utcOpenHour: 7, utcCloseHour: 15, currency: "TRY" },
  { id: "ex-fra", name: "Deutsche Börse Xetra (FWB)", code: "FRA", city: "Frankfurt 🇩🇪", lat: 50.1154, lon: 8.6787, indexName: "DAX 40", indexChange: "+0.4%", utcOpenHour: 7, utcCloseHour: 15.5, currency: "EUR" },
  { id: "ex-lse", name: "London Stock Exchange (LSE)", code: "LON", city: "Londra 🇬🇧", lat: 51.5151, lon: -0.0988, indexName: "FTSE 100", indexChange: "+0.3%", utcOpenHour: 8, utcCloseHour: 16.5, currency: "GBP" },
  { id: "ex-nyse", name: "New York Stock Exchange (NYSE/NASDAQ)", code: "NYC", city: "New York 🇺🇸", lat: 40.7069, lon: -74.0089, indexName: "S&P 500", indexChange: "+0.7%", utcOpenHour: 14.5, utcCloseHour: 21, currency: "USD" },
  { id: "ex-asx", name: "Australian Securities Exchange (ASX)", code: "SYD", city: "Sidney 🇦🇺", lat: -33.8675, lon: 151.2070, indexName: "ASX 200", indexChange: "+0.5%", utcOpenHour: 23, utcCloseHour: 5, currency: "AUD" },
];

function isExchangeOpenUtc(ex: WorldExchangeDef, currentUtcHour: number): boolean {
  return ex.utcOpenHour <= ex.utcCloseHour
    ? currentUtcHour >= ex.utcOpenHour && currentUtcHour < ex.utcCloseHour
    : currentUtcHour >= ex.utcOpenHour || currentUtcHour < ex.utcCloseHour;
}

const QUICK_3D_PRESETS: Array<{
  label: string;
  lat: number;
  lon: number;
  zoom: number;
  pitch: number;
  bearing: number;
}> = [
  { label: "🌍 Uzaydan Tam Küre", lat: 28.0, lon: 35.0, zoom: 2.1, pitch: 15, bearing: 0 },
  { label: "🇹🇷 İstanbul Boğazı 3D", lat: 41.042, lon: 29.035, zoom: 13.6, pitch: 68, bearing: 22 },
  { label: "🛢️ Hürmüz Boğazı (21 Mbpd)", lat: 26.566, lon: 56.25, zoom: 9.8, pitch: 62, bearing: -35 },
  { label: "☢️ Zaporizhzhia Nükleer Santrali", lat: 47.5086, lon: 34.5844, zoom: 15.2, pitch: 66, bearing: 40 },
  { label: "🏔️ Natanz Uranyum Dağ Kompleksi", lat: 33.7244, lon: 51.7275, zoom: 14.4, pitch: 68, bearing: -20 },
  { label: "🚢 Bab el-Mendep & Kızıldeniz", lat: 12.583, lon: 43.333, zoom: 10.2, pitch: 60, bearing: 15 },
  { label: "🚢 Süveyş Kanalı Konvoyu", lat: 30.585, lon: 32.305, zoom: 12.8, pitch: 62, bearing: 0 },
  { label: "💻 TSMC Hsinchu Fabrika Kampüsü", lat: 24.7736, lon: 121.0114, zoom: 15.2, pitch: 65, bearing: -15 },
  { label: "💎 Salar de Atacama Lityum Çölü", lat: -23.5, lon: -68.3, zoom: 11.5, pitch: 58, bearing: 10 },
  { label: "📡 Doğu Akdeniz GPS Karıştırma", lat: 34.8, lon: 34.0, zoom: 7.8, pitch: 45, bearing: 0 },
  { label: "🎙️ NUR New York (Wall St 🇺🇸)", lat: 40.7069, lon: -74.0089, zoom: 14.6, pitch: 66, bearing: 28 },
  { label: "🎙️ NUR Londra (City LSE 🇬🇧)", lat: 51.5152, lon: -0.0998, zoom: 14.6, pitch: 65, bearing: 18 },
  { label: "🎙️ NUR Frankfurt (EZB 🇩🇪)", lat: 50.1153, lon: 8.6781, zoom: 14.5, pitch: 65, bearing: 12 },
  { label: "🎙️ NUR İstanbul (BIST 🇹🇷)", lat: 41.1114, lon: 29.0558, zoom: 14.6, pitch: 68, bearing: 22 },
  { label: "🎙️ NUR Şanghay & HK (🇨🇳)", lat: 31.2397, lon: 121.5000, zoom: 14.5, pitch: 66, bearing: 35 },
  { label: "🎙️ NUR Tokyo (TSE 🇯🇵)", lat: 35.6828, lon: 139.7772, zoom: 14.5, pitch: 66, bearing: -10 },
  { label: "🎙️ NUR Dubai (DIFC 🇦🇪)", lat: 25.2048, lon: 55.2708, zoom: 14.6, pitch: 68, bearing: -25 },
  { label: "🎙️ NUR Madrid (BME 🇪🇸)", lat: 40.4168, lon: -3.6928, zoom: 14.5, pitch: 64, bearing: 15 },
  { label: "🎙️ NUR São Paulo (B3 🇧🇷)", lat: -23.5748, lon: -46.6859, zoom: 14.4, pitch: 65, bearing: -18 },
];

export interface GoogleEarthFocusTarget {
  lat: number;
  lon: number;
  zoom?: number;
  pitch?: number;
  bearing?: number;
  title?: string;
  ticker?: string;
}

export interface GoogleEarth3DMapLibreProps {
  tvMode?: boolean;
  focusTarget?: GoogleEarthFocusTarget | null;
}

export default function GoogleEarth3DMapLibre({
  tvMode: initialTvMode = false,
  focusTarget = null,
}: GoogleEarth3DMapLibreProps = {}) {
  const { focusedCoordinates } = useIDEStore();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  // Systemic Shock state
  const shockMetrics = useMemo(() => calculateGlobalGeopoliticalShock(), []);
  const [showHedgeModal, setShowHedgeModal] = useState(false);
  const [orderExecutedAlert, setOrderExecutedAlert] = useState<string | null>(null);

  // Layer Visibility Filters (CFR + Liveuamap + Kpler style)
  const [activeLayers, setActiveLayers] = useState({
    nuclear: true,
    chokepoints: true,
    conflicts: true,
    minerals: true,
    jamming: true,
    pipelines: true,
    cables: true,
    flights: true,
    satellites: true,
    cyber: true,
    exchanges: true,
    dayNight: true,
    borders: true,
    studios: true,
  });

  const [activeFlyPreset, setActiveFlyPreset] = useState<string>("🌍 Uzaydan Tam Küre");
  const [tvMode, setTvMode] = useState(initialTvMode);
  useEffect(() => {
    setTvMode(initialTvMode);
  }, [initialTvMode]);

  useEffect(() => {
    if (!focusTarget || !mapRef.current) return;
    mapRef.current.flyTo({
      center: [focusTarget.lon, focusTarget.lat],
      zoom: focusTarget.zoom ?? 7.5,
      pitch: focusTarget.pitch ?? 55,
      bearing: focusTarget.bearing ?? 0,
      duration: 2800,
      essential: true,
    });
    if (focusTarget.title) {
      setActiveFlyPreset(focusTarget.title);
    }
  }, [focusTarget]);

  const [spectralFilter, setSpectralFilter] = useState<"OPTICAL_3D" | "SAR_RADAR" | "THERMAL_IR">("OPTICAL_3D");
  const [terrain3DEnabled, setTerrain3DEnabled] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [cameraTelemetry, setCameraTelemetry] = useState({
    lat: 32.5,
    lon: 36.2,
    zoom: 2.4,
    pitch: 35,
    bearing: 0,
  });
  const [hudCollapsed, setHudCollapsed] = useState(false);

  // Build unified interactive targets list from all institutional feeds
  const allTargets = useMemo<SelectedEarthTarget[]>(() => {
    const list: SelectedEarthTarget[] = [];

    // 1. Nuclear Facilities (IAEA / NTI)
    if (activeLayers.nuclear) {
      GLOBAL_NUCLEAR_FACILITIES.forEach((n) => {
        list.push({
          id: n.id,
          category: "NUCLEAR",
          name: n.name,
          subtitle: `${n.country} • TİP: ${n.type} • IAEA: ${n.iaeaInspectionStatus}`,
          lat: n.lat,
          lon: n.lon,
          zoom: 14.8,
          pitch: 65,
          riskLevel: n.riskScore > 85 ? "CRITICAL" : n.riskScore > 60 ? "HIGH" : "STABLE",
          details: n.details,
          correlatedAssets: n.financialHedges.map((h) => `${h.assetTicker} (${h.expectedImpactPct})`),
          financialHedges: n.financialHedges,
          statsBadge: n.enrichmentLevel || `${n.warheadsEstimated || 0} Başlık`,
        });
      });
    }

    // 2. Maritime Chokepoints (Kpler / AIS)
    if (activeLayers.chokepoints) {
      COMPREHENSIVE_MARITIME_CHOKEPOINTS.forEach((chk) => {
        list.push({
          id: chk.id,
          category: "CHOKEPOINT",
          name: chk.name,
          subtitle: `GÜNLÜK PETROL: ${chk.dailyCrudeThroughputMbpd}M Varil/Gün • ${chk.activeTankersAIS} AIS Tanker`,
          lat: chk.lat,
          lon: chk.lon,
          zoom: 11.2,
          pitch: 62,
          riskLevel: chk.status === "CRITICAL_THREAT" ? "CRITICAL" : chk.status === "RESTRICTED_CONVOY" ? "HIGH" : "STABLE",
          details: `${chk.lastEventSummary} | Savaş Sigortası Primi: +${chk.warRiskInsuranceSurchargeBps} bps | Ümit Burnu Sapması: %${chk.reroutingCapeGoodHopePct}`,
          correlatedAssets: chk.financialHedges.map((h) => `${h.assetTicker} (${h.expectedImpactPct})`),
          financialHedges: chk.financialHedges,
          statsBadge: `${chk.dailyCrudeThroughputMbpd} Mbpd`,
        });
      });
    }

    // 3. Global Conflicts (CFR / ACLED)
    if (activeLayers.conflicts) {
      GLOBAL_CONFLICT_THEATERS.forEach((c) => {
        list.push({
          id: c.id,
          category: "CONFLICT",
          name: `⚔️ ${c.name}`,
          subtitle: `BÖLGE: ${c.region} • ${c.cfrCategory} • ${c.threatSeverity}`,
          lat: c.lat,
          lon: c.lon,
          zoom: 11.0,
          pitch: 62,
          riskLevel: c.threatSeverity === "DEFCON_1" || c.threatSeverity === "DEFCON_2" ? "CRITICAL" : "HIGH",
          details: `${c.tacticalSummary} | Taraflar: ${c.belligerents.join(", ")} | Aktif Birlik: ${c.activePersonnelEstimate} | Yıllık Kayıp: ${c.fatalityCountYear.toLocaleString()}`,
          correlatedAssets: c.financialHedges.map((h) => `${h.assetTicker} (${h.expectedImpactPct})`),
          financialHedges: c.financialHedges,
          statsBadge: c.trajectory,
        });
      });
    }

    // 4. Critical Minerals (USGS)
    if (activeLayers.minerals) {
      STRATEGIC_MINERAL_CONCESSIONS.forEach((min) => {
        list.push({
          id: min.id,
          category: "MINERAL",
          name: `💎 ${min.name}`,
          subtitle: `${min.country} • MADEN: ${min.mineral} • DÜNYA PAYI: %${min.shareOfGlobalReservesPct}`,
          lat: min.lat,
          lon: min.lon,
          zoom: 12.0,
          pitch: 60,
          riskLevel: "HIGH",
          details: `${min.significance} | İşletici: ${min.operator}`,
          correlatedAssets: min.financialHedges.map((h) => `${h.assetTicker} (${h.expectedImpactPct})`),
          financialHedges: min.financialHedges,
          statsBadge: `%${min.shareOfGlobalReservesPct} Rezerv`,
        });
      });
    }

    // 5. Electronic Warfare & Jamming (GPSJAM)
    if (activeLayers.jamming) {
      GLOBAL_EW_JAMMING_ZONES.forEach((ew) => {
        list.push({
          id: ew.id,
          category: "JAMMING",
          name: `📡 ${ew.name}`,
          subtitle: `YARIÇAP: ${ew.radiusKm} km • ŞİDDET: ${ew.severity}`,
          lat: ew.centerLat,
          lon: ew.centerLon,
          zoom: 8.5,
          pitch: 45,
          riskLevel: ew.severity === "SEVERE_GPS_DENIAL" ? "CRITICAL" : "HIGH",
          details: `${ew.lastSignalIntelligenceReport} | Etkilenen Hava Sahası: ${ew.affectedAirspace}`,
          correlatedAssets: ew.financialHedges.map((h) => `${h.assetTicker} (${h.expectedImpactPct})`),
          financialHedges: ew.financialHedges,
          statsBadge: `${ew.radiusKm} km GNSS Jam`,
        });
      });
    }

    // 6. SIGINT Flights
    if (activeLayers.flights) {
      LIVE_MILITARY_FLIGHT_TRACKS.forEach((ac) => {
        list.push({
          id: `ac-${ac.icao24}`,
          category: "SIGINT_AIR",
          name: `🛩️ ${ac.callsign} — ${ac.type}`,
          subtitle: `${ac.operator} • İRTİFA: ${ac.altitudeMeters.toLocaleString()}m • ${ac.speedKnots} kts`,
          lat: ac.lat,
          lon: ac.lon,
          zoom: 9.5,
          pitch: 55,
          riskLevel: ac.interceptRisk === "CRITICAL" ? "CRITICAL" : "HIGH",
          details: `Bölge: ${ac.theater} | Görev: ${ac.missionProfile}`,
          correlatedAssets: ["LMT (+2.8%)", "RTX (+2.1%)", "ASELS.IS (+3.5%)"],
        });
      });
    }

    // 7. Satellites
    if (activeLayers.satellites) {
      ORBITAL_SATELLITE_FLEET.forEach((sat) => {
        list.push({
          id: sat.id,
          category: "SATELLITE",
          name: `🛰️ ${sat.name}`,
          subtitle: `${sat.code} • ÇÖZÜNÜRLÜK: ${sat.resolutionGsd}`,
          lat: sat.lat,
          lon: sat.lon,
          zoom: 8.5,
          pitch: 50,
          riskLevel: "HIGH",
          details: `Sensör: ${sat.sensorType} | Görev: ${sat.missionFocus}`,
          correlatedAssets: sat.correlatedAssets,
        });
      });
    }

    // 8. Global Stock Exchanges & Capital Anchors (20+ World Bourses)
    if (activeLayers.exchanges) {
      GLOBAL_BOURSES.forEach((ex) => {
        const isOpen = ex.status === "OPEN" || ex.status === "PRE_MARKET";
        list.push({
          id: ex.id,
          category: "EXCHANGE",
          name: `${ex.culturalIcon || "🏛️"} ${ex.name}`,
          subtitle: `${ex.city}, ${ex.country} • ${ex.culturalEmblem || "Finans Merkezi"} • ${isOpen ? "🟢 AÇIK" : "🔴 KAPALI"}`,
          lat: ex.lat,
          lon: ex.lng,
          zoom: 13.8,
          pitch: 64,
          riskLevel: isOpen ? "STABLE" : "ELEVATED",
          details: `Kültürel Simge: ${ex.culturalIcon || "🏛️"} ${ex.culturalEmblem || ""} | Rol: ${ex.capitalRole || "Sermaye Piyasası"} | Piyasa Değeri: $${ex.marketCapTrillionUSD}T | Ana Endeks: ${ex.primaryIndex} (${ex.indexValue}) | Para Birimi: ${ex.currency} (${ex.currencySymbol}) | Politika Faizi: %${ex.policyRatePercent} | Sektörler: ${ex.keySectors.join(", ")}`,
          correlatedAssets: [ex.primaryIndex, `${ex.currency}/USD`, "GC=F (Gold)"],
          statsBadge: `$${ex.marketCapTrillionUSD}T • ${isOpen ? "AÇIK" : "KAPALI"}`,
        });
      });
    }

    // 9. NUR Finance Virtual Broadcast Studios (17 Multi-Lingual Desks)
    if (activeLayers.studios) {
      NUR_BROADCAST_STUDIOS.forEach((s) => {
        list.push({
          id: s.id,
          category: "STUDIO",
          name: `🎙️ ${s.flag} ${s.name}`,
          subtitle: `${s.culturalSymbol} • ${s.city}, ${s.country} • DİL: ${s.language} • ${s.onAirProgram}`,
          lat: s.lat,
          lon: s.lon,
          zoom: s.zoomTarget.zoom,
          pitch: s.zoomTarget.pitch,
          riskLevel: "STABLE",
          details: `NUR Finans Küresel Canlı Yayın Stüdyosu | Baş Spiker/Moderatör: ${s.currentAnchor} | Kültürel Simge: ${s.culturalSymbol} | Bağlı Borsa: ${s.linkedBourseId} | Canlı Kuşak: ${s.dailyBroadcastWindow} | ${s.description}`,
          correlatedAssets: [s.linkedBourseId, `${s.language} FX Desk`, "NUR TV Broadcast Feed"],
          statsBadge: `${s.flag} CANLI STÜDYO`,
        });
      });
    }

    return list;
  }, [activeLayers]);

  const [selectedTarget, setSelectedTarget] = useState<SelectedEarthTarget | null>(allTargets[0] || null);

  const flyToTarget = useCallback((t: SelectedEarthTarget) => {
    setSelectedTarget(t);
    if (mapRef.current) {
      const center = mapRef.current.getCenter();
      const durationMs = calculateAdaptiveFlightDuration(
        center.lat,
        center.lng,
        t.lat,
        t.lon
      );
      // Preload satellite imagery tiles 2-3s ahead of arrival
      preloadSatelliteTiles(t.lat, t.lon, t.zoom);
      mapRef.current.flyTo({
        center: [t.lon, t.lat],
        zoom: t.zoom,
        pitch: t.pitch,
        bearing: 20,
        duration: durationMs,
        essential: true,
      });
    }
  }, []);

  // Teleport camera when focusedCoordinates is set from IDE
  useEffect(() => {
    if (focusedCoordinates && mapRef.current) {
      const [lat, lon] = focusedCoordinates;
      mapRef.current.flyTo({
        center: [lon, lat],
        zoom: 14,
        pitch: 62,
        bearing: 25,
        duration: 3800,
        essential: true,
      });
    }
  }, [focusedCoordinates]);

  // Map Initialization
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    maplibregl.setWorkerUrl("/workers/maplibre-gl-worker.mjs");
    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      center: [34.5, 32.0],
      zoom: 2.35,
      pitch: 32,
      bearing: 0,
      maxPitch: 82,
      style: {
        version: 8,
        projection: { type: "globe" } as any,
        sources: {
          "esri-world-imagery": {
            type: "raster",
            tiles: [
              "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
            ],
            tileSize: 256,
            maxzoom: 19,
            attribution: "Esri, Maxar, Earthstar Geographics, USDA, USGS",
          },
          "carto-Voyager-labels": {
            type: "raster",
            tiles: [
              "https://basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}@2x.png",
            ],
            tileSize: 256,
            maxzoom: 19,
          },
          "terrain-dem": {
            type: "raster-dem",
            tiles: [
              "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
            ],
            encoding: "terrarium",
            tileSize: 256,
            maxzoom: 15,
          },
        },
        layers: [
          {
            id: "satellite-base",
            type: "raster",
            source: "esri-world-imagery",
            paint: {
              "raster-contrast": 0.12,
              "raster-saturation": 0.1,
            },
          },
          {
            id: "hybrid-labels",
            type: "raster",
            source: "carto-Voyager-labels",
            paint: {
              "raster-opacity": 0.9,
            },
          },
        ],
        terrain: {
          source: "terrain-dem",
          exaggeration: 1.65,
        },
        sky: {
          "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 5, 1, 7, 0] as any,
        },
      } as any,
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
    map.addControl(new maplibregl.ScaleControl({ maxWidth: 120, unit: "metric" }), "bottom-left");

    map.on("move", () => {
      const c = map.getCenter();
      setCameraTelemetry({
        lat: Number(c.lat.toFixed(4)),
        lon: Number(c.lng.toFixed(4)),
        zoom: Number(map.getZoom().toFixed(2)),
        pitch: Math.round(map.getPitch()),
        bearing: Math.round(map.getBearing()),
      });
    });

    map.on("load", () => {
      // 1. Add Tactical Frontlines, Pipelines, Subsea Cables & Cyber Attack Arcs
      const geojsonFeatures: any[] = [];

      TACTICAL_FRONTLINES.forEach((fl) => {
        geojsonFeatures.push({
          type: "Feature",
          properties: { color: "#ef4444", width: 3.5, label: fl.name },
          geometry: {
            type: "LineString",
            coordinates: fl.points.map((p) => [p[1], p[0]]),
          },
        });
      });

      STRATEGIC_PIPELINES.forEach((pipe) => {
        geojsonFeatures.push({
          type: "Feature",
          properties: {
            color: pipe.type === "OIL" ? "#f59e0b" : "#10b981",
            width: 2.2,
            label: pipe.name,
          },
          geometry: {
            type: "LineString",
            coordinates: pipe.coordinates.map((c) => [c[1], c[0]]),
          },
        });
      });

      SUBMARINE_FIBER_CABLES.forEach((cab) => {
        geojsonFeatures.push({
          type: "Feature",
          properties: { color: "#38bdf8", width: 1.6, label: cab.name },
          geometry: {
            type: "LineString",
            coordinates: cab.coordinates.map((c) => [c[1], c[0]]),
          },
        });
      });

      ACTIVE_CYBER_ATTACK_ARCS.forEach((arc) => {
        geojsonFeatures.push({
          type: "Feature",
          properties: { color: "#d946ef", width: 2.5, label: `${arc.aptActor} -> ${arc.targetCity}` },
          geometry: {
            type: "LineString",
            coordinates: [
              [arc.sourceCoords[1], arc.sourceCoords[0]],
              [arc.targetCoords[1], arc.targetCoords[0]],
            ],
          },
        });
      });

      // 1.5. Solar Day/Night Terminator (Sun Declination & Night Polygon)
      const terminatorData = getSolarTerminatorGeoJson();
      map.addSource("solar-terminator", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [terminatorData.nightPolygon as any, terminatorData.twilightLine as any],
        },
      });

      map.addLayer({
        id: "solar-terminator-night",
        type: "fill",
        source: "solar-terminator",
        filter: ["==", "$type", "Polygon"],
        paint: {
          "fill-color": "#020617",
          "fill-opacity": 0.40,
        },
      });

      map.addLayer({
        id: "solar-terminator-line",
        type: "line",
        source: "solar-terminator",
        filter: ["==", "$type", "LineString"],
        paint: {
          "line-color": "#f59e0b",
          "line-width": 1.8,
          "line-opacity": 0.55,
        },
      });

      map.addSource("geopolitical-lines", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: geojsonFeatures,
        },
      });

      map.addLayer({
        id: "geopolitical-lines-layer",
        type: "line",
        source: "geopolitical-lines",
        paint: {
          "line-color": ["get", "color"],
          "line-width": ["get", "width"],
          "line-opacity": 0.85,
        },
      });

      // 2. Add Physical Country Borders with Distinct Color Palette
      const countryGeoJson = getCountryBordersGeoJson();
      map.addSource("country-polygons", {
        type: "geojson",
        data: countryGeoJson as any,
      });

      map.addLayer({
        id: "country-fills-layer",
        type: "fill",
        source: "country-polygons",
        paint: {
          "fill-color": ["get", "colorHex"],
          "fill-opacity": 0.16,
        },
      });

      map.addLayer({
        id: "country-borders-layer",
        type: "line",
        source: "country-polygons",
        paint: {
          "line-color": ["get", "colorHex"],
          "line-width": 2.2,
          "line-opacity": 0.88,
        },
      });
    });

    mapRef.current = map;

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update Markers when allTargets / activeLayers change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear existing markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    allTargets.forEach((target) => {
      const el = document.createElement("div");
      el.className = "cursor-pointer group";

      let badgeColor = "border-cyan-400 bg-cyan-950/90 text-cyan-200";
      let shortTag = "🎯 HEDEF";

      if (target.category === "NUCLEAR") {
        badgeColor = "border-rose-500 bg-rose-950/90 text-rose-200";
        shortTag = "☢️ NÜKLEER";
      } else if (target.category === "CHOKEPOINT") {
        badgeColor = "border-amber-400 bg-amber-950/90 text-amber-200";
        shortTag = "⚓ BOĞAZ/AIS";
      } else if (target.category === "CONFLICT") {
        badgeColor = "border-red-500 bg-red-950/90 text-red-200";
        shortTag = "⚔️ ÇATIŞMA";
      } else if (target.category === "MINERAL") {
        badgeColor = "border-emerald-400 bg-emerald-950/90 text-emerald-200";
        shortTag = "💎 MADEN";
      } else if (target.category === "JAMMING") {
        badgeColor = "border-purple-400 bg-purple-950/90 text-purple-200";
        shortTag = "📡 GNSS JAM";
      } else if (target.category === "SATELLITE") {
        badgeColor = "border-blue-400 bg-blue-950/90 text-blue-200";
        shortTag = "🛰️ UYDU";
      } else if (target.category === "SIGINT_AIR") {
        badgeColor = "border-sky-400 bg-sky-950/90 text-sky-200";
        shortTag = "🛩️ SIGINT";
      } else if (target.category === "EXCHANGE") {
        badgeColor = "border-emerald-400 bg-emerald-950/90 text-emerald-200 shadow-[0_0_12px_rgba(52,211,153,0.5)]";
        shortTag = "🏛️ BORSA";
      } else if (target.category === "STUDIO") {
        badgeColor = "border-amber-400 bg-amber-950/95 text-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.85)] ring-1 ring-amber-400/60";
        shortTag = "🎙️ NUR (CANLI)";
      }

      el.innerHTML = `
        <div class="flex items-center gap-1 px-2 py-0.5 rounded-full border ${badgeColor} shadow-xl text-[10px] font-mono font-bold whitespace-nowrap hover:scale-115 transition-transform backdrop-blur-md">
          <span>${shortTag}</span>
          <span class="max-w-[130px] truncate">${target.name.replace(/^[^\s]+\s/, "")}</span>
          ${target.statsBadge ? `<span class="px-1 rounded bg-black/60 text-[9px] text-amber-300">${target.statsBadge}</span>` : ""}
        </div>
      `;

      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        flyToTarget(target);
      });

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([target.lon, target.lat])
        .addTo(map);
      markersRef.current.push(marker);
    });
  }, [allTargets, flyToTarget]);

  // Synchronize Country Borders & Solar Terminator visibility
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const visibility = activeLayers.dayNight ? "visible" : "none";
    if (map.getLayer("solar-terminator-night")) {
      map.setLayoutProperty("solar-terminator-night", "visibility", visibility);
    }
    if (map.getLayer("solar-terminator-line")) {
      map.setLayoutProperty("solar-terminator-line", "visibility", visibility);
    }
    const borderVisibility = activeLayers.borders ? "visible" : "none";
    if (map.getLayer("country-fills-layer")) {
      map.setLayoutProperty("country-fills-layer", "visibility", borderVisibility);
    }
    if (map.getLayer("country-borders-layer")) {
      map.setLayoutProperty("country-borders-layer", "visibility", borderVisibility);
    }
  }, [activeLayers.dayNight, activeLayers.borders]);

  useEffect(() => {
    const interval = setInterval(() => {
      const map = mapRef.current;
      if (!map) return;
      const source = map.getSource("solar-terminator") as maplibregl.GeoJSONSource | undefined;
      if (source && typeof source.setData === "function") {
        const { nightPolygon, twilightLine } = getSolarTerminatorGeoJson();
        source.setData({
          type: "FeatureCollection",
          features: [nightPolygon as any, twilightLine as any],
        });
      }
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // TV Mode Auto-Orbit and Preset Cycling (delta-time normalized gentle orbit)
  useEffect(() => {
    if (!tvMode || !mapRef.current) return;
    let animId: number;
    let lastTime = typeof performance !== "undefined" ? performance.now() : Date.now();
    const rotateStep = () => {
      if (mapRef.current && tvMode) {
        const now = typeof performance !== "undefined" ? performance.now() : Date.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        const b = mapRef.current.getBearing();
        mapRef.current.setBearing((b + 0.45 * dt) % 360);
        animId = requestAnimationFrame(rotateStep);
      }
    };
    animId = requestAnimationFrame(rotateStep);
    return () => cancelAnimationFrame(animId);
  }, [tvMode]);

  useEffect(() => {
    if (!tvMode || !mapRef.current) return;
    let idx = 0;
    const interval = setInterval(() => {
      idx = (idx + 1) % QUICK_3D_PRESETS.length;
      const p = QUICK_3D_PRESETS[idx];
      if (mapRef.current && p) {
        const center = mapRef.current.getCenter();
        const durationMs = calculateAdaptiveFlightDuration(
          center.lat,
          center.lng,
          p.lat,
          p.lon
        );
        preloadSatelliteTiles(p.lat, p.lon, p.zoom);
        mapRef.current.flyTo({
          center: [p.lon, p.lat],
          zoom: p.zoom,
          pitch: p.pitch,
          bearing: p.bearing,
          duration: durationMs,
          essential: true,
        });
        setActiveFlyPreset(p.label);
      }
    }, 28000);
    return () => clearInterval(interval);
  }, [tvMode]);

  // Toggle 3D Terrain DEM
  const toggleTerrain = () => {
    const next = !terrain3DEnabled;
    setTerrain3DEnabled(next);
    if (mapRef.current) {
      if (next) {
        mapRef.current.setTerrain({ source: "terrain-dem", exaggeration: 1.65 });
      } else {
        mapRef.current.setTerrain(null as any);
      }
    }
  };

  // Toggle Hybrid Labels
  const toggleLabels = () => {
    const next = !showLabels;
    setShowLabels(next);
    if (mapRef.current && mapRef.current.getLayer("hybrid-labels")) {
      mapRef.current.setLayoutProperty("hybrid-labels", "visibility", next ? "visible" : "none");
    }
  };

  const handleSimulateHedgeOrder = (ticker: string, action: string) => {
    setOrderExecutedAlert(
      `🧪 OPS PAPER SANDBOX: [${action}] ${ticker} — Non-custodial paper hedge simulation recorded (§32 KWG safe mode)`
    );
    setTimeout(() => setOrderExecutedAlert(null), 4000);
  };

  return (
    <div className="relative w-full h-full bg-[#030711] overflow-hidden font-mono select-none">
      {/* ── Main Map Canvas: 100% Full Width and Height Edge-to-Edge ──── */}
      <div className="absolute inset-0 w-full h-full">
        <div
          ref={mapContainerRef}
          className="w-full h-full"
          style={{
            filter:
              spectralFilter === "SAR_RADAR"
                ? "grayscale(100%) contrast(210%) brightness(85%)"
                : spectralFilter === "THERMAL_IR"
                ? "hue-rotate(280deg) saturate(320%) contrast(150%)"
                : "none",
          }}
        />
      </div>

      {/* ── SINGLE UNIFIED FLOATING GLASS TACTICAL HUD (Zero Layout Squashing) ─ */}
      <div className="absolute top-2.5 left-2.5 right-2.5 z-20 pointer-events-none flex flex-col gap-1.5">
        <div className="pointer-events-auto bg-slate-950/85 backdrop-blur-md border border-cyan-500/35 rounded-xl px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 shadow-2xl transition-all">
          {/* Section 1: Tension, DEFCON & Hedge */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping shrink-0" />
            <span className="font-bold text-white text-[11px] hidden sm:inline tracking-wider">
              GLOBAL MATRIX
            </span>
            <span className="px-1.5 py-0.5 rounded bg-red-500/20 border border-red-500/50 text-red-300 font-bold text-[10px]">
              GERİLİM: {shockMetrics.globalTensionIndex}/100 ({shockMetrics.nuclearThreatLevel})
            </span>
            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/50 text-amber-300 font-bold text-[10px] hidden md:inline">
              RİSK PETROL: {shockMetrics.crudeAtRiskMbpd} Mbpd
            </span>
            <button
              onClick={() => setShowHedgeModal(!showHedgeModal)}
              className="px-2 py-0.5 rounded bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-black font-bold text-[10px] shadow transition flex items-center gap-1"
            >
              <span>🛡️</span>
              <span className="hidden lg:inline">Hedge</span>
              <span>({shockMetrics.recommendedHedgePortfolio.length})</span>
            </button>
          </div>

          {/* Section 2: Layer Filter Pills (Compact) */}
          {!hudCollapsed && (
            <div className="flex flex-wrap items-center gap-1 text-[10px]">
              {[
                { key: "borders" as const, label: "🗺️ Sınırlar" },
                { key: "studios" as const, label: "🎙️ NUR Stüdyo (17)" },
                { key: "exchanges" as const, label: "🏛️ Borsalar" },
                { key: "dayNight" as const, label: "☀️ Gece/Gündüz" },
                { key: "nuclear" as const, label: "☢️ Nükleer" },
                { key: "chokepoints" as const, label: "⚓ Boğazlar" },
                { key: "conflicts" as const, label: "⚔️ Çatışmalar" },
                { key: "minerals" as const, label: "💎 Madenler" },
                { key: "jamming" as const, label: "📡 GPS/EW" },
                { key: "flights" as const, label: "🛩️ SIGINT" },
                { key: "satellites" as const, label: "🛰️ Uydular" },
              ].map((l) => (
                <button
                  key={l.key}
                  onClick={() => setActiveLayers((prev) => ({ ...prev, [l.key]: !prev[l.key] }))}
                  className={`px-1.5 py-0.5 rounded border font-bold transition text-[9px] ${
                    activeLayers[l.key]
                      ? "bg-cyan-500/25 border-cyan-400 text-cyan-200 shadow-sm shadow-cyan-500/20"
                      : "bg-slate-900/80 border-slate-700 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          )}

          {/* Section 3: Shaders, DEM Terrain, Quick Flight & Collapse */}
          <div className="flex items-center gap-1 text-[10px] shrink-0">
            {!hudCollapsed && (
              <>
                <button
                  onClick={() =>
                    setSpectralFilter(
                      spectralFilter === "OPTICAL_3D"
                        ? "SAR_RADAR"
                        : spectralFilter === "SAR_RADAR"
                        ? "THERMAL_IR"
                        : "OPTICAL_3D"
                    )
                  }
                  className="px-1.5 py-0.5 rounded border border-cyan-500/40 bg-slate-900/80 text-cyan-300 font-bold text-[9px] hover:bg-cyan-500/20 transition"
                  title="Optik / SAR Radar / Termal Spektrum Değiştir"
                >
                  {spectralFilter === "OPTICAL_3D" ? "👁️ Optik" : spectralFilter === "SAR_RADAR" ? "📡 SAR" : "🔥 Termal"}
                </button>

                <button
                  onClick={toggleTerrain}
                  className={`px-1.5 py-0.5 rounded border font-bold transition text-[9px] ${
                    terrain3DEnabled ? "bg-amber-500/25 border-amber-400 text-amber-200" : "bg-slate-900/80 border-slate-700 text-slate-400"
                  }`}
                  title="3D Arazi Yükseltisini Aç/Kapat"
                >
                  ⛰️ DEM
                </button>

                <button
                  onClick={toggleLabels}
                  className={`px-1.5 py-0.5 rounded border font-bold transition text-[9px] ${
                    showLabels ? "bg-emerald-500/20 border-emerald-400 text-emerald-200" : "bg-slate-900/80 border-slate-700 text-slate-400"
                  }`}
                  title="Harita Etiketlerini Aç/Kapat"
                >
                  🏷️
                </button>

                <button
                  onClick={() => setTvMode(!tvMode)}
                  className={`px-1.5 py-0.5 rounded border font-bold transition text-[9px] ${
                    tvMode
                      ? "bg-red-500/30 border-red-400 text-red-200 shadow-[0_0_10px_rgba(239,68,68,0.5)] animate-pulse"
                      : "bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white"
                  }`}
                  title="Sinematik TV Stüdyo Arka Plan Modu (Yavaş Orbit & Otomatik Tur)"
                >
                  {tvMode ? "📺 TV: CANLI" : "📺 TV Modu"}
                </button>

                {/* Quick 3D Flight Dropdown Select */}
                <select
                  aria-label="3D Hızlı Uçuş Kameraları"
                  value={activeFlyPreset}
                  onChange={(e) => {
                    const found = QUICK_3D_PRESETS.find((p) => p.label === e.target.value);
                    if (found && mapRef.current) {
                      setActiveFlyPreset(found.label);
                      mapRef.current.flyTo({
                        center: [found.lon, found.lat],
                        zoom: found.zoom,
                        pitch: found.pitch,
                        bearing: found.bearing,
                        duration: 3600,
                        essential: true,
                      });
                    }
                  }}
                  className="bg-slate-900/90 border border-slate-700 rounded px-1.5 py-0.5 text-[9px] font-mono text-cyan-200 cursor-pointer focus:outline-none"
                >
                  {QUICK_3D_PRESETS.map((p) => (
                    <option key={p.label} value={p.label} className="bg-slate-950 text-slate-200">
                      📍 {p.label}
                    </option>
                  ))}
                </select>
              </>
            )}

            {/* Collapse HUD Button */}
            <button
              onClick={() => setHudCollapsed(!hudCollapsed)}
              className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 text-[9px] transition"
              title={hudCollapsed ? "HUD Kontrollerini Aç" : "HUD Kontrollerini Gizle"}
            >
              {hudCollapsed ? "▼ HUD Aç" : "▲ Gizle"}
            </button>
          </div>
        </div>
      </div>

      {/* ── TV Mode Broadcast Overlay Watermark ───────────────────────── */}
      {tvMode && (
        <div className="absolute top-16 left-3 z-30 pointer-events-none flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/80 backdrop-blur-md border border-red-500/40 text-[10px] font-mono text-white shadow-2xl animate-in fade-in duration-200">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
          <span className="text-red-400 font-bold tracking-widest">NUR NEWS 24/7</span>
          <span className="text-slate-400">|</span>
          <span className="text-cyan-300">ORBITAL RECON & GEOPOLITICAL RADAR</span>
        </div>
      )}

      {/* ── Order Execution Alert Pill ─────────────────────────────────── */}
      {orderExecutedAlert && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-40 bg-emerald-950/95 border border-emerald-400 text-emerald-200 text-xs px-4 py-2 rounded-xl shadow-2xl animate-bounce flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>{orderExecutedAlert}</span>
        </div>
      )}

      {/* ── Bottom-Left Live Orbital Telemetry HUD ──────────────────────── */}
      <div className="absolute bottom-3 left-3 z-10 bg-black/85 backdrop-blur-md border border-cyan-500/40 rounded-xl px-3 py-1.5 text-[10px] text-slate-200 space-y-0.5 pointer-events-none">
        <div className="text-cyan-400 font-bold flex items-center gap-1.5 text-[9px]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          <span>3D GOOGLE EARTH + DEM ARAZİ</span>
        </div>
        <div className="flex items-center gap-2.5 text-slate-300 text-[9px]">
          <span>LAT: {cameraTelemetry.lat}°</span>
          <span>LON: {cameraTelemetry.lon}°</span>
          <span>ZOOM: {cameraTelemetry.zoom}x</span>
          <span>EĞİM: {cameraTelemetry.pitch}°</span>
        </div>
      </div>

        {/* Bottom-Right Selected Target Intelligence & Financial Hedge Card */}
        {selectedTarget && (
          <div className="absolute bottom-4 right-4 z-10 w-[420px] max-w-[92vw] bg-slate-950/95 backdrop-blur-xl border border-cyan-500/60 rounded-2xl p-4 shadow-2xl space-y-3 text-xs">
            <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2">
              <div>
                <div className="text-[9px] text-cyan-400 font-bold uppercase flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                  <span>KİLİTLİ JEOPOLİTİK HEDEF ({selectedTarget.category})</span>
                </div>
                <div className="font-bold text-white text-sm mt-0.5">{selectedTarget.name}</div>
                <div className="text-[10px] text-amber-300">{selectedTarget.subtitle}</div>
              </div>
              <button
                onClick={() => setSelectedTarget(null)}
                className="text-slate-400 hover:text-white text-xs px-1.5 py-0.5 rounded bg-white/5"
              >
                ✕
              </button>
            </div>

            <div className="text-[11px] text-slate-300 leading-relaxed max-h-24 overflow-y-auto">
              {selectedTarget.details}
            </div>

            {/* Studio On-Air Desk Card */}
            {selectedTarget.category === "STUDIO" && (
              <div className="p-2.5 rounded-xl bg-gradient-to-r from-amber-950/80 to-slate-900 border border-amber-500/50 space-y-1.5 shadow-lg">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="flex items-center gap-1.5 font-bold text-amber-300">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                    CANLI YAYIN MASASI AKTİF
                  </span>
                  <span className="px-2 py-0.5 rounded bg-red-600 text-white font-black text-[9px] tracking-wider animate-pulse">
                    ON AIR
                  </span>
                </div>
                <div className="text-[10px] text-slate-300">
                  Bu merkez NUR Finans küresel çok-dilli yayın ağının bölgesel amiral gemisidir. Borsa ve makro şok verileri bu stüdyodan yorumlanarak canlı bülten olarak aktarılır.
                </div>
              </div>
            )}

            {/* Financial Hedges Table */}
            {selectedTarget.financialHedges && selectedTarget.financialHedges.length > 0 ? (
              <div className="space-y-1.5 border-t border-slate-800 pt-2">
                <div className="text-[9px] text-amber-400 font-bold uppercase flex items-center justify-between">
                  <span>FİNANSAL PORTFÖY HEDGE HESAPLAYICI:</span>
                  <span className="text-slate-400">Risk Oranı: %{Math.round(selectedTarget.financialHedges[0].hedgeRatio * 100)}</span>
                </div>
                <div className="space-y-1">
                  {selectedTarget.financialHedges.map((h, i) => (
                    <div
                      key={i}
                      className="p-1.5 rounded bg-black/60 border border-slate-800 flex items-center justify-between text-[10px]"
                    >
                      <div>
                        <span className="font-bold text-white">{h.assetTicker}</span>
                        <span className="text-slate-400 ml-1">({h.assetName})</span>
                        <div className="text-[9px] text-slate-400">{h.rationale}</div>
                      </div>
                      <div className="text-right shrink-0 ml-2">
                        <span
                          className={`px-1.5 py-0.5 rounded font-bold text-[9px] ${
                            h.direction === "LONG"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-red-500/20 text-red-300"
                          }`}
                        >
                          {h.direction} {h.expectedImpactPct}
                        </span>
                        <button
                          onClick={() => handleSimulateHedgeOrder(h.assetTicker, h.direction)}
                          className="block mt-1 px-2 py-0.5 rounded bg-cyan-600 hover:bg-cyan-500 text-black font-bold text-[8px] transition"
                        >
                          OPS PAPER SANDBOX
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="text-[9px] text-slate-400 font-bold">KORELE VARLIKLAR:</div>
                <div className="flex flex-wrap gap-1">
                  {selectedTarget.correlatedAssets.map((ast, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[10px] font-bold"
                    >
                      {ast}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800">
              <button
                onClick={() =>
                  mapRef.current?.flyTo({
                    center: [selectedTarget.lon, selectedTarget.lat],
                    zoom: 15.8,
                    pitch: 70,
                    bearing: 35,
                    duration: 3400,
                  })
                }
                className="py-1.5 rounded bg-cyan-500 text-black font-bold text-[10px] hover:brightness-110 transition"
              >
                🔍 YÜKSEK ÇÖZÜNÜRLÜKLÜ YAKIN PLAN (16x)
              </button>
              <button
                onClick={() =>
                  mapRef.current?.flyTo({
                    center: [selectedTarget.lon, selectedTarget.lat],
                    zoom: 4.5,
                    pitch: 25,
                    bearing: 0,
                    duration: 3200,
                  })
                }
                className="py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 font-bold text-[10px] transition"
              >
                🌐 YÖRÜNGE AÇISINA ÇIK
              </button>
            </div>
          </div>
        )}

        {/* ── Systemic Hedge Portfolio Drawer Modal ────────────────────── */}
        {showHedgeModal && (
          <div className="absolute top-4 left-4 z-30 w-[440px] max-w-[94vw] bg-black/95 backdrop-blur-2xl border border-amber-500/60 rounded-2xl p-4 shadow-2xl space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-amber-500/40 pb-2">
              <div className="flex items-center gap-2">
                <span className="text-amber-400 font-bold text-sm">🛡️ SOVEREIGN JEOPOLİTİK HEDGE PORTFÖYÜ</span>
              </div>
              <button onClick={() => setShowHedgeModal(false)} className="text-slate-400 hover:text-white text-xs">
                ✕
              </button>
            </div>

            <div className="text-[11px] text-slate-300">
              Küresel gerilim endeksi (<span className="text-red-400 font-bold">{shockMetrics.globalTensionIndex}/100</span>) ve risk altındaki <span className="text-amber-300 font-bold">{shockMetrics.crudeAtRiskMbpd} Mbpd</span> ham petrol akışı için optimize edilmiş 5-enstrümanlı makro korunma modeli:
            </div>

            <div className="space-y-1.5">
              {shockMetrics.recommendedHedgePortfolio.map((item, idx) => (
                <div
                  key={idx}
                  className="p-2 rounded-xl bg-slate-900/80 border border-slate-700 flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-white text-xs">{item.ticker}</span>
                      <span className="text-[10px] text-slate-400">({item.name})</span>
                    </div>
                    <div className="text-[9px] text-amber-300 font-mono">
                      Pozisyon: {item.action} • Portföy Ağırlığı: %{item.weightPct}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-emerald-300 font-bold text-xs">{item.expectedMove}</span>
                    <button
                      onClick={() => handleSimulateHedgeOrder(item.ticker, item.action)}
                      className="block mt-1 px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-black font-bold text-[9px] transition"
                    >
                      OPS PAPER SANDBOX
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-[10px] text-slate-400">
              <span>Hedging Model: OPS Paper Sandbox (Black-Litterman Prior)</span>
              <button
                onClick={() => {
                  shockMetrics.recommendedHedgePortfolio.forEach((p) => handleSimulateHedgeOrder(p.ticker, p.action));
                  setShowHedgeModal(false);
                }}
                className="px-3 py-1.5 rounded bg-emerald-500 text-black font-bold hover:brightness-110 transition"
              >
                OPS PAPER SANDBOX — SEPETİ SİMÜLE (%100)
              </button>
            </div>
          </div>
        )}
    </div>
  );
}
