"use client";

import React, { useEffect, useRef, useState } from "react";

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
  rotationSpeed?: number;
  size?: number;
  themeColor?: string;
  title?: string;
  targetCoords?: { lat: number; lon: number; label: string } | null;
  autoSatellite?: boolean;
}

const DEFAULT_HEADLINES: GlobeHeadline[] = [
  { title: "FOMC Rate Cut Projections Shift Terminal Rate to 3.75%", source: "FedWatch", impact: "HIGH", location: "Washington DC", lat: 38.9, lon: -77.0 },
  { title: "BIST 100 Foreign Liquidity Inflow Touches Multi-Month Peak", source: "Borsa Istanbul", impact: "MEDIUM", location: "Istanbul", lat: 41.0, lon: 29.0 },
  { title: "Brent Crude Backwardation Deepens on Strait Transit Caution", source: "ICE London", impact: "HIGH", location: "Strait of Hormuz", lat: 26.5, lon: 56.2 },
  { title: "Gold Safe-Haven Demand Solidifies Above Key Quant Pivot", source: "COMEX NY", impact: "MEDIUM", location: "New York", lat: 40.7, lon: -74.0 },
  { title: "ECB Signals Faster Quantitative Tightening Balance Wind-down", source: "Frankfurt", impact: "HIGH", location: "Frankfurt", lat: 50.1, lon: 8.6 },
];

export default function MetallicGlobe({
  headlines = DEFAULT_HEADLINES,
  rotationSpeed = 0.04,
  size = 220,
  themeColor = "#00c896",
  title = "GLOBAL INTELLIGENCE",
  targetCoords = null,
  autoSatellite = false,
}: MetallicGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const targetAngleRef = useRef<number | null>(null);

  // When targetCoords changes, compute target longitude angle for smooth auto-rotation
  useEffect(() => {
    if (targetCoords) {
      targetAngleRef.current = (-targetCoords.lon * Math.PI) / 180;
    } else {
      targetAngleRef.current = null;
    }
  }, [targetCoords]);

  // Slow headline transition (~25 seconds per headline)
  useEffect(() => {
    if (!headlines || headlines.length === 0) return;
    const interval = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % headlines.length);
    }, 25_000);
    return () => clearInterval(interval);
  }, [headlines]);

  // Canvas Wireframe 3D Sphere Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let angle = 0;

    const render = () => {
      if (targetAngleRef.current !== null) {
        // Smoothly interpolate towards target longitude
        const diff = targetAngleRef.current - angle;
        angle += diff * 0.08;
      } else {
        angle += rotationSpeed * 0.015;
      }

      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const r = size * 0.42;

      // Outer Glow & Rim
      const grad = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r * 1.05);
      grad.addColorStop(0, "transparent");
      grad.addColorStop(0.85, "rgba(0, 200, 150, 0.08)");
      grad.addColorStop(1, "rgba(212, 175, 55, 0.2)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.05, 0, Math.PI * 2);
      ctx.fill();

      // Outer Sphere Border
      ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating Latitude and Longitude Rings
      const numMeridians = 8;
      for (let i = 0; i < numMeridians; i++) {
        const meridianAngle = angle + (i * Math.PI) / numMeridians;
        const xRadius = Math.abs(Math.cos(meridianAngle) * r);
        const isFront = Math.sin(meridianAngle) >= 0;

        ctx.strokeStyle = isFront ? "rgba(0, 200, 150, 0.35)" : "rgba(100, 116, 139, 0.12)";
        ctx.lineWidth = isFront ? 1.0 : 0.6;
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.max(1, xRadius), r, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Parallels
      const parallels = [-0.6, -0.3, 0, 0.3, 0.6];
      parallels.forEach((p) => {
        const yOffset = p * r;
        const parallelRadius = Math.sqrt(Math.max(0, r * r - yOffset * yOffset));
        ctx.strokeStyle = p === 0 ? "rgba(212, 175, 55, 0.4)" : "rgba(100, 116, 139, 0.18)";
        ctx.lineWidth = p === 0 ? 1.2 : 0.8;
        ctx.beginPath();
        ctx.ellipse(cx, cy + yOffset, parallelRadius, parallelRadius * 0.25, 0, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Key Financial Centers (Nodes)
      const nodes = [
        { lat: 0.71, lon: -1.29, label: "NYC" },
        { lat: 0.89, lon: -0.02, label: "LDN" },
        { lat: 0.71, lon: 0.50, label: "IST" },
        { lat: 0.62, lon: 2.43, label: "TYO" },
        { lat: 0.87, lon: 0.15, label: "FRA" },
      ];

      nodes.forEach((n) => {
        const nodeAngle = angle + n.lon;
        const x = cx + Math.sin(nodeAngle) * Math.cos(n.lat) * r;
        const y = cy - Math.sin(n.lat) * r;
        const isVisible = Math.cos(nodeAngle) > -0.1;

        if (isVisible) {
          ctx.fillStyle = "#00c896";
          ctx.beginPath();
          ctx.arc(x, y, 2.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
          ctx.font = "8px monospace";
          ctx.fillText(n.label, x + 4, y - 2);
        }
      });

      // Locked Target Reticle (when user clicks a news story)
      if (targetCoords) {
        const latRad = (targetCoords.lat * Math.PI) / 180;
        const lonRad = (targetCoords.lon * Math.PI) / 180;
        const nodeAngle = angle + lonRad;
        const tx = cx + Math.sin(nodeAngle) * Math.cos(latRad) * r;
        const ty = cy - Math.sin(latRad) * r;

        // Pulsing Target Crosshair
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(tx, ty, 7, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(tx - 11, ty);
        ctx.lineTo(tx + 11, ty);
        ctx.moveTo(tx, ty - 11);
        ctx.lineTo(tx, ty + 11);
        ctx.stroke();

        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.arc(tx, ty, 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff";
        ctx.font = "bold 9px monospace";
        ctx.fillText(targetCoords.label.toUpperCase(), tx + 9, ty - 6);
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [rotationSpeed, size, themeColor, targetCoords]);

  const currentHeadline = headlines[activeIdx] || headlines[0];

  return (
    <div className="flex flex-col items-center p-3 rounded-lg border border-slate-800 bg-[#070b12]/95 shadow-xl select-none w-full">
      <div className="w-full flex items-center justify-between pb-2 mb-2 border-b border-slate-800/80">
        <span className="text-[10px] font-mono tracking-wider text-[#d4af37] font-semibold flex items-center gap-1.5">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#00c896] animate-pulse" />
          {targetCoords ? `LOCKED: ${targetCoords.label.toUpperCase()}` : title}
        </span>
        <span className="text-[9px] font-mono text-slate-500">
          {targetCoords ? `${targetCoords.lat.toFixed(2)}°, ${targetCoords.lon.toFixed(2)}°` : `${(activeIdx + 1).toString().padStart(2, "0")}/${headlines.length.toString().padStart(2, "0")}`}
        </span>
      </div>

      <div className={`w-full flex ${autoSatellite && targetCoords ? "flex-row items-center justify-around gap-2" : "flex-col items-center"}`}>
        {/* 3D Wireframe Globe */}
        <div className="relative my-1 shrink-0">
          <canvas
            ref={canvasRef}
            width={size}
            height={size}
            className="rounded-full drop-shadow-[0_0_15px_rgba(0,200,150,0.15)]"
          />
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

      {/* Majestic Slow Headline Ticker */}
      {!targetCoords && (
        <div className="w-full mt-2 pt-2 border-t border-slate-800/60 min-h-[54px] flex flex-col justify-center">
          <div className="flex items-center justify-between text-[9px] font-mono mb-1">
            <span className="text-slate-400 font-medium truncate max-w-[140px]">
              {currentHeadline?.location || "GLOBAL SATELLITE FEED"}
            </span>
            <span
              className={`px-1 rounded text-[8px] font-bold ${
                currentHeadline?.impact === "CRITICAL"
                  ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                  : currentHeadline?.impact === "HIGH"
                  ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                  : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
              }`}
            >
              {currentHeadline?.impact}
            </span>
          </div>
          <p className="text-[11px] text-slate-200 line-clamp-2 leading-tight font-sans transition-all duration-700">
            {currentHeadline?.title}
          </p>
        </div>
      )}
    </div>
  );
}
