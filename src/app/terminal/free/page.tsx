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

type ActiveTab = "charts" | "markets" | "news" | "copilot";

export default function FreeWebTerminal() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("charts");
  const [copilotOpen, setCopilotOpen] = useState(true);

  return (
    <div className="flex flex-col h-screen bg-[#06080d] text-slate-100 font-sans overflow-hidden select-none">
      {/* ── TOP BANNER TICKER ── */}
      <div className="shrink-0">
        <Quantum2126Ticker />
        <ComplianceBanner />
      </div>

      {/* ── TERMINAL HEADER BAR ── */}
      <header className="h-12 border-b border-emerald-500/20 bg-[#0a0e17]/90 backdrop-blur-md px-4 flex items-center justify-between shrink-0 z-20">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 group">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            <span className="font-mono font-black text-sm tracking-widest text-emerald-400 group-hover:text-emerald-300 transition-colors">
              NUR // FREE TERMINAL
            </span>
          </Link>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
            WEB TIER • LIVE FEED
          </span>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 bg-black/40 p-1 rounded-lg border border-white/5">
          <button
            onClick={() => setActiveTab("charts")}
            className={`px-3 py-1 rounded text-xs font-mono font-medium transition-all ${
              activeTab === "charts"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            📊 Charts & Orders
          </button>
          <button
            onClick={() => setActiveTab("markets")}
            className={`px-3 py-1 rounded text-xs font-mono font-medium transition-all ${
              activeTab === "markets"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            🌐 Global Markets
          </button>
          <button
            onClick={() => setActiveTab("news")}
            className={`px-3 py-1 rounded text-xs font-mono font-medium transition-all ${
              activeTab === "news"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            📰 Real-Time Wire
          </button>
          <button
            onClick={() => setActiveTab("copilot")}
            className={`px-3 py-1 rounded text-xs font-mono font-medium transition-all ${
              activeTab === "copilot"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            🤖 Quant Copilot
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCopilotOpen(!copilotOpen)}
            className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono border transition-all ${
              copilotOpen
                ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                : "bg-white/5 text-slate-400 border-white/10 hover:text-white"
            }`}
            title="Toggle Split AI Copilot Sidebar"
          >
            <span>⚡ Copilot Split</span>
          </button>

          <Link
            href="/terminal/pro"
            className="px-3 py-1 rounded text-xs font-mono font-bold bg-gradient-to-r from-amber-500 to-amber-600 text-black hover:brightness-110 transition-all shadow-[0_0_12px_rgba(245,158,11,0.3)]"
          >
            Institutional PRO ➔
          </Link>
        </div>
      </header>

      {/* ── DEPIN PROOF-OF-COMPUTE & WEB3 VAULT DOCK ── */}
      <ComputeAndWalletDock />

      {/* ── MAIN WORKSPACE ── */}
      <main className="flex-1 flex min-h-0 relative">
        {/* Active Module Panel */}
        <div className="flex-1 min-w-0 flex flex-col overflow-auto bg-[#080b12]">
          {activeTab === "charts" && <ChartsPanel />}
          {activeTab === "markets" && <GlobalMarketsPanel />}
          {activeTab === "news" && <NewsFeedPanel />}
          {activeTab === "copilot" && <AIQuantCopilot />}
        </div>

        {/* Collapsible Copilot Sidebar (When on Charts/Markets view) */}
        {copilotOpen && activeTab !== "copilot" && (
          <aside className="hidden lg:flex w-96 flex-col border-l border-white/10 bg-[#090d16] shrink-0 min-h-0">
            <div className="h-8 px-3 border-b border-white/10 flex items-center justify-between bg-black/30">
              <span className="text-[11px] font-mono font-bold text-amber-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                QUANT COPILOT (SIDEBAR)
              </span>
              <button
                onClick={() => setCopilotOpen(false)}
                className="text-slate-400 hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-auto">
              <AIQuantCopilot />
            </div>
          </aside>
        )}
      </main>

      {/* ── FOOTER STATUS BAR ── */}
      <footer className="h-6 border-t border-white/10 bg-[#06080e] px-3 flex items-center justify-between text-[10px] font-mono text-slate-400 shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-emerald-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
            ENGINE: ACTIVE
          </span>
          <span className="text-slate-600">|</span>
          <span>LATENCY: 18ms</span>
          <span className="text-slate-600">|</span>
          <span>REGION: TR-NORTH CLUSTER</span>
          <span className="text-slate-600">|</span>
          <span>MIFID II COMPLIANT SCANNER: ON</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/status" className="text-slate-400 hover:text-emerald-300">
            System Status
          </Link>
          <span className="text-slate-600">•</span>
          <Link href="/" className="text-slate-400 hover:text-white">
            Return to Portal
          </Link>
        </div>
      </footer>

      {/* Floating AI Quant Voice Concierge & Keyboard Shortcuts */}
      <VoiceQuantConcierge />
      <KeyboardShortcutsModal />
    </div>
  );
}

