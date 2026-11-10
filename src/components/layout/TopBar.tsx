"use client";

import { useEffect, useState, useRef } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import { cyberSound } from "@/lib/audio/sound-synth";
import { useSupabaseAuth } from "@/hooks/useSupabaseAuth";
import { getMyProfile } from "@/lib/auth/supabase-auth";
import AccountAuthModal from "@/components/auth/AccountAuthModal";
import ModuleLauncher from "@/components/layout/ModuleLauncher";
import {
  NUR_AI_BRAINS,
  NurAiBrainId,
  buildProactiveSuggestions,
} from "@/lib/terminal/omni-engine";

const VIEW_LABELS: Record<string, { label: string; icon: string; color: string }> = {
  dashboard:          { label: "Dashboard",        icon: "📊", color: "#00d4aa" },
  portfolio:          { label: "Portfolio",         icon: "💼", color: "#00d4aa" },
  charts:             { label: "Charts (GP)",       icon: "📈", color: "#00d4aa" },
  backtest:           { label: "Backtest (BTST)",   icon: "⏪", color: "#00d4aa" },
  "global-markets":   { label: "Global (WEI)",     icon: "🌍", color: "#38bdf8" },
  "economic-data":    { label: "Macro (ECO)",       icon: "🏦", color: "#38bdf8" },
  fundamentals:       { label: "XBRL (FA)",         icon: "📋", color: "#38bdf8" },
  screener:           { label: "Screener (EQS)",    icon: "🔍", color: "#38bdf8" },
  "news-feed":        { label: "Live News",         icon: "📡", color: "#38bdf8" },
  options:            { label: "Options (OVME)",    icon: "⚙️", color: "#38bdf8" },
  "oms-ems":          { label: "OMS / EMSX",        icon: "⚡", color: "#a78bfa" },
  "quant-copilot":    { label: "Quant Copilot",     icon: "🤖", color: "#f59e0b" },
  "macro-risk":       { label: "Macro Risk",        icon: "⚠️", color: "#f59e0b" },
  "ai-tools":         { label: "Quant Lab",         icon: "🧮", color: "#f59e0b" },
  geopolitics:        { label: "3D Earth & AIS",    icon: "🌐", color: "#f59e0b" },
  "data-ingest":      { label: "Data Ingest",       icon: "📥", color: "#f59e0b" },
  terminal:           { label: "NUR CLI",           icon: "💻", color: "#e879f9" },
  news:               { label: "Market Briefs",     icon: "📰", color: "#e879f9" },
  alerts:             { label: "Alerts",            icon: "🔔", color: "#e879f9" },
  research:           { label: "Research",          icon: "🔬", color: "#e879f9" },
  pricing:            { label: "Plans & Pricing",   icon: "💎", color: "#e879f9" },
  swarm:              { label: "AI Swarm",          icon: "🧠", color: "#00d4ff" },
  "cyber-radar":      { label: "Cyber Radar",       icon: "🛡️", color: "#ef4444" },
  "nuclear-radar":    { label: "Nuclear & DEFCON",  icon: "☢️", color: "#f59e0b" },
  "ai-debate":        { label: "4-AI Münazara",     icon: "⚖️", color: "#ec4899" },
  "gen-ui":           { label: "Generative UI",     icon: "🧬", color: "#a855f7" },
  "forensic-quant":   { label: "Forensic & SPLC",   icon: "🕵️‍♂️", color: "#22d3ee" },
  editor:             { label: "Quant IDE",         icon: "⌨️", color: "#6b7280" },
};

export default function TopBar() {
  const {
    activeView,
    setActiveView,
    activeSymbol,
    selectedBrain,
    setSelectedBrain,
    secondarySplitView,
    setSecondarySplitView,
    lastChoreographyPlan,
    executeOmniCommand,
    toggleHUDDrawer,
    notifications,
    updateVerification,
    depinDockOpen,
    toggleDePINDock,
    sov6DrawerOpen,
    toggleSov6Drawer,
  } = useIDEStore();

  const { user } = useSupabaseAuth();
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [omniInput, setOmniInput] = useState("");
  const [brainMenuOpen, setBrainMenuOpen] = useState(false);
  const [showProactiveStrip, setShowProactiveStrip] = useState(false);
  const omniRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    getMyProfile().then((profile) => {
      if (profile && (profile.tier === "NUR_FINANCE_R" || profile.tier === "NUR_FINANCE_B")) {
        updateVerification({ tier: profile.tier, overallStatus: "VERIFIED" });
      }
    });
  }, [user, updateVerification]);

  // Global Bloomberg Starboard Keyboard Emulation (F1-F12 & `/` focus)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const inInput = tag === "INPUT" || tag === "TEXTAREA";

      if (e.key === "`" && !inInput) {
        e.preventDefault();
        setLauncherOpen((v) => !v);
        return;
      }

      if ((e.key === "/" || e.key === "F1") && !inInput) {
        e.preventDefault();
        omniRef.current?.focus();
        return;
      }

      if (!inInput && !e.ctrlKey && !e.metaKey && !e.altKey) {
        switch (e.key) {
          case "F2":
            e.preventDefault();
            executeOmniCommand("CURVE");
            break;
          case "F3":
            e.preventDefault();
            executeOmniCommand("CREDIT");
            break;
          case "F5":
            e.preventDefault();
            executeOmniCommand("GEO");
            break;
          case "F6":
            e.preventDefault();
            executeOmniCommand("ECO");
            break;
          case "F7":
            e.preventDefault();
            executeOmniCommand("CYBER");
            break;
          case "F8":
            e.preventDefault();
            executeOmniCommand(`${activeSymbol} GP + FA`);
            break;
          case "F9":
            e.preventDefault();
            executeOmniCommand("CHOKE");
            break;
          case "F10":
            e.preventDefault();
            executeOmniCommand("WEI");
            break;
          case "F12":
            e.preventDefault();
            executeOmniCommand(`DEBATE ${activeSymbol}`);
            break;
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeSymbol, executeOmniCommand]);

  const unreadAlertsCount = notifications.filter((n) => !n.read).length;
  const currentView = VIEW_LABELS[activeView] ?? { label: "Terminal", icon: "📊", color: "#00d4aa" };
  const currentBrain = NUR_AI_BRAINS.find((b) => b.id === selectedBrain) || NUR_AI_BRAINS[0];

  const suggestions =
    lastChoreographyPlan?.proactiveSuggestions && lastChoreographyPlan.proactiveSuggestions.length > 0
      ? lastChoreographyPlan.proactiveSuggestions
      : buildProactiveSuggestions(activeSymbol, activeView);

  const handleOmniSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!omniInput.trim()) return;
    cyberSound.playClick();
    executeOmniCommand(omniInput);
    setShowProactiveStrip(true);
    setOmniInput("");
  };

  const QUICK = [
    { id: "geopolitics" as const, icon: "🌍", title: "NUR Earth 3D — Küresel Çatışma, Nükleer & Boğazlar Radarı (GEO • F5)" },
    { id: "charts" as const, icon: "📈", title: "Grafik (GP • F8)" },
    { id: "oms-ems" as const, icon: "⚡", title: "L2 Emir Defteri (EMSX)" },
    { id: "cyber-radar" as const, icon: "🛡️", title: "Siber Savaş & Hacker Radarı (CYBER • F7)" },
    { id: "nuclear-radar" as const, icon: "☢️", title: "Nükleer, Sismik & DEFCON Radarı (NUKE)" },
    { id: "ai-debate" as const, icon: "⚖️", title: "4-Ajanlı Münazara Mahkemesi (DEBATE • F12)" },
    { id: "gen-ui" as const, icon: "🧬", title: "Sıfırdan Ekran Sentezleyici (GEN)" },
    { id: "forensic-quant" as const, icon: "🕵️‍♂️", title: "Adli Muhasebe, Tedarik Zinciri & Kriz Makinesi (FORENSIC)" },
    { id: "swarm" as const, icon: "🧠", title: "Otonom AI Swarm (SWARM)" },
  ];

  return (
    <>
      <div
        className="flex items-center h-11 px-2.5 gap-2 border-b select-none shrink-0"
        style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}
      >
        {/* Logo */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-400 to-amber-500 p-0.5">
            <div className="w-full h-full bg-[#0a0e17] rounded-md flex items-center justify-center font-mono font-black text-emerald-400 text-xs">
              N
            </div>
          </div>
          <div className="hidden sm:flex flex-col">
            <span className="text-[11px] font-bold tracking-wider text-white font-mono leading-none">
              NUR SOVEREIGN
            </span>
            <span className="text-[8px] font-mono text-emerald-400 tracking-wide">
              {activeSymbol} • v5.0
            </span>
          </div>
        </div>

        {/* Module Launcher Button */}
        <button
          onClick={() => setLauncherOpen(true)}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium text-xs transition-all hover:scale-[1.02] shrink-0"
          style={{
            background: "linear-gradient(135deg, rgba(0,212,170,0.12), rgba(0,212,170,0.06))",
            border: "1px solid rgba(0,212,170,0.3)",
            color: "#00d4aa",
          }}
          title="Tüm 42 Modülü Aç (` tuşu)"
        >
          <span>⊞</span>
          <span className="hidden md:inline">42 Modül</span>
        </button>

        {/* PERMANENT ALWAYS-ACCESSIBLE NUR EARTH 3D RADAR BUTTON */}
        <button
          onClick={() => {
            cyberSound.playClick();
            setActiveView("geopolitics");
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all shrink-0 cursor-pointer shadow-sm hover:scale-[1.02] ${
            activeView === "geopolitics"
              ? "bg-gradient-to-r from-cyan-500/30 to-blue-600/30 border border-cyan-400 text-cyan-200 shadow-[0_0_12px_rgba(6,182,212,0.35)]"
              : "bg-slate-900/90 hover:bg-slate-800 border border-cyan-500/40 text-cyan-300 hover:text-white hover:border-cyan-400"
          }`}
          title="NUR Earth 3D — Canlı Küresel Çatışma, Nükleer Tesisler & Boğazlar Petrol Radarı (GEO • F5)"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
          </span>
          <span className="tracking-wide">🌍 NUR EARTH 3D</span>
          <span className="hidden 2xl:inline text-[9px] px-1 py-0.2 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
            F5
          </span>
        </button>

        {/* Active View Badge */}
        <div
          className="hidden lg:flex items-center gap-1.5 px-2 py-1 rounded-md shrink-0"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
        >
          <span className="text-xs leading-none">{currentView.icon}</span>
          <span className="text-[11px] font-semibold" style={{ color: currentView.color }}>
            {currentView.label}
          </span>
        </div>

        {/* Quick-access pills */}
        <div className="hidden xl:flex items-center gap-0.5 shrink-0">
          {QUICK.map((q) => {
            const isActive = activeView === q.id;
            return (
              <button
                key={q.id}
                onClick={() => {
                  cyberSound.playClick();
                  setActiveView(q.id);
                }}
                className="w-7 h-7 rounded-md flex items-center justify-center text-sm transition-all hover:scale-110"
                title={q.title}
                style={{
                  background: isActive
                    ? (VIEW_LABELS[q.id]?.color ?? "#00d4aa") + "25"
                    : "transparent",
                  border: `1px solid ${
                    isActive ? (VIEW_LABELS[q.id]?.color ?? "#00d4aa") + "60" : "transparent"
                  }`,
                }}
              >
                {q.icon}
              </button>
            );
          })}
        </div>

        {/* CENTER: AI-NATIVE OMNI-COMMAND BAR + 5-BRAIN FREE NUR AI SELECTOR */}
        <div className="flex-1 flex items-center gap-1.5 min-w-[220px] max-w-3xl mx-auto relative">
          {/* 5-Brain Selector Dropdown Button */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setBrainMenuOpen((v) => !v)}
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-mono font-bold border transition-all"
              style={{
                backgroundColor: `${currentBrain.color}18`,
                borderColor: `${currentBrain.color}55`,
                color: currentBrain.color,
              }}
              title="Bedava Çoklu-Model NUR AI Beyni Seçin ($0.00 Maliyet)"
            >
              <span>{currentBrain.icon}</span>
              <span className="hidden sm:inline">{currentBrain.shortLabel}</span>
              <span className="text-[9px] opacity-75">▼</span>
            </button>

            {brainMenuOpen && (
              <div className="absolute left-0 top-9 w-80 bg-[#0b101d] border border-emerald-500/40 rounded-xl shadow-2xl p-2 z-50 space-y-1">
                <div className="px-2 py-1 text-[10px] font-mono text-emerald-400 border-b border-white/10 flex justify-between">
                  <span>BEDAVA NUR AI BEYİN SEÇİCİ</span>
                  <span>$0.00 / SINIRSIZ</span>
                </div>
                {NUR_AI_BRAINS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setSelectedBrain(b.id as NurAiBrainId);
                      setBrainMenuOpen(false);
                    }}
                    className={`w-full text-left p-2 rounded-lg transition-all flex items-start gap-2 ${
                      selectedBrain === b.id
                        ? "bg-white/10 border border-white/25"
                        : "hover:bg-white/5"
                    }`}
                  >
                    <span className="text-base mt-0.5">{b.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{b.name}</span>
                        <span className="text-[9px] font-mono text-emerald-400">{b.latencyLabel}</span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 truncate">
                        {b.underlyingEngine}
                      </div>
                      <div className="text-[10px] text-slate-300 mt-0.5 leading-snug">
                        {b.specialty}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Omni-Command Input Form */}
          <form onSubmit={handleOmniSubmit} className="flex-1 flex items-center relative">
            <input
              ref={omniRef}
              type="text"
              value={omniInput}
              onChange={(e) => setOmniInput(e.target.value)}
              placeholder='Kod veya Doğal Dil Yazın: "THYAO GP + FA", "CYBER", "NUKE", "DEBATE ASELS", "GEN 3D Baloncuk"... (F1 / Ctrl+K)'
              className="w-full h-8 pl-3 pr-16 rounded-lg bg-black/60 border border-emerald-500/35 focus:border-emerald-400 text-xs font-mono text-white placeholder-slate-400 focus:outline-none transition-all"
            />
            <button
              type="submit"
              className="absolute right-1 px-2 py-0.5 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono font-black text-[10px] transition-all"
            >
              GO ↵
            </button>
          </form>
        </div>

        {/* Close Split View Button (if active) */}
        {secondarySplitView && (
          <button
            onClick={() => setSecondarySplitView(null)}
            className="px-2 py-1 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0"
            title="İkili Bölünmüş Ekranı Kapat"
          >
            ✂️ Tek Ekran
          </button>
        )}

        {/* DePIN Drawer Toggle */}
        <button
          onClick={toggleDePINDock}
          className={`px-2 py-1 rounded text-[10px] font-mono flex items-center gap-1 transition-all border shrink-0 ${
            depinDockOpen
              ? "bg-emerald-500/25 border-emerald-400 text-emerald-200"
              : "hover:bg-white/5 border-white/10 text-slate-300"
          }`}
          title="DePIN Compute & Web3 Kasa Çekmecesini Aç/Kapat"
        >
          <span>⛏️</span>
          <span className="hidden xl:inline">DePIN</span>
        </button>

        {/* Sovereign v6 Drawer Toggle */}
        <button
          onClick={toggleSov6Drawer}
          className={`px-2 py-1 rounded text-[10px] font-mono flex items-center gap-1 transition-all border shrink-0 ${
            sov6DrawerOpen
              ? "bg-amber-500/25 border-amber-400 text-amber-200"
              : "hover:bg-white/5 border-white/10 text-slate-300"
          }`}
          title="Sovereign v6 Doktora Telemetrisini Aç/Kapat"
        >
          <span>⚡</span>
          <span className="hidden xl:inline">SOV6</span>
        </button>

        {/* AI Guide Strip Toggle */}
        <button
          onClick={() => setShowProactiveStrip((v) => !v)}
          className={`px-2 py-1 rounded text-[10px] font-mono flex items-center gap-1 transition-all border shrink-0 ${
            showProactiveStrip
              ? "bg-cyan-500/25 border-cyan-400 text-cyan-200"
              : "hover:bg-white/5 border-white/10 text-slate-300"
          }`}
          title="AI Proaktif Rehber Panelini Aç/Kapat"
        >
          <span>💡</span>
          <span className="hidden xl:inline">Rehber</span>
        </button>

        {/* Account */}
        <button
          onClick={() => setAccountModalOpen(true)}
          className="px-2 py-1 rounded text-[10px] font-mono flex items-center gap-1 hover:bg-white/5 border border-white/10 text-slate-300 transition-colors shrink-0"
          title="Hesap"
        >
          <span className={user ? "text-emerald-400" : "text-slate-400"}>👤</span>
          <span className="hidden md:inline font-bold">
            {user ? user.email?.split("@")[0] : "Giriş"}
          </span>
        </button>

        {/* Alerts */}
        <button
          onClick={toggleHUDDrawer}
          className="relative p-1.5 rounded hover:bg-white/5 text-[var(--ag-muted)] hover:text-white transition-colors flex items-center gap-1 shrink-0"
          title="Uyarı Merkezi"
        >
          <span>🔔</span>
          {unreadAlertsCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-red-500 text-white animate-pulse">
              {unreadAlertsCount}
            </span>
          )}
        </button>
      </div>

      {/* PROACTIVE AI COACH & SHORTCUT TEACHER FLOATING CARD (DOES NOT PUSH LAYOUT DOWN) */}
      {showProactiveStrip && (
        <div className="absolute top-12 left-4 right-4 z-50 bg-[#090e1a]/95 backdrop-blur-xl border border-emerald-500/40 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs shadow-2xl animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono text-[10px] font-bold shrink-0">
              {currentBrain.icon} {currentBrain.shortLabel} REHBERİ
            </span>
            <span className="text-slate-200 text-[11px] truncate max-w-xl">
              {lastChoreographyPlan?.summaryResponse ||
                `Aktif: ${activeSymbol} (${currentView.label}). Yan ekrana başka bir modül eklemek için "+" kullanın (örn: ${activeSymbol} GP + FA).`}
            </span>
            {lastChoreographyPlan?.taughtShortcutCode && (
              <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-mono text-[10px] font-bold shrink-0">
                🎓 Kısayol: {lastChoreographyPlan.taughtShortcutCode}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {suggestions.slice(0, 3).map((sug) => (
              <button
                key={sug.id}
                onClick={() => {
                  cyberSound.playClick();
                  executeOmniCommand(sug.shortcutCode);
                }}
                className="px-2.5 py-1 rounded-md bg-white/[0.06] hover:bg-emerald-500/25 text-slate-200 hover:text-emerald-200 border border-white/15 hover:border-emerald-500/50 text-[10px] font-mono transition-all flex items-center gap-1 shadow-sm"
                title={sug.expectedAlphaNote}
              >
                <span className="text-emerald-400">💡</span>
                <span className="truncate max-w-[210px]">{sug.label}</span>
                <span className="text-amber-300 font-bold">[{sug.shortcutCode}]</span>
              </button>
            ))}
            <button
              onClick={() => setShowProactiveStrip(false)}
              className="text-slate-400 hover:text-white px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/10 text-xs font-mono ml-1"
              title="Öneri Şeridini Kapat"
            >
              ✕ Kapat
            </button>
          </div>
        </div>
      )}

      <ModuleLauncher open={launcherOpen} onClose={() => setLauncherOpen(false)} />
      <AccountAuthModal open={accountModalOpen} onClose={() => setAccountModalOpen(false)} />
    </>
  );
}
