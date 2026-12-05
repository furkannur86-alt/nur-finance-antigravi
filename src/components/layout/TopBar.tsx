"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useIDEStore } from "@/stores/useIDEStore";
import { useSupabaseAuth } from "@/hooks/useSupabaseAuth";
import { getMyProfile } from "@/lib/auth/supabase-auth";
import AccountAuthModal from "@/components/auth/AccountAuthModal";
import ModuleLauncher from "@/components/layout/ModuleLauncher";
import EagleCrest from "@/components/ui/EagleCrest";
import {
  NUR_AI_BRAINS,
  NurAiBrainId,
  buildProactiveSuggestions,
} from "@/lib/terminal/omni-engine";
import { resolveTierId } from "@/lib/config/tierCatalog";

export default function TopBar() {
  const {
    activeView,
    setActiveView,
    activeSymbol,
    setActiveSymbol,
    linkGroup,
    groupSymbols,
    setLinkGroup,
    selectedBrain,
    setSelectedBrain,
    secondarySplitView,
    setSecondarySplitView,
    lastChoreographyPlan,
    executeOmniCommand,
    toggleHUDDrawer,
    notifications,
    userTier,
    setUserTier,
    updateVerification,
    sov6DrawerOpen,
    toggleSov6Drawer,
    tickerVisible,
    toggleTickerVisible,
    openFloatingWindow,
    locale,
    setLocale,
    applyLayoutPreset,
    toggleFocusMode,
    addNotification,
  } = useIDEStore();

  const { user } = useSupabaseAuth();
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [brainMenuOpen, setBrainMenuOpen] = useState(false);
  const [symbolSwitchOpen, setSymbolSwitchOpen] = useState(false);
  const [symbolInput, setSymbolInput] = useState("");
  const [omniInput, setOmniInput] = useState("");
  const [showProactiveStrip, setShowProactiveStrip] = useState(false);
  const omniRef = useRef<HTMLInputElement>(null);
  const toolsMenuRef = useRef<HTMLDivElement>(null);

  const SOVEREIGN_LANG_ITEMS = [
    { code: "en", label: "English", flag: "🇺🇸", short: "EN" },
    { code: "de", label: "Deutsch", flag: "🇩🇪", short: "DE" },
    { code: "tr", label: "Türkçe", flag: "🇹🇷", short: "TR" },
    { code: "es", label: "Español", flag: "🇪🇸", short: "ES" },
    { code: "ar", label: "العربية", flag: "🇸🇦", short: "AR" },
    { code: "ja", label: "日本語", flag: "🇯🇵", short: "JA" },
    { code: "zh", label: "中文", flag: "🇨🇳", short: "ZH" },
  ] as const;

  const currentBrain =
    NUR_AI_BRAINS.find((b) => b.id === selectedBrain) || NUR_AI_BRAINS[0];
  const unreadAlertsCount = notifications.filter((n) => !n.read).length;
  const suggestions = buildProactiveSuggestions(activeSymbol, activeView);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (toolsMenuRef.current && !toolsMenuRef.current.contains(e.target as Node)) {
        setToolsMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!user) return;
    getMyProfile().then((profile) => {
      if (!profile?.tier) return;
      const canonicalTier = resolveTierId(profile.tier);
      if (canonicalTier) {
        setUserTier(canonicalTier);
        if (canonicalTier !== "observer") {
          updateVerification({ overallStatus: "VERIFIED" });
        }
      }
    });
  }, [user, setUserTier, updateVerification]);

  // Global Keyboard Navigation (F1-F12 & `/` focus)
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
          case "F4":
            e.preventDefault();
            executeOmniCommand("EMSX");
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
            executeOmniCommand(`${activeSymbol} GP`);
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

  const handleOmniSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!omniInput.trim()) return;
    executeOmniCommand(omniInput.trim());
    setOmniInput("");
    omniRef.current?.blur();
  };

  const handleQuickSymbolSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (symbolInput.trim()) {
      setActiveSymbol(symbolInput.trim().toUpperCase());
      setSymbolInput("");
      setSymbolSwitchOpen(false);
    }
  };

  const handleCopyShareUrl = async () => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    params.set("view", activeView);
    if (secondarySplitView) params.set("split", secondarySplitView);
    if (activeSymbol) params.set("symbol", activeSymbol);
    params.set("group", linkGroup);
    const shareUrl = `${window.location.origin}/terminal?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      addNotification({
        title: "Workspace Link Copied",
        message: `Shareable live desk URL (${activeSymbol} · ${activeView.toUpperCase()}) copied.`,
        severity: "SUCCESS",
        category: "SYSTEM",
      });
    } catch {}
    setToolsMenuOpen(false);
  };

  return (
    <>
      <header
        data-topbar
        className="h-9 px-2.5 bg-[#06070a] border-b border-zinc-800/90 flex items-center justify-between gap-2.5 text-xs select-none shrink-0 z-40 font-sans"
      >
        {/* ── LEFT: DOUBLE-HEADED EAGLE BRAND CREST, LINK GROUPS & ACTIVE SYMBOL ── */}
        <div className="flex items-center gap-2 shrink-0">
          <Link href="/" className="flex items-center gap-1.5 group">
            <EagleCrest size={22} className="group-hover:scale-105 transition-transform" />
            <span className="font-mono font-black tracking-wider text-white text-[11px] hidden sm:inline">
              NUR <span className="text-red-500">FINANCE</span>
            </span>
          </Link>

          {/* 4-Color Panel Link Group Switcher (A/B/C/D) */}
          <div
            className="hidden md:flex items-center gap-0.5 px-1 py-0.5 rounded bg-zinc-950 border border-zinc-800"
            title="Color Link Groups: switch pinned multi-asset context across all panels"
          >
            {(
              [
                { id: "A", dot: "#f43f5e", label: "Group A (Red)" },
                { id: "B", dot: "#10b981", label: "Group B (Emerald)" },
                { id: "C", dot: "#f59e0b", label: "Group C (Amber)" },
                { id: "D", dot: "#38bdf8", label: "Group D (Blue)" },
              ] as const
            ).map((g) => {
              const isSelected = linkGroup === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setLinkGroup(g.id)}
                  title={`${g.label}: ${groupSymbols[g.id]}`}
                  className={`flex items-center gap-1 px-1 py-0.2 rounded text-[9px] font-mono transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-zinc-800 text-white font-bold ring-1 ring-white/25"
                      : "text-zinc-500 hover:text-white"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: g.dot }} />
                  <span>{g.id}</span>
                </button>
              );
            })}
          </div>

          {/* Quick Active Ticker Pill */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setSymbolSwitchOpen(!symbolSwitchOpen)}
              className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#0b0d13] border border-red-600/45 hover:border-amber-400 text-[11px] font-mono transition-colors text-white cursor-pointer"
              title="Switch active instrument"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
              <span className="font-bold text-white">{activeSymbol}</span>
              <span className="text-amber-400 text-[9px]">▾</span>
            </button>

            {symbolSwitchOpen && (
              <form
                onSubmit={handleQuickSymbolSubmit}
                className="absolute top-7 left-0 z-50 bg-[#080a0f] border border-zinc-700 rounded-lg p-2 shadow-2xl flex items-center gap-1.5 w-44"
              >
                <input
                  type="text"
                  autoFocus
                  value={symbolInput}
                  onChange={(e) => setSymbolInput(e.target.value.toUpperCase())}
                  placeholder="NVDA, THYAO..."
                  className="w-full bg-black border border-zinc-700 rounded px-2 py-1 text-xs font-mono text-white outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="px-2 py-1 rounded bg-amber-500 text-black font-bold text-xs font-mono cursor-pointer"
                >
                  OK
                </button>
              </form>
            )}
          </div>
        </div>

        {/* ── CENTER: DOMINANT INSTITUTIONAL AMBER COMMAND BAR (G1 PRIMARY) ─── */}
        <div className="flex-1 max-w-3xl mx-1 relative flex items-center min-w-0">
          <form onSubmit={handleOmniSubmit} className="w-full flex items-center relative">
            <span className="absolute left-2.5 text-[10px] font-mono font-bold text-amber-400 pointer-events-none">
              &gt;_
            </span>
            <input
              ref={omniRef}
              type="text"
              value={omniInput}
              onChange={(e) => setOmniInput(e.target.value)}
              placeholder='NVDA MTX | AAPL DD | THYAO.IS GP | ALPHA | EDGAR NVDA  (/ or ⌘K)'
              className="w-full h-7 pl-7 pr-36 rounded bg-[#050609] border border-amber-500/40 focus:border-amber-400 focus:bg-[#090b10] text-xs font-mono text-amber-100 placeholder-zinc-500 focus:outline-none transition-colors"
            />

            {/* RUN Submit + AI Brain Selector inside right edge */}
            <div className="absolute right-1 flex items-center gap-1">
              <button
                type="submit"
                className="px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-400 text-black font-mono font-black text-[10px] tracking-wider transition-colors cursor-pointer"
                title="Execute NUR Institutional Command (Enter)"
              >
                RUN ↵
              </button>
              <button
                type="button"
                onClick={() => setBrainMenuOpen(!brainMenuOpen)}
                className="px-1.5 py-0.5 rounded text-[10px] font-mono border border-zinc-800 bg-zinc-950 text-zinc-300 hover:text-amber-300 flex items-center gap-1 transition-colors cursor-pointer"
                title="Switch AI Engine"
              >
                <span>{currentBrain.icon}</span>
                <span className="hidden lg:inline">{currentBrain.shortLabel}</span>
              </button>
            </div>
          </form>

          {/* Brain Selector Popover */}
          {brainMenuOpen && (
            <div className="absolute top-8 right-0 w-72 bg-[#080a0f] border border-zinc-700 rounded-lg shadow-2xl p-1.5 z-50 space-y-1 font-mono">
              <div className="px-2 py-1 text-[10px] text-zinc-400 border-b border-zinc-800 flex justify-between">
                <span>NUR AI ENGINE</span>
                <span className="text-emerald-400">$0.00</span>
              </div>
              {NUR_AI_BRAINS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setSelectedBrain(b.id as NurAiBrainId);
                    setBrainMenuOpen(false);
                  }}
                  className={`w-full text-left p-1.5 rounded transition-colors flex items-start gap-2 cursor-pointer ${
                    selectedBrain === b.id
                      ? "bg-red-600/20 border border-red-500/50 text-white"
                      : "hover:bg-zinc-900 text-zinc-300 border border-transparent"
                  }`}
                >
                  <span className="text-sm mt-0.5">{b.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-white">{b.shortLabel}</span>
                      <span className="text-[9px] text-zinc-400">{b.latencyLabel}</span>
                    </div>
                    <div className="text-[10px] text-zinc-400 truncate">{b.specialty}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── RIGHT: COMPACT OVERFLOW MENU, ALERTS & USER TIER ─── */}
        <div className="flex items-center gap-1.5 shrink-0">
          {secondarySplitView && (
            <button
              type="button"
              onClick={() => setSecondarySplitView(null)}
              className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 cursor-pointer"
              title="Close Split View"
            >
              ✕ Split
            </button>
          )}

          {/* Consolidated Overflow Menu ("•••": Share, Focus, Audio, Layouts, Language, Tools) */}
          <div className="relative" ref={toolsMenuRef}>
            <button
              type="button"
              onClick={() => setToolsMenuOpen(!toolsMenuOpen)}
              className={`px-2 py-1 rounded text-xs font-mono transition-colors border cursor-pointer focus-visible:ring-1 focus-visible:ring-amber-400 focus-visible:outline-none ${
                toolsMenuOpen
                  ? "bg-zinc-800 border-amber-500/50 text-amber-300"
                  : "bg-zinc-950 hover:bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white"
              }`}
              title="Workspace Actions, Layouts, Share, Focus & Language"
              aria-label="Open workspace utilities menu"
              aria-expanded={toolsMenuOpen}
            >
              •••
            </button>

            {toolsMenuOpen && (
              <div className="absolute right-0 top-8 w-64 bg-[#080a0f] border border-zinc-700 rounded-lg shadow-2xl p-1.5 z-50 text-[11px] font-mono space-y-0.5">
                <div className="px-2 py-1 text-[9px] text-zinc-500 border-b border-zinc-800 uppercase tracking-wider">
                  Workspace Actions
                </div>
                <button
                  type="button"
                  onClick={handleCopyShareUrl}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-zinc-900 text-amber-300 flex items-center justify-between cursor-pointer"
                >
                  <span>🔗 Copy Shareable Link</span>
                  <span className="text-[9px] text-zinc-500">URL</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleFocusMode();
                    setToolsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-zinc-900 text-zinc-200 hover:text-white flex items-center justify-between cursor-pointer"
                >
                  <span>🎯 Zen Focus Mode</span>
                  <span className="text-[9px] text-zinc-500">Alt+Z</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    openFloatingWindow("briefing", "🎙️ NUR Audio Briefing");
                    setToolsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-zinc-900 text-zinc-200 hover:text-white flex items-center justify-between cursor-pointer"
                >
                  <span>🎙️ Audio Briefing</span>
                  <span className="text-[9px] text-zinc-500">F12</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleTickerVisible();
                    setToolsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-zinc-900 text-zinc-200 hover:text-white flex items-center justify-between cursor-pointer"
                >
                  <span>📊 Market Ticker Strip</span>
                  <span className="text-[9px] text-amber-400">{tickerVisible ? "ON" : "OFF"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowProactiveStrip(!showProactiveStrip);
                    setToolsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-zinc-900 text-zinc-200 hover:text-white flex items-center justify-between cursor-pointer"
                >
                  <span>💡 AI Proactive Guide</span>
                  <span className="text-[9px] text-zinc-500">{showProactiveStrip ? "ON" : "OFF"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleSov6Drawer();
                    setToolsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-zinc-900 text-zinc-200 hover:text-white flex items-center justify-between cursor-pointer"
                >
                  <span>⚡ Telemetry Drawer</span>
                  <span className="text-[9px] text-zinc-500">{sov6DrawerOpen ? "ON" : "OFF"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLauncherOpen(true);
                    setToolsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-zinc-900 text-zinc-200 hover:text-white flex items-center justify-between cursor-pointer"
                >
                  <span>⊞ All Modules Catalog</span>
                  <span className="text-[9px] text-zinc-500">`</span>
                </button>

                <div className="px-2 pt-2 pb-1 text-[9px] text-zinc-500 border-t border-zinc-800 uppercase tracking-wider">
                  Layout Presets
                </div>
                <div className="grid grid-cols-2 gap-1 px-1">
                  {(
                    [
                      { id: "trading", label: "Trading" },
                      { id: "research", label: "Research" },
                      { id: "war-room", label: "War Room" },
                      { id: "media-tv", label: "Media TV" },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        applyLayoutPreset(p.id);
                        setToolsMenuOpen(false);
                      }}
                      className="px-2 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-amber-300 text-[10px] text-left cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveView("dashboard");
                    setToolsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1 rounded hover:bg-zinc-900 text-zinc-400 hover:text-white text-[10px] cursor-pointer"
                >
                  ↺ Reset to Main Desk
                </button>

                <div className="px-2 pt-2 pb-1 text-[9px] text-zinc-500 border-t border-zinc-800 uppercase tracking-wider">
                  Language ({locale.toUpperCase()})
                </div>
                <div className="flex flex-wrap gap-1 px-1 pb-1">
                  {SOVEREIGN_LANG_ITEMS.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => {
                        setLocale(l.code);
                        setToolsMenuOpen(false);
                      }}
                      className={`px-1.5 py-0.5 rounded text-[10px] cursor-pointer ${
                        locale === l.code
                          ? "bg-red-600 text-white font-bold"
                          : "bg-zinc-900 text-zinc-400 hover:text-white"
                      }`}
                    >
                      {l.short}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Alerts Bell */}
          <button
            type="button"
            onClick={toggleHUDDrawer}
            className="relative p-1 rounded hover:bg-zinc-900 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            title="Alerts Center"
            aria-label="Alerts Center"
          >
            <span>🔔</span>
            {unreadAlertsCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-red-600 ring-1 ring-black" />
            )}
          </button>

          {/* Compact User Account Badge */}
          <button
            type="button"
            onClick={() => setAccountModalOpen(true)}
            className="px-2 py-0.5 rounded bg-zinc-950 hover:bg-zinc-900 border border-amber-500/40 text-[10px] font-mono text-amber-200 transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Account & Plan"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span className="font-bold text-amber-300">FURKAN</span>
            <span className="text-zinc-600 hidden sm:inline">|</span>
            <span className="text-white font-semibold hidden sm:inline">
              {userTier === "institutional" ? "INST" : "PRO"}
            </span>
          </button>
        </div>
      </header>

      {/* Optional Proactive AI Suggestion Strip */}
      {showProactiveStrip && (
        <div className="absolute top-10 left-4 right-4 z-50 bg-[#080a0f] border border-amber-500/40 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs shadow-2xl">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="px-1.5 py-0.5 rounded bg-red-600/20 text-red-200 border border-red-500/40 font-mono text-[10px] font-bold shrink-0">
              {currentBrain.icon} {currentBrain.shortLabel}
            </span>
            <span className="text-zinc-200 text-[11px] truncate max-w-xl">
              {lastChoreographyPlan?.summaryResponse ||
                `Active: ${activeSymbol}. Run split view with "+" (e.g. ${activeSymbol} GP + FA).`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {suggestions.slice(0, 3).map((sug) => (
              <button
                key={sug.id}
                type="button"
                onClick={() => executeOmniCommand(sug.shortcutCode)}
                className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 hover:border-amber-500/50 text-[10px] font-mono transition-colors flex items-center gap-1 cursor-pointer"
                title={sug.expectedAlphaNote}
              >
                <span className="truncate max-w-[180px]">{sug.label}</span>
                <span className="text-amber-300 font-bold">[{sug.shortcutCode}]</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowProactiveStrip(false)}
              className="text-zinc-400 hover:text-white px-1.5 py-0.5 rounded bg-zinc-900 text-xs font-mono cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <ModuleLauncher open={launcherOpen} onClose={() => setLauncherOpen(false)} />
      <AccountAuthModal open={accountModalOpen} onClose={() => setAccountModalOpen(false)} />
    </>
  );
}
