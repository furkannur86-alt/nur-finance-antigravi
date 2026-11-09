"use client";

import React, { useState } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import {
  synthesizeGenerativeWidget,
  GenerativeWidgetDSL,
} from "@/lib/terminal/omni-engine";

const PRESET_PROMPTS = [
  "BIST 30 Dolar Zirvesi Uzaklığı, Yabancı Takas ve RSI 3D Baloncuk Matrisi",
  "Küresel AI & Savunma Devleri (NVDA, AVGO, RHM, LMT, PANW) İleri F/K vs Kurumsal Giriş Analizi",
  "Siber Güvenlik & Bulut Hisseleri 0-Day Şok Direnci ve Alfa Tablosu",
  "Türk Sanayi & Havacılık (THYAO, ASELS, TUPRS, KCHOL) Nakit Akışı ve İskonto Tarayıcısı",
];

export default function GenerativeUIPanel() {
  const {
    activeSymbol,
    savedCustomWidgets,
    saveCustomWidget,
    executeOmniCommand,
    setActiveSymbol,
  } = useIDEStore();

  const [promptInput, setPromptInput] = useState("");
  const [activeWidget, setActiveWidget] = useState<GenerativeWidgetDSL>(
    savedCustomWidgets[0] ||
      synthesizeGenerativeWidget(PRESET_PROMPTS[0], activeSymbol)
  );
  const [activeCodeTab, setActiveCodeTab] = useState<"PYTHON" | "PINESCRIPT">("PYTHON");
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);

  const handleSynthesize = (e: React.FormEvent) => {
    e.preventDefault();
    const targetPrompt = promptInput.trim() || PRESET_PROMPTS[0];
    const widget = synthesizeGenerativeWidget(targetPrompt, activeSymbol);
    setActiveWidget(widget);
    saveCustomWidget(widget);
    setPromptInput("");
  };

  const handleCopyCode = (code: string, label: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(code);
      setCopiedMsg(`${label} kodu panoya kopyalandı!`);
      setTimeout(() => setCopiedMsg(null), 2500);
    }
  };

  return (
    <div className="h-full w-full overflow-y-auto bg-[#060911] text-slate-100 p-4 space-y-4 font-sans">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0b101d] border border-purple-500/35 rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-purple-500/15 border border-purple-500/40 flex items-center justify-center text-2xl">
            🧬
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold">
                KOD: GEN &lt;İSTEK&gt; • NUR-QUANTCODER
              </span>
              <span className="text-xs font-mono text-emerald-400">
                ● CANLI EKRAN & ALGORİTMA SENTEZLEYİCİ (GENERATIVE UI)
              </span>
            </div>
            <h1 className="text-lg font-bold text-white mt-1">
              Bloomberg&apos;de Olmayan Ekranı Saniyeler İçinde Sıfırdan Kodlayıp Açan &quot;Generative UI&quot; Motoru
            </h1>
            <p className="text-xs text-slate-400">
              İstediğiniz özel tabloyu, 3D baloncuk grafiğini veya strateji tarayıcısını doğal dille tarif edin; NUR-QuantCoder ekranı canlı oluştursun, Python/PineScript kodunu yazsın ve özel kısayol komutunuza dönüştürsün.
            </p>
          </div>
        </div>
      </div>

      {/* Prompt Input Bar */}
      <form
        onSubmit={handleSynthesize}
        className="bg-[#0b101d] border border-white/10 rounded-xl p-4 space-y-3"
      >
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder="Örn: BIST 30 hisselerinin dolar zirvesine uzaklığını, yabancı takasını ve RSI değerini 3D baloncuk grafiğinde göster..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-black/60 border border-purple-500/30 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl text-xs font-mono font-bold bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 text-white shadow-lg transition-all shrink-0"
          >
            ⚡ Yeni Ekran & Kod Sentezle →
          </button>
        </div>

        {/* Preset Templates */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-mono text-slate-400">Hazır Şablonlar:</span>
          {PRESET_PROMPTS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                const w = synthesizeGenerativeWidget(p, activeSymbol);
                setActiveWidget(w);
                saveCustomWidget(w);
              }}
              className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-white/5 hover:bg-purple-500/20 text-slate-300 hover:text-purple-200 border border-white/10 transition-all"
            >
              ✨ {p.slice(0, 52)}...
            </button>
          ))}
        </div>
      </form>

      {/* Active Synthesized Screen Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0d1424] border border-purple-500/30 rounded-xl px-4 py-3">
        <div>
          <div className="text-xs font-mono text-purple-300">
            AKTİF SENTEZLENEN PANEL • KISAYOL KODUNUZ:{" "}
            <strong className="px-2 py-0.5 rounded bg-purple-500/20 text-white border border-purple-500/40">
              {activeWidget.customCommandAlias}
            </strong>
          </div>
          <h2 className="text-base font-bold text-white mt-0.5">{activeWidget.title}</h2>
        </div>
        <div className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-1.5">
          🎯 Alfa Kuralı: {activeWidget.highlightRule}
        </div>
      </div>

      {/* Main Content: 3D-Style Bubble Matrix + Formula Table */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Left 2 Cols: Interactive Bubble / Factor Map */}
        <div className="lg:col-span-2 bg-[#0b101d] border border-white/10 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono uppercase tracking-wider text-purple-300 font-bold">
              📊 3D ÇOK FAKTÖRLÜ BALONCUK HARİTASI (X: RSI, Y: Kurumsal Takas, Boyut: Alfa)
            </h3>
          </div>

          <div className="relative h-72 w-full bg-[#060911] border border-white/10 rounded-xl overflow-hidden p-4">
            {/* Grid Lines */}
            <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 pointer-events-none">
              {Array.from({ length: 16 }).map((_, i) => (
                <div key={i} className="border-r border-b border-white/[0.04]" />
              ))}
            </div>

            {/* Axis Labels */}
            <div className="absolute bottom-1.5 right-3 text-[10px] font-mono text-slate-500">
              X Ekseni: RSI(14) (Sol = Ucuz / Aşırı Satım) →
            </div>
            <div className="absolute top-2 left-2.5 text-[10px] font-mono text-slate-500">
              ↑ Y Ekseni: 5G Yabancı/Kurumsal Giriş (%)
            </div>

            {/* Plotted Bubbles */}
            {activeWidget.rows.map((row) => {
              const rsi = Number(row.values.rsi14 || 40);
              const flow = Number(row.values.foreignFlow5dPct || 2);
              const alpha = Number(row.values.alphaScore || 85);

              const xPct = Math.min(88, Math.max(10, ((rsi - 22) / 40) * 80 + 8));
              const yPct = Math.min(85, Math.max(12, 85 - ((flow + 2) / 10) * 70));
              const sizePx = Math.max(36, Math.min(62, (alpha - 60) * 1.1 + 26));

              return (
                <button
                  key={row.symbol}
                  onClick={() => {
                    const clean = row.symbol.replace(/\.IS$|\.DE$/i, "");
                    setActiveSymbol(clean);
                    executeOmniCommand(`${clean} GP + FA`);
                  }}
                  style={{
                    left: `${xPct}%`,
                    top: `${yPct}%`,
                    width: `${sizePx}px`,
                    height: `${sizePx}px`,
                    transform: "translate(-50%, -50%)",
                  }}
                  className={`absolute rounded-full flex flex-col items-center justify-center transition-all hover:scale-125 border shadow-lg ${
                    row.highlighted
                      ? "bg-emerald-500/25 border-emerald-400 text-emerald-200 shadow-emerald-500/20"
                      : "bg-slate-700/40 border-slate-500 text-slate-300"
                  }`}
                  title={`${row.symbol} (${row.name}) — RSI: ${rsi}, 5G Takas: %${flow}, Alfa: ${alpha}`}
                >
                  <span className="text-[10px] font-mono font-black leading-none">
                    {row.symbol.split(".")[0]}
                  </span>
                  <span className="text-[8px] font-mono opacity-80">{alpha}p</span>
                </button>
              );
            })}
          </div>

          <div className="text-[11px] text-slate-400 flex items-center justify-between">
            <span>🟢 Yeşil Baloncuklar: Alfa Kuralını Sağlayanlar</span>
            <span>Baloncuğa tıklayarak Grafik + Bilanço açın</span>
          </div>
        </div>

        {/* Right 3 Cols: Dynamic Formula Table */}
        <div className="lg:col-span-3 bg-[#0b101d] border border-white/10 rounded-xl p-4 space-y-3 overflow-x-auto">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold">
              🧮 CANLI HESAPLANAN FORMÜL TABLOSU ({activeWidget.rows.length} Varlık)
            </h3>
            <span className="text-[11px] font-mono text-slate-400">
              Oluşturulma: {activeWidget.createdAt}
            </span>
          </div>

          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 text-[10px]">
                <th className="py-2 px-2">SEMBOL</th>
                <th className="py-2 px-2">FİYAT ($)</th>
                <th className="py-2 px-2">52H ZİRVE UZAKLIĞI</th>
                <th className="py-2 px-2">5G YABANCI TAKAS</th>
                <th className="py-2 px-2">RSI(14)</th>
                <th className="py-2 px-2">İLERİ F/K</th>
                <th className="py-2 px-2">ALFA SKORU</th>
                <th className="py-2 px-2 text-right">EYLEM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {activeWidget.rows.map((r) => {
                const cleanSym = r.symbol.replace(/\.IS$|\.DE$/i, "");
                return (
                  <tr
                    key={r.symbol}
                    className={
                      r.highlighted
                        ? "bg-emerald-500/[0.06] hover:bg-emerald-500/15"
                        : "hover:bg-white/5"
                    }
                  >
                    <td className="py-2.5 px-2 font-bold text-white">
                      <div>{r.symbol}</div>
                      <div className="text-[10px] text-slate-400 font-sans">{r.sector}</div>
                    </td>
                    <td className="py-2.5 px-2 text-slate-200">${r.values.priceUsd}</td>
                    <td className="py-2.5 px-2 text-amber-300">{r.values.dist52wHighPct}%</td>
                    <td
                      className={`py-2.5 px-2 font-bold ${
                        Number(r.values.foreignFlow5dPct) >= 0
                          ? "text-emerald-400"
                          : "text-red-400"
                      }`}
                    >
                      {Number(r.values.foreignFlow5dPct) >= 0 ? "+" : ""}
                      {r.values.foreignFlow5dPct}%
                    </td>
                    <td className="py-2.5 px-2 text-cyan-300">{r.values.rsi14}</td>
                    <td className="py-2.5 px-2 text-slate-300">{r.values.forwardPe}x</td>
                    <td className="py-2.5 px-2">
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          r.highlighted
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                            : "bg-white/10 text-slate-300"
                        }`}
                      >
                        {r.values.alphaScore} / 100
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-right">
                      <button
                        onClick={() => executeOmniCommand(`DEBATE ${cleanSym}`)}
                        className="px-2 py-1 rounded bg-purple-500/20 hover:bg-purple-500/35 text-purple-200 border border-purple-500/30 text-[10px]"
                      >
                        Münazara →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom: Auto-Generated Python & PineScript v6 Code Box */}
      <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-white">
              💻 NUR-QuantCoder Tarafından Otomatik Üretilen Strateji & İndikatör Kodu:
            </span>
            <button
              onClick={() => setActiveCodeTab("PYTHON")}
              className={`px-3 py-1 rounded text-xs font-mono font-bold ${
                activeCodeTab === "PYTHON"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-white/5 text-slate-400"
              }`}
            >
              Python (Pandas / Quant)
            </button>
            <button
              onClick={() => setActiveCodeTab("PINESCRIPT")}
              className={`px-3 py-1 rounded text-xs font-mono font-bold ${
                activeCodeTab === "PINESCRIPT"
                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/40"
                  : "bg-white/5 text-slate-400"
              }`}
            >
              TradingView PineScript v6
            </button>
          </div>

          <div className="flex items-center gap-2">
            {copiedMsg && (
              <span className="text-xs font-mono text-emerald-400">{copiedMsg}</span>
            )}
            <button
              onClick={() =>
                handleCopyCode(
                  activeCodeTab === "PYTHON"
                    ? activeWidget.generatedPythonCode
                    : activeWidget.generatedPineScriptCode,
                  activeCodeTab
                )
              }
              className="px-3 py-1 rounded text-xs font-mono bg-white/10 hover:bg-white/20 text-white"
            >
              📋 Kodu Kopyala
            </button>
            <button
              onClick={() => executeOmniCommand("IDE")}
              className="px-3 py-1 rounded text-xs font-mono bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40"
            >
              ⌨️ Monaco Quant IDE&apos;de Aç →
            </button>
          </div>
        </div>

        <pre className="bg-black/60 border border-white/10 rounded-lg p-3 text-xs font-mono text-emerald-300 overflow-x-auto">
          {activeCodeTab === "PYTHON"
            ? activeWidget.generatedPythonCode
            : activeWidget.generatedPineScriptCode}
        </pre>
      </div>
    </div>
  );
}

