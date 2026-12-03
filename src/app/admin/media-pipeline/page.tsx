"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import EagleCrest from "@/components/ui/EagleCrest";
import { useIDEStore } from "@/stores/useIDEStore";
import { isPanelUnlockedForTier } from "@/lib/config/tierCatalog";
import { REGIONAL_DISTRIBUTION_MATRIX } from "@/lib/media/omnichannelCatalog";
import {
  buildQuark19Split3Command,
  type CentralBankTriggerStatus,
  type MediaQaGateResult,
} from "@/lib/media/newsroomQaEngine";
import {
  INITIAL_STORY_ARCS,
  buildTerminalArcUrl,
  type StoryArcRecord,
  type StoryArcState,
} from "@/lib/media/storyArcStore";

interface PipelineApiSnapshot {
  version: string;
  qaGate: MediaQaGateResult;
  centralBankTriggers: CentralBankTriggerStatus[];
  quark19Split3: ReturnType<typeof buildQuark19Split3Command>;
  storyArcs: StoryArcRecord[];
  instantFilingUnboxingShow?: {
    symbol: string;
    broadcastScriptEn: string;
    forensicVerdict: {
      beneishMScore: number;
      altmanZScore: number;
    };
  };
  compliance: {
    euAiActArticle50: boolean;
    c2paProvenanceVersion: string;
    zeroFantasyPolicyEnforced: boolean;
  };
}

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Zero-Key Data Ingestion (06:00 UTC)",
    detail: "Frankfurter ECB FX, Binance Public, Yahoo Chart v8, World Bank & Mathematica 13.2 latest.json",
  },
  {
    step: "02",
    title: "Google Flow B-Roll + Quantitative Overlay Stamping",
    detail: "100% deterministic live price and market index overlay graphics across dynamic studio sets",
  },
  {
    step: "03",
    title: "8 Regional Dubbing Tracks (edge-tts) + FFmpeg Split Engine",
    detail: "Single pipeline generating 1080×1920 (9:16), 1920×1080 (16:9), and 1080×1080 (1:1) renders + QR/URL routing",
  },
  {
    step: "04",
    title: "Omnichannel Multi-Platform Distribution + Daily PDF Digest",
    detail: "YouTube, TikTok, LinkedIn, Reels, X, Douyin/Bilibili, ShareChat/Moj, LINE VOOM & Snapchat + /api/reports/daily PDF",
  },
];

const ARC_STATES: StoryArcState[] = ["ACTIVE", "COOLING", "CLOSED"];

export default function InternalMediaPipelineAdminPage() {
  const userTier = useIDEStore((s) => s.userTier);
  const canAccessAdmin = isPanelUnlockedForTier("social-distribution", userTier);
  const [symbol, setSymbol] = useState("THYAO");
  const [snapshot, setSnapshot] = useState<PipelineApiSnapshot | null>(null);
  const [storyArcs, setStoryArcs] = useState<StoryArcRecord[]>(INITIAL_STORY_ARCS);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Interactive QA Runner state
  const [qaScriptText, setQaScriptText] = useState(
    "THYAO reported verified KAP metrics with Beneish M-Score and Altman Z-Score tracking institutional operating cash flows."
  );
  const [qaDriftMs, setQaDriftMs] = useState(18);
  const [qaBlankRatio, setQaBlankRatio] = useState(0);
  const [qaHasC2pa, setQaHasC2pa] = useState(true);
  const [qaMatchNumerics, setQaMatchNumerics] = useState(true);
  const [qaResult, setQaResult] = useState<MediaQaGateResult | null>(null);
  const [qaRunning, setQaRunning] = useState(false);

  const loadPipeline = useCallback(async (targetSymbol: string) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/media/pipeline?symbol=${encodeURIComponent(targetSymbol)}`,
        { cache: "no-store" }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as PipelineApiSnapshot;
      setSnapshot(json);
      setStoryArcs(json.storyArcs);
      setQaResult(json.qaGate);
      if (json.instantFilingUnboxingShow?.broadcastScriptEn) {
        setQaScriptText(json.instantFilingUnboxingShow.broadcastScriptEn);
      }
      setStatusMessage(null);
    } catch (err) {
      setStatusMessage(
        `API senkronizasyon hatası: ${err instanceof Error ? err.message : "unknown"}`
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!canAccessAdmin) return;
    void loadPipeline(symbol);
  }, [canAccessAdmin, loadPipeline, symbol]);

  const handleTransitionArc = async (arcId: string, nextState: StoryArcState) => {
    try {
      const res = await fetch("/api/media/pipeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "transition_arc", arcId, nextState }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        arc?: StoryArcRecord;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.arc) {
        setStatusMessage(`⚠️ ${json.error || "Lifecycle geçişi reddedildi"}`);
        return;
      }
      setStoryArcs((prev) =>
        prev.map((a) => (a.arcId === arcId ? json.arc! : a))
      );
      setStatusMessage(`✅ ${arcId} durumu ${nextState} olarak güncellendi.`);
    } catch (err) {
      setStatusMessage(
        `⚠️ Geçiş hatası: ${err instanceof Error ? err.message : "network error"}`
      );
    }
  };

  const handleRunQaCheck = async () => {
    setQaRunning(true);
    try {
      const mScore =
        snapshot?.instantFilingUnboxingShow?.forensicVerdict.beneishMScore ?? -2.41;
      const zScore =
        snapshot?.instantFilingUnboxingShow?.forensicVerdict.altmanZScore ?? 3.12;
      const nowIso = new Date().toISOString();

      const res = await fetch("/api/media/pipeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "qa_check",
          qaInput: {
            sources: [
              { provider: "SEC/KAP", domain: "sec.gov", verifiedAtIso: nowIso },
              { provider: "Frankfurter ECB", domain: "frankfurter.app", verifiedAtIso: nowIso },
            ],
            scriptText: qaScriptText,
            expectedNumericMetrics: { beneishMScore: mScore, altmanZScore: zScore },
            renderedNumericMetrics: {
              beneishMScore: qaMatchNumerics ? mScore : mScore + 0.85,
              altmanZScore: zScore,
            },
            hasC2paManifest: qaHasC2pa,
            hasSignature: qaHasC2pa,
            euAiActArticle50: qaHasC2pa,
            blankTileRatio: qaBlankRatio,
            missingGlyphCount: 0,
            audioSyncDriftMs: qaDriftMs,
          },
        }),
      });
      const json = (await res.json()) as MediaQaGateResult;
      setQaResult(json);
      setStatusMessage(
        json.passed
          ? "✅ V2 Fail-Closed QA Gate PASSED (yayın onaylandı)"
          : `⛔ V2 QA Gate BLOCKED (${json.blockingReasons.length} ihlal)`
      );
    } catch (err) {
      setStatusMessage(
        `⚠️ QA runner hatası: ${err instanceof Error ? err.message : "network error"}`
      );
    } finally {
      setQaRunning(false);
    }
  };

  const split3Spec =
    snapshot?.quark19Split3 ?? buildQuark19Split3Command(`brief-${symbol.toLowerCase()}`);

  if (!canAccessAdmin) {
    return (
      <div className="min-h-screen bg-[#05070b] text-[#eef0f6] font-mono flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-amber-500/40 bg-[#070b14] p-7 text-center space-y-4">
          <div className="flex justify-center">
            <EagleCrest size={34} />
          </div>
          <span className="inline-block px-2.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-[10px] font-bold uppercase tracking-wider text-amber-300">
            🔒 Internal Studio &amp; Paid Terminal Access Only
          </span>
          <h1 className="text-lg font-extrabold text-white">
            NUR Media Pipeline — Restricted Access
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            Internal media orchestration, V2 Fail-Closed QA automation, and 28-channel broadcast controls are restricted to authenticated paid terminal &amp; studio accounts.
          </p>
          <div className="flex items-center justify-center gap-3 pt-1">
            <Link
              href="/pricing"
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs font-sans"
            >
              View Plans
            </Link>
            <Link
              href="/"
              className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-900/70 hover:bg-slate-800 text-slate-200 text-xs font-sans font-semibold"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05070b] text-[#eef0f6] font-mono p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <EagleCrest size={28} />
            <div>
              <h1 className="text-lg font-extrabold text-amber-300">
                INTERNAL STUDIO PIPELINE — /admin/media-pipeline
              </h1>
              <p className="text-xs text-slate-400">
                Canlı /api/media/pipeline konsolu • Müşteri galerisi: /tv &amp; /media | Raporlar: /reports
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="px-2.5 py-1.5 rounded bg-[#0a0f1a] border border-white/20 text-cyan-200 font-bold"
            >
              <option value="THYAO">THYAO</option>
              <option value="NVDA">NVDA</option>
              <option value="SAP.DE">SAP.DE</option>
              <option value="CL=F">CL=F</option>
            </select>
            <button
              type="button"
              onClick={() => void loadPipeline(symbol)}
              className="px-3 py-1.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-bold hover:bg-emerald-500/30"
            >
              {loading ? "⏳ Sync..." : "↻ Live Sync"}
            </button>
            <Link
              href="/tv"
              className="px-3 py-1.5 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-200"
            >
              📺 Müşteri Görünümü (/tv)
            </Link>
            <Link
              href="/reports"
              className="px-3 py-1.5 rounded bg-amber-400 text-black font-bold"
            >
              📥 /reports
            </Link>
          </div>
        </header>

        {statusMessage && (
          <div className="rounded-lg border border-cyan-500/30 bg-cyan-950/30 px-4 py-2 text-xs text-cyan-100">
            {statusMessage}
          </div>
        )}

        <section className="rounded-xl border border-white/10 bg-[#0a0f1a] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-white">quark19 Üretim Hattı (daily_shorts.py)</h2>
            <span className="text-xs text-emerald-400">
              scripts/quark19-media/daily_shorts.py --format shorts|landscape|square|split3
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {PIPELINE_STEPS.map((s) => (
              <div
                key={s.step}
                className="p-3.5 rounded-lg bg-[#060a12] border border-white/10 space-y-1.5"
              >
                <div className="text-xs text-emerald-400 font-bold">STEP {s.step}</div>
                <div className="text-xs font-bold text-white">{s.title}</div>
                <div className="text-[11px] text-slate-400 leading-relaxed">{s.detail}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Interactive V2 Fail-Closed QA Runner */}
          <div className="rounded-xl border border-white/10 bg-[#0a0f1a] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-white">
                V2 Fail-Closed QA Runner &amp; quark19 OOM Guard (§7.1–§7.2)
              </h2>
              {qaResult && (
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                    qaResult.passed
                      ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                      : "bg-red-500/20 border-red-400/50 text-red-300"
                  }`}
                >
                  {qaResult.passed ? "PASSED" : "BLOCKED"}
                </span>
              )}
            </div>

            <textarea
              value={qaScriptText}
              onChange={(e) => setQaScriptText(e.target.value)}
              rows={3}
              className="w-full rounded bg-[#050811] border border-white/15 p-2.5 text-[11px] text-slate-200 focus:outline-none focus:border-cyan-400"
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              <label className="space-y-1">
                <span className="text-slate-400 block">Sync Drift (ms)</span>
                <input
                  type="number"
                  value={qaDriftMs}
                  onChange={(e) => setQaDriftMs(Number(e.target.value))}
                  className="w-full rounded bg-[#050811] border border-white/15 px-2 py-1 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400 block">Blank Tile (0-1)</span>
                <input
                  type="number"
                  step="0.01"
                  value={qaBlankRatio}
                  onChange={(e) => setQaBlankRatio(Number(e.target.value))}
                  className="w-full rounded bg-[#050811] border border-white/15 px-2 py-1 text-white"
                />
              </label>
              <label className="flex items-center gap-1.5 pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={qaHasC2pa}
                  onChange={(e) => setQaHasC2pa(e.target.checked)}
                />
                <span className="text-slate-300">C2PA + Art.50</span>
              </label>
              <label className="flex items-center gap-1.5 pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={qaMatchNumerics}
                  onChange={(e) => setQaMatchNumerics(e.target.checked)}
                />
                <span className="text-slate-300">Zero-LLM-Math</span>
              </label>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => void handleRunQaCheck()}
                disabled={qaRunning}
                className="px-3.5 py-1.5 rounded bg-cyan-500 text-black font-bold text-xs hover:brightness-110 disabled:opacity-50"
              >
                {qaRunning ? "⏳ QA Kontrol Ediliyor..." : "🛡️ Canlı QA Denetimi Çalıştır"}
              </button>
              {qaResult && (
                <span className="text-[10px] text-slate-400">
                  Stages: Q={String(qaResult.stages.sourceQuorum)} • M=
                  {String(qaResult.stages.zeroLlmMath)} • C2PA=
                  {String(qaResult.stages.c2paSigned)} • Vis=
                  {String(qaResult.stages.circuitBreakerOk)}
                </span>
              )}
            </div>

            {qaResult && qaResult.blockingReasons.length > 0 && (
              <div className="p-2.5 rounded bg-red-950/40 border border-red-500/40 text-[10px] text-red-200 space-y-1">
                {qaResult.blockingReasons.map((reason) => (
                  <div key={reason}>⛔ {reason}</div>
                ))}
              </div>
            )}

            <div className="p-2.5 rounded bg-[#050811] border border-white/10 text-[10px] text-emerald-300 break-all">
              {split3Spec.shellCommand}
            </div>
          </div>

          {/* Interactive V3 Story Arc Lifecycle + Live Central Bank Triggers */}
          <div className="rounded-xl border border-white/10 bg-[#0a0f1a] p-5 space-y-3">
            <h2 className="text-sm font-bold text-white">
              V3 Story Arcs Lifecycle &amp; Merkez Bankası UTC Takvimi (§7.3–§7.4)
            </h2>
            <div className="space-y-2">
              {storyArcs.map((arc) => (
                <div
                  key={arc.arcId}
                  className="p-2.5 rounded bg-[#050811] border border-white/10 space-y-1.5 text-[11px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-emerald-400 font-bold">[{arc.state}]</span>{" "}
                      <span className="text-white font-bold">{arc.title}</span>
                      <span className="text-slate-400 ml-1.5">({arc.primaryTicker})</span>
                    </div>
                    <Link
                      href={buildTerminalArcUrl(arc.arcId)}
                      className="text-cyan-300 underline shrink-0"
                    >
                      Triple-Sync →
                    </Link>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] text-slate-400">
                      Signal: <code className="text-amber-300">{arc.signalId}</code> • Priority{" "}
                      {(arc.priorityScore * 100).toFixed(0)}
                    </span>
                    <div className="flex items-center gap-1">
                      {ARC_STATES.map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => void handleTransitionArc(arc.arcId, st)}
                          disabled={arc.state === st}
                          className={`px-2 py-0.5 rounded text-[9px] font-bold border transition ${
                            arc.state === st
                              ? "bg-emerald-500/25 border-emerald-400 text-emerald-200"
                              : "bg-black/40 border-white/15 text-slate-300 hover:text-white"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {(snapshot?.centralBankTriggers ?? []).map((cb) => (
                <span
                  key={cb.bank}
                  className={`text-[10px] px-2 py-0.5 rounded border ${
                    cb.phase === "T_MINUS_15_PREVIEW"
                      ? "bg-amber-500/20 border-amber-400 text-amber-200 font-bold"
                      : cb.phase === "T_PLUS_5_REACTION"
                        ? "bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold"
                        : "bg-indigo-500/15 border-indigo-500/30 text-indigo-200"
                  }`}
                >
                  {cb.bank} {cb.decisionUtcLabel} ({cb.phase})
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-[#0a0f1a] p-5 space-y-4 overflow-x-auto">
          <h2 className="text-sm font-bold text-white">
            8 Regional Markets Multi-Platform &amp; Audio Voice Matrix
          </h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="py-2 pr-4">Market</th>
                <th className="py-2 pr-4">Language</th>
                <th className="py-2 pr-4">Regional Assets</th>
                <th className="py-2 pr-4">Distribution Platforms</th>
                <th className="py-2 pr-4">Formats</th>
                <th className="py-2">Internal Voice Engine (edge-tts)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {REGIONAL_DISTRIBUTION_MATRIX.map((r) => (
                <tr key={r.region}>
                  <td className="py-2.5 pr-4 font-bold text-white">
                    {r.flag} {r.marketName}
                  </td>
                  <td className="py-2.5 pr-4 text-cyan-300">{r.language}</td>
                  <td className="py-2.5 pr-4 text-slate-300">{r.localAssets.join(", ")}</td>
                  <td className="py-2.5 pr-4 text-emerald-300">{r.platforms.join(", ")}</td>
                  <td className="py-2.5 pr-4 text-amber-300">{r.aspectFormats.join(" · ")}</td>
                  <td className="py-2.5 text-slate-400">{r.voiceProfileInternal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
