"use client";

import React, { useState, useMemo, useCallback } from "react";
import {
  calculateBrinsonAttribution,
  calculateRiskMetrics,
  calculateFactorExposures,
  calculateMonteCarloVaR,
  generateWhatIfScenario,
  getBenchmarkWeights,
  getAllBenchmarkIds,
  type BenchmarkId,
  type PortfolioHolding,
  type ShockScenario,
} from "@/lib/analysis/portfolioAttribution";
import { generatePortfolioCommentary } from "@/lib/ai/gemini";

type TabId = "attribution" | "risk" | "factors" | "whatif" | "commentary";

const TABS: { id: TabId; label: string }[] = [
  { id: "attribution", label: "Brinson Attribution" },
  { id: "risk", label: "Risk Metrics" },
  { id: "factors", label: "Factor Exposure" },
  { id: "whatif", label: "What-If" },
  { id: "commentary", label: "AI Commentary (PORT)" },
];

const SHOCK_PRESETS: { label: string; scenario: ShockScenario[] }[] = [
  { label: "Rate Hike +100bp", scenario: [{ factor: "interest_rate", changePct: 1 }] },
  { label: "Oil Spike +30%", scenario: [{ factor: "oil_price", changePct: 30 }] },
  { label: "USD Rally +5%", scenario: [{ factor: "fx_usd", changePct: 5 }] },
  { label: "Stagflation", scenario: [{ factor: "inflation", changePct: 3 }, { factor: "growth", changePct: -2 }] },
  { label: "Risk-Off", scenario: [{ factor: "growth", changePct: -5 }, { factor: "oil_price", changePct: -20 }] },
];

function formatPct(n: number, decimals = 2): string {
  return `${n >= 0 ? "+" : ""}${(n * 100).toFixed(decimals)}%`;
}

function formatNum(n: number, decimals = 4): string {
  return n.toFixed(decimals);
}

function colorForValue(val: number): string {
  if (val > 0) return "text-emerald-400";
  if (val < 0) return "text-red-400";
  return "text-zinc-400";
}

export default function PortfolioAttributionPanel() {
  const [activeTab, setActiveTab] = useState<TabId>("attribution");
  const [benchmarkId, setBenchmarkId] = useState<BenchmarkId>("SPX");
  const [selectedShock, setSelectedShock] = useState(0);
  const [commentaryText, setCommentaryText] = useState<string>("");
  const [isGeneratingCommentary, setIsGeneratingCommentary] = useState<boolean>(false);

  const holdings = useMemo(() => {
    const base = getBenchmarkWeights(benchmarkId);
    return base.map((h, i) => ({
      ...h,
      weight: h.weight + (i % 3 === 0 ? 0.02 : -0.01),
      returnPct: h.returnPct + (i % 2 === 0 ? 0.5 : -0.3),
    }));
  }, [benchmarkId]);

  const attribution = useMemo(() => calculateBrinsonAttribution(holdings), [holdings]);

  const totalAllocation = useMemo(() => attribution.reduce((s, a) => s + a.allocationEffect, 0), [attribution]);
  const totalSelection = useMemo(() => attribution.reduce((s, a) => s + a.selectionEffect, 0), [attribution]);
  const totalInteraction = useMemo(() => attribution.reduce((s, a) => s + a.interactionEffect, 0), [attribution]);

  const riskMetrics = useMemo(() => {
    const n = 252;
    const rng = (seed: number) => {
      let s = seed;
      return () => {
        s = (s * 1103515245 + 12345) & 0x7fffffff;
        return s / 0x7fffffff;
      };
    };
    const gen = rng(42);
    const returns = Array.from({ length: n }, () => (gen() - 0.48) * 0.02);
    const benchReturns = Array.from({ length: n }, () => (gen() - 0.48) * 0.018);
    return calculateRiskMetrics(returns, benchReturns);
  }, []);

  const handleGenerateCommentary = useCallback(async () => {
    setIsGeneratingCommentary(true);
    try {
      const summary = {
        benchmark: benchmarkId,
        totalReturnPct: riskMetrics.portfolioReturn,
        benchmarkReturnPct: riskMetrics.benchmarkReturn,
        activeReturnPct: riskMetrics.activeReturn,
        allocationEffectPct: totalAllocation,
        selectionEffectPct: totalSelection,
        interactionEffectPct: totalInteraction,
      };
      const text = await generatePortfolioCommentary(summary);
      setCommentaryText(text);
    } catch (err: any) {
      setCommentaryText("Failed to generate commentary: " + (err?.message || err));
    } finally {
      setIsGeneratingCommentary(false);
    }
  }, [benchmarkId, riskMetrics, totalAllocation, totalSelection, totalInteraction]);

  const factors = useMemo(() => calculateFactorExposures(holdings), [holdings]);

  const mcVaR = useMemo(() => calculateMonteCarloVaR(holdings), [holdings]);

  const whatIfMetrics = useMemo(() => {
    const preset = SHOCK_PRESETS[selectedShock];
    return generateWhatIfScenario(holdings, preset.scenario);
  }, [holdings, selectedShock]);

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-100 text-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <span className="text-emerald-400 font-bold tracking-wider text-xs">PORT</span>
          <span className="text-zinc-400 text-xs">Portfolio Attribution & Risk</span>
        </div>
        <select
          value={benchmarkId}
          onChange={(e) => setBenchmarkId(e.target.value as BenchmarkId)}
          className="bg-zinc-900 border border-zinc-700 text-zinc-200 text-xs px-2 py-1 rounded"
        >
          {getAllBenchmarkIds().map((id) => (
            <option key={id} value={id}>{id}</option>
          ))}
        </select>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-zinc-800">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-medium transition-colors ${
              activeTab === tab.id
                ? "text-emerald-400 border-b-2 border-emerald-400"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {activeTab === "attribution" && (
          <div>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-zinc-500 border-b border-zinc-800">
                  <th className="text-left py-2 font-medium">Sector</th>
                  <th className="text-right py-2 font-medium">Allocation</th>
                  <th className="text-right py-2 font-medium">Selection</th>
                  <th className="text-right py-2 font-medium">Interaction</th>
                  <th className="text-right py-2 font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {attribution.map((a) => (
                  <tr key={a.sector} className="border-b border-zinc-900 hover:bg-zinc-900/50">
                    <td className="py-1.5 text-zinc-300">{a.sector}</td>
                    <td className={`py-1.5 text-right ${colorForValue(a.allocationEffect)}`}>
                      {formatPct(a.allocationEffect)}
                    </td>
                    <td className={`py-1.5 text-right ${colorForValue(a.selectionEffect)}`}>
                      {formatPct(a.selectionEffect)}
                    </td>
                    <td className={`py-1.5 text-right ${colorForValue(a.interactionEffect)}`}>
                      {formatPct(a.interactionEffect)}
                    </td>
                    <td className={`py-1.5 text-right font-medium ${colorForValue(a.totalEffect)}`}>
                      {formatPct(a.totalEffect)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 text-xs text-zinc-600">
              Brinson-Hood-Beebower decomposition vs {benchmarkId}
            </div>
          </div>
        )}

        {activeTab === "risk" && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { label: "Portfolio Return", value: formatPct(riskMetrics.portfolioReturn) },
              { label: "Benchmark Return", value: formatPct(riskMetrics.benchmarkReturn) },
              { label: "Active Return", value: formatPct(riskMetrics.activeReturn), highlight: true },
              { label: "Tracking Error", value: formatPct(riskMetrics.trackingError) },
              { label: "Information Ratio", value: formatNum(riskMetrics.informationRatio) },
              { label: "Sharpe Ratio", value: formatNum(riskMetrics.sharpeRatio) },
              { label: "Sortino Ratio", value: formatNum(riskMetrics.sortinoRatio) },
              { label: "Max Drawdown", value: formatPct(-riskMetrics.maxDrawdown) },
              { label: "Beta", value: formatNum(riskMetrics.beta) },
              { label: "VaR (95%)", value: formatPct(riskMetrics.var95) },
              { label: "CVaR (95%)", value: formatPct(riskMetrics.cvar95) },
              { label: "Volatility", value: formatPct(riskMetrics.volatility) },
            ].map((m) => (
              <div
                key={m.label}
                className={`p-3 rounded border ${
                  m.highlight ? "border-emerald-800 bg-emerald-950/30" : "border-zinc-800 bg-zinc-900/50"
                }`}
              >
                <div className="text-zinc-500 text-[10px] uppercase tracking-wider">{m.label}</div>
                <div className="text-lg font-mono mt-1">{m.value}</div>
              </div>
            ))}
            <div className="col-span-full mt-3 p-3 rounded border border-zinc-800 bg-zinc-900/50">
              <div className="text-zinc-500 text-[10px] uppercase tracking-wider mb-2">Monte Carlo VaR (10d, 10k sims)</div>
              <div className="flex gap-6 text-xs">
                <span>VaR 95%: <span className="text-red-400 font-mono">{formatPct(mcVaR.var95)}</span></span>
                <span>VaR 99%: <span className="text-red-400 font-mono">{formatPct(mcVaR.var99)}</span></span>
                <span>CVaR 95%: <span className="text-red-400 font-mono">{formatPct(mcVaR.cvar95)}</span></span>
              </div>
            </div>
          </div>
        )}

        {activeTab === "factors" && (
          <div>
            <div className="space-y-3">
              {factors.map((f) => (
                <div key={f.factor} className="flex items-center gap-3">
                  <span className="text-zinc-400 w-24 text-xs capitalize">{f.factor}</span>
                  <div className="flex-1 h-5 bg-zinc-900 rounded relative overflow-hidden">
                    <div
                      className={`absolute top-0 h-full rounded ${f.exposure >= 0 ? "bg-emerald-600" : "bg-red-600"}`}
                      style={{
                        left: f.exposure >= 0 ? "50%" : `${50 + f.exposure * 50}%`,
                        width: `${Math.abs(f.exposure) * 50}%`,
                      }}
                    />
                    <div className="absolute top-0 left-1/2 w-px h-full bg-zinc-700" />
                  </div>
                  <span className={`w-16 text-right text-xs font-mono ${colorForValue(f.exposure)}`}>
                    {formatNum(f.exposure)}
                  </span>
                  <span className={`w-20 text-right text-xs font-mono ${colorForValue(f.contribution)}`}>
                    {formatPct(f.contribution)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-4 text-[10px] text-zinc-600">
              <span>Bar = Exposure</span>
              <span>Right col = Return Contribution</span>
            </div>
          </div>
        )}

        {activeTab === "whatif" && (
          <div>
            <div className="flex gap-2 mb-4 flex-wrap">
              {SHOCK_PRESETS.map((preset, i) => (
                <button
                  key={preset.label}
                  onClick={() => setSelectedShock(i)}
                  className={`px-3 py-1.5 rounded text-xs transition-colors ${
                    selectedShock === i
                      ? "bg-emerald-600 text-white"
                      : "bg-zinc-800 text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[
                { label: "Shocked Return", value: formatPct(whatIfMetrics.portfolioReturn) },
                { label: "Shocked VaR 95%", value: formatPct(whatIfMetrics.var95) },
                { label: "Shocked Sharpe", value: formatNum(whatIfMetrics.sharpeRatio) },
                { label: "Shocked Beta", value: formatNum(whatIfMetrics.beta) },
                { label: "Shocked Volatility", value: formatPct(whatIfMetrics.volatility) },
                { label: "Shocked Max DD", value: formatPct(-whatIfMetrics.maxDrawdown) },
              ].map((m) => (
                <div key={m.label} className="p-3 rounded border border-amber-900/50 bg-amber-950/20">
                  <div className="text-zinc-500 text-[10px] uppercase tracking-wider">{m.label}</div>
                  <div className="text-lg font-mono mt-1">{m.value}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 text-xs text-zinc-600">
              Scenario: {SHOCK_PRESETS[selectedShock].scenario.map((s) => `${s.factor} ${s.changePct > 0 ? "+" : ""}${s.changePct}%`).join(", ")}
            </div>
          </div>
        )}

        {activeTab === "commentary" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded border border-zinc-800 bg-zinc-900/50">
              <div>
                <h4 className="text-xs font-semibold text-zinc-200">PORT AI Performance Attribution Commentary</h4>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Generates domain-grounded attribution narrative combining Brinson effects with sovereign macro risk.
                </p>
              </div>
              <button
                onClick={handleGenerateCommentary}
                disabled={isGeneratingCommentary}
                className="px-3 py-1.5 rounded text-xs font-medium bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white transition-colors"
              >
                {isGeneratingCommentary ? "Analyzing..." : "Generate AI Commentary"}
              </button>
            </div>

            {commentaryText ? (
              <div className="p-4 rounded border border-zinc-800 bg-zinc-900/40 text-xs leading-relaxed text-zinc-300 whitespace-pre-line font-sans">
                {commentaryText}
              </div>
            ) : (
              <div className="text-center py-12 text-zinc-600 text-xs border border-dashed border-zinc-800 rounded">
                Click &quot;Generate AI Commentary&quot; to synthesize institutional Brinson attribution analysis via Gemini/AI Mesh.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
