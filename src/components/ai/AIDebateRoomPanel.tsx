"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import EagleCrest from "@/components/ui/EagleCrest";
import {
  AiEnhancedDebateResult,
  runFourAgentDebate,
  ZERO_COST_MESH_LAYERS,
} from "@/lib/ai/nur-ai-mesh";
import { NUR_AI_BRAINS, NurAiBrainId } from "@/lib/terminal/omni-engine";

const QUICK_SYMBOLS = ["NVDA", "THYAO", "ASELS", "BTC", "AAPL", "TUPRS", "GARAN", "XAUUSD"];

type PresentationMode = "EXECUTIVE" | "MATRIX" | "ARCHITECTURE";

export default function AIDebateRoomPanel() {
  const {
    activeSymbol,
    setActiveSymbol,
    selectedBrain,
    setSelectedBrain,
    placeOrder,
    executeOmniCommand,
    locale: currentLocale,
  } = useIDEStore();

  const [symbolInput, setSymbolInput] = useState(activeSymbol || "NVDA");
  const [orderSubmitted, setOrderSubmitted] = useState<string | null>(null);
  const [presentationMode, setPresentationMode] = useState<PresentationMode>("EXECUTIVE");
  const [selectedAgentIdx, setSelectedAgentIdx] = useState<number>(0);

  // In-memory cache prevents redundant fetches and UI flicker
  const cacheRef = useRef<Map<string, AiEnhancedDebateResult>>(new Map());

  const baselineDebate = useMemo<AiEnhancedDebateResult>(
    () => ({ ...runFourAgentDebate(activeSymbol || "NVDA"), aiPowered: false }),
    [activeSymbol]
  );

  const [aiDebate, setAiDebate] = useState<AiEnhancedDebateResult | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    const sym = (activeSymbol || "NVDA").trim().toUpperCase();
    const cacheKey = `${sym}:${currentLocale}`;
    const cached = cacheRef.current.get(cacheKey);

    if (cached) {
      setAiDebate(cached);
      setIsAiLoading(false);
      return;
    }

    let cancelled = false;
    setIsAiLoading(true);

    // Debounce fetch to prevent rapid flickering during ticker switches
    const timer = setTimeout(() => {
      fetch(`/api/ai/nur-router?mode=debate&symbol=${encodeURIComponent(sym)}&locale=${encodeURIComponent(currentLocale)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!cancelled && data?.debate) {
            const res = data.debate as AiEnhancedDebateResult;
            cacheRef.current.set(cacheKey, res);
            setAiDebate(res);
          }
        })
        .catch(() => {
          // Graceful silent fallback to deterministic quantitative baseline
        })
        .finally(() => {
          if (!cancelled) setIsAiLoading(false);
        });
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [activeSymbol, currentLocale]);

  const debate = aiDebate ?? baselineDebate;
  const activeAgent = debate.agents[selectedAgentIdx] || debate.agents[0];

  const handleSymbolSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (symbolInput.trim()) {
      setActiveSymbol(symbolInput.trim().toUpperCase());
      setOrderSubmitted(null);
    }
  };

  const handleExecuteJudgeVerdict = () => {
    placeOrder({
      symbol: debate.symbol,
      side: debate.judgeVerdict.suggestedOrderSide,
      type: "LIMIT",
      quantity: debate.judgeVerdict.suggestedQuantity,
      price: debate.spotPrice,
      timeInForce: "GTC",
    });
    setOrderSubmitted(
      `${debate.judgeVerdict.suggestedOrderSide} ${debate.judgeVerdict.suggestedQuantity} ${debate.symbol} @ ${debate.spotPrice} ${debate.currency} (Half-Kelly: ${debate.judgeVerdict.halfKellyAllocationPct}%, Stop: ${debate.judgeVerdict.stopLossPrice}) confirmed in DMA Sandbox.`
    );
  };

  // Compute net committee conviction score
  const avgConfidence = useMemo(() => {
    if (!debate.agents.length) return 75;
    const sum = debate.agents.reduce((acc, a) => acc + a.confidencePct, 0);
    return Math.round(sum / debate.agents.length);
  }, [debate.agents]);

  return (
    <div className="h-full w-full overflow-y-auto bg-[#060911] text-slate-100 p-4 space-y-4 font-sans select-none">
      {/* ── EXECUTIVE COMMITTEE HEADER ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#080d18] border border-slate-800 rounded-xl p-4 shadow-lg">
        <div className="flex items-center gap-3.5">
          <EagleCrest size={34} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-slate-800 text-[#d4af37] border border-[#d4af37]/30 font-bold">
                INVESTMENT COMMITTEE · {debate.symbol}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                {isAiLoading
                  ? "Synthesizing Live Consensus..."
                  : debate.aiPowered
                  ? `Live Council (${debate.aiModel || "Multi-Model"})`
                  : "Deterministic Quant Engine Active"}
              </span>
            </div>
            <h1 className="text-base font-bold text-white mt-1 tracking-tight">
              4-Agent Quantitative Research &amp; Risk Verdict Presentation
            </h1>
          </div>
        </div>

        {/* Clean Symbol Search + Presentation View Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <form onSubmit={handleSymbolSubmit} className="flex items-center gap-1.5">
            <input
              type="text"
              value={symbolInput}
              onChange={(e) => setSymbolInput(e.target.value.toUpperCase())}
              placeholder="Ticker (NVDA, THYAO)"
              className="px-2.5 py-1.5 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono font-bold text-white w-32 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-[#00c896] hover:bg-[#00e0a8] text-slate-950 transition-colors"
            >
              Analyze
            </button>
          </form>

          <div className="flex items-center bg-black/50 p-0.5 rounded-lg border border-slate-800">
            {(
              [
                { id: "EXECUTIVE", label: "Executive Brief" },
                { id: "MATRIX", label: "4-Agent Matrix" },
                { id: "ARCHITECTURE", label: "AI Mesh" },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                onClick={() => setPresentationMode(mode.id)}
                className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-semibold transition-colors ${
                  presentationMode === mode.id
                    ? "bg-slate-800 text-white shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── CALM INSTRUMENT & MODEL SELECTOR STRIP ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#080d18] border border-slate-800/80 rounded-xl px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-mono text-slate-500 uppercase mr-1">Coverage:</span>
          {QUICK_SYMBOLS.map((sym) => (
            <button
              key={sym}
              onClick={() => {
                setSymbolInput(sym);
                setActiveSymbol(sym);
                setOrderSubmitted(null);
              }}
              className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold transition-colors border ${
                debate.symbol === sym
                  ? "bg-cyan-500/15 text-cyan-300 border-cyan-500/40"
                  : "bg-transparent text-slate-400 border-transparent hover:border-slate-700 hover:text-white"
              }`}
            >
              {sym}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-mono text-slate-500 uppercase mr-1">Lead Brain:</span>
          {NUR_AI_BRAINS.map((b) => (
            <button
              key={b.id}
              onClick={() => setSelectedBrain(b.id as NurAiBrainId)}
              className={`px-2 py-0.5 rounded text-[11px] font-mono flex items-center gap-1 transition-colors border ${
                selectedBrain === b.id
                  ? "bg-slate-800 text-white border-slate-600 font-bold"
                  : "bg-transparent text-slate-400 border-transparent hover:text-white"
              }`}
              title={b.specialty}
            >
              <span>{b.icon}</span>
              <span>{b.shortLabel}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── MODE 1: EXECUTIVE BRIEF PRESENTATION (DEFAULT CALM DASHBOARD) ── */}
      {presentationMode === "EXECUTIVE" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* LEFT 5 COLUMNS: ASSET SCORECARD & FORENSIC INTEGRITY */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#080d18] border border-slate-800 rounded-xl p-4 space-y-4">
              <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-black font-mono text-white">{debate.symbol}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {debate.sector}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">{debate.companyName}</div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-mono font-bold text-white">
                    {debate.spotPrice} <span className="text-xs text-slate-400">{debate.currency}</span>
                  </div>
                  <div className="text-[10px] font-mono text-emerald-400">
                    Consensus Conviction: {avgConfidence}%
                  </div>
                </div>
              </div>

              {/* Forensic Accounting Gauges */}
              <div className="space-y-3">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                  Forensic &amp; Balance Sheet Integrity
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="p-2.5 rounded-lg bg-black/40 border border-slate-800">
                    <div className="text-[9px] font-mono text-slate-400">Beneish M-Score</div>
                    <div className="text-sm font-mono font-bold text-emerald-400 mt-0.5">
                      {debate.forensic.beneishMScore}
                    </div>
                    <div className="text-[9px] text-slate-500">{debate.forensic.beneishStatus}</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-black/40 border border-slate-800">
                    <div className="text-[9px] font-mono text-slate-400">Altman Z-Score</div>
                    <div className="text-sm font-mono font-bold text-cyan-300 mt-0.5">
                      {debate.forensic.altmanZScore}
                    </div>
                    <div className="text-[9px] text-slate-500">{debate.forensic.altmanStatus}</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-black/40 border border-slate-800">
                    <div className="text-[9px] font-mono text-slate-400">Piotroski F-Score</div>
                    <div className="text-sm font-mono font-bold text-amber-300 mt-0.5">
                      {debate.forensic.piotroskiFScore}/9
                    </div>
                    <div className="text-[9px] text-slate-500">Fundamental</div>
                  </div>
                </div>
              </div>

              {/* Quick Deep-Dive Triggers */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => executeOmniCommand(`${debate.symbol} GP + FA`)}
                  className="py-2 px-3 rounded-lg text-[11px] font-mono bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 transition-colors"
                >
                  📊 Chart + Financials
                </button>
                <button
                  onClick={() => executeOmniCommand(`${debate.symbol} FORENSIC`)}
                  className="py-2 px-3 rounded-lg text-[11px] font-mono bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-700 transition-colors"
                >
                  🕵️ Forensic Supply Chain
                </button>
              </div>
            </div>

            {/* Committee Verdict Summary Card */}
            <div className="bg-[#080d18] border border-[#d4af37]/40 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30">
                  FINAL VERDICT: {debate.judgeVerdict.finalAction}
                </span>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  E[X]: +{debate.judgeVerdict.expectedValuePct}% · Win: {debate.judgeVerdict.winProbabilityPct}%
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center bg-black/40 p-2.5 rounded-lg border border-slate-800/80 font-mono">
                <div>
                  <div className="text-[9px] text-slate-500">Half-Kelly</div>
                  <div className="text-xs font-bold text-white">{debate.judgeVerdict.halfKellyAllocationPct}%</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-500">12M Target</div>
                  <div className="text-xs font-bold text-emerald-400">{debate.judgeVerdict.targetPrice12m}</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-500">ATR Stop</div>
                  <div className="text-xs font-bold text-rose-400">{debate.judgeVerdict.stopLossPrice}</div>
                </div>
              </div>

              <button
                onClick={handleExecuteJudgeVerdict}
                className="w-full py-2.5 rounded-lg text-xs font-mono font-bold bg-[#00c896] hover:bg-[#00e0a8] text-slate-950 transition-colors shadow-md"
              >
                Execute Verdict in Paper DMA ({debate.judgeVerdict.suggestedOrderSide} {debate.judgeVerdict.suggestedQuantity} {debate.symbol})
              </button>

              {orderSubmitted && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-lg px-3 py-2 text-[11px] font-mono">
                  ✓ {orderSubmitted}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT 7 COLUMNS: INTERACTIVE ANALYST PRESENTATION DECK */}
          <div className="lg:col-span-7 bg-[#080d18] border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              {/* Calm Analyst Selector Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {debate.agents.map((ag, idx) => {
                  const isActive = idx === selectedAgentIdx;
                  return (
                    <button
                      key={ag.agentId}
                      onClick={() => setSelectedAgentIdx(idx)}
                      className={`p-2.5 rounded-lg border text-left transition-colors ${
                        isActive
                          ? "bg-slate-800/90 border-slate-500"
                          : "bg-black/40 border-slate-800/80 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-base">{ag.avatarIcon}</span>
                        <span
                          className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded"
                          style={{
                            backgroundColor: `${ag.accentColor}20`,
                            color: ag.accentColor,
                          }}
                        >
                          {ag.confidencePct}%
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-white truncate">{ag.agentName}</div>
                      <div className="text-[9px] text-slate-400 truncate">{ag.stance}</div>
                    </button>
                  );
                })}
              </div>

              {/* Active Analyst Presentation Slide */}
              {activeAgent && (
                <div className="bg-black/40 border border-slate-800 rounded-xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl border"
                        style={{
                          backgroundColor: `${activeAgent.accentColor}15`,
                          borderColor: `${activeAgent.accentColor}40`,
                        }}
                      >
                        {activeAgent.avatarIcon}
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-white">{activeAgent.agentName}</h2>
                        <div className="text-xs text-slate-400">{activeAgent.roleTitle}</div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span
                        className="text-[10px] font-mono font-bold px-2.5 py-1 rounded border"
                        style={{
                          backgroundColor: `${activeAgent.accentColor}18`,
                          color: activeAgent.accentColor,
                          borderColor: `${activeAgent.accentColor}40`,
                        }}
                      >
                        STANCE: {activeAgent.stance} ({activeAgent.confidencePct}% CONFIDENCE)
                      </span>
                      <div className="text-[10px] font-mono text-slate-500 mt-1">
                        Model: {activeAgent.underlyingBrain}
                      </div>
                    </div>
                  </div>

                  {/* Key Thesis */}
                  <div className="p-3.5 rounded-lg bg-[#0a101d] border-l-2 text-sm font-medium text-slate-100 leading-relaxed" style={{ borderLeftColor: activeAgent.accentColor }}>
                    &ldquo;{activeAgent.headlineThesis}&rdquo;
                  </div>

                  {/* Empirical Evidence List */}
                  <div className="space-y-2">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                      Empirical Evidence &amp; Quantitative Citations
                    </div>
                    <ul className="space-y-2 text-xs text-slate-300">
                      {activeAgent.evidencePoints.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2.5 bg-slate-900/50 p-2 rounded-md border border-slate-800/60">
                          <span style={{ color: activeAgent.accentColor }} className="font-bold mt-0.5">▸</span>
                          <span className="leading-relaxed">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Primary Metric Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-800 font-mono text-xs">
                    <span className="text-slate-400">{activeAgent.quantitativeMetricLabel}:</span>
                    <span className="font-bold text-white text-sm">{activeAgent.quantitativeMetricValue}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="text-[10px] font-mono text-slate-500 border-t border-slate-800/60 pt-2">
              {debate.judgeVerdict.complianceSummary}
            </div>
          </div>
        </div>
      )}

      {/* ── MODE 2: 4-AGENT SIDE-BY-SIDE MATRIX ── */}
      {presentationMode === "MATRIX" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {debate.agents.map((ag) => (
            <div
              key={ag.agentId}
              className="bg-[#080d18] rounded-xl p-4 space-y-3 border border-slate-800"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl border"
                    style={{
                      backgroundColor: `${ag.accentColor}15`,
                      borderColor: `${ag.accentColor}40`,
                    }}
                  >
                    {ag.avatarIcon}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">{ag.agentName}</div>
                    <div className="text-[11px] text-slate-400">{ag.roleTitle}</div>
                  </div>
                </div>

                <span
                  className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border"
                  style={{
                    backgroundColor: `${ag.accentColor}18`,
                    color: ag.accentColor,
                    borderColor: `${ag.accentColor}40`,
                  }}
                >
                  {ag.stance} · {ag.confidencePct}%
                </span>
              </div>

              <div className="text-xs font-medium text-slate-200 bg-black/40 border border-slate-800 rounded-lg p-2.5">
                &ldquo;{ag.headlineThesis}&rdquo;
              </div>

              <ul className="space-y-1.5 text-xs text-slate-300">
                {ag.evidencePoints.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span style={{ color: ag.accentColor }} className="font-bold">▸</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs font-mono">
                <span className="text-slate-400">{ag.quantitativeMetricLabel}:</span>
                <span className="font-bold text-white">{ag.quantitativeMetricValue}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── MODE 3: 6-LAYER AI MESH ARCHITECTURE ── */}
      {presentationMode === "ARCHITECTURE" && (
        <div className="bg-[#080d18] border border-slate-800 rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-sm font-bold text-cyan-300">
                6-Layer Deterministic NUR AI Mesh Architecture
              </h2>
              <p className="text-xs text-slate-400">
                Local WebGPU inference, semantic embedding cache, and multi-tier LLM routing at zero marginal cost.
              </p>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              Cost: $0.00 / Mo
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {ZERO_COST_MESH_LAYERS.map((layer) => (
              <div
                key={layer.id}
                className="bg-black/40 border border-slate-800 rounded-lg p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{layer.name}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                    {layer.latencyMs} ms
                  </span>
                </div>
                <div className="text-[11px] font-mono text-cyan-300">{layer.technology}</div>
                <div className="text-[11px] text-slate-400">{layer.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
