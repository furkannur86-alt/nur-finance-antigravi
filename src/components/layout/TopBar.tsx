"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useIDEStore } from "@/stores/useIDEStore";
import { cyberSound } from "@/lib/audio/sound-synth";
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
import {
  CANONICAL_WORKSPACES,
  getWorkspaceForView,
  CanonicalWorkspace,
} from "./WorkspaceNavigation";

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
  const [layoutsMenuOpen, setLayoutsMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [brainMenuOpen, setBrainMenuOpen] = useState(false);
  const [symbolSwitchOpen, setSymbolSwitchOpen] = useState(false);
  const [symbolInput, setSymbolInput] = useState("");
  const [omniInput, setOmniInput] = useState("");
  const [showProactiveStrip, setShowProactiveStrip] = useState(false);
  const omniRef = useRef<HTMLInputElement>(null);
  const toolsMenuRef = useRef<HTMLDivElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);

  const SOVEREIGN_LANG_ITEMS = [
    { code: "en", label: "English", flag: "🇺🇸", short: "EN" },
    { code: "de", label: "Deutsch", flag: "🇩🇪", short: "DE" },
    { code: "tr", label: "Türkçe", flag: "🇹🇷", short: "TR" },
    { code: "es", label: "Español", flag: "🇪🇸", short: "ES" },
    { code: "ar", label: "العربية", flag: "🇸🇦", short: "AR" },
    { code: "ja", label: "日本語", flag: "🇯🇵", short: "JA" },
    { code: "zh", label: "中文", flag: "🇨🇳", short: "ZH" },
  ] as const;

  const activeLangItem =
    SOVEREIGN_LANG_ITEMS.find((l) => l.code === locale) || SOVEREIGN_LANG_ITEMS[0];

  const currentWorkspace = getWorkspaceForView(activeView);
  const currentBrain =
    NUR_AI_BRAINS.find((b) => b.id === selectedBrain) || NUR_AI_BRAINS[0];
  const unreadAlertsCount = notifications.filter((n) => !n.read).length;
  const suggestions = buildProactiveSuggestions(activeSymbol, activeView);

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (toolsMenuRef.current && !toolsMenuRef.current.contains(e.target as Node)) {
        setToolsMenuOpen(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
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
    cyberSound.playClick();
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

  const handleSwitchWorkspace = (ws: CanonicalWorkspace) => {
    cyberSound.playClick();
    const group = CANONICAL_WORKSPACES.find((g) => g.id === ws);
    if (group) {
      setActiveView(group.primaryView);
    }
  };

  return (
    <>
      <header className="h-10 px-3 bg-slate-950/95 border-b border-slate-800/80 flex items-center justify-between gap-3 text-xs select-none backdrop-blur-xl shrink-0 z-30 font-sans">
        {/* ── LEFT: DOUBLE-HEADED EAGLE BRAND CREST & COLOR LINK GROUPS ── */}
        <div className="flex items-center gap-2 shrink-0">
          <Link href="/" className="flex items-center gap-1.5 group">
            <EagleCrest size={26} className="group-hover:scale-105 transition-transform" />
            <span className="font-mono font-black tracking-wider text-white text-xs hidden sm:inline">
              NUR <span className="text-[#ef4444]">FINANCE</span>
            </span>
          </Link>

          {/* Bloomberg-Style 4-Color Panel Link Group Switcher (A/B/C/D) */}
          <div
            className="hidden md:flex items-center gap-0.5 px-1 py-0.5 rounded-md bg-slate-900/90 border border-slate-800"
            title="Color Link Groups: switch pinned multi-asset context across all panels"
          >
            {(
              [
                { id: "A", dot: "#f43f5e", label: "Group A (Red)" },
                { id: "B", dot: "#10b981", label: "Group B (Emerald)" },
                { id: "C", dot: "#f59e0b", label: "Group C (Amber)" },
                { id: "D", dot: "#38bdf8", label: "Group D (Cyan)" },
              ] as const
            ).map((g) => {
              const isSelected = linkGroup === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setLinkGroup(g.id)}
                  title={`${g.label}: ${groupSymbols[g.id]}`}
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono transition-all cursor-pointer ${
                    isSelected
                      ? "bg-slate-800 text-white font-bold ring-1 ring-white/25"
                      : "text-slate-400 hover:text-white"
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
              onClick={() => setSymbolSwitchOpen(!symbolSwitchOpen)}
              className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-900/90 border border-slate-700/80 hover:border-emerald-500/50 text-[11px] font-mono transition-all text-slate-200"
              title="Aktif Sembolü Değiştir"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-bold text-white">{activeSymbol}</span>
              <span className="text-slate-400 text-[10px]">▼</span>
            </button>

            {symbolSwitchOpen && (
              <form
                onSubmit={handleQuickSymbolSubmit}
                className="absolute top-8 left-0 z-50 bg-slate-950 border border-slate-700 rounded-lg p-2 shadow-2xl flex items-center gap-1.5 w-44"
              >
                <input
                  type="text"
                  autoFocus
                  value={symbolInput}
                  onChange={(e) => setSymbolInput(e.target.value.toUpperCase())}
                  placeholder="NVDA, THYAO..."
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-white outline-none focus:border-emerald-400"
                />
                <button
                  type="submit"
                  className="px-2 py-1 rounded bg-emerald-500 text-black font-bold text-xs font-mono"
                >
                  OK
                </button>
              </form>
            )}
          </div>
        </div>

        {/* ── CENTER: INSTITUTIONAL AMBER <GO> COMMAND BAR (BBG ⟺ LSEG) ─── */}
        <div className="flex-1 max-w-xl mx-auto relative flex items-center">
          <form onSubmit={handleOmniSubmit} className="w-full flex items-center relative">
            <span className="absolute left-2 text-[10px] font-mono font-bold text-amber-400 pointer-events-none">&gt;_</span>
            <input
              ref={omniRef}
              type="text"
              value={omniInput}
              onChange={(e) => setOmniInput(e.target.value)}
              placeholder='AAPL US Equity GP | THYAO.IS FA | ALPHA | POLY | COT | EDGAR AAPL  (/)'
              className="w-full h-7 pl-7 pr-36 rounded bg-[#05070b] border border-amber-500/35 focus:border-amber-400 focus:bg-[#090d14] text-xs font-mono text-amber-100 placeholder-slate-500 focus:outline-none transition-all shadow-inner"
            />

            {/* <GO> Submit + AI Brain Selector inside right edge of input */}
            <div className="absolute right-1 flex items-center gap-1">
              <button
                type="submit"
                className="px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-400 text-black font-mono font-black text-[10px] tracking-wider transition-colors cursor-pointer"
                title="Execute Bloomberg / Reuters / NUR Command (<GO>)"
              >
                &lt;GO&gt;
              </button>
              <button
                type="button"
                onClick={() => setBrainMenuOpen(!brainMenuOpen)}
                className="px-1.5 py-0.5 rounded text-[10px] font-mono border border-slate-700 bg-slate-950 text-slate-300 hover:text-emerald-300 flex items-center gap-1 transition"
                title="Yapay Zekâ Modelini Değiştir"
              >
                <span>{currentBrain.icon}</span>
                <span className="hidden md:inline">{currentBrain.shortLabel}</span>
              </button>

              <kbd className="hidden lg:inline text-[9px] px-1 py-0.5 rounded border border-slate-800 text-slate-500 font-mono">
                /
              </kbd>
            </div>
          </form>

          {/* Brain Selector Popover */}
          {brainMenuOpen && (
            <div className="absolute top-9 right-0 w-72 bg-slate-950 border border-slate-700 rounded-xl shadow-2xl p-2 z-50 space-y-1 font-mono">
              <div className="px-2 py-1 text-[10px] text-slate-400 border-b border-slate-800 flex justify-between">
                <span>NUR AI BEYİN MOTORU</span>
                <span className="text-emerald-400">Ücretsiz ($0.00)</span>
              </div>
              {NUR_AI_BRAINS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setSelectedBrain(b.id as NurAiBrainId);
                    setBrainMenuOpen(false);
                  }}
                  className={`w-full text-left p-1.5 rounded-lg transition-all flex items-start gap-2 ${
                    selectedBrain === b.id ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-200" : "hover:bg-slate-900 text-slate-300"
                  }`}
                >
                  <span className="text-sm mt-0.5">{b.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-white">{b.shortLabel}</span>
                      <span className="text-[9px] text-slate-400">{b.latencyLabel}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">{b.specialty}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── RIGHT: 3 CANONICAL WORKSPACES SEGMENTED SWITCHER & UTILITIES ─ */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* 3 Canonical Workspaces (Segmented Control) */}
          <div
            role="tablist"
            aria-label="Ana Çalışma Alanları"
            className="flex items-center p-0.5 rounded-lg bg-slate-900 border border-slate-800"
          >
            {CANONICAL_WORKSPACES.map((ws) => {
              const isActive = currentWorkspace === ws.id;
              return (
                <button
                  key={ws.id}
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`${ws.label} çalışma alanı`}
                  onClick={() => handleSwitchWorkspace(ws.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all flex items-center gap-1 font-mono focus-visible:ring-1 focus-visible:ring-emerald-400 focus-visible:outline-none ${
                    isActive
                      ? "bg-slate-800 text-white shadow-sm border border-slate-700/60 font-bold"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/50"
                  }`}
                  title={ws.label}
                >
                  <span className="text-xs" aria-hidden="true">{ws.icon}</span>
                  <span className="hidden xl:inline">{ws.label.split(" ")[0]}</span>
                </button>
              );
            })}
          </div>

          {/* Close Split View Button (if split is active) */}
          {secondarySplitView && (
            <button
              onClick={() => setSecondarySplitView(null)}
              className="px-2 py-1 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 focus-visible:ring-1 focus-visible:ring-amber-400 focus-visible:outline-none"
              title="Close Split View"
              aria-label="Close split view"
            >
              ✕ Single Screen
            </button>
          )}

          {/* Shareable Workspace Link & Zen Focus Mode (Beyond Bloomberg) */}
          <button
            type="button"
            onClick={async () => {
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
            }}
            className="px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-400/60 text-amber-300 text-[10px] font-mono font-bold transition flex items-center gap-1 cursor-pointer"
            title="Copy Shareable Live Workspace URL (View + Split + Symbol + Color Group)"
          >
            <span>🔗</span>
            <span className="hidden 2xl:inline">SHARE</span>
          </button>

          <button
            type="button"
            onClick={toggleFocusMode}
            className="px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-400/60 text-slate-300 hover:text-amber-300 text-[10px] font-mono font-bold transition flex items-center gap-1 cursor-pointer"
            title="Toggle Distraction-Free Zen Focus Mode (Alt+Z)"
          >
            <span>🎯</span>
            <span className="hidden 2xl:inline">FOCUS</span>
          </button>

          {/* Audio Briefing Shortcut Button */}
          <button
            onClick={() => openFloatingWindow("briefing", "🎙️ NUR Audio Briefing (7 Sovereign Desks)")}
            className="px-2 py-1 rounded-md bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/40 text-indigo-300 hover:text-white text-xs font-mono transition flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-400"
            title="Daily Audio Market Briefing (7 Sovereign Desks)"
          >
            <span>🎙️</span>
            <span className="hidden xl:inline text-[11px] font-bold">Audio Briefing</span>
          </button>

          {/* Sovereign Language Selector Pill */}
          <div className="relative" ref={langMenuRef}>
            <button
              onClick={() => setLangMenuOpen(!langMenuOpen)}
              className="px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 hover:text-white text-xs font-mono transition flex items-center gap-1 focus-visible:ring-1 focus-visible:ring-emerald-400 focus-visible:outline-none"
              title="Change Interface & Market Intelligence Language"
              aria-label="Select Language"
              aria-expanded={langMenuOpen}
            >
              <span className="text-xs">{activeLangItem.flag}</span>
              <span className="font-bold text-[11px] text-white">{activeLangItem.short}</span>
              <span className="text-slate-400 text-[9px]">▼</span>
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 top-8 w-44 bg-slate-950 border border-slate-700 rounded-xl shadow-2xl p-1 z-50 text-xs font-mono space-y-0.5">
                <div className="px-2 py-1 text-[10px] text-slate-500 border-b border-slate-800 uppercase tracking-wider">
                  SOVEREIGN LANGUAGE
                </div>
                {SOVEREIGN_LANG_ITEMS.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      setLocale(l.code);
                      setLangMenuOpen(false);
                      cyberSound?.playClick?.();
                    }}
                    className={`w-full text-left px-2 py-1.5 rounded transition-all flex items-center justify-between ${
                      locale === l.code
                        ? "bg-emerald-500/15 text-emerald-300 font-bold border border-emerald-500/30"
                        : "hover:bg-slate-900 text-slate-300 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <span>{l.flag}</span>
                      <span>{l.label}</span>
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">{l.short}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Single Consolidated Utilities Menu ("...") */}
          <div className="relative" ref={toolsMenuRef}>
            <button
              onClick={() => setToolsMenuOpen(!toolsMenuOpen)}
              className="px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-mono transition focus-visible:ring-1 focus-visible:ring-emerald-400 focus-visible:outline-none"
              title="Tools & Modules"
              aria-label="Open tools and modules menu"
              aria-expanded={toolsMenuOpen}
            >
              •••
            </button>

            {toolsMenuOpen && (
              <div className="absolute right-0 top-8 w-56 bg-slate-950 border border-slate-700 rounded-xl shadow-2xl p-1.5 z-50 text-xs font-mono space-y-0.5">
                <div className="px-2 py-1 text-[10px] text-slate-500 border-b border-slate-800">
                  TERMINAL UTILITIES
                </div>
                <button
                  onClick={() => {
                    openFloatingWindow("briefing", "🎙️ NUR Audio Briefing (7 Sovereign Desks)");
                    setToolsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-slate-900 text-slate-300 hover:text-white flex items-center justify-between"
                >
                  <span>🎙️ Audio Market Briefing</span>
                  <span className="text-[10px] text-emerald-400 font-mono">LIVE</span>
                </button>
                <button
                  onClick={() => {
                    openFloatingWindow("sovereign-desk", "🏛️ Sovereign Market Desks");
                    setToolsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-slate-900 text-slate-300 hover:text-white flex items-center justify-between"
                >
                  <span>🏛️ 7 Sovereign Market Desks</span>
                  <span className="text-[10px] text-indigo-400 font-mono">GLOBAL</span>
                </button>
                <button
                  onClick={() => {
                    toggleSov6Drawer();
                    setToolsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-slate-900 text-slate-300 hover:text-white flex items-center justify-between"
                >
                  <span>⚡ Sovereign v6 Telemetry</span>
                  <span className="text-[10px] text-slate-500">{sov6DrawerOpen ? "Active" : ""}</span>
                </button>
                <button
                  onClick={() => {
                    setShowProactiveStrip(!showProactiveStrip);
                    setToolsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-slate-900 text-slate-300 hover:text-white flex items-center justify-between"
                >
                  <span>💡 AI Proactive Guide</span>
                  <span className="text-[10px] text-slate-500">{showProactiveStrip ? "Active" : ""}</span>
                </button>
                <button
                  onClick={() => {
                    toggleTickerVisible();
                    setToolsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-slate-900 text-slate-300 hover:text-white flex items-center justify-between"
                >
                  <span>📊 Market Ticker Strip</span>
                  <span className="text-[10px] text-slate-500">{tickerVisible ? "On" : "Off"}</span>
                </button>
                <Link
                  href="/media"
                  target="_blank"
                  className="block px-2 py-1.5 rounded hover:bg-slate-900 text-slate-300 hover:text-white"
                >
                  📺 Live Media &amp; TV Studio ↗
                </Link>
                <button
                  onClick={() => {
                    setLauncherOpen(true);
                    setToolsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-slate-900 text-slate-300 hover:text-white"
                >
                  ⊞ All 48 Modules Catalog (Press `)
                </button>
              </div>
            )}
          </div>

          {/* Layout Presets Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setLayoutsMenuOpen(!layoutsMenuOpen);
                setToolsMenuOpen(false);
              }}
              className={`px-2 py-1 rounded text-xs font-mono transition flex items-center gap-1 border ${
                layoutsMenuOpen
                  ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/50"
                  : "bg-slate-900/60 hover:bg-slate-800 border-slate-700/60 text-slate-300"
              }`}
              title="Institutional Layout Presets & Workspace Memory"
            >
              <span>📐</span>
              <span className="hidden sm:inline font-bold">Layouts</span>
              <span className="text-[9px] text-slate-400">▾</span>
            </button>

            {layoutsMenuOpen && (
              <div className="absolute right-0 top-8 w-64 bg-slate-950 border border-slate-700 rounded-xl shadow-2xl p-1.5 z-50 text-xs font-mono space-y-0.5">
                <div className="px-2 py-1 text-[10px] text-slate-400 border-b border-slate-800 font-bold flex justify-between items-center">
                  <span>SOVEREIGN WORKSPACE PRESETS</span>
                  <span className="text-cyan-400 font-mono">12-COL</span>
                </div>
                <button
                  onClick={() => {
                    applyLayoutPreset("trading");
                    setLayoutsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-slate-900 text-slate-200 hover:text-white flex items-center justify-between"
                >
                  <span>📈 Trading Desk (Charts + DOM)</span>
                  <span className="text-[9px] text-emerald-400 font-mono">EXEC</span>
                </button>
                <button
                  onClick={() => {
                    applyLayoutPreset("research");
                    setLayoutsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-slate-900 text-slate-200 hover:text-white flex items-center justify-between"
                >
                  <span>🔬 Quant Research &amp; Attribution</span>
                  <span className="text-[9px] text-cyan-400 font-mono">ALPHA</span>
                </button>
                <button
                  onClick={() => {
                    applyLayoutPreset("war-room");
                    setLayoutsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-slate-900 text-slate-200 hover:text-white flex items-center justify-between"
                >
                  <span>🛡️ War Room Defense (Cyber &amp; Nuke)</span>
                  <span className="text-[9px] text-rose-400 font-mono">DEFCON</span>
                </button>
                <button
                  onClick={() => {
                    applyLayoutPreset("media-tv");
                    setLayoutsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-slate-900 text-slate-200 hover:text-white flex items-center justify-between"
                >
                  <span>📺 5-PIP Broadcast Studio</span>
                  <span className="text-[9px] text-amber-400 font-mono">MEDIA</span>
                </button>
                <button
                  onClick={() => {
                    applyLayoutPreset("dual-globe");
                    setLayoutsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-slate-900 text-slate-200 hover:text-white flex items-center justify-between"
                >
                  <span>🌐 Dual Globe Macro System</span>
                  <span className="text-[9px] text-indigo-400 font-mono">GEO</span>
                </button>
                <button
                  onClick={() => {
                    setActiveView("dashboard");
                    setLayoutsMenuOpen(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded hover:bg-slate-900 text-slate-200 hover:text-white flex items-center justify-between border-t border-slate-800 pt-1"
                >
                  <span>🗖 Reset to Triple-Column Desk</span>
                  <span className="text-[9px] text-emerald-400 font-mono">DEFAULT</span>
                </button>
              </div>
            )}
          </div>

          {/* Alerts Bell */}
          <button
            onClick={toggleHUDDrawer}
            className="relative p-1.5 rounded-md hover:bg-slate-900 text-slate-400 hover:text-white transition"
            title="Alerts Center"
          >
            <span>🔔</span>
            {unreadAlertsCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-slate-950" />
            )}
          </button>

          {/* User Account / Sovereign Tier Display */}
          <button
            onClick={() => setAccountModalOpen(true)}
            className="px-2.5 py-1 rounded-md bg-gradient-to-r from-amber-950/60 to-slate-900 hover:from-amber-900/70 border border-amber-500/40 text-[11px] font-mono text-amber-200 transition flex items-center gap-1.5 shadow-sm"
            title="Sovereign Terminal Account (Click to Manage)"
          >
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="font-extrabold text-amber-300 tracking-wider">FURKAN</span>
            <span className="text-slate-500">|</span>
            <span className="text-emerald-400 font-bold">
              {userTier === "institutional" ? "NUR Finance R" : "NUR Finance B"}
            </span>
          </button>
        </div>
      </header>

      {/* Floating Proactive AI Suggestion Card */}
      {showProactiveStrip && (
        <div className="absolute top-11 left-4 right-4 z-50 bg-slate-950/95 backdrop-blur-xl border border-emerald-500/40 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs shadow-2xl animate-in fade-in slide-in-from-top-1 duration-150">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono text-[10px] font-bold shrink-0">
              {currentBrain.icon} {currentBrain.shortLabel} GUIDE
            </span>
            <span className="text-slate-200 text-[11px] truncate max-w-xl">
              {lastChoreographyPlan?.summaryResponse ||
                `Aktif: ${activeSymbol}. Yan ekrana başka bir modül eklemek için "+" kullanın (örn: ${activeSymbol} GP + FA).`}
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
