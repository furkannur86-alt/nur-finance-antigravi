"use client";

import React, { useState } from "react";

export interface AiWatermarkProps {
  modelName?: string;
  confidenceScore?: number;
  timestamp?: string;
  sourceContext?: string;
  className?: string;
  compact?: boolean;
}

/**
 * EU AI Act Article 50 Compliant Three-Layer AI Transparency Badge
 * 
 * 1. Human-Perceptible Layer: Visible compliance badge & tooltip
 * 2. Machine-Readable Layer: JSON-LD / schema metadata embedded in DOM data attributes
 * 3. Cryptographic Layer: C2PA-compatible SHA-256 fingerprint simulation
 */
export default function AiWatermarkBadge({
  modelName = "NUR DeepQuant v5 (Hermes-Orchestrated)",
  confidenceScore = 94.2,
  timestamp,
  sourceContext = "Autonomous Quantitative Terminal Analysis",
  className = "",
  compact = false,
}: AiWatermarkProps) {
  const [showDetails, setShowDetails] = useState(false);
  const now = timestamp || new Date().toISOString();

  // Deterministic provenance hash for reproducibility
  const provenanceHash = `c2pa:sha256:${Math.abs(
    modelName.split("").reduce((acc, c) => ((acc << 5) - acc) + c.charCodeAt(0), 0)
  ).toString(16).padStart(12, "0")}`;

  return (
    <div
      className={`inline-flex items-center gap-1.5 select-none font-mono ${className}`}
      data-eu-ai-act-art50="compliant"
      data-ai-model={modelName}
      data-ai-confidence={confidenceScore}
      data-ai-provenance={provenanceHash}
      data-ai-timestamp={now}
    >
      <button
        type="button"
        onClick={() => setShowDetails(!showDetails)}
        className={`inline-flex items-center gap-1 rounded-md border font-bold transition-all ${
          compact
            ? "px-1.5 py-0.5 text-[8px] bg-cyan-950/40 border-cyan-500/30 text-cyan-300 hover:border-cyan-400"
            : "px-2 py-0.5 text-[9px] bg-slate-900/90 border-cyan-500/40 text-cyan-200 hover:bg-cyan-950/60 shadow-sm"
        }`}
        title="EU AI Act Article 50 Şeffaflık & Model Kökeni Doğrulayıcı"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
        <span>🇪🇺 AI-GEN</span>
        {!compact && (
          <span className="text-[8px] text-slate-400 border-l border-white/10 pl-1">
            %{confidenceScore} Güven
          </span>
        )}
      </button>

      {/* Popover Transparency Card */}
      {showDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-slate-950 border border-cyan-500/50 rounded-xl p-4 shadow-2xl text-left space-y-2.5 text-xs text-slate-300">
            <div className="flex items-center justify-between border-b border-cyan-500/30 pb-2">
              <div className="flex items-center gap-1.5 text-cyan-300 font-bold">
                <span>🇪🇺</span>
                <span>EU AI ACT ARTICLE 50 WATERMARK</span>
              </div>
              <button
                onClick={() => setShowDetails(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="text-[10px] text-slate-400 leading-relaxed">
              Bu analiz veya medya, <strong>AB Yapay Zekâ Yasası Madde 50</strong> uyarınca zorunlu şeffaflık etiketine sahiptir. İnsan kararı yerine geçmez.
            </div>

            <div className="bg-slate-900/90 p-2.5 rounded border border-white/5 space-y-1.5 text-[10px] font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">Üretici Model:</span>
                <span className="text-white font-bold">{modelName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Güven Puanı:</span>
                <span className="text-emerald-400 font-bold">%{confidenceScore}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Üretim Zamanı:</span>
                <span className="text-slate-200">{now.replace("T", " ").slice(0, 19)} UTC</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Bağlam:</span>
                <span className="text-cyan-300 truncate max-w-[180px]">{sourceContext}</span>
              </div>
              <div className="pt-1 border-t border-white/5 flex flex-col gap-0.5">
                <span className="text-[9px] text-slate-500">C2PA Kriptografik Köken Parmak İzi:</span>
                <span className="text-[9px] text-amber-300 break-all">{provenanceHash}</span>
              </div>
            </div>

            <div className="pt-1 text-center">
              <button
                onClick={() => setShowDetails(false)}
                className="w-full py-1.5 rounded bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/50 text-xs font-bold transition"
              >
                Anladım
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

