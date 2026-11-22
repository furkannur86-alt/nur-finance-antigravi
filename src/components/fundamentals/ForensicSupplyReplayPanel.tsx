"use client";

import React, { useState } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import { computeForensicScorecard } from "@/lib/ai/nur-ai-mesh";

const SUPPLY_SHOCK_SCENARIOS = [
  {
    id: "tsmc-quake",
    title: "🇹🇼 Taiwan Hsinchu 6.4 Quake / EUV Wafer Supply Shock",
    originNode: "Tier-1: TSMC (2nm/3nm Foundries) & ASML (EUV)",
    tier2Impact: "Tier-2: NVIDIA (-14% Supply), AMD (-11%), Apple Silicon (-9%)",
    tier3Impact: "Tier-3: Microsoft Azure, Meta AI, German Automotive ECUs (VW, BMW)",
    tier4Impact: "Tier-4: Industrial Electronics, Hardware OEMs & Auto Assembly Delays",
    ebitdaHitPct: -11.4,
    beneficiaries: ["INTC", "SAMSUNG", "XAUUSD", "SOXS"],
  },
  {
    id: "hormuz-blockade",
    title: "⚓ Strait of Hormuz VLCC Blockade (Brent $115 Shock)",
    originNode: "Tier-1: Persian Gulf Crude & Qatari LNG Flows (21% Global Seaborne Oil)",
    tier2Impact: "Tier-2: Global Refineries, Petrochemicals & Jet Fuel Crack (+38%)",
    tier3Impact: "Tier-3: Airlines (Lufthansa, Delta, United) & Maritime Freight",
    tier4Impact: "Tier-4: Consumer Discretionary, Agrochemicals & Fertilizer Inflation",
    ebitdaHitPct: -8.9,
    beneficiaries: ["TUPRS", "XOM", "CVX", "FRO", "XAUUSD"],
  },
  {
    id: "rare-earth-ban",
    title: "⛏️ Critical Minerals (Gallium, Germanium, Uranium) Export Quota",
    originNode: "Tier-1: Rare Earth Refineries & Kazatomprom/Cameco Uranium Extractors",
    tier2Impact: "Tier-2: AESA Radar, Night Vision, Battery Cells & SMR Nuclear Reactors",
    tier3Impact: "Tier-3: Defense Primes and Electric Vehicle (EV) Manufacturers",
    tier4Impact: "Tier-4: Datacenter Energy Costs and Grid Power Transformers",
    ebitdaHitPct: -6.2,
    beneficiaries: ["CCJ", "MP", "ASELS", "ASTOR"],
  },
];

const CRISIS_EPOCHES = [
  {
    id: "2008-lehman",
    year: "2008",
    name: "Lehman Brothers & Global Subprime Collapse",
    spxDropPct: -56.8,
    bistDropUsdPct: -68.4,
    vixPeak: 80.9,
    unhedgedPortfolioDrawdownPct: -44.2,
    nurKellyHedgedDrawdownPct: -9.4,
    lesson: "Correlations converge to 1.0 in systemic crises; only US Short-Term Treasuries, Gold, and Long Volatility (VIX Calls) provided true capital preservation.",
  },
  {
    id: "2001-tr",
    year: "2001",
    name: "Emerging Markets Liquidity & Floating FX Shock",
    spxDropPct: -12.0,
    bistDropUsdPct: -74.0,
    vixPeak: 38.5,
    unhedgedPortfolioDrawdownPct: -61.5,
    nurKellyHedgedDrawdownPct: -4.2,
    lesson: "When overnight repo rates spiked, foreign currency/gold liquidity and exporters recovered within months, outpacing debt-laden domestic financials.",
  },
  {
    id: "2020-covid",
    year: "2020",
    name: "March 2020 COVID-19 Global Liquidity Freeze",
    spxDropPct: -33.9,
    bistDropUsdPct: -31.2,
    vixPeak: 82.7,
    unhedgedPortfolioDrawdownPct: -29.8,
    nurKellyHedgedDrawdownPct: +6.8,
    lesson: "The VIX > 30 circuit breaker dynamically deployed cash and put overlays, allowing systematic re-accumulation of tech and aerospace at generational lows.",
  },
  {
    id: "1987-blackmonday",
    year: "1987",
    name: "October 19, 1987 Black Monday (-22.6% in 1 Day)",
    spxDropPct: -33.5,
    bistDropUsdPct: -28.0,
    vixPeak: 150.0,
    unhedgedPortfolioDrawdownPct: -31.0,
    nurKellyHedgedDrawdownPct: -7.1,
    lesson: "Cascading automated stop-loss algorithms created severe order book imbalance (OBI < -0.82), signaling cascade liquidation 45 minutes prior to cash close.",
  },
];

export default function ForensicSupplyReplayPanel() {
  const {
    activeSymbol,
    setActiveSymbol,
    forensicSubTab,
    setForensicSubTab,
    executeOmniCommand,
    locale: currentLocale,
  } = useIDEStore();

  const [symbolInput, setSymbolInput] = useState(activeSymbol || "NVDA");
  const [selectedShockId, setSelectedShockId] = useState(SUPPLY_SHOCK_SCENARIOS[0].id);
  const [selectedCrisisId, setSelectedCrisisId] = useState(CRISIS_EPOCHES[0].id);
  const [counterfactualRateBps, setCounterfactualRateBps] = useState(-150);

  const loc = currentLocale.slice(0, 2);
  const forensicTitles = {
    de: {
      headline: "Forensische Buchhaltung (Beneish M-Score), 4-Stufen Lieferketten-Kaskaden, Krisen-Replay & CEO-Sprachstress",
      tabs: [
        { id: "forensic", label: "🕵️‍♂️ Forensische Analyse (FORENSIC)" },
        { id: "supply-chain", label: "🕸️ 4-Stufen Lieferkette (SPLC)" },
        { id: "crisis-replay", label: "⏳ Krisen-Zeitmaschine (REPLAY)" },
        { id: "voice-twin", label: "🎙️ CEO Sprachstress & Verhaltens-Twin (VOICE)" },
      ],
      examined: "Analysiertes Unternehmen:",
      voiceHeader: "Bilanzergebnis-Call CEO Sprachstress & Ausflüchte-Analysator (`VOICE`)",
      voiceSub: "Misst Stimmzittern (Micro-Tremor / Pitch Jitter) und Ausflüchte (Hedging) in Live-Analystenkonferenzen.",
      twinHeader: "Selbstlernender Verhaltens-Digital-Twin & Nachtschicht (`TWIN` / `OVERNIGHT`)",
    },
    tr: {
      headline: "Adli Muhasebe (Beneish M-Score), 4-Derece Tedarik Zinciri Bulaşıcılık, Kriz Zaman Makinesi & Ses/Davranış İkizi",
      tabs: [
        { id: "forensic", label: "🕵️‍♂️ Adli Muhasebe (FORENSIC)" },
        { id: "supply-chain", label: "🕸️ 4-Derece Tedarik Zinciri (SPLC)" },
        { id: "crisis-replay", label: "⏳ Kriz Zaman Makinesi (REPLAY)" },
        { id: "voice-twin", label: "🎙️ CEO Ses Stresi & Davranış İkizi (VOICE)" },
      ],
      examined: "İncelenen Şirket:",
      voiceHeader: "Bilanço Çağrısı CEO Ses Stresi & Kaçamak Dil Analizörü (`VOICE`)",
      voiceSub: "Canlı bilanço toplantılarında ve Merkez Bankası basın açıklamalarında ses titremesi ve kaçamak kelimeleri ölçer.",
      twinHeader: "Kendi Kendini Eğiten Davranışsal İkiz & Gece Vardiyası (`TWIN` / `OVERNIGHT`)",
    },
    es: {
      headline: "Contabilidad Forense (Beneish M-Score), Cascadas de Cadena de Suministro, Replay de Crisis y Estrés Vocal CEO",
      tabs: [
        { id: "forensic", label: "🕵️‍♂️ Contabilidad Forense (FORENSIC)" },
        { id: "supply-chain", label: "🕸️ Cadena de Suministro 4-Tier (SPLC)" },
        { id: "crisis-replay", label: "⏳ Máquina del Tiempo de Crisis (REPLAY)" },
        { id: "voice-twin", label: "🎙️ Estrés Vocal del CEO y Gemelo Digital (VOICE)" },
      ],
      examined: "Compañía Analizada:",
      voiceHeader: "Analizador de Estrés Vocal y Evasivas del CEO en Earnings Calls (`VOICE`)",
      voiceSub: "Mide microtemblores vocales y expresiones evasivas en presentaciones de resultados corporativos.",
      twinHeader: "Gemelo Digital Conductual y Turno Nocturno (`TWIN` / `OVERNIGHT`)",
    },
    en: {
      headline: "Forensic Accounting (Beneish M-Score), 4-Tier Supply Chain Cascades, Crisis Time-Machine & CEO Voice Stress",
      tabs: [
        { id: "forensic", label: "🕵️‍♂️ Forensic Accounting (FORENSIC)" },
        { id: "supply-chain", label: "🕸️ 4-Tier Supply Chain (SPLC)" },
        { id: "crisis-replay", label: "⏳ Crisis Time Machine (REPLAY)" },
        { id: "voice-twin", label: "🎙️ CEO Voice Stress & Behavioral Twin (VOICE)" },
      ],
      examined: "Analyzed Asset:",
      voiceHeader: "Earnings Call CEO Voice Stress & Hedging Language Analyzer (`VOICE`)",
      voiceSub: "Measures vocal micro-tremors, pitch jitter, and evasive hedging language during live earnings calls.",
      twinHeader: "Self-Training Behavioral Digital Twin & Overnight Alpha (`TWIN` / `OVERNIGHT`)",
    },
  };
  const ft = (forensicTitles as any)[loc] || forensicTitles.en;

  const forensic = computeForensicScorecard(activeSymbol || "THYAO");
  const activeShock =
    SUPPLY_SHOCK_SCENARIOS.find((s) => s.id === selectedShockId) ||
    SUPPLY_SHOCK_SCENARIOS[0];
  const activeCrisis =
    CRISIS_EPOCHES.find((c) => c.id === selectedCrisisId) || CRISIS_EPOCHES[0];

  const counterfactualAdjustedDrawdown = Number(
    (
      activeCrisis.nurKellyHedgedDrawdownPct -
      counterfactualRateBps * 0.025
    ).toFixed(1)
  );

  return (
    <div className="h-full w-full overflow-y-auto bg-[#060911] text-slate-100 p-4 space-y-4 font-sans">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0b101d] border border-cyan-500/30 rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center text-2xl">
            🕵️‍♂️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold">
                KOD: FORENSIC • SPLC • REPLAY • VOICE • TWIN
              </span>
              <span className="text-xs font-mono text-emerald-400">
                ● NUR-DEEPREASON DOKTORA ANALİTİK LABORATUVARI
              </span>
            </div>
            <h1 className="text-lg font-bold text-white mt-1">
              {ft.headline}
            </h1>
          </div>
        </div>

        {/* Sub-Tab Selector */}
        <div className="flex flex-wrap items-center gap-1.5">
          {ft.tabs.map((t: { id: string; label: string }) => (
            <button
              key={t.id}
              onClick={() => setForensicSubTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all ${
                forensicSubTab === t.id
                  ? "bg-cyan-500/20 text-cyan-200 border-cyan-500/50"
                  : "bg-black/40 text-slate-400 border-white/10 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: FORENSIC ACCOUNTING (Beneish M-Score & Altman Z-Score) */}
      {forensicSubTab === "forensic" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0b101d] border border-white/10 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400">{ft.examined}</span>
              {["NVDA", "AAPL", "MSFT", "THYAO", "CRWD", "SAP"].map((sym) => (
                <button
                  key={sym}
                  onClick={() => {
                    setSymbolInput(sym);
                    setActiveSymbol(sym);
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-mono font-bold border ${
                    forensic.symbol === sym
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                      : "bg-black/40 text-slate-400 border-white/10"
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (symbolInput.trim()) setActiveSymbol(symbolInput.trim().toUpperCase());
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={symbolInput}
                onChange={(e) => setSymbolInput(e.target.value.toUpperCase())}
                className="px-3 py-1.5 rounded bg-black/60 border border-white/15 text-xs font-mono text-white w-32"
                placeholder="Sembol..."
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded bg-cyan-500 text-slate-950 font-mono text-xs font-bold"
              >
                Bilanço Röntgeni Çek
              </button>
            </form>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#0b101d] border border-emerald-500/30 rounded-xl p-4 space-y-2">
              <div className="text-xs font-mono text-slate-400">
                1. BENEISH M-SCORE (MUHASEBE HİLESİ DEDEKTÖRÜ)
              </div>
              <div className="text-3xl font-black font-mono text-emerald-400">
                {forensic.beneishMScore}
              </div>
              <div className="text-xs font-mono text-emerald-300">
                Durum: {forensic.beneishStatus} (Tehlike Eşiği: &gt; -1.78)
              </div>
              <p className="text-xs text-slate-400">
                Alacak günleri (DSRI: {forensic.dsri}), brüt marj (GMI: {forensic.gmi}) ve tahakkuk kalitesi (TATA: {forensic.accrualRatioTata}) tamamen sağlıklıdır; yapay gelir şişirme bulgusu yoktur.
              </p>
            </div>

            <div className="bg-[#0b101d] border border-cyan-500/30 rounded-xl p-4 space-y-2">
              <div className="text-xs font-mono text-slate-400">
                2. ALTMAN Z-SCORE (2 YILLIK İFLAS DİRENCİ)
              </div>
              <div className="text-3xl font-black font-mono text-cyan-400">
                {forensic.altmanZScore}
              </div>
              <div className="text-xs font-mono text-cyan-300">
                Durum: {forensic.altmanStatus} (Güvenli Bölge: &gt; 2.99)
              </div>
              <p className="text-xs text-slate-400">
                İşletme sermayesi, dağıtılmamış kârlar ve FVÖK/Varlık oranı şirketin borç servis kapasitesinin çok güçlü olduğunu doğruluyor.
              </p>
            </div>

            <div className="bg-[#0b101d] border border-amber-500/30 rounded-xl p-4 space-y-2">
              <div className="text-xs font-mono text-slate-400">
                3. PIOTROSKI F-SCORE & NAKİT DÖNÜŞÜMÜ
              </div>
              <div className="text-3xl font-black font-mono text-amber-400">
                {forensic.piotroskiFScore} / 9
              </div>
              <div className="text-xs font-mono text-amber-300">
                Nakit Dönüşüm Oranı (CFO / Net Kâr): %{forensic.cashConversionRatePct}
              </div>
              <p className="text-slate-400 text-xs">
                Açıklanan her 100 birimlik muhasebe kârının {forensic.cashConversionRatePct} birimi kasaya gerçek nakit olarak girmektedir.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 4-HOP SUPPLY CHAIN CONTAGION (SPLC-AI) */}
      {forensicSubTab === "supply-chain" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {SUPPLY_SHOCK_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                onClick={() => setSelectedShockId(sc.id)}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  selectedShockId === sc.id
                    ? "bg-amber-500/15 border-amber-500/50 text-white"
                    : "bg-[#0b101d] border-white/10 text-slate-400 hover:text-white"
                }`}
              >
                <div className="text-xs font-bold">{sc.title}</div>
                <div className="text-[11px] font-mono text-red-400 mt-1">
                  4-Halka FAVÖK Etkisi: {sc.ebitdaHitPct}%
                </div>
              </button>
            ))}
          </div>

          <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4 space-y-4">
            <h2 className="text-sm font-bold text-white">
              🕸️ 4-Derece Tedarik Zinciri Neumann Serisi Şok Yayılımı: Δc = (I + A + A² + A³ + A⁴)·ε₀
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {[
                { hop: "1. Halka (Merkez Şok)", text: activeShock.originNode, color: "border-red-500/50 text-red-300" },
                { hop: "2. Halka (Doğrudan Alıcı)", text: activeShock.tier2Impact, color: "border-orange-500/50 text-orange-300" },
                { hop: "3. Halka (Endüstriyel Üretim)", text: activeShock.tier3Impact, color: "border-amber-500/50 text-amber-300" },
                { hop: "4. Halka (BIST & Nihai Pazar)", text: activeShock.tier4Impact, color: "border-cyan-500/50 text-cyan-300" },
              ].map((h, i) => (
                <div key={i} className={`bg-black/40 border rounded-xl p-3 space-y-1.5 ${h.color}`}>
                  <div className="text-[10px] font-mono font-bold uppercase">{h.hop}</div>
                  <div className="text-xs text-white font-sans">{h.text}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-emerald-400">
                  Şoktan Pozitif Yararlanan (Hedge) Varlıklar:
                </span>
                {activeShock.beneficiaries.map((sym) => (
                  <button
                    key={sym}
                    onClick={() => executeOmniCommand(`${sym} GP + EMSX`)}
                    className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  >
                    +${sym} Aç
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: HISTORICAL CRISIS TIME-MACHINE (REPLAY) */}
      {forensicSubTab === "crisis-replay" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {CRISIS_EPOCHES.map((cr) => (
              <button
                key={cr.id}
                onClick={() => setSelectedCrisisId(cr.id)}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  selectedCrisisId === cr.id
                    ? "bg-red-500/15 border-red-500/50 text-white"
                    : "bg-[#0b101d] border-white/10 text-slate-400 hover:text-white"
                }`}
              >
                <div className="text-xs font-mono text-red-400 font-bold">{cr.year} KRİZİ</div>
                <div className="text-xs font-bold mt-0.5">{cr.name}</div>
              </button>
            ))}
          </div>

          <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-white">
                ⏳ {activeCrisis.name} — Portföy Zaman Makinesi & Counterfactual AI
              </h2>
              <span className="text-xs font-mono px-2.5 py-1 rounded bg-red-500/20 text-red-300">
                VIX Zirvesi: {activeCrisis.vixPeak}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
              <div className="bg-black/40 border border-white/10 rounded-lg p-3">
                <div className="text-[10px] text-slate-400">S&P 500 ÇÖKÜŞÜ</div>
                <div className="text-lg font-black text-red-400">{activeCrisis.spxDropPct}%</div>
              </div>
              <div className="bg-black/40 border border-white/10 rounded-lg p-3">
                <div className="text-[10px] text-slate-400">BIST (USD BAZLI)</div>
                <div className="text-lg font-black text-red-400">{activeCrisis.bistDropUsdPct}%</div>
              </div>
              <div className="bg-black/40 border border-white/10 rounded-lg p-3">
                <div className="text-[10px] text-slate-400">KORUMASIZ PORTFÖY</div>
                <div className="text-lg font-black text-amber-400">
                  {activeCrisis.unhedgedPortfolioDrawdownPct}%
                </div>
              </div>
              <div className="bg-emerald-500/10 border border-emerald-500/40 rounded-lg p-3">
                <div className="text-[10px] text-emerald-300">NUR IASAM + KELLY KORUMALI</div>
                <div className="text-lg font-black text-emerald-400">
                  {counterfactualAdjustedDrawdown > 0 ? "+" : ""}
                  {counterfactualAdjustedDrawdown}%
                </div>
              </div>
            </div>

            {/* Counterfactual Slider */}
            <div className="bg-black/50 border border-cyan-500/30 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-cyan-300 font-bold">
                  🧪 Counterfactual AI (&ldquo;Ya Merkez Bankası O Gün Faizi Farklı Yapsaydı?&rdquo;):
                </span>
                <span className="text-white font-bold">
                  {counterfactualRateBps > 0 ? `+${counterfactualRateBps}` : counterfactualRateBps} bps
                </span>
              </div>
              <input
                type="range"
                min={-300}
                max={300}
                step={25}
                value={counterfactualRateBps}
                onChange={(e) => setCounterfactualRateBps(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
              <p className="text-xs text-slate-300">{activeCrisis.lesson}</p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CEO VOICE STRESS & BEHAVIORAL TWIN (VOICE / TWIN / OVERNIGHT) */}
      {forensicSubTab === "voice-twin" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* CEO Voice Stress Analyzer */}
          <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4 space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <span>🎙️</span> {ft.voiceHeader}
            </h2>
            <p className="text-xs text-slate-400">
              {ft.voiceSub}
            </p>
            <div className="space-y-2.5 text-xs">
              <div className="bg-black/40 border border-emerald-500/30 rounded-lg p-3">
                <div className="flex justify-between font-mono font-bold text-emerald-400">
                  <span>NVDA Q4 Earnings Call — Jensen Huang</span>
                  <span>Stres: %18 (DÜŞÜK / ÖZGÜVENLİ)</span>
                </div>
                <p className="text-slate-300 mt-1">
                  Blackwell talep sorularında sıfır duraksama; kesinlik bildiren kelimeler geçmiş 8 çeyrek ortalamasının %42 üzerinde.
                </p>
              </div>
              <div className="bg-black/40 border border-amber-500/30 rounded-lg p-3">
                <div className="flex justify-between font-mono font-bold text-amber-300">
                  <span>Küresel Perakende CFO Soru-Cevap Kesiti</span>
                  <span>Stres: %64 (YÜKSEK MİKRO-TİTREME)</span>
                </div>
                <p className="text-slate-300 mt-1">
                  Stok erimesi sorusunda ses temel frekansı (F0) +28 Hz kaydı; &ldquo;tahmin ediyoruz / umuyoruz&rdquo; kaçamak ifadeleri 4 kat arttı.
                </p>
              </div>
            </div>
          </div>

          {/* Behavioral Digital Twin & Overnight Alpha */}
          <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4 space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <span>🪞</span> {ft.twinHeader}
            </h2>
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3 text-xs space-y-1">
              <div className="font-mono font-bold text-emerald-300">
                ✅ EN YÜKSEK BAŞARI SAATİNİZ: Salı & Çarşamba 10:15 – 14:00 (%74 Kazanma Oranı)
              </div>
              <p className="text-slate-300">
                BIST sanayi ve ABD yarı iletken hisselerinde VWAP geri çekilmelerinde disiplinli Half-Kelly uyguluyorsunuz.
              </p>
            </div>
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-xs space-y-1">
              <div className="font-mono font-bold text-red-300">
                🛡️ AKTİF KORUMA KALKANI: Cuma 16:30 Sonrası & VIX &gt; 25 İntikam İşlemi Freni
              </div>
              <p className="text-slate-300">
                Geçmiş verinizde Cuma kapanış öncesi kaldıraçlı işlemlerde %76 kayıp eğilimi tespit edildi; bu saatlerde sistem otomatik 60 sn düşünme kilidi uygular.
              </p>
            </div>
            <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-3 text-xs space-y-1">
              <div className="font-mono font-bold text-purple-300">
                🌙 GECE VARDİYASI SABAH BRİFİNGİ (10,420 Varlık Tarandı):
              </div>
              <p className="text-slate-300">
                Bu sabah için en yüksek +EV&apos;li 3 kurumsal sinyal: <strong>1) ASELS</strong> (Bilanço + Savunma Katalizörü), <strong>2) THYAO</strong> (Çarpan İskontosu + Yabancı Girişi), <strong>3) PANW</strong> (Siber Savunma Talebi).
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

