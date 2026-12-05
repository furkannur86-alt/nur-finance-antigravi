"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ALL_PHYSICAL_POLYGONS,
  SESSION_STYLES,
  getAllLiveExchangeSessions,
  getWeekdayPreviewDate,
  type LiveExchangeStatus,
  type MarketSessionPhase,
} from "@/lib/geo/marketSessions";

export interface GlobeHeadline {
  title: string;
  source: string;
  impact: "HIGH" | "MEDIUM" | "CRITICAL";
  location?: string;
  lat?: number;
  lon?: number;
}

interface MetallicGlobeProps {
  headlines?: GlobeHeadline[];
  /** Rotation period in seconds for a full 360° Earth orbit (default: 20s) */
  rotationPeriodSec?: number;
  /** Legacy prop kept for backward compatibility */
  rotationSpeed?: number;
  size?: number;
  themeColor?: string;
  title?: string;
  targetCoords?: { lat: number; lon: number; label: string } | null;
  autoSatellite?: boolean;
}

type ClockPreset = "LIVE" | "EU_OPEN_US_PRE" | "US_OPEN_EU_AFTER" | "ASIA_OPEN";

const PRESET_UTC_HOUR: Record<Exclude<ClockPreset, "LIVE">, number> = {
  // Wed 13:15 UTC -> Europe & BIST OPEN (green), US/Canada PRE-MARKET (amber), India/Dubai AFTER (violet)
  EU_OPEN_US_PRE: 13,
  // Wed 16:45 UTC -> US/Canada/Mexico/Brazil OPEN (green), London/Frankfurt/Paris/Milan AFTER (violet)
  US_OPEN_EU_AFTER: 16,
  // Wed 05:15 UTC -> Tokyo/Shanghai/Seoul/Sydney OPEN (green), London/Frankfurt PRE-MARKET (amber), Taiwan AFTER (violet)
  ASIA_OPEN: 5,
};

const PHASE_PRIORITY: Record<MarketSessionPhase, number> = {
  OPEN: 3,
  PRE_MARKET: 2,
  AFTER_HOURS: 1,
  CLOSED: 0,
};

const DEG = Math.PI / 180;
const TILT_RAD = 15 * DEG;
const COS_TILT = Math.cos(TILT_RAD);
const SIN_TILT = Math.sin(TILT_RAD);

/**
 * Subdivides long polygon edges so continents wrap cleanly along the 3D sphere curvature.
 */
function densifyPolygon(points: [number, number][], maxStepDeg = 5): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < points.length; i++) {
    const [lat1, lon1] = points[i];
    const [lat2, lon2] = points[(i + 1) % points.length];
    out.push([lat1, lon1]);
    const dLat = lat2 - lat1;
    const dLon = lon2 - lon1;
    const dist = Math.hypot(dLat, dLon);
    if (dist > maxStepDeg) {
      const steps = Math.ceil(dist / maxStepDeg);
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        out.push([lat1 + dLat * t, lon1 + dLon * t]);
      }
    }
  }
  return out;
}

const DENSIFIED_POLYGONS = ALL_PHYSICAL_POLYGONS.map((poly) => ({
  ...poly,
  densePoints: densifyPolygon(poly.points, 4.5),
}));

/**
 * Orthographic 3D projection with axial tilt.
 * lonRad = central meridian longitude currently facing the camera.
 */
function projectPoint(
  latDeg: number,
  lonDeg: number,
  centerLonRad: number,
  cx: number,
  cy: number,
  radius: number
): { x: number; y: number; z: number } {
  const lat = latDeg * DEG;
  const dLon = lonDeg * DEG - centerLonRad;

  const cosLat = Math.cos(lat);
  const sinLat = Math.sin(lat);

  const x0 = cosLat * Math.sin(dLon);
  const y0 = sinLat;
  const z0 = cosLat * Math.cos(dLon);

  // Tilt globe slightly forward so Northern Hemisphere exchanges are nicely centered
  const y = y0 * COS_TILT - z0 * SIN_TILT;
  const z = y0 * SIN_TILT + z0 * COS_TILT;

  return {
    x: cx + x0 * radius,
    y: cy - y * radius,
    z,
  };
}

export default function MetallicGlobe({
  rotationPeriodSec = 20,
  size = 210,
  title = "GLOBAL MARKETS SATELLITE",
  targetCoords = null,
  autoSatellite = false,
}: MetallicGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [clockPreset, setClockPreset] = useState<ClockPreset>("LIVE");
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [lockedExchangeId, setLockedExchangeId] = useState<string | null>(null);
  const [isHoverPaused, setIsHoverPaused] = useState(false);

  const pausedRef = useRef(false);
  const targetLonRadRef = useRef<number | null>(null);

  // Refresh real-time session status every 15 seconds
  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  const effectiveDate = useMemo(() => {
    if (clockPreset === "LIVE") return new Date(nowTick);
    return getWeekdayPreviewDate(PRESET_UTC_HOUR[clockPreset]);
  }, [clockPreset, nowTick]);

  const exchanges = useMemo(
    () => getAllLiveExchangeSessions(effectiveDate),
    [effectiveDate]
  );

  // Map countryCode -> strongest active session phase
  const countryPhaseMap = useMemo(() => {
    const map = new Map<string, MarketSessionPhase>();
    for (const ex of exchanges) {
      const prev = map.get(ex.countryCode);
      if (!prev || PHASE_PRIORITY[ex.phase] > PHASE_PRIORITY[prev]) {
        map.set(ex.countryCode, ex.phase);
      }
    }
    return map;
  }, [exchanges]);

  const counts = useMemo(() => {
    let open = 0;
    let pre = 0;
    let after = 0;
    let closed = 0;
    for (const ex of exchanges) {
      if (ex.phase === "OPEN") open++;
      else if (ex.phase === "PRE_MARKET") pre++;
      else if (ex.phase === "AFTER_HOURS") after++;
      else closed++;
    }
    return { open, pre, after, closed };
  }, [exchanges]);

  const sortedExchanges = useMemo(() => {
    return [...exchanges].sort((a, b) => PHASE_PRIORITY[b.phase] - PHASE_PRIORITY[a.phase]);
  }, [exchanges]);

  const lockedExchange: LiveExchangeStatus | null = useMemo(
    () => (lockedExchangeId ? exchanges.find((e) => e.id === lockedExchangeId) ?? null : null),
    [exchanges, lockedExchangeId]
  );

  // Initial longitude faces open/pre/after markets right away on frame 1
  const initialCenterLonRad = useMemo(() => {
    const active = exchanges.filter((e) => e.phase !== "CLOSED");
    if (active.length === 0) return 15 * DEG; // Europe/Istanbul/Africa centered
    // Circular mean of active longitudes
    const sinSum = active.reduce((s, e) => s + Math.sin(e.lon * DEG), 0);
    const cosSum = active.reduce((s, e) => s + Math.cos(e.lon * DEG), 0);
    return Math.atan2(sinSum, cosSum);
  }, [exchanges]);

  const angleRef = useRef<number>(initialCenterLonRad);

  useEffect(() => {
    pausedRef.current = isHoverPaused;
  }, [isHoverPaused]);

  useEffect(() => {
    if (targetCoords) {
      targetLonRadRef.current = targetCoords.lon * DEG;
    } else if (lockedExchange) {
      targetLonRadRef.current = lockedExchange.lon * DEG;
    } else {
      targetLonRadRef.current = null;
    }
  }, [targetCoords, lockedExchange]);

  // Latest data refs so the 60 FPS canvas loop never resets rotation angle on tick updates
  const exchangesRef = useRef(exchanges);
  const countryPhaseMapRef = useRef(countryPhaseMap);
  const targetCoordsRef = useRef(targetCoords);
  const lockedExchangeRef = useRef(lockedExchange);

  useEffect(() => {
    exchangesRef.current = exchanges;
    countryPhaseMapRef.current = countryPhaseMap;
    targetCoordsRef.current = targetCoords;
    lockedExchangeRef.current = lockedExchange;
  }, [exchanges, countryPhaseMap, targetCoords, lockedExchange]);

  // ── 60 FPS Physical Earth & Live Session 3D Canvas Renderer ────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const periodMs = Math.max(5, rotationPeriodSec) * 1000;
    const radPerMs = (Math.PI * 2) / periodMs;

    let animId = 0;
    let lastTs = performance.now();

    const render = (now: number) => {
      const dt = Math.min(64, Math.max(0, now - lastTs));
      lastTs = now;

      if (targetLonRadRef.current !== null) {
        // Shortest angular path toward locked market/target
        let diff = targetLonRadRef.current - angleRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        angleRef.current += diff * Math.min(1, dt * 0.008);
      } else if (!pausedRef.current) {
        // Rotate Eastward -> Westward so Earth turns naturally and shows every active market every 20s
        angleRef.current += radPerMs * dt;
        if (angleRef.current > Math.PI) angleRef.current -= Math.PI * 2;
      }

      const centerLon = angleRef.current;
      const cx = size / 2;
      const cy = size / 2;
      const r = size * 0.44;
      const pulsePhase = (now % 2000) / 2000;

      ctx.clearRect(0, 0, size, size);

      // 1. Atmospheric Outer Halo
      const halo = ctx.createRadialGradient(cx, cy, r * 0.86, cx, cy, r * 1.14);
      halo.addColorStop(0, "rgba(14, 165, 233, 0.16)");
      halo.addColorStop(0.55, "rgba(16, 185, 129, 0.08)");
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.14, 0, Math.PI * 2);
      ctx.fill();

      // 2. Clip to Physical Earth Sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      // 3. Deep Physical Ocean Shading (Sunlit Upper-Left + Orbital Depth)
      const oceanGrad = ctx.createRadialGradient(
        cx - r * 0.34,
        cy - r * 0.32,
        r * 0.08,
        cx,
        cy,
        r * 1.05
      );
      oceanGrad.addColorStop(0, "#102a4c");
      oceanGrad.addColorStop(0.52, "#091930");
      oceanGrad.addColorStop(1, "#030914");
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      // 4. Subtle Graticule (Latitude & Longitude Lines)
      ctx.strokeStyle = "rgba(148, 163, 184, 0.10)";
      ctx.lineWidth = 0.5;
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 6) {
          const p = projectPoint(lat, lon, centerLon, cx, cy, r);
          if (p.z > 0) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }
      for (let lon = -180; lon < 180; lon += 30) {
        ctx.beginPath();
        let started = false;
        for (let lat = -84; lat <= 84; lat += 6) {
          const p = projectPoint(lat, lon, centerLon, cx, cy, r);
          if (p.z > 0) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      // 5. Physical Countries & Continents Colored by Live Exchange Session Phase
      const phaseMap = countryPhaseMapRef.current;

      // Draw background non-exchange landmasses first, then closed countries, then AFTER, PRE, OPEN on top
      const orderedPolys = [...DENSIFIED_POLYGONS].sort((a, b) => {
        const pa = phaseMap.get(a.code);
        const pb = phaseMap.get(b.code);
        const scoreA = pa ? PHASE_PRIORITY[pa] + 1 : 0;
        const scoreB = pb ? PHASE_PRIORITY[pb] + 1 : 0;
        return scoreA - scoreB;
      });

      for (const poly of orderedPolys) {
        const pts = poly.densePoints;
        let visibleCount = 0;
        const projected = pts.map(([lat, lon]) => {
          const p = projectPoint(lat, lon, centerLon, cx, cy, r);
          if (p.z > -0.02) visibleCount++;
          return p;
        });

        if (visibleCount < 2) continue;

        const phase = phaseMap.get(poly.code);
        const style = phase ? SESSION_STYLES[phase] : null;

        // Clamp slightly-behind vertices cleanly to the sphere limb so shapes never tear
        ctx.beginPath();
        let moved = false;
        for (const p of projected) {
          let px = p.x;
          let py = p.y;
          if (p.z < 0) {
            const dx = px - cx;
            const dy = py - cy;
            const len = Math.hypot(dx, dy) || 1;
            px = cx + (dx / len) * r;
            py = cy + (dy / len) * r;
          }
          if (!moved) {
            ctx.moveTo(px, py);
            moved = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.closePath();

        if (style) {
          ctx.fillStyle = style.fillRgba;
          ctx.strokeStyle = style.strokeRgba;
          ctx.lineWidth = phase === "CLOSED" ? 0.7 : 1.2;
          if (phase !== "CLOSED") {
            ctx.shadowColor = style.hex;
            ctx.shadowBlur = 6;
          } else {
            ctx.shadowBlur = 0;
          }
        } else {
          // Physical relief landmass without tracked exchange
          ctx.fillStyle = "rgba(30, 41, 59, 0.72)";
          ctx.strokeStyle = "rgba(71, 85, 105, 0.55)";
          ctx.lineWidth = 0.6;
          ctx.shadowBlur = 0;
        }

        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // 6. Exchange Capital Beacons (Pulsing Radar Rings + Live Labels)
      const currentExchanges = exchangesRef.current;
      const locked = lockedExchangeRef.current;

      for (const ex of currentExchanges) {
        const p = projectPoint(ex.lat, ex.lon, centerLon, cx, cy, r);
        if (p.z < 0.08) continue;

        const isActive = ex.phase !== "CLOSED";
        const isLocked = locked?.id === ex.id;
        const color = ex.style.hex;

        if (isActive || isLocked) {
          // Animated pulsing sonar ring for OPEN / PRE / AFTER markets
          const ringR = 3 + pulsePhase * (isLocked ? 11 : 8);
          const ringAlpha = (1 - pulsePhase) * 0.75;
          ctx.strokeStyle = color;
          ctx.globalAlpha = ringAlpha;
          ctx.lineWidth = isLocked ? 1.6 : 1.1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        // Core Beacon Dot
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, isActive ? 2.8 : 1.7, 0, Math.PI * 2);
        ctx.fill();

        if (isActive) {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }

        // Clean label for front-facing active markets (or close-to-center closed markets)
        if ((isActive && p.z > 0.25) || isLocked || (p.z > 0.72 && size >= 190)) {
          ctx.font = isActive || isLocked ? "bold 8px monospace" : "7px monospace";
          const label = ex.shortCode;
          const tw = ctx.measureText(label).width;
          ctx.fillStyle = "rgba(3, 7, 18, 0.78)";
          ctx.fillRect(p.x + 4, p.y - 8, tw + 4, 10);
          ctx.fillStyle = isActive ? color : "#94a3b8";
          ctx.fillText(label, p.x + 6, p.y - 0.5);
        }
      }

      // 7. External Target Crosshair Reticle (if locked from news/geo feed)
      const extTarget = targetCoordsRef.current;
      if (extTarget) {
        const tp = projectPoint(extTarget.lat, extTarget.lon, centerLon, cx, cy, r);
        if (tp.z > -0.1) {
          ctx.strokeStyle = "#f43f5e";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(tp.x, tp.y, 7, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(tp.x - 10, tp.y);
          ctx.lineTo(tp.x + 10, tp.y);
          ctx.moveTo(tp.x, tp.y - 10);
          ctx.lineTo(tp.x, tp.y + 10);
          ctx.stroke();
        }
      }

      // 8. 3D Specular Rim Vignette for Realistic Spherical Depth
      const rim = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r);
      rim.addColorStop(0, "rgba(0, 0, 0, 0)");
      rim.addColorStop(0.85, "rgba(2, 6, 23, 0.28)");
      rim.addColorStop(1, "rgba(56, 189, 248, 0.30)");
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // 9. Crisp Orbital Sphere Border
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [size, rotationPeriodSec]);

  const activeCount = counts.open + counts.pre + counts.after;

  return (
    <div
      className="flex flex-col items-center p-2.5 rounded-lg border shadow-xl select-none w-full"
      style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}
    >
      {/* Header */}
      <div
        className="w-full flex items-center justify-between pb-1.5 mb-1.5 border-b pr-10"
        style={{ borderColor: "var(--ag-border)" }}
      >
        <span className="text-[10px] font-mono tracking-wider font-bold flex items-center gap-1.5 truncate" style={{ color: "var(--ag-text)" }}>
          <span
            className="inline-block w-1.5 h-1.5 rounded-full animate-pulse shrink-0"
            style={{ background: activeCount > 0 ? "#10b981" : "#f59e0b" }}
          />
          {lockedExchange
            ? `${lockedExchange.shortCode} · ${lockedExchange.phase.replace("_", " ")}`
            : targetCoords
            ? `LOCKED: ${targetCoords.label.toUpperCase()}`
            : title}
        </span>
        <span className="text-[8px] font-mono shrink-0" style={{ color: "var(--ag-muted)" }}>
          {rotationPeriodSec}s ORBIT
        </span>
      </div>

      {/* Mode Bar: Real-Time LIVE + Instant Session Previews (especially useful on weekends) */}
      <div className="w-full flex items-center justify-between gap-1 mb-1.5">
        <div className="flex items-center gap-1 flex-wrap">
          {(
            [
              { id: "LIVE", label: "● LIVE" },
              { id: "EU_OPEN_US_PRE", label: "EU+PRE" },
              { id: "US_OPEN_EU_AFTER", label: "US+AFT" },
              { id: "ASIA_OPEN", label: "ASIA" },
            ] as const
          ).map((m) => {
            const active = clockPreset === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setClockPreset(m.id);
                  setLockedExchangeId(null);
                }}
                className="px-1.5 py-0.5 text-[8px] font-mono rounded border transition-colors cursor-pointer"
                style={{
                  background: active ? "rgba(16,185,129,0.16)" : "transparent",
                  borderColor: active ? "#10b981" : "var(--ag-border)",
                  color: active ? "#34d399" : "var(--ag-muted)",
                }}
                title={m.id === "LIVE" ? "Real-time live global exchange clock" : `Preview ${m.label} global session colors`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
        {lockedExchange && (
          <button
            type="button"
            onClick={() => setLockedExchangeId(null)}
            className="text-[8px] font-mono px-1.5 py-0.5 rounded border cursor-pointer"
            style={{ borderColor: "var(--ag-border)", color: "var(--ag-accent)" }}
          >
            ↻ ORBIT
          </button>
        )}
      </div>

      {/* Physical 3D Rotating World Globe */}
      <div
        className={`w-full flex ${autoSatellite && targetCoords ? "flex-row items-center justify-around gap-2" : "flex-col items-center"}`}
      >
        <div
          className="relative my-0.5 shrink-0 cursor-grab"
          onMouseEnter={() => setIsHoverPaused(true)}
          onMouseLeave={() => setIsHoverPaused(false)}
          title="Hover to pause 20s Earth orbit · Click any exchange below to focus"
        >
          <canvas
            ref={canvasRef}
            style={{ width: size, height: size }}
            className="rounded-full drop-shadow-[0_0_16px_rgba(16,185,129,0.18)]"
          />
          {isHoverPaused && !lockedExchange && (
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-black/75 border border-slate-700 text-[8px] font-mono text-slate-300 pointer-events-none">
              PAUSED
            </div>
          )}
        </div>

        {/* Automatic Live Satellite Map View when targetCoords locked */}
        {autoSatellite && targetCoords && (
          <div className="flex-1 min-w-[140px] h-[160px] rounded-lg overflow-hidden border border-rose-500/40 bg-black relative">
            <iframe
              title={`Satellite Telemetry: ${targetCoords.label}`}
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${targetCoords.lon - 0.8}%2C${targetCoords.lat - 0.6}%2C${targetCoords.lon + 0.8}%2C${targetCoords.lat + 0.6}&layer=mapnik&marker=${targetCoords.lat}%2C${targetCoords.lon}`}
              className="w-full h-full border-0 filter invert hue-rotate-180 contrast-125 brightness-75 saturate-50"
              loading="lazy"
            />
            <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/80 border border-rose-500/50 text-[8px] font-mono text-rose-400 font-bold">
              SAT-LINK: {targetCoords.label.toUpperCase()}
            </div>
          </div>
        )}
      </div>

      {/* Single-Model Instant-Recognition 4-State Color Legend */}
      <div className="w-full grid grid-cols-4 gap-1 mt-1.5 pt-1.5 border-t font-mono text-[8px]" style={{ borderColor: "var(--ag-border)" }}>
        <div className="flex items-center justify-center gap-1 py-0.5 rounded bg-emerald-500/12 border border-emerald-500/30 text-emerald-300">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>OPEN {counts.open}</span>
        </div>
        <div className="flex items-center justify-center gap-1 py-0.5 rounded bg-amber-500/12 border border-amber-500/30 text-amber-300">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          <span>PRE {counts.pre}</span>
        </div>
        <div className="flex items-center justify-center gap-1 py-0.5 rounded bg-purple-500/12 border border-purple-500/30 text-purple-300">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
          <span>AFT {counts.after}</span>
        </div>
        <div className="flex items-center justify-center gap-1 py-0.5 rounded bg-slate-800/70 border border-slate-700/70 text-slate-400">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
          <span>CLS {counts.closed}</span>
        </div>
      </div>

      {/* Weekend Notice (when live clock has 0 active exchanges) OR Active Markets Quick Focus Strip */}
      {clockPreset === "LIVE" && activeCount === 0 ? (
        <button
          type="button"
          onClick={() => setClockPreset("EU_OPEN_US_PRE")}
          className="w-full mt-1.5 px-2 py-1 rounded border border-amber-500/35 bg-amber-500/10 hover:bg-amber-500/20 text-[9px] font-mono text-amber-300 transition-colors cursor-pointer text-center"
        >
          Hafta Sonu (Borsalar Kapalı) · Canlı Seans Renklerini Önizle →
        </button>
      ) : (
        <div className="w-full mt-1.5 flex flex-wrap gap-1 max-h-[52px] overflow-y-auto">
          {sortedExchanges.slice(0, 8).map((ex) => {
            const selected = lockedExchangeId === ex.id;
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => setLockedExchangeId(selected ? null : ex.id)}
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded border text-[8px] font-mono transition-all cursor-pointer ${ex.style.badgeClass} ${
                  selected ? "ring-1 ring-white/80" : ""
                }`}
                title={`${ex.name} (${ex.countryName}) — ${ex.style.label} · Local ${ex.localTime} (${ex.localWeekday})`}
              >
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: ex.style.hex }} />
                <span className="font-bold">{ex.shortCode}</span>
                <span className="opacity-75">{ex.localTime}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
