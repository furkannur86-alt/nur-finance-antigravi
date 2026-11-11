"use client";

import { useEffect, useState } from "react";

interface OpenQuantSignals {
  updatedAtUtc: string;
  engine: string;
  spxSpot: number;
  spxAnnualizedDriftPct: number;
  spxAnnualizedVolPct: number;
  iasamRegime: string;
  monteCarlo30d: {
    horizonDays: number;
    paths: number;
    p5: number;
    p50: number;
    p95: number;
  };
  correlationMatrix: {
    labels: string[];
    spxGoldCorr: number;
  };
  nelsonSiegel?: {
    curveSlope10yMinus3mBps?: number;
  };
}

interface DigestPaper {
  id: string;
  title: string;
  summary: string;
  published: string;
  authors: string[];
  categories: string[];
}

export function NurQuantResearchCard({ locale }: { locale: string }) {
  const [signals, setSignals] = useState<OpenQuantSignals | null>(null);
  const [papers, setPapers] = useState<DigestPaper[]>([]);
  const [activeChart, setActiveChart] = useState<"mc" | "corr" | "yc" | "arxiv">("mc");

  useEffect(() => {
    let active = true;
    fetch("/api/quant/open-signals")
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (active && res?.signals) setSignals(res.signals as OpenQuantSignals);
      })
      .catch(() => {});

    fetch("/api/research/digest")
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (active && Array.isArray(res?.papers)) setPapers(res.papers.slice(0, 4));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const isTr = locale === "tr";
  const mc = signals?.monteCarlo30d;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 text-left">
      <div className="bg-[#0b0e17] border border-[#1d2740] rounded-2xl p-6 shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#182035]">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#11192e] border border-[#00c896]/40 text-[11px] font-mono font-bold text-[#00c896]">
              <span>MATHEMATICA 13.2 OPEN QUANT SIGNALS</span>
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-white">
              {isTr ? "NUR Quant Araştırma & Bu Haftanın Sinyalleri" : "NUR Quant Research & This Week's Signals"}
            </h2>
            <p className="text-xs text-slate-400 mt-1 font-mono">
              {signals?.engine || "Wolfram Mathematica 13.2"} •{" "}
              {isTr ? "Gece batch hesaplama • <50ms CDN teslimi" : "Overnight quant calibration • <50ms static delivery"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            {[
              { id: "mc", label: isTr ? "Monte Carlo Fan" : "Monte Carlo 30D" },
              { id: "corr", label: isTr ? "Korelasyon Matrisi" : "Correlation Matrix" },
              { id: "yc", label: isTr ? "Nelson-Siegel Eğri" : "Yield Curve Fit" },
              { id: "arxiv", label: `arXiv q-fin (${papers.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveChart(tab.id as "mc" | "corr" | "yc" | "arxiv")}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  activeChart === tab.id
                    ? "bg-[#00c896] text-black"
                    : "bg-[#131a2e] text-slate-300 hover:text-white border border-[#232f4d]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 items-start">
          {/* Left Visual / arXiv Panel */}
          <div className="lg:col-span-7 bg-[#060911] border border-[#1a2236] rounded-xl overflow-hidden p-3">
            {activeChart === "mc" && (
              <img
                src="/quant-signals/monte_carlo_spx.png"
                alt="Mathematica 13.2 S&P 500 30-Day Monte Carlo"
                className="w-full h-auto rounded-lg"
              />
            )}
            {activeChart === "corr" && (
              <img
                src="/quant-signals/correlation_heatmap.png"
                alt="Mathematica 13.2 Cross-Asset Correlation Matrix"
                className="w-full h-auto rounded-lg"
              />
            )}
            {activeChart === "yc" && (
              <img
                src="/quant-signals/yield_curve.png"
                alt="Mathematica 13.2 Nelson-Siegel US Treasury Yield Curve"
                className="w-full h-auto rounded-lg"
              />
            )}
            {activeChart === "arxiv" && (
              <div className="space-y-3 p-2 max-h-[420px] overflow-y-auto">
                {papers.map((paper) => (
                  <a
                    key={paper.id || paper.title}
                    href={paper.id || "https://arxiv.org/list/q-fin/recent"}
                    target="_blank"
                    rel="noreferrer"
                    className="block p-3 rounded-lg bg-[#0d1426] border border-[#1d2842] hover:border-[#00c896]/60 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-[#00d4ff]">
                      <span>{paper.categories.join(" • ") || "q-fin"}</span>
                      <span>{paper.published}</span>
                    </div>
                    <h3 className="text-sm font-bold text-white mt-1">{paper.title}</h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{paper.summary}</p>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Right Quantitative Telemetry */}
          <div className="lg:col-span-5 space-y-4 font-mono">
            <div className="p-4 rounded-xl bg-[#101628] border border-[#1f2942]">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{isTr ? "IASAM VOLATİLİTE REJİMİ" : "IASAM VOLATILITY REGIME"}</span>
                <span className="px-2 py-0.5 rounded bg-[#00c896]/15 text-[#00c896] font-bold">
                  {signals?.iasamRegime || "LOW_VOL_EXPANSION"}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-lg bg-[#080c17] border border-[#1b243b]">
                  <div className="text-[10px] text-red-400">P5 (30D)</div>
                  <div className="text-sm font-bold text-white">{mc?.p5?.toLocaleString() ?? "6,810"}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#080c17] border border-[#00c896]/40">
                  <div className="text-[10px] text-[#00c896]">P50 MEDIAN</div>
                  <div className="text-sm font-bold text-white">{mc?.p50?.toLocaleString() ?? "7,425"}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#080c17] border border-[#1b243b]">
                  <div className="text-[10px] text-amber-400">P95 (30D)</div>
                  <div className="text-sm font-bold text-white">{mc?.p95?.toLocaleString() ?? "8,040"}</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#101628] border border-[#1f2942]">
                <div className="text-[10px] text-slate-400">S&P 500 SPOT / VOL</div>
                <div className="text-sm font-bold text-white mt-1">
                  {signals?.spxSpot?.toLocaleString() ?? "7,520.9"} /{" "}
                  <span className="text-cyan-400">{signals?.spxAnnualizedVolPct ?? 14.4}%</span>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#101628] border border-[#1f2942]">
                <div className="text-[10px] text-slate-400">SPX ↔ GOLD CORR</div>
                <div className="text-sm font-bold text-amber-400 mt-1">
                  {signals?.correlationMatrix?.spxGoldCorr?.toFixed(2) ?? "0.40"}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#101628] border border-[#1f2942] text-xs space-y-1.5">
              <div className="text-[#00c896] font-bold">
                {isTr ? "BİZİ AYIRAN 5 TEMEL ÖZELLİK" : "5 SOVEREIGN DIFFERENTIATORS"}
              </div>
              <ul className="text-[11px] text-slate-300 space-y-1">
                <li>• Mathematica 13.2 Quant Signals (Monte Carlo, Nelson-Siegel, MatrixPlot)</li>
                <li>• 160+ Global Sources + Keyless Instant Live Feeds ($0 Access)</li>
                <li>• 7-Language Sovereign AI Copilot & Voice Briefings</li>
                <li>• Non-Custodial Broker Architecture (§32 KWG Compliant)</li>
                <li>• Free Forever Core Terminal Tier</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

