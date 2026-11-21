"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import {
  AiEnhancedDebateResult,
  runFourAgentDebate,
  ZERO_COST_MESH_LAYERS,
} from "@/lib/ai/nur-ai-mesh";
import { NUR_AI_BRAINS, NurAiBrainId } from "@/lib/terminal/omni-engine";

const QUICK_SYMBOLS = ["THYAO", "ASELS", "NVDA", "BTC", "CRWD", "GARAN", "TUPRS", "AAPL", "XAUUSD"];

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
  const [showMeshDetails, setShowMeshDetails] = useState(false);

  const baselineDebate = useMemo<AiEnhancedDebateResult>(
    () => ({ ...runFourAgentDebate(activeSymbol || "NVDA"), aiPowered: false }),
    [activeSymbol]
  );

  const [aiDebate, setAiDebate] = useState<AiEnhancedDebateResult | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    const sym = activeSymbol || "NVDA";
    let cancelled = false;
    setIsAiLoading(true);
    setAiDebate(null);

    fetch(`/api/ai/nur-router?mode=debate&symbol=${encodeURIComponent(sym)}&locale=${encodeURIComponent(currentLocale)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.debate) {
          setAiDebate(data.debate as AiEnhancedDebateResult);
        }
      })
      .catch(() => {
        // Silent fallback to baselineDebate
      })
      .finally(() => {
        if (!cancelled) setIsAiLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeSymbol, currentLocale]);

  const debate = aiDebate ?? baselineDebate;

  const loc = currentLocale.slice(0, 2);
  const titles = {
    de: {
      code: `CODE: DEBATTE ${debate.symbol} • F12 NUR-COUNCIL`,
      synthesizing: "⟳ NEURONALER AI-RAT SYNTHETISIERT...",
      liveCommittee: `🧠 LIVE KI-RAT (${debate.aiModel || "OpenRouter :free / Ollama"})`,
      freeLayer: "● 6-SCHICHTIGES KOSTENLOSES NUR AI-NETZWERK AKTIV ($0.00)",
      headline: "4-Agenten-Investitions-Debattengericht & Multi-Modell NUR AI Rat",
      subtitle: "Um einseitige Verzerrungen zu vermeiden, debattieren Bullen-, Bären-, Forensik- und Chef-Risiko-Agenten mit quantitativen Daten.",
      placeholder: "Symbol (z.B. NVDA, SAP)",
      launch: "Debatte Starten →",
      meshHide: "6-Schichten KI-Netzwerk ausblenden",
      meshShow: "⚡ Wie funktioniert es kostenlos? (6 Schichten)",
      quickSym: "Schnellauswahl:",
    },
    tr: {
      code: `KOD: DEBATE ${debate.symbol} • F12 NUR-COUNCIL`,
      synthesizing: "⟳ OPENROUTER NÖRAL KOMİTE SENTEZLENİYOR...",
      liveCommittee: `🧠 CANLI AI KOMİTESİ (${debate.aiModel || "OpenRouter :free / Ollama"})`,
      freeLayer: "● 6-KATMANLI BEDAVA NUR AI ŞEBEKESİ AKTİF ($0.00 API MALİYETİ)",
      headline: "4-Ajanlı Yatırım Münazara Mahkemesi & Çoklu-Model Bedava NUR AI Konseyi",
      subtitle: "Tek bir yapay zekanın tek taraflı yanlılığını önlemek için Boğa, Ayı, Adli Muhasebeci ve Baş Risk Yargıcı ajanları aynı hisse üzerinde kanıtlarla tartışır.",
      placeholder: "Sembol (örn. THYAO, NVDA)",
      launch: "Münazarayı Başlat →",
      meshHide: "6-Katmanlı Bedava AI Ağını Gizle",
      meshShow: "⚡ Nasıl Bedava Çalışıyor? (6 Katman)",
      quickSym: "Hızlı Sembol:",
    },
    es: {
      code: `CÓDIGO: DEBATE ${debate.symbol} • F12 NUR-COUNCIL`,
      synthesizing: "⟳ COMITÉ NEURONAL AI SINTETIZANDO...",
      liveCommittee: `🧠 COMITÉ AI EN VIVO (${debate.aiModel || "OpenRouter :free / Ollama"})`,
      freeLayer: "● MALLA NUR AI DE 6 CAPAS ACTIVA ($0.00)",
      headline: "Tribunal de Debate de Inversión de 4 Agentes & Consejo Soberano NUR AI",
      subtitle: "Para evitar sesgos individuales, agentes Toro, Oso, Forense y Director de Riesgos debaten con evidencia empírica.",
      placeholder: "Símbolo (ej. NVDA, SAN)",
      launch: "Iniciar Debate →",
      meshHide: "Ocultar Malla de 6 Capas",
      meshShow: "⚡ ¿Cómo Funciona Gratis? (6 Capas)",
      quickSym: "Símbolos Rápidos:",
    },
    en: {
      code: `CODE: DEBATE ${debate.symbol} • F12 NUR-COUNCIL`,
      synthesizing: "⟳ OPENROUTER NEURAL COMMITTEE SYNTHESIZING...",
      liveCommittee: `🧠 LIVE AI COMMITTEE (${debate.aiModel || "OpenRouter :free / Ollama"})`,
      freeLayer: "● 6-LAYER ZERO-COST NUR AI MESH ACTIVE ($0.00 MARGIN COST)",
      headline: "4-Agent Investment Debate Court & Multi-Model Sovereign NUR AI Council",
      subtitle: "To prevent single-model bias, Bull, Bear, Forensic Accountant, and Chief Risk Officer agents debate the same asset with empirical evidence.",
      placeholder: "Symbol (e.g. NVDA, AAPL)",
      launch: "Launch Debate →",
      meshHide: "Hide 6-Layer Free AI Mesh",
      meshShow: "⚡ How It Operates at $0 Marginal Cost (6 Layers)",
      quickSym: "Quick Symbols:",
    },
  };
  const t = (titles as any)[loc] || titles.en;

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
      `${debate.judgeVerdict.suggestedOrderSide} ${debate.judgeVerdict.suggestedQuantity} ${debate.symbol} @ ${debate.spotPrice} ${debate.currency} (Half-Kelly: ${debate.judgeVerdict.halfKellyAllocationPct}%, Stop: ${debate.judgeVerdict.stopLossPrice}) DMA Book confirmed.`
    );
  };

  return (
    <div className="h-full w-full overflow-y-auto bg-[#060911] text-slate-100 p-4 space-y-4 font-sans">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0b101d] border border-pink-500/30 rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-pink-500/15 border border-pink-500/40 flex items-center justify-center text-2xl">
            ⚖️
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-pink-500/20 text-pink-300 border border-pink-500/30 font-bold">
                {t.code}
              </span>
              {isAiLoading ? (
                <span className="text-xs font-mono text-amber-300 animate-pulse">
                  {t.synthesizing}
                </span>
              ) : debate.aiPowered ? (
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  {t.liveCommittee}
                </span>
              ) : (
                <span className="text-xs font-mono text-emerald-400">
                  {t.freeLayer}
                </span>
              )}
            </div>
            <h1 className="text-lg font-bold text-white mt-1">
              {t.headline}
            </h1>
            <p className="text-xs text-slate-400">
              {t.subtitle}
            </p>
          </div>
        </div>

        {/* Symbol Picker Form */}
        <form onSubmit={handleSymbolSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={symbolInput}
            onChange={(e) => setSymbolInput(e.target.value.toUpperCase())}
            placeholder={t.placeholder}
            className="px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-sm font-mono font-bold text-white w-40 focus:outline-none focus:border-emerald-400"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg text-xs font-mono font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all"
          >
            {t.launch}
          </button>
          <button
            type="button"
            onClick={() => setShowMeshDetails((v) => !v)}
            className="px-3 py-2 rounded-lg text-xs font-mono bg-white/5 hover:bg-white/10 text-cyan-300 border border-cyan-500/30 transition-all"
          >
            {showMeshDetails ? t.meshHide : t.meshShow}
          </button>
        </form>
      </div>

      {/* Quick Symbol Pills & 5-Brain Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0b101d] border border-white/10 rounded-xl p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-mono text-slate-400 mr-1">Hızlı Sembol:</span>
          {QUICK_SYMBOLS.map((sym) => (
            <button
              key={sym}
              onClick={() => {
                setSymbolInput(sym);
                setActiveSymbol(sym);
                setOrderSubmitted(null);
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold transition-all border ${
                debate.symbol === sym
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50"
                  : "bg-black/40 text-slate-400 border-white/10 hover:text-white"
              }`}
            >
              {sym}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-mono text-slate-400 mr-1">Aktif NUR AI Beyni:</span>
          {NUR_AI_BRAINS.map((b) => (
            <button
              key={b.id}
              onClick={() => setSelectedBrain(b.id as NurAiBrainId)}
              className={`px-2.5 py-1 rounded-md text-xs font-mono flex items-center gap-1 transition-all border ${
                selectedBrain === b.id
                  ? "bg-white/15 text-white border-white/40 font-bold"
                  : "bg-black/40 text-slate-400 border-white/10 hover:text-white"
              }`}
              title={b.specialty}
            >
              <span>{b.icon}</span>
              <span>{b.shortLabel}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Collapsible 6-Layer Zero-Cost NUR AI Mesh Architecture */}
      {showMeshDetails && (
        <div className="bg-[#0b101d] border border-cyan-500/40 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-cyan-300">
                🌐 6-Katmanlı Sıfır Maliyetli &quot;Bedava NUR AI&quot; Şebeke Mimarisi (Canlı Telemetri)
              </h2>
              <p className="text-xs text-slate-400">
                Masaüstü DePIN kullanıcılarının boş ekran kartları, tarayıcı içi WebGPU, semantik önbellek ve ücretsiz bulut şelalesi birleşerek tüm kullanıcılara $0.00 maliyetle kurumsal AI sunar.
              </p>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              Kullanıcı & Platform Maliyeti: $0.00 / Ay
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {ZERO_COST_MESH_LAYERS.map((layer) => (
              <div
                key={layer.id}
                className="bg-black/50 border border-white/10 rounded-lg p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{layer.name}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                    {layer.latencyMs} ms • $0
                  </span>
                </div>
                <div className="text-[11px] font-mono text-cyan-300">{layer.technology}</div>
                <div className="text-[11px] text-slate-400">{layer.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Target Asset Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0d1424] border border-white/10 rounded-xl p-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-2xl font-black font-mono text-white">{debate.symbol}</span>
            <span className="text-sm font-semibold text-slate-300">{debate.companyName}</span>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-white/10 text-slate-300">
              {debate.sector}
            </span>
          </div>
          <div className="text-xs text-slate-400 font-mono mt-1">
            Anlık Spot Fiyat: <strong className="text-white">{debate.spotPrice} {debate.currency}</strong> • Beneish M-Score:{" "}
            <strong className="text-emerald-400">{debate.forensic.beneishMScore} ({debate.forensic.beneishStatus})</strong> • Altman Z-Score:{" "}
            <strong className="text-cyan-300">{debate.forensic.altmanZScore} ({debate.forensic.altmanStatus})</strong> • Piotroski F-Score:{" "}
            <strong className="text-amber-300">{debate.forensic.piotroskiFScore}/9</strong>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => executeOmniCommand(`${debate.symbol} GP + FA`)}
            className="px-3 py-1.5 rounded-lg text-xs font-mono bg-white/5 hover:bg-white/10 text-slate-200 border border-white/15"
          >
            📊 Grafik + Bilanço Yan Yana Aç ({debate.symbol} GP + FA)
          </button>
          <button
            onClick={() => executeOmniCommand(`${debate.symbol} FORENSIC`)}
            className="px-3 py-1.5 rounded-lg text-xs font-mono bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30"
          >
            🕵️‍♂️ Adli Muhasebe & Tedarik Zinciri ({debate.symbol} FORENSIC)
          </button>
        </div>
      </div>

      {/* 4 Agents Adversarial Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {debate.agents.map((ag) => (
          <div
            key={ag.agentId}
            className="bg-[#0b101d] rounded-xl p-4 space-y-3 border transition-all"
            style={{ borderColor: `${ag.accentColor}45` }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-xl border"
                  style={{
                    backgroundColor: `${ag.accentColor}18`,
                    borderColor: `${ag.accentColor}50`,
                  }}
                >
                  {ag.avatarIcon}
                </div>
                <div>
                  <div className="text-sm font-bold text-white">{ag.agentName}</div>
                  <div className="text-[11px] text-slate-400">{ag.roleTitle}</div>
                </div>
              </div>

              <div className="text-right">
                <span
                  className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border"
                  style={{
                    backgroundColor: `${ag.accentColor}20`,
                    color: ag.accentColor,
                    borderColor: `${ag.accentColor}50`,
                  }}
                >
                  {ag.stance} • %{ag.confidencePct} Güven
                </span>
                <div className="text-[10px] font-mono text-slate-500 mt-1">
                  Motor: {ag.underlyingBrain}
                </div>
              </div>
            </div>

            <div className="text-xs font-semibold text-slate-100 bg-black/40 border border-white/5 rounded-lg p-2.5">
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

            <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs font-mono">
              <span className="text-slate-400">{ag.quantitativeMetricLabel}:</span>
              <span className="font-bold text-white">{ag.quantitativeMetricValue}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Final Judge Verdict & 1-Click Kelly Order Execution Box */}
      <div className="bg-gradient-to-r from-[#0f172a] via-[#111c30] to-[#0f172a] border border-amber-500/40 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                ⚖️ NİHAİ MAHKEME HÜKMÜ: {debate.judgeVerdict.finalAction}
              </span>
              <span className="text-xs font-mono text-emerald-400 font-bold">
                Beklenen Değer E[X]: +%{debate.judgeVerdict.expectedValuePct} • Kazanma Olasılığı: %{debate.judgeVerdict.winProbabilityPct}
              </span>
            </div>
            <div className="text-xs text-slate-300 font-mono">
              Optimal Half-Kelly Portföy Ağırlığı: <strong className="text-white">%{debate.judgeVerdict.halfKellyAllocationPct}</strong> •
              12A Hedef Fiyat: <strong className="text-emerald-400">{debate.judgeVerdict.targetPrice12m} {debate.currency}</strong> •
              ATR Zarar-Kes (Stop): <strong className="text-red-400">{debate.judgeVerdict.stopLossPrice} {debate.currency}</strong> •
              Risk/Ödül: <strong className="text-amber-300">1 : {debate.judgeVerdict.riskRewardRatio}</strong>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExecuteJudgeVerdict}
              className="px-4 py-2.5 rounded-xl text-xs font-mono font-bold bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-lg transition-all"
            >
              ⚡ Yargıç Kararını Paper DMA&apos;ya İlet ({debate.judgeVerdict.suggestedOrderSide} {debate.judgeVerdict.suggestedQuantity} {debate.symbol})
            </button>
            <button
              onClick={() => executeOmniCommand(debate.judgeVerdict.shortcutToExecute)}
              className="px-3 py-2.5 rounded-xl text-xs font-mono bg-white/5 hover:bg-white/10 text-slate-200 border border-white/15"
            >
              L2 DOM Masasında Aç ({debate.judgeVerdict.shortcutToExecute}) →
            </button>
          </div>
        </div>

        {orderSubmitted && (
          <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 rounded-lg px-3 py-2 text-xs font-mono">
            ✅ {orderSubmitted}
          </div>
        )}

        <div className="text-[11px] text-slate-500 border-t border-white/5 pt-2">
          {debate.judgeVerdict.complianceSummary}
        </div>
      </div>
    </div>
  );
}

