"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useIDEStore } from "@/stores/useIDEStore";
import {
  ACTIVE_CONFLICT_THEATERS,
  GLOBAL_MILITARY_BASES,
  SUBMARINE_FIBER_CABLES,
  STRATEGIC_PIPELINES,
} from "@/lib/geo/orbitalData";
import {
  LIVE_OSINT_DATABASE,
  LIVE_MILITARY_FLIGHT_TRACKS,
  ACTIVE_CYBER_ATTACK_ARCS,
  ORBITAL_SATELLITE_FLEET,
  TACTICAL_FRONTLINES,
} from "@/lib/geo/orbitalIntelligenceFeeds";
import { STRATEGIC_CHOKEPOINTS } from "@/lib/geo/maritime-ais";

export interface SelectedEarthTarget {
  id: string;
  category:
    | "CONFLICT"
    | "NUCLEAR"
    | "CHOKEPOINT"
    | "TANKER"
    | "SIGINT_AIR"
    | "SATELLITE"
    | "CYBER"
    | "MILITARY_BASE";
  name: string;
  subtitle: string;
  lat: number;
  lon: number;
  zoom: number;
  pitch: number;
  riskLevel: "CRITICAL" | "HIGH" | "ELEVATED" | "STABLE";
  details: string;
  correlatedAssets: string[];
}

const NUCLEAR_TARGETS: SelectedEarthTarget[] = [
  {
    id: "nuc-zaporizhzhia",
    category: "NUCLEAR",
    name: "Zaporizhzhia Nuclear Power Plant (6x VVER-1000)",
    subtitle: "IAEA: ZNPP-01 • ENERHODAR, UKRAINE",
    lat: 47.5086,
    lon: 34.5844,
    zoom: 14.8,
    pitch: 65,
    riskLevel: "CRITICAL",
    details:
      "Avrupa'nın en büyük nükleer santrali (6 reaktör kubbesi ve soğutma havuzu). 330kV Ferosplavna harici enerji hattı ve Dnieper kıyısı 3D uydu görünümü.",
    correlatedAssets: ["TTF_GAS (+4.8%)", "ZW=F Wheat (+2.9%)", "EUR/USD (-0.7%)"],
  },
  {
    id: "nuc-natanz",
    category: "NUCLEAR",
    name: "Natanz Uranium Enrichment Complex",
    subtitle: "IAEA: FEP-NATANZ • ISFAHAN, IRAN",
    lat: 33.7244,
    lon: 51.7275,
    zoom: 14.5,
    pitch: 65,
    riskLevel: "CRITICAL",
    details:
      "Yeraltı santrifüj salonları, hava savunma batarya mevzileri ve Kuh-e Kolang Gaz La dağı tünel kompleksleri 3D arazi görünümü.",
    correlatedAssets: ["BZ=F Brent (+4.2%)", "GC=F Gold (+2.1%)", "USO"],
  },
  {
    id: "nuc-akkuyu",
    category: "NUCLEAR",
    name: "Akkuyu Nükleer Güç Santrali (4,800 MW)",
    subtitle: "AKKUYU-NPP • GÜLNAR, MERSİN (TÜRKİYE)",
    lat: 36.1436,
    lon: 33.5386,
    zoom: 15.0,
    pitch: 65,
    riskLevel: "STABLE",
    details:
      "4x VVER-1200 reaktör sahası, deniz suyu pompalama istasyonları ve Doğu Akdeniz kıyı limanı yüksek çözünürlüklü 3D uydu görünümü.",
    correlatedAssets: ["XU100", "AKSEN.IS", "ENJSA.IS"],
  },
];

const QUICK_3D_PRESETS: Array<{
  label: string;
  lat: number;
  lon: number;
  zoom: number;
  pitch: number;
  bearing: number;
  target?: SelectedEarthTarget;
}> = [
  {
    label: "🌍 Uzayдан Tam Küre",
    lat: 28.0,
    lon: 35.0,
    zoom: 2.1,
    pitch: 15,
    bearing: 0,
  },
  {
    label: "🇹🇷 İstanbul Boğazı 3D",
    lat: 41.042,
    lon: 29.035,
    zoom: 13.6,
    pitch: 68,
    bearing: 22,
  },
  {
    label: "🛢️ Hürmüz Boğazı 3D",
    lat: 26.566,
    lon: 56.25,
    zoom: 9.8,
    pitch: 62,
    bearing: -35,
  },
  {
    label: "☢️ Zaporizhzhia Nükleer (Reaktör Yakın Plan)",
    lat: 47.5086,
    lon: 34.5844,
    zoom: 15.2,
    pitch: 66,
    bearing: 40,
    target: NUCLEAR_TARGETS[0],
  },
  {
    label: "☢️ Natanz Tesisleri 3D Dağ Kabartması",
    lat: 33.7244,
    lon: 51.7275,
    zoom: 14.4,
    pitch: 68,
    bearing: -20,
    target: NUCLEAR_TARGETS[1],
  },
  {
    label: "🚢 Babülmendep & Kızıldeniz",
    lat: 12.583,
    lon: 43.333,
    zoom: 10.2,
    pitch: 60,
    bearing: 15,
  },
  {
    label: "🚢 Süveyş Kanalı (Port Said / İsmailiye)",
    lat: 30.585,
    lon: 32.305,
    zoom: 12.8,
    pitch: 62,
    bearing: 0,
  },
  {
    label: "💻 TSMC Hsinchu Fabrika Kampüsü (Tayvan)",
    lat: 24.7736,
    lon: 121.0114,
    zoom: 15.2,
    pitch: 65,
    bearing: -15,
  },
];

export default function GoogleEarth3DMapLibre() {
  const { focusedCoordinates } = useIDEStore();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  const [selectedTarget, setSelectedTarget] = useState<SelectedEarthTarget>(NUCLEAR_TARGETS[0]);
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

  // Build unified interactive targets list
  const allTargets = React.useMemo<SelectedEarthTarget[]>(() => {
    const list: SelectedEarthTarget[] = [...NUCLEAR_TARGETS];

    ACTIVE_CONFLICT_THEATERS.forEach((c) => {
      list.push({
        id: c.id,
        category: "CONFLICT",
        name: `⚔️ ${c.name}`,
        subtitle: `CEPHE: ${c.theater} • ${c.activeUnitsCount} Tugay/Birim`,
        lat: c.lat,
        lon: c.lon,
        zoom: 11.5,
        pitch: 62,
        riskLevel: c.threatLevel === "EXTREME" ? "CRITICAL" : "HIGH",
        details: `${c.region} | Taraflar: ${c.belligerents.join(" vs ")} | Durum: ${c.tacticalStatus}`,
        correlatedAssets: c.correlatedAssets,
      });
    });

    STRATEGIC_CHOKEPOINTS.forEach((chk) => {
      list.push({
        id: `chk-${chk.id}`,
        category: "CHOKEPOINT",
        name: `⚓ ${chk.name}`,
        subtitle: `GÜNLÜK PETROL: ${chk.dailyCrudeThroughputMbpd}M Varil • ${chk.activeTankerCount} AIS Tanker`,
        lat: chk.lat,
        lon: chk.lng,
        zoom: 11.2,
        pitch: 62,
        riskLevel: chk.currentRiskLevel === "HIGH_ALERT" ? "CRITICAL" : "HIGH",
        details: `${chk.lastIncidentReport} | Savaş Sigorta Primi: +${chk.insuranceWarRiskPremiumPct}%`,
        correlatedAssets: ["BZ=F (Brent)", "CL=F (WTI)", "BDI", "FRO"],
      });
    });

    LIVE_MILITARY_FLIGHT_TRACKS.forEach((ac) => {
      list.push({
        id: `ac-${ac.icao24}`,
        category: "SIGINT_AIR",
        name: `🛩️ ${ac.callsign} — ${ac.type}`,
        subtitle: `${ac.operator} • İRTİFA: ${ac.altitudeMeters.toLocaleString()}m • HIZ: ${ac.speedKnots} kts`,
        lat: ac.lat,
        lon: ac.lon,
        zoom: 9.5,
        pitch: 55,
        riskLevel: ac.interceptRisk === "CRITICAL" ? "CRITICAL" : "HIGH",
        details: `Bölge: ${ac.theater} | Görev: ${ac.missionProfile}`,
        correlatedAssets: ["LMT", "RTX", "ASELS.IS", "BZ=F"],
      });
    });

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

    return list;
  }, []);

  const flyToTarget = useCallback((t: SelectedEarthTarget) => {
    setSelectedTarget(t);
    if (mapRef.current) {
      mapRef.current.flyTo({
        center: [t.lon, t.lat],
        zoom: t.zoom,
        pitch: t.pitch,
        bearing: 20,
        duration: 2600,
        essential: true,
      });
    }
  }, []);

  useEffect(() => {
    if (focusedCoordinates && mapRef.current) {
      const [lat, lon] = focusedCoordinates;
      mapRef.current.flyTo({
        center: [lon, lat],
        zoom: 14,
        pitch: 62,
        bearing: 25,
        duration: 2500,
        essential: true,
      });
    }
  }, [focusedCoordinates]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      center: [34.5, 34.0],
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
      // 1. Add Tactical Frontlines, Pipelines, Subsea Cables & Cyber Attack Arcs as GeoJSON lines
      const geojsonFeatures: any[] = [];

      // Tactical Frontlines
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

      // Strategic Oil & Gas Pipelines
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

      // Submarine Fiber Cables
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

      // Cyber Attack Arcs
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

      // 2. Mount Interactive Pulsing 3D Markers on the Globe
      allTargets.forEach((target) => {
        const el = document.createElement("div");
        el.className = "cursor-pointer group";

        const badgeColor =
          target.category === "NUCLEAR"
            ? "border-rose-500 bg-rose-950/90 text-rose-200"
            : target.category === "CONFLICT"
            ? "border-red-500 bg-red-950/90 text-red-200"
            : target.category === "CHOKEPOINT"
            ? "border-amber-400 bg-amber-950/90 text-amber-200"
            : target.category === "SATELLITE"
            ? "border-emerald-400 bg-emerald-950/90 text-emerald-200"
            : "border-cyan-400 bg-cyan-950/90 text-cyan-200";

        const shortTag =
          target.category === "NUCLEAR"
            ? "☢️ NÜKLEER"
            : target.category === "CONFLICT"
            ? "⚔️ ÇATIŞMA"
            : target.category === "CHOKEPOINT"
            ? "⚓ BOĞAZ/AIS"
            : target.category === "SATELLITE"
            ? "🛰️ UYDU"
            : "🛩️ SIGINT";

        el.innerHTML = `
          <div class="flex items-center gap-1 px-2 py-0.5 rounded-full border ${badgeColor} shadow-lg text-[10px] font-mono font-bold whitespace-nowrap hover:scale-110 transition-transform">
            <span>${shortTag}</span>
            <span class="max-w-[130px] truncate">${target.name.replace(/^[^\s]+\s/, "")}</span>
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
    });

    mapRef.current = map;

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [allTargets, flyToTarget]);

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

  return (
    <div className="relative w-full h-full flex flex-col bg-[#030711] overflow-hidden font-mono select-none">
      {/* Top Google Earth 3D Quick-Fly & Sensor Bar */}
      <div className="z-20 bg-slate-950/95 border-b border-slate-800 px-3 py-2 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-[10px]">
              GOOGLE EARTH 3D WEBGL + 0.15m UYDU + 3D ARAZİ (DEM)
            </span>
            <span className="text-[11px] text-slate-300">
              Uzaydan Bireysel Gemi, Liman, Nükleer Reaktör Kubbesi ve Dağ Kabartmasına Kesintisiz 3D Yakınlaştırma
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {[
              { id: "OPTICAL_3D", label: "👁️ Gerçek 3D Optik Uydu" },
              { id: "SAR_RADAR", label: "📡 Sentinel-1 SAR Radar" },
              { id: "THERMAL_IR", label: "🔥 NASA FIRMS Termal IR" },
            ].map((mode) => (
              <button
                key={mode.id}
                onClick={() => setSpectralFilter(mode.id as any)}
                className={`px-2.5 py-1 rounded text-[10px] font-bold border transition ${
                  spectralFilter === mode.id
                    ? "bg-cyan-500 text-black border-cyan-400"
                    : "bg-slate-900 text-slate-300 border-slate-700 hover:text-white"
                }`}
              >
                {mode.label}
              </button>
            ))}

            <button
              onClick={toggleTerrain}
              className={`px-2.5 py-1 rounded text-[10px] font-bold border transition ${
                terrain3DEnabled
                  ? "bg-amber-500/25 border-amber-400 text-amber-200"
                  : "bg-slate-900 border-slate-700 text-slate-400"
              }`}
            >
              ⛰️ 3D Dağ/Arazi: {terrain3DEnabled ? "AÇIK (1.65x)" : "KAPALI"}
            </button>

            <button
              onClick={toggleLabels}
              className={`px-2 py-1 rounded text-[10px] font-bold border transition ${
                showLabels
                  ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                  : "bg-slate-900 border-slate-700 text-slate-400"
              }`}
            >
              🏷️ Şehir/Sınır İsimleri
            </button>
          </div>
        </div>

        {/* 1-Click 3D Camera Presets */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <span className="text-[10px] text-amber-400 font-bold shrink-0">⚡ 3D KAMERA UÇUŞ NOKTALARI:</span>
          {QUICK_3D_PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => {
                if (preset.target) setSelectedTarget(preset.target);
                mapRef.current?.flyTo({
                  center: [preset.lon, preset.lat],
                  zoom: preset.zoom,
                  pitch: preset.pitch,
                  bearing: preset.bearing,
                  duration: 2500,
                  essential: true,
                });
              }}
              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-cyan-500/25 border border-slate-700 hover:border-cyan-400 text-[10px] text-slate-200 shrink-0 transition"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main 3D Globe & Terrain Viewport */}
      <div className="relative flex-1 w-full h-full overflow-hidden">
        <div
          ref={mapContainerRef}
          className="w-full h-full"
          style={{
            filter:
              spectralFilter === "SAR_RADAR"
                ? "grayscale(100%) contrast(190%) brightness(92%)"
                : spectralFilter === "THERMAL_IR"
                ? "sepia(100%) hue-rotate(-45deg) saturate(300%) contrast(145%)"
                : "none",
          }}
        />

        {/* Top-Left Live Orbital Telemetry HUD */}
        <div className="absolute top-3 left-3 z-10 bg-black/80 backdrop-blur-md border border-cyan-500/40 rounded-xl px-3 py-2 text-[10px] text-slate-200 space-y-1 pointer-events-none">
          <div className="text-cyan-400 font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>CANLI 3D UYDU KÜRESİ &amp; DEM ARAZİ MOTORU</span>
          </div>
          <div className="flex items-center gap-3 text-slate-300">
            <span>LAT: {cameraTelemetry.lat}°</span>
            <span>LON: {cameraTelemetry.lon}°</span>
            <span>ZOOM: {cameraTelemetry.zoom}x</span>
            <span>EĞİM (PITCH): {cameraTelemetry.pitch}°</span>
          </div>
          <div className="text-[9px] text-amber-300">
            İpucu: Sol tık basılı tutarak döndürün • Sağ tık (veya Ctrl+Sol tık) ile 3D eğimi (dağ/bina açısını) değiştirin • Tekerlekle sokak/reaktör seviyesine inin
          </div>
        </div>

        {/* Bottom-Right Selected Target Intelligence & Financial Hedge Card */}
        {selectedTarget && (
          <div className="absolute bottom-4 right-4 z-10 w-96 max-w-[92vw] bg-slate-950/95 backdrop-blur-xl border border-cyan-500/50 rounded-2xl p-3.5 shadow-2xl space-y-2.5 text-xs">
            <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2">
              <div>
                <div className="text-[9px] text-cyan-400 font-bold uppercase">
                  🛰️ KİLİTLİ 3D UYDU HEDEFİ ({selectedTarget.category})
                </div>
                <div className="font-bold text-white text-xs mt-0.5">{selectedTarget.name}</div>
                <div className="text-[10px] text-amber-300">{selectedTarget.subtitle}</div>
              </div>
              <span
                className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                  selectedTarget.riskLevel === "CRITICAL"
                    ? "bg-red-500/25 border border-red-500/50 text-red-300"
                    : "bg-emerald-500/25 border border-emerald-500/50 text-emerald-300"
                }`}
              >
                {selectedTarget.riskLevel}
              </span>
            </div>

            <div className="text-[10px] text-slate-300 leading-relaxed">{selectedTarget.details}</div>

            <div className="space-y-1">
              <div className="text-[9px] text-slate-400 font-bold">FİNANSAL VARLIK ETKİSİ &amp; HEDGE KORELASYONU:</div>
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

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() =>
                  mapRef.current?.flyTo({
                    center: [selectedTarget.lon, selectedTarget.lat],
                    zoom: 16.2,
                    pitch: 70,
                    bearing: 35,
                    duration: 2200,
                  })
                }
                className="py-1.5 rounded bg-cyan-500 text-black font-bold text-[10px] hover:brightness-110 transition"
              >
                🔍 MAKSİMUM 0.15m YAKIN PLAN (16x)
              </button>
              <button
                onClick={() =>
                  mapRef.current?.flyTo({
                    center: [selectedTarget.lon, selectedTarget.lat],
                    zoom: 4.5,
                    pitch: 25,
                    bearing: 0,
                    duration: 2000,
                  })
                }
                className="py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 font-bold text-[10px] transition"
              >
                🌐 YÖRÜNGE AÇISINA ÇIK
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

