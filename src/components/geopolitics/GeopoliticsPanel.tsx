"use client";
import { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import NurEarth3DGlobe from "./NurEarth3DGlobe";
import GoogleEarth3DMapLibre from "./GoogleEarth3DMapLibre";
import EagleCrest from "@/components/ui/EagleCrest";
import NurChart from "@/components/chart/NurChart";
import { STRATEGIC_CHOKEPOINTS } from "@/lib/geo/maritime-ais";
import { ORBITAL_SATELLITE_FLEET } from "@/lib/geo/orbitalIntelligenceFeeds";
import {
  buildGeoFinancialSignals,
  filterGeoSignalsByCategory,
  findGeoSignalByArcOrId,
  getNextAutoDirectorSignal,
  normalizeSignalTicker,
  type AssetCategory,
  type GeoFinancialSignal,
} from "@/lib/geo/geoFinancialBridge";
import { resolveStoryArc } from "@/lib/media/storyArcStore";
import { useIDEStore } from "@/stores/useIDEStore";

interface ConflictEvent {
  id: string;
  event_date: string;
  event_type: string;
  sub_event_type: string;
  country: string;
  region: string;
  location: string;
  latitude: number;
  longitude: number;
  fatalities: number;
  source: string;
  notes: string;
  actor1: string;
  actor2: string;
  risk_score: number;
}

interface AssetImpact {
  symbol: string;
  name: string;
  direction: "up" | "down" | "neutral";
  impact: number;
  reason: string;
}

interface Hotspot {
  country: string;
  events: number;
  fatalities: number;
  riskLevel: string;
}

interface ConflictSummary {
  totalEvents: number;
  totalFatalities: number;
  hotspots: Hotspot[];
  recentEvents: ConflictEvent[];
  assetImpacts: AssetImpact[];
  lastUpdated: string;
}

const RISK_COLORS: Record<string, string> = {
  critical: "#ef4444",
  high: "#f97316",
  elevated: "#eab308",
  moderate: "#3b82f6",
};

const EVENT_ICONS: Record<string, string> = {
  "Battles": "⚔",
  "Explosions/Remote violence": "💥",
  "Violence against civilians": "⚠",
  "Riots": "🔥",
  "Protests": "✊",
  "Strategic developments": "🎯",
};

function StatCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div className="rounded-lg p-3 border" style={{ background: "var(--ag-bg)", borderColor: "var(--ag-border)" }}>
      <div className="text-[10px] uppercase tracking-wider mb-1" style={{ color: "var(--ag-muted)" }}>{label}</div>
      <div className="text-xl font-bold tabular-nums" style={{ color: color || "var(--ag-text)" }}>{value}</div>
      {sub && <div className="text-[10px] mt-0.5" style={{ color: "var(--ag-muted)" }}>{sub}</div>}
    </div>
  );
}

function RiskMeter({ score }: { score: number }) {
  const color = score >= 80 ? "#ef4444" : score >= 60 ? "#f97316" : score >= 40 ? "#eab308" : "#22c55e";
  const label = score >= 80 ? "CRITICAL" : score >= 60 ? "HIGH" : score >= 40 ? "ELEVATED" : "LOW";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: "var(--ag-border)" }}>
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${score}%`, background: color }} />
      </div>
      <span className="text-[10px] font-bold tabular-nums" style={{ color, minWidth: 60, textAlign: "right" }}>
        {score} {label}
      </span>
    </div>
  );
}

function HotspotRow({ spot }: { spot: Hotspot }) {
  const color = RISK_COLORS[spot.riskLevel] || RISK_COLORS.moderate;
  return (
    <div className="flex items-center gap-2 py-1.5 px-2 rounded hover:bg-white/5 transition-colors">
      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
      <span className="text-xs flex-1 truncate" style={{ color: "var(--ag-text)" }}>{spot.country}</span>
      <span className="text-[10px] tabular-nums" style={{ color: "var(--ag-muted)" }}>{spot.events} events</span>
      {spot.fatalities > 0 && (
        <span className="text-[10px] tabular-nums font-medium" style={{ color: "#ef4444" }}>{spot.fatalities} KIA</span>
      )}
      <span
        className="text-[9px] px-1.5 py-0.5 rounded font-medium uppercase"
        style={{ background: `${color}20`, color }}
      >
        {spot.riskLevel}
      </span>
    </div>
  );
}

function AssetImpactRow({ asset }: { asset: AssetImpact }) {
  const color = asset.direction === "up" ? "#22c55e" : asset.direction === "down" ? "#ef4444" : "var(--ag-muted)";
  const arrow = asset.direction === "up" ? "▲" : asset.direction === "down" ? "▼" : "◆";
  return (
    <div className="flex items-center gap-2 py-1.5 px-2 rounded hover:bg-white/5 transition-colors">
      <span className="text-sm" style={{ color }}>{arrow}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium" style={{ color: "var(--ag-text)" }}>{asset.name}</span>
          <span className="text-[10px] font-mono" style={{ color: "var(--ag-muted)" }}>{asset.symbol}</span>
        </div>
        <div className="text-[10px] truncate" style={{ color: "var(--ag-muted)" }}>{asset.reason}</div>
      </div>
      <div className="text-right flex-shrink-0">
        <div className="text-xs font-bold tabular-nums" style={{ color }}>
          {asset.direction === "up" ? "+" : asset.direction === "down" ? "-" : ""}{asset.impact}%
        </div>
        <div className="text-[9px]" style={{ color: "var(--ag-muted)" }}>impact</div>
      </div>
    </div>
  );
}

function EventRow({ event }: { event: ConflictEvent }) {
  const icon = EVENT_ICONS[event.event_type] || "📍";
  const riskColor = event.risk_score >= 80 ? "#ef4444" : event.risk_score >= 60 ? "#f97316" : event.risk_score >= 40 ? "#eab308" : "#3b82f6";
  return (
    <div className="py-2 px-2 border-b hover:bg-white/5 transition-colors" style={{ borderColor: "var(--ag-border)" }}>
      <div className="flex items-start gap-2">
        <span className="text-sm flex-shrink-0 mt-0.5">{icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium" style={{ color: "var(--ag-text)" }}>
              {event.country} — {event.location}
            </span>
            <span
              className="text-[9px] px-1 py-0.5 rounded"
              style={{ background: `${riskColor}20`, color: riskColor }}
            >
              {event.risk_score}
            </span>
          </div>
          <div className="text-[10px] mt-0.5" style={{ color: "var(--ag-muted)" }}>
            {event.event_type}{event.sub_event_type ? ` — ${event.sub_event_type}` : ""}
          </div>
          {event.notes && (
            <div className="text-[10px] mt-1 leading-relaxed" style={{ color: "var(--ag-muted)" }}>
              {event.notes}
            </div>
          )}
          <div className="flex items-center gap-3 mt-1">
            <span className="text-[9px]" style={{ color: "var(--ag-muted)" }}>{event.event_date}</span>
            {event.fatalities > 0 && (
              <span className="text-[9px] font-medium" style={{ color: "#ef4444" }}>{event.fatalities} fatalities</span>
            )}
            <span className="text-[9px]" style={{ color: "var(--ag-muted)" }}>{event.actor1}</span>
            <span className="text-[9px]" style={{ color: "var(--ag-muted)" }}>src: {event.source}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function WorldHeatMap({ hotspots }: { hotspots: Hotspot[] }) {
  const countryPositions: Record<string, { x: number; y: number }> = {
    "Ukraine": { x: 57, y: 28 },
    "Russia": { x: 68, y: 22 },
    "Syria": { x: 58, y: 35 },
    "Israel": { x: 56, y: 37 },
    "Palestine": { x: 56, y: 37.5 },
    "Iran": { x: 62, y: 35 },
    "Iraq": { x: 60, y: 35 },
    "Yemen": { x: 60, y: 43 },
    "Sudan": { x: 55, y: 43 },
    "South Sudan": { x: 55, y: 47 },
    "Nigeria": { x: 46, y: 47 },
    "Somalia": { x: 60, y: 48 },
    "Ethiopia": { x: 58, y: 47 },
    "DR Congo": { x: 52, y: 52 },
    "Democratic Republic of Congo": { x: 52, y: 52 },
    "Mali": { x: 42, y: 42 },
    "Burkina Faso": { x: 42, y: 44 },
    "Niger": { x: 46, y: 42 },
    "Mozambique": { x: 58, y: 58 },
    "Myanmar": { x: 75, y: 40 },
    "Afghanistan": { x: 66, y: 34 },
    "Pakistan": { x: 67, y: 36 },
    "India": { x: 70, y: 40 },
    "Colombia": { x: 26, y: 48 },
    "Mexico": { x: 20, y: 40 },
    "Haiti": { x: 26, y: 42 },
    "Libya": { x: 50, y: 36 },
    "Turkey": { x: 56, y: 32 },
    "Lebanon": { x: 57, y: 35 },
    "Taiwan": { x: 82, y: 38 },
    "China": { x: 78, y: 34 },
    "Philippines": { x: 82, y: 44 },
    "South Africa": { x: 52, y: 64 },
    "Kenya": { x: 58, y: 50 },
    "Cameroon": { x: 48, y: 48 },
    "Chad": { x: 50, y: 42 },
  };

  return (
    <div className="relative rounded-lg overflow-hidden border" style={{ background: "#0a1628", borderColor: "var(--ag-border)", height: 220 }}>
      <svg viewBox="0 0 100 75" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="glow-critical">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="glow-high">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="glow-elevated">
            <stop offset="0%" stopColor="#eab308" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#eab308" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width="100" height="75" fill="#0a1628" />
        <line x1="0" y1="25" x2="100" y2="25" stroke="#1a2a44" strokeWidth="0.15" strokeDasharray="1,2" />
        <line x1="0" y1="37.5" x2="100" y2="37.5" stroke="#1a2a44" strokeWidth="0.15" strokeDasharray="1,2" />
        <line x1="0" y1="50" x2="100" y2="50" stroke="#1a2a44" strokeWidth="0.15" strokeDasharray="1,2" />
        <line x1="25" y1="0" x2="25" y2="75" stroke="#1a2a44" strokeWidth="0.15" strokeDasharray="1,2" />
        <line x1="50" y1="0" x2="50" y2="75" stroke="#1a2a44" strokeWidth="0.15" strokeDasharray="1,2" />
        <line x1="75" y1="0" x2="75" y2="75" stroke="#1a2a44" strokeWidth="0.15" strokeDasharray="1,2" />

        {hotspots.map((spot) => {
          const pos = countryPositions[spot.country];
          if (!pos) return null;
          const color = RISK_COLORS[spot.riskLevel] || RISK_COLORS.moderate;
          const r = Math.min(4, 1.2 + spot.events * 0.15);
          const glowR = r * 3;
          const glowId = spot.riskLevel === "critical" ? "glow-critical" : spot.riskLevel === "high" ? "glow-high" : "glow-elevated";
          return (
            <g key={spot.country}>
              <circle cx={pos.x} cy={pos.y} r={glowR} fill={`url(#${glowId})`}>
                <animate attributeName="r" values={`${glowR};${glowR * 1.3};${glowR}`} dur="3s" repeatCount="indefinite" />
              </circle>
              <circle cx={pos.x} cy={pos.y} r={r} fill={color} fillOpacity="0.8" stroke={color} strokeWidth="0.3">
                <animate attributeName="fillOpacity" values="0.8;0.4;0.8" dur="2s" repeatCount="indefinite" />
              </circle>
              <text x={pos.x} y={pos.y - r - 1} textAnchor="middle" fill="#94a3b8" fontSize="2" fontFamily="monospace">
                {spot.country}
              </text>
            </g>
          );
        })}

        <text x="2" y="4" fill="#334155" fontSize="2.5" fontFamily="monospace">GEOPOLITICAL RISK MAP</text>
        <text x="2" y="72" fill="#334155" fontSize="1.8" fontFamily="monospace">ACLED + UCDP Live Feed</text>
      </svg>

      <div className="absolute bottom-2 right-2 flex items-center gap-3">
        {["critical", "high", "elevated", "moderate"].map((level) => (
          <div key={level} className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: RISK_COLORS[level] }} />
            <span className="text-[8px] uppercase" style={{ color: "#64748b" }}>{level}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const CATEGORY_TRANSLATIONS: Record<string, { id: AssetCategory; label: string }[]> = {
  en: [
    { id: "ALL", label: "🌐 ALL" },
    { id: "EQUITIES", label: "📈 EQUITIES" },
    { id: "COMMODITIES", label: "🛢️ COMMODITIES" },
    { id: "CRYPTO", label: "₿ CRYPTO" },
    { id: "FX_RATES", label: "💱 FX & RATES" },
    { id: "CYBER", label: "🛡️ CYBER" },
  ],
  de: [
    { id: "ALL", label: "🌐 ALLE" },
    { id: "EQUITIES", label: "📈 AKTIEN" },
    { id: "COMMODITIES", label: "🛢️ ROHSTOFFE" },
    { id: "CRYPTO", label: "₿ KRYPTO" },
    { id: "FX_RATES", label: "💱 DEVISEN / ZINSEN" },
    { id: "CYBER", label: "🛡️ CYBER" },
  ],
  tr: [
    { id: "ALL", label: "🌐 TÜMÜ" },
    { id: "EQUITIES", label: "📈 BORSALAR" },
    { id: "COMMODITIES", label: "🛢️ EMTİA" },
    { id: "CRYPTO", label: "₿ KRİPTO" },
    { id: "FX_RATES", label: "💱 DÖVİZ / FAİZ" },
    { id: "CYBER", label: "🛡️ SİBER" },
  ],
  es: [
    { id: "ALL", label: "🌐 TODOS" },
    { id: "EQUITIES", label: "📈 BOLSAS" },
    { id: "COMMODITIES", label: "🛢️ COMMODITIES" },
    { id: "CRYPTO", label: "₿ CRIPTO" },
    { id: "FX_RATES", label: "💱 DIVISAS / TIPOS" },
    { id: "CYBER", label: "🛡️ CIBER" },
  ],
};

export default function GeopoliticsPanel({ tier = "PRO" }: { tier?: "FREE" | "PRO" }) {
  const {
    setFocusedCoordinates,
    globeAssetFilter,
    setGlobeAssetFilter,
    autopilotPaused,
    setAutopilotPaused,
    activeGeoEvent,
    setActiveGeoEvent,
    activeArcId,
    setPauseThreeRender,
    activeSymbol,
    setActiveSymbol,
    locale,
    setActiveView,
  } = useIDEStore();

  const lang = (locale || "en").toLowerCase().slice(0, 2);
  const categoryOptions = CATEGORY_TRANSLATIONS[lang] || CATEGORY_TRANSLATIONS.en;

  const tabLabels = useMemo(() => {
    switch (lang) {
      case "de":
        return { sar: "📡 SAR Engpässe", events: "⚔ Ereignisse", assets: "📈 Vermögenswerte", refresh: "Aktualisieren" };
      case "tr":
        return { sar: "📡 SAR Boğazlar", events: "⚔ Olaylar", assets: "📈 Varlıklar", refresh: "Yenile" };
      case "es":
        return { sar: "📡 SAR Estrechos", events: "⚔ Eventos", assets: "📈 Activos", refresh: "Actualizar" };
      default:
        return { sar: "📡 SAR Chokepoints", events: "⚔ Events", assets: "📈 Assets", refresh: "Refresh" };
    }
  }, [lang]);
  const [data, setData] = useState<ConflictSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"google-earth-3d" | "earth-3d" | "sar-radar" | "overview" | "events" | "assets">("google-earth-3d");
  const [sarFilter, setSarFilter] = useState<"OPTICAL" | "SAR" | "THERMAL">("SAR");
  const [autoDirectorIntervalSec, setAutoDirectorIntervalSec] = useState<15 | 25 | 45>(25);

  const geoSignals = useMemo(() => buildGeoFinancialSignals(), []);
  const filteredSignals = useMemo(
    () => filterGeoSignalsByCategory(geoSignals, globeAssetFilter),
    [geoSignals, globeAssetFilter]
  );

  // Triple-Sync Bridge: resolve ?arc= story arc IDs cleanly to geo coordinates + signal ticker
  useEffect(() => {
    if (!activeArcId) return;
    const arcRecord = resolveStoryArc(activeArcId);
    const matchedSignal = findGeoSignalByArcOrId(
      geoSignals,
      activeArcId,
      arcRecord?.signalId
    );
    if (matchedSignal) {
      setAutopilotPaused(true);
      setActiveGeoEvent(matchedSignal);
      setActiveSymbol(normalizeSignalTicker(matchedSignal.primaryTicker));
      setFocusedCoordinates([matchedSignal.lat, matchedSignal.lon]);
    } else if (arcRecord) {
      setAutopilotPaused(true);
      setActiveSymbol(normalizeSignalTicker(arcRecord.primaryTicker));
      setFocusedCoordinates([arcRecord.lat, arcRecord.lon]);
    }
  }, [
    activeArcId,
    geoSignals,
    setActiveGeoEvent,
    setActiveSymbol,
    setAutopilotPaused,
    setFocusedCoordinates,
  ]);

  // Sync Three.js pause state with MapLibre 3D view (Intel HD 620 WebGL safety)
  useEffect(() => {
    setPauseThreeRender(activeTab === "google-earth-3d");
    return () => setPauseThreeRender(false);
  }, [activeTab, setPauseThreeRender]);

  // Select top filtered signal when category filter changes (unless deep-linked ?arc= is active)
  useEffect(() => {
    if (activeArcId || filteredSignals.length === 0) return;
    if (!activeGeoEvent || (globeAssetFilter !== "ALL" && activeGeoEvent.assetCategory !== globeAssetFilter)) {
      setActiveGeoEvent(filteredSignals[0]);
    }
  }, [activeArcId, filteredSignals, globeAssetFilter, activeGeoEvent, setActiveGeoEvent]);

  // Autonomous Geo-Financial Auto-Director (calm dwell interval so visuals & news settle cleanly)
  useEffect(() => {
    if (autopilotPaused || (activeTab !== "google-earth-3d" && activeTab !== "earth-3d")) return;
    const timer = setInterval(() => {
      const next = getNextAutoDirectorSignal(
        filteredSignals,
        activeGeoEvent?.id ?? null
      );
      if (next) setActiveGeoEvent(next);
    }, autoDirectorIntervalSec * 1000);
    return () => clearInterval(timer);
  }, [autopilotPaused, activeTab, filteredSignals, activeGeoEvent, setActiveGeoEvent, autoDirectorIntervalSec]);

  // Allow ESC key to quickly exit full 3D Earth back to the 3-column Markets & Charts workspace
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveView("dashboard");
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [setActiveView]);

  const currentSignal: GeoFinancialSignal | null = activeGeoEvent ?? filteredSignals[0] ?? null;
  const chartSymbol = currentSignal
    ? normalizeSignalTicker(currentSignal.primaryTicker)
    : activeSymbol;
  const chartMarkers = useMemo(
    () =>
      currentSignal
        ? [
            {
              time: currentSignal.timestampSec,
              label: `${currentSignal.assetCategory} · ${currentSignal.historicalCorrelation}`,
              color:
                currentSignal.historicalCorrelation === "TYPICALLY_UP"
                  ? "#22c55e"
                  : currentSignal.historicalCorrelation === "TYPICALLY_DOWN"
                    ? "#ef4444"
                    : "#f59e0b",
            },
          ]
        : [],
    [currentSignal]
  );

  const handleSelectSignal = (sig: GeoFinancialSignal) => {
    setAutopilotPaused(true);
    setActiveGeoEvent(sig);
  };

  const handleSatelliteZoom = (sig: GeoFinancialSignal) => {
    setAutopilotPaused(true);
    setActiveGeoEvent(sig);
    setActiveTab("google-earth-3d");
    setFocusedCoordinates([sig.lat, sig.lon]);
  };

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/conflicts");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 300000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const globalRiskScore = data
    ? Math.min(100, Math.round(data.hotspots.reduce((sum, h) =>
        sum + (h.riskLevel === "critical" ? 25 : h.riskLevel === "high" ? 15 : h.riskLevel === "elevated" ? 8 : 3), 0)))
    : 0;

  const isDataDependentTab = activeTab === "overview" || activeTab === "events" || activeTab === "assets";

  if (isDataDependentTab && loading && !data) {
    return (
      <div className="flex items-center justify-center h-full" style={{ background: "var(--ag-bg)" }}>
        <div className="text-center">
          <div className="text-2xl mb-2 animate-pulse">{"🌍"}</div>
          <div className="text-xs" style={{ color: "var(--ag-muted)" }}>NUR Earth 3D & Geopolitical Intelligence Loading...</div>
        </div>
      </div>
    );
  }

  if (isDataDependentTab && error && !data) {
    return (
      <div className="flex items-center justify-center h-full" style={{ background: "var(--ag-bg)" }}>
        <div className="text-center">
          <div className="text-2xl mb-2">{"⚠️"}</div>
          <div className="text-xs mb-2" style={{ color: "#ef4444" }}>{error}</div>
          <button onClick={fetchData} className="text-xs px-3 py-1 rounded" style={{ background: "var(--ag-accent)", color: "var(--ag-bg)" }}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: "var(--ag-bg)" }}>
      {/* Top Bar with Sovereign Header */}
      <div className="flex items-center justify-between px-3 py-1 border-b shrink-0 h-8" style={{ borderColor: "var(--ag-border)", background: "rgba(0,0,0,0.3)" }}>
        <div className="flex items-center gap-2">
          <EagleCrest size={18} />
          <span className="text-xs font-bold font-serif text-cyan-300 hidden sm:inline">NUR Earth &amp; Geopolitics</span>
          <span className="text-[8px] px-1.5 py-0.2 rounded font-mono font-bold bg-red-500/20 text-red-400">
            LIVE FEED
          </span>
        </div>
        <div className="flex items-center gap-1">
          {(
            [
              { id: "google-earth-3d" as const, label: "🛰️ 3D Earth" },
              { id: "earth-3d" as const, label: "🌐 Three.js" },
              { id: "sar-radar" as const, label: tabLabels.sar },
              { id: "overview" as const, label: "📊 Risk" },
              { id: "events" as const, label: tabLabels.events },
              { id: "assets" as const, label: tabLabels.assets },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="px-2 py-0.5 text-[10px] rounded transition-colors font-mono font-semibold"
              style={{
                background: activeTab === tab.id ? "rgba(56,189,248,0.25)" : "transparent",
                color: activeTab === tab.id ? "#38bdf8" : "var(--ag-muted)",
                border: activeTab === tab.id ? "1px solid rgba(56,189,248,0.5)" : "1px solid transparent",
              }}
            >
              {tab.label}
            </button>
          ))}
          <button
            onClick={fetchData}
            className="ml-1 p-1 rounded hover:bg-white/5 transition-colors"
            title={tabLabels.refresh}
          >
            <svg width="10" height="10" viewBox="0 0 16 16" fill="var(--ag-muted)">
              <path d="M13.65 2.35A8 8 0 1 0 16 8h-2a6 6 0 1 1-1.76-4.24L10 6h6V0l-2.35 2.35z" />
            </svg>
          </button>
          <div className="h-4 w-px bg-white/10 mx-1" />
          <button
            onClick={() => setActiveView("dashboard")}
            className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/10 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 flex items-center gap-1 transition-all"
            title="Minimize 3D Earth into background shadow mode"
          >
            <span>🗕</span>
            <span className="hidden sm:inline">Minimize</span>
          </button>
          <button
            onClick={() => setActiveView("dashboard")}
            className="px-2 py-0.5 rounded text-[10px] font-mono bg-red-500/15 hover:bg-red-500/30 text-red-300 border border-red-500/40 flex items-center gap-1 transition-all font-bold"
            title="Close 3D Earth and return to World Markets & Charts (ESC)"
          >
            <span>✖</span>
            <span className="hidden sm:inline">Close</span>
          </button>
        </div>
      </div>

      {/* Asset Category & Auto-Director Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1 border-b border-cyan-500/15 bg-[#060911] shrink-0 font-mono text-[10px]">
        <div className="flex flex-wrap items-center gap-1">
          {categoryOptions.map((cat) => {
            const active = globeAssetFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setGlobeAssetFilter(cat.id)}
                className={`px-2 py-0.5 rounded border transition ${
                  active
                    ? "bg-cyan-500/20 border-cyan-400 text-cyan-200 font-bold"
                    : "bg-slate-900/70 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutopilotPaused(!autopilotPaused)}
            className={`px-2.5 py-0.5 rounded border font-bold transition ${
              !autopilotPaused
                ? "bg-emerald-500/15 border-emerald-400/50 text-emerald-300"
                : "bg-amber-500/15 border-amber-400/50 text-amber-300"
            }`}
          >
            {!autopilotPaused ? `🎬 AUTO-DIRECTOR ON (${autoDirectorIntervalSec}s)` : "⏸ AUTO-DIRECTOR DURAKLATILDI"}
          </button>
          <div className="flex items-center rounded border border-slate-800 bg-slate-900/70 overflow-hidden">
            {([15, 25, 45] as const).map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setAutoDirectorIntervalSec(sec)}
                title={`Olay geçiş süresini ${sec} saniye yap`}
                className={`px-1.5 py-0.5 text-[9px] font-bold transition ${
                  autoDirectorIntervalSec === sec
                    ? "bg-cyan-500/25 text-cyan-200"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {sec}s
              </button>
            ))}
          </div>
          {tier === "FREE" && (
            <Link
              href="/terminal"
              className="px-2 py-0.5 rounded border border-amber-500/30 bg-amber-500/10 text-amber-300 font-bold hover:bg-amber-500/20"
            >
              PRO: Full SAR &amp; Sovereign
            </Link>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        {(activeTab === "google-earth-3d" || activeTab === "earth-3d") && (
          <>
            {/* Mobile <768px 2D Lightweight Fallback (WebGL Safe) */}
            <div className="md:hidden h-full overflow-y-auto p-3 space-y-3 bg-[#060911] font-mono">
              {data && <WorldHeatMap hotspots={data.hotspots} />}
              {currentSignal && (
                <div className="rounded-lg border border-cyan-500/30 bg-slate-950 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-cyan-300 uppercase">
                      {currentSignal.assetCategory} · {chartSymbol}
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-amber-300">
                      Tarihsel Korelasyon: {currentSignal.historicalCorrelation}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-white">{currentSignal.title}</div>
                  <div className="text-[10px] text-slate-400">{currentSignal.causalMechanism}</div>
                  <div className="rounded border border-slate-800 overflow-hidden bg-[#05080f]">
                    <NurChart
                      symbol={chartSymbol}
                      interval="15m"
                      height={200}
                      compact
                      markers={chartMarkers}
                    />
                  </div>
                </div>
              )}
              <div className="space-y-1.5">
                {filteredSignals.slice(0, 6).map((sig) => (
                  <button
                    key={sig.id}
                    type="button"
                    onClick={() => handleSelectSignal(sig)}
                    className={`w-full text-left p-2.5 rounded border transition ${
                      currentSignal?.id === sig.id
                        ? "border-cyan-400 bg-cyan-500/10"
                        : "border-slate-800 bg-slate-900/60"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold text-cyan-300">{sig.primaryTicker}</span>
                      <span className="text-slate-400">{sig.affectedBourse}</span>
                    </div>
                    <div className="text-[11px] text-slate-200 mt-0.5 truncate">{sig.title}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Desktop 3D Globe + Synced Live Canvas2D Chart & Causality Drawer */}
            <div className="hidden md:flex h-full overflow-hidden">
              <div className="flex-1 min-w-0 h-full">
                {activeTab === "google-earth-3d" ? (
                  <GoogleEarth3DMapLibre
                    focusTarget={
                      currentSignal
                        ? {
                            lat: currentSignal.lat,
                            lon: currentSignal.lon,
                            zoom: 7.5,
                            pitch: 55,
                            title: currentSignal.title,
                            ticker: chartSymbol,
                          }
                        : null
                    }
                  />
                ) : (
                  <NurEarth3DGlobe />
                )}
              </div>

              <aside className="hidden lg:flex w-[390px] xl:w-[430px] border-l border-cyan-500/20 bg-[#070b14] flex-col shrink-0 overflow-y-auto font-mono">
                {currentSignal && (
                  <div className="p-3 space-y-2.5 border-b border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
                        {currentSignal.assetCategory} · {chartSymbol}
                      </span>
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded border ${
                          currentSignal.historicalCorrelation === "TYPICALLY_UP"
                            ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                            : currentSignal.historicalCorrelation === "TYPICALLY_DOWN"
                              ? "bg-red-500/15 border-red-500/30 text-red-300"
                              : "bg-amber-500/15 border-amber-500/30 text-amber-300"
                        }`}
                      >
                        Korelasyon: {currentSignal.historicalCorrelation}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-white leading-snug">
                      {currentSignal.title}
                    </div>
                    <div className="text-[10px] text-slate-400 leading-relaxed">
                      {currentSignal.causalMechanism}
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>{currentSignal.source}</span>
                      <span>
                        {currentSignal.lat.toFixed(2)}°, {currentSignal.lon.toFixed(2)}°
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSatelliteZoom(currentSignal)}
                        className="px-2 py-1 rounded text-[10px] font-bold bg-sky-500/20 border border-sky-400/40 text-sky-200 hover:bg-sky-500/30"
                      >
                        🛰️ Uydu Zoom
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSymbol(chartSymbol)}
                        className="px-2 py-1 rounded text-[10px] font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25"
                      >
                        📈 Senkron Sembol: {chartSymbol}
                      </button>
                    </div>

                    <div className="rounded-lg border border-slate-800 overflow-hidden bg-[#05080f]">
                      <NurChart
                        symbol={chartSymbol}
                        interval="15m"
                        height={230}
                        compact
                        markers={chartMarkers}
                      />
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {currentSignal.relatedTickers.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setActiveSymbol(normalizeSignalTicker(t))}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300 hover:border-cyan-400"
                        >
                          {normalizeSignalTicker(t)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-3 space-y-1.5 flex-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Canlı Jeo-Finansal Akış ({filteredSignals.length})
                  </div>
                  {filteredSignals.slice(0, 8).map((sig) => (
                    <button
                      key={sig.id}
                      type="button"
                      onClick={() => handleSelectSignal(sig)}
                      className={`w-full text-left p-2 rounded border transition ${
                        currentSignal?.id === sig.id
                          ? "border-cyan-400/60 bg-cyan-500/10"
                          : "border-slate-800/80 bg-slate-900/50 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold text-cyan-300">
                          {sig.primaryTicker} · {sig.assetCategory}
                        </span>
                        <span className="text-slate-400">Etki {sig.severity}</span>
                      </div>
                      <div className="text-[11px] text-slate-200 mt-0.5 line-clamp-1">
                        {sig.title}
                      </div>
                    </button>
                  ))}
                </div>
              </aside>
            </div>
          </>
        )}
        {activeTab === "sar-radar" && (
          <div className="p-4 space-y-4 overflow-y-auto h-full font-mono text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <div className="text-cyan-400 font-bold text-sm">
                  📡 SENTINEL-1 SAR RADAR, NASA FIRMS TERMAL &amp; 6 STRATEJİK BOĞAZ AIS KOMUTA GÜVERTESİ
                </div>
                <div className="text-[11px] text-slate-400">
                  Bulut/Gece Delici Sentinel-1 SAR Radar, 10m ESA Sentinel-2 Optik Uydu Karoları ve Canlı VLCC Tanker Akışı
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {[
                  { id: "OPTICAL", label: "👁️ 10m OPTİK RGB" },
                  { id: "SAR", label: "📡 SENTINEL-1 SAR RADAR" },
                  { id: "THERMAL", label: "🔥 NASA FIRMS TERMAL IR" },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setSarFilter(m.id as any)}
                    className={`px-2.5 py-1 rounded text-[10px] font-bold border transition ${
                      sarFilter === m.id
                        ? "bg-cyan-500/25 border-cyan-400 text-cyan-200"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 6 Strategic Maritime Chokepoints Live Satellite & AIS Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {STRATEGIC_CHOKEPOINTS.map((chk) => {
                const z = 10;
                const latRad = (chk.lat * Math.PI) / 180;
                const n = Math.pow(2, z);
                const x = Math.floor(((chk.lng + 180) / 360) * n);
                const y = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n);
                const tileUrl = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;

                return (
                  <div
                    key={chk.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/90 overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative h-36 border-b border-slate-800 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={tileUrl}
                        alt={chk.name}
                        className="w-full h-full object-cover"
                        style={{
                          filter:
                            sarFilter === "SAR"
                              ? "grayscale(100%) contrast(195%) brightness(88%)"
                              : sarFilter === "THERMAL"
                              ? "sepia(100%) hue-rotate(-45deg) saturate(330%) contrast(155%)"
                              : "none",
                        }}
                      />
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/75 border border-cyan-500/40 text-[9px] text-cyan-300 font-bold">
                        {sarFilter} PASS • {chk.lat.toFixed(2)}°N, {chk.lng.toFixed(2)}°E
                      </div>
                      <div
                        className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[9px] font-bold ${
                          chk.currentRiskLevel === "HIGH_ALERT"
                            ? "bg-red-500/80 text-white"
                            : chk.currentRiskLevel === "ELEVATED_RISK"
                            ? "bg-amber-500/80 text-black"
                            : "bg-emerald-500/80 text-black"
                        }`}
                      >
                        {chk.currentRiskLevel}
                      </div>
                    </div>

                    <div className="p-3 space-y-2">
                      <div className="font-bold text-white text-xs">{chk.name}</div>
                      <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                        <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                          <div className="text-slate-400 text-[9px]">Günlük Petrol</div>
                          <div className="text-amber-300 font-bold">{chk.dailyCrudeThroughputMbpd}M varil</div>
                        </div>
                        <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                          <div className="text-slate-400 text-[9px]">Aktif Tanker</div>
                          <div className="text-cyan-300 font-bold">{chk.activeTankerCount} AIS</div>
                        </div>
                        <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                          <div className="text-slate-400 text-[9px]">Savaş Sigorta</div>
                          <div className="text-rose-300 font-bold">+{chk.insuranceWarRiskPremiumPct}%</div>
                        </div>
                      </div>
                      <div className="text-[10px] text-slate-400 leading-relaxed">{chk.lastIncidentReport}</div>
                      <button
                        onClick={() => {
                          setFocusedCoordinates([chk.lat, chk.lng]);
                          setActiveTab("earth-3d");
                        }}
                        className="w-full py-1.5 rounded bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-500/50 text-cyan-200 font-bold text-[10px] transition"
                      >
                        🌐 3D KÜREDE UYDU NİŞANGAHINA KİLİTLE ➔
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Active Reconnaissance Satellite Pass Table */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3 space-y-2">
              <div className="text-xs font-bold text-amber-300">
                🛰️ AKTİF YÖRÜNGE KEŞİF UYDUSU FİLOSU (LEO / SSO CANLI TELEMETRİ)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
                {ORBITAL_SATELLITE_FLEET.map((sat) => (
                  <div key={sat.id} className="p-2.5 rounded bg-slate-900 border border-slate-800 space-y-1 text-[10px]">
                    <div className="font-bold text-cyan-300">{sat.name}</div>
                    <div className="text-amber-300 text-[9px]">{sat.code}</div>
                    <div className="text-slate-400 text-[9px]">{sat.resolutionGsd}</div>
                    <button
                      onClick={() => {
                        setFocusedCoordinates([sat.lat, sat.lon]);
                        setActiveTab("earth-3d");
                      }}
                      className="mt-1 w-full py-1 rounded bg-slate-800 hover:bg-cyan-500/25 text-slate-200 border border-slate-700 text-[9px] font-bold"
                    >
                      Yörüngeye Git ({sat.lat.toFixed(1)}°N)
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {activeTab === "overview" && data && (
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-4 gap-3">
              <StatCard label="Global Risk" value={globalRiskScore} sub="composite score" color={globalRiskScore >= 70 ? "#ef4444" : globalRiskScore >= 50 ? "#f97316" : "#eab308"} />
              <StatCard label="Active Conflicts" value={data.totalEvents} sub="last 30 days" />
              <StatCard label="Fatalities" value={data.totalFatalities.toLocaleString()} sub="reported" color="#ef4444" />
              <StatCard label="Hotspots" value={data.hotspots.filter((h) => h.riskLevel === "critical" || h.riskLevel === "high").length} sub="critical + high" color="#f97316" />
            </div>

            <div>
              <div className="text-[10px] uppercase tracking-wider mb-2 px-1" style={{ color: "var(--ag-muted)" }}>
                Global Risk Level
              </div>
              <RiskMeter score={globalRiskScore} />
            </div>

            <WorldHeatMap hotspots={data.hotspots} />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-[10px] uppercase tracking-wider mb-2 px-1" style={{ color: "var(--ag-muted)" }}>
                  Risk Hotspots ({data.hotspots.length})
                </div>
                <div className="rounded-lg border overflow-hidden" style={{ borderColor: "var(--ag-border)", background: "var(--ag-surface)" }}>
                  {data.hotspots.map((spot) => (
                    <HotspotRow key={spot.country} spot={spot} />
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[10px] uppercase tracking-wider mb-2 px-1" style={{ color: "var(--ag-muted)" }}>
                  Asset Impact Correlation ({data.assetImpacts.length})
                </div>
                <div className="rounded-lg border overflow-hidden" style={{ borderColor: "var(--ag-border)", background: "var(--ag-surface)" }}>
                  {data.assetImpacts.length === 0 ? (
                    <div className="p-4 text-center text-[10px]" style={{ color: "var(--ag-muted)" }}>
                      No direct asset impacts detected
                    </div>
                  ) : (
                    data.assetImpacts.map((asset) => (
                      <AssetImpactRow key={asset.symbol} asset={asset} />
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="text-[9px] text-right" style={{ color: "var(--ag-muted)" }}>
              Last updated: {new Date(data.lastUpdated).toLocaleString()} | Source: ACLED / UCDP
            </div>
          </div>
        )}

        {activeTab === "events" && data && (
          <div>
            <div className="px-4 py-2 border-b flex items-center gap-2" style={{ borderColor: "var(--ag-border)" }}>
              <span className="text-[10px]" style={{ color: "var(--ag-muted)" }}>
                Showing {data.recentEvents.length} most recent events
              </span>
            </div>
            {data.recentEvents.map((event) => (
              <EventRow key={event.id} event={event} />
            ))}
          </div>
        )}

        {activeTab === "assets" && data && (
          <div className="p-4 space-y-4">
            <div className="text-[10px] uppercase tracking-wider mb-1" style={{ color: "var(--ag-muted)" }}>
              Conflict-Correlated Asset Impacts
            </div>
            <div className="text-[10px] mb-3" style={{ color: "var(--ag-muted)" }}>
              Based on active conflict zones and their historically correlated financial instruments.
              Impact scores reflect event frequency and severity.
            </div>
            <div className="rounded-lg border overflow-hidden" style={{ borderColor: "var(--ag-border)", background: "var(--ag-surface)" }}>
              {data.assetImpacts.length === 0 ? (
                <div className="p-8 text-center text-xs" style={{ color: "var(--ag-muted)" }}>
                  No asset impacts currently detected from conflict data
                </div>
              ) : (
                data.assetImpacts.map((asset) => (
                  <div key={asset.symbol} className="py-3 px-3 border-b hover:bg-white/5" style={{ borderColor: "var(--ag-border)" }}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm" style={{ color: asset.direction === "up" ? "#22c55e" : "#ef4444" }}>
                          {asset.direction === "up" ? "▲" : "▼"}
                        </span>
                        <span className="text-xs font-medium" style={{ color: "var(--ag-text)" }}>{asset.name}</span>
                        <span className="text-[10px] font-mono" style={{ color: "var(--ag-muted)" }}>{asset.symbol}</span>
                      </div>
                      <span className="text-sm font-bold tabular-nums" style={{ color: asset.direction === "up" ? "#22c55e" : "#ef4444" }}>
                        {asset.direction === "up" ? "+" : "-"}{asset.impact}%
                      </span>
                    </div>
                    <div className="ml-6">
                      <div className="h-1.5 rounded-full overflow-hidden mb-1" style={{ background: "var(--ag-border)" }}>
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${asset.impact}%`,
                            background: asset.direction === "up" ? "#22c55e" : "#ef4444",
                          }}
                        />
                      </div>
                      <div className="text-[10px]" style={{ color: "var(--ag-muted)" }}>{asset.reason}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
