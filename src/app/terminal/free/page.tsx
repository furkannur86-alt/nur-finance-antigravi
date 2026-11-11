"use client";

import { useState } from "react";
import Link from "next/link";
import ChartsPanel from "@/components/dashboard/ChartsPanel";
import NewsFeedPanel from "@/components/news/NewsFeedPanel";
import AIQuantCopilot from "@/components/ai/AIQuantCopilot";
import GlobalMarketsPanel from "@/components/markets/GlobalMarketsPanel";
import Quantum2126Ticker from "@/components/layout/Quantum2126Ticker";
import ComputeAndWalletDock from "@/components/compute/ComputeAndWalletDock";
import ComplianceBanner from "@/components/compliance/ComplianceBanner";
import VoiceQuantConcierge from "@/components/ai/VoiceQuantConcierge";
import KeyboardShortcutsModal from "@/components/layout/KeyboardShortcutsModal";
import CyberThreatRadarPanel from "@/components/geopolitics/CyberThreatRadarPanel";
import NuclearSeismicPanel from "@/components/geopolitics/NuclearSeismicPanel";
import AIDebateRoomPanel from "@/components/ai/AIDebateRoomPanel";
import GenerativeUIPanel from "@/components/ai/GenerativeUIPanel";
import GeopoliticsPanel from "@/components/geopolitics/GeopoliticsPanel";
import { useIDEStore } from "@/stores/useIDEStore";
import { NUR_AI_BRAINS, NurAiBrainId } from "@/lib/terminal/omni-engine";

type ActiveTab =
  | "earth3d"
  | "charts"
  | "markets"
  | "news"
  | "debate"
  | "cyber"
  | "nuclear"
  | "gen-ui"
  | "copilot";

export default function FreeWebTerminal() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("earth3d");
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [depinOpen, setDepinOpen] = useState(false);
  const [omniQuery, setOmniQuery] = useState("");
  const {
    activeSymbol,
    setActiveSymbol,
    selectedBrain,
    setSelectedBrain,
    executeOmniCommand,
    lastChoreographyPlan,
  } = useIDEStore();

  const handleFreeOmniSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!omniQuery.trim()) return;
    const plan = executeOmniCommand(omniQuery);
    setActiveSymbol(plan.activeSymbol);
    if (plan.primaryView === "geopolitics") setActiveTab("earth3d");
    else if (plan.primaryView === "cyber-radar") setActiveTab("cyber");
    else if (plan.primaryView === "nuclear-radar") setActiveTab("nuclear");
    else if (plan.primaryView === "ai-debate") setActiveTab("debate");
    else if (plan.primaryView === "gen-ui") setActiveTab("gen-ui");
    else if (plan.primaryView === "global-markets") setActiveTab("markets");
    else if (plan.primaryView === "news-feed" || plan.primaryView === "news") setActiveTab("news");
    else setActiveTab("charts");
    setOmniQuery("");
  };

  return (
    <div className="flex flex-col h-screen bg-[#06080d] text-slate-100 font-sans overflow-hidden select-none">
      {/* ── TOP BANNER TICKER ── */}
      <div className="shrink-0">
        <Quantum2126Ticker />
        <ComplianceBanner compact={true} defaultDismissed={true} />
      </div>

      {/* ── TERMINAL HEADER BAR ── */}
      <header className="h-10 border-b border-emerald-500/20 bg-[#0a0e17]/95 backdrop-blur-md px-3 flex items-center justify-between gap-2 shrink-0 z-20">
        <div className="flex items-center gap-2 shrink-0">
          <Link href="/" className="flex items-center gap-2 group">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            <span className="font-mono font-black text-xs sm:text-sm tracking-widest text-emerald-400 group-hover:text-emerald-300 transition-colors">
              NUR // FREE TERMINAL
            </span>
          </Link>
          <span className="hidden md:inline text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
            BEDAVA NUR AI ($0.00) • {activeSymbol}
          </span>
        </div>

        {/* Free Omni-Command & Multi-Brain Input */}
        <form
          onSubmit={handleFreeOmniSubmit}
          className="flex-1 max-w-xl flex items-center gap-1.5"
        >
          <select
            value={selectedBrain}
            onChange={(e) => setSelectedBrain(e.target.value as NurAiBrainId)}
            className="h-7 px-2 rounded-lg bg-black/70 border border-emerald-500/30 text-[10px] font-mono text-emerald-300 focus:outline-none"
            title="Bedava NUR AI Beyni Seçin"
          >
            {NUR_AI_BRAINS.map((b) => (
              <option key={b.id} value={b.id} className="bg-[#0b101d] text-white">
                {b.icon} {b.shortLabel} (Bedava)
              </option>
            ))}
          </select>
          <div className="flex-1 relative">
            <input
              type="text"
              value={omniQuery}
              onChange={(e) => setOmniQuery(e.target.value)}
              placeholder='Komut: "EARTH", "THYAO GP", "CYBER", "NUKE", "DEBATE ASELS"...'
              className="w-full h-7 pl-3 pr-12 rounded bg-black/60 border border-white/15 focus:border-emerald-400 text-xs font-mono text-white placeholder-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1 top-0.5 px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-mono font-black text-[10px]"
            >
              GO ↵
            </button>
          </div>
        </form>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            href="/tools"
            className="hidden md:inline-flex px-2 py-0.5 rounded text-[11px] font-mono border bg-white/5 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/15 transition-all"
          >
            🧮 Tools
          </Link>
          <Link
            href="/cyber-defense"
            className="hidden md:inline-flex px-2 py-0.5 rounded text-[11px] font-mono border bg-white/5 text-cyan-300 border-cyan-500/30 hover:bg-cyan-500/15 transition-all"
          >
            🛡️ Cyber
          </Link>
          <button
            onClick={() => setDepinOpen(!depinOpen)}
            className={`px-2 py-0.5 rounded text-[11px] font-mono border transition-all ${
              depinOpen
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                : "bg-white/5 text-slate-400 border-white/10 hover:text-white"
            }`}
            title="NCC Kapalı Devre Kredi & Read-Only Cüzdan Paneli"
          >
            🎫 NCC
          </button>

          <button
            onClick={() => setCopilotOpen(!copilotOpen)}
            className={`hidden xl:flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono border transition-all ${
              copilotOpen
                ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                : "bg-white/5 text-slate-400 border-white/10 hover:text-white"
            }`}
          >
            <span>⚡ AI Panel</span>
          </button>

          <Link
            href="/terminal/pro"
            className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-gradient-to-r from-amber-500 to-amber-600 text-black hover:brightness-110 transition-all shadow-[0_0_12px_rgba(245,158,11,0.3)]"
          >
            42-Panel PRO ➔
          </Link>
        </div>
      </header>

      {/* Navigation Tabs Strip */}
      <div className="bg-[#090d16] border-b border-white/10 px-3 py-1 flex flex-wrap items-center justify-between gap-1 shrink-0">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { id: "earth3d", label: "🌍 NUR EARTH 3D", highlight: true },
            { id: "charts", label: "📊 Canlı Grafik (GP)" },
            { id: "markets", label: "🌐 Küresel Piyasalar (WEI)" },
            { id: "debate", label: "⚖️ 4-AI Münazara (DEBATE)" },
            { id: "cyber", label: "🛡️ Siber Savaş (CYBER)" },
            { id: "nuclear", label: "☢️ Nükleer & Sismik (NUKE)" },
            { id: "gen-ui", label: "🧬 Ekran Kodlayıcı (GEN)" },
            { id: "news", label: "📰 Canlı Haber (TOP)" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as ActiveTab)}
              className={`px-2 py-0.5 rounded text-[11px] font-mono transition-all ${
                activeTab === t.id
                  ? t.highlight
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-[0_0_10px_rgba(6,182,212,0.3)] font-bold"
                    : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold"
                  : t.highlight
                    ? "text-cyan-400/80 hover:text-cyan-300"
                    : "text-slate-400 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {lastChoreographyPlan && (
          <div className="hidden lg:flex items-center gap-2 text-[10px] font-mono text-emerald-300">
            <span>🎓 Kısayol: <strong>{lastChoreographyPlan.taughtShortcutCode}</strong></span>
          </div>
        )}
      </div>

      {/* ── ON-DEMAND NCC CLOSED-LOOP CREDITS & WEB3 VAULT DOCK ── */}
      {depinOpen && (
        <div className="border-b border-emerald-500/30 bg-[#080d16] shrink-0 animate-in slide-in-from-top-2 duration-150">
          <div className="flex justify-end px-3 py-1 bg-black/40 border-b border-white/5">
            <button
              onClick={() => setDepinOpen(false)}
              className="text-[10px] font-mono text-slate-400 hover:text-white"
            >
              ▲ Kapat
            </button>
          </div>
          <ComputeAndWalletDock />
        </div>
      )}

      {/* ── MAIN WORKSPACE ── */}
      <main className="flex-1 flex min-h-0 relative">
        <div className="flex-1 min-w-0 flex flex-col overflow-hidden bg-[#080b12]">
          {activeTab === "earth3d" && <GeopoliticsPanel tier="FREE" />}
          {activeTab === "charts" && <ChartsPanel tier="FREE" />}
          {activeTab === "markets" && <GlobalMarketsPanel />}
          {activeTab === "news" && <NewsFeedPanel />}
          {activeTab === "debate" && <AIDebateRoomPanel />}
          {activeTab === "cyber" && <CyberThreatRadarPanel />}
          {activeTab === "nuclear" && <NuclearSeismicPanel />}
          {activeTab === "gen-ui" && <GenerativeUIPanel />}
          {activeTab === "copilot" && <AIQuantCopilot />}
        </div>

        {/* Right Collapsible AI Quant Copilot Split Pane */}
        {copilotOpen && activeTab !== "copilot" && (
          <aside className="hidden lg:flex w-[380px] xl:w-[420px] border-l border-emerald-500/20 bg-[#0a0e17] flex-col shrink-0">
            <div className="h-9 px-3 border-b border-white/10 flex items-center justify-between bg-black/30">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                <span className="font-mono text-xs font-bold tracking-wider text-amber-300">
                  BEDAVA NUR AI QUANT COPILOT
                </span>
              </div>
              <button
                onClick={() => setCopilotOpen(false)}
                className="text-slate-500 hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-auto">
              <AIQuantCopilot />
            </div>
          </aside>
        )}
      </main>

      {/* ── FOOTER STATUS BAR ── */}
      <footer className="h-7 border-t border-white/10 bg-[#05070b] px-4 flex items-center justify-between text-[10px] font-mono text-slate-400 shrink-0">
        <div className="flex items-center gap-4">
          <span className="text-emerald-400">● 6-LAYER FREE NUR AI MESH: ONLINE ($0.00)</span>
          <span className="hidden sm:inline">DEPIN COMPUTE-FOR-ACCESS: READY</span>
          <span className="hidden md:inline">CISA KEV + CTBTO + BGP RADAR: ACTIVE</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/download" className="text-cyan-400 hover:underline">
            Desktop App (.exe / .dmg)
          </Link>
          <Link href="/tv" className="text-amber-400 hover:underline">
            📺 24/7 NUR TV
          </Link>
        </div>
      </footer>
      <VoiceQuantConcierge />
      <KeyboardShortcutsModal />
    </div>
  );
}
