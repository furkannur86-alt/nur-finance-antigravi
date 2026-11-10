"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import EagleCrest from "@/components/ui/EagleCrest";
import { cyberSound } from "@/lib/audio/sound-synth";

interface ShortcutGroup {
  category: string;
  items: { code?: string; key: string; description: string }[];
}

const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    category: "Bloomberg Function Codes (CLI / Palette)",
    items: [
      { code: "QUOTE", key: "QUOTE <SYM>", description: "Launch L2 DOM Order Depth Ladder & Transmit Ticket" },
      { code: "GP", key: "GP / GPO", description: "Open Institutional Candlestick Chart with VWAP/RSI" },
      { code: "FA", key: "FA <SYM>", description: "Company Financial Analysis & SEC EDGAR XBRL Filings" },
      { code: "OVME", key: "OVME", description: "Options Volatility Surface, Greeks & Dealer GEX" },
      { code: "PORT", key: "PORT", description: "Portfolio Analytics, Attribution & Kelly Sizing" },
      { code: "RISK", key: "RISK / MARS", description: "10-Factor Macro Risk Radar & Emergency Kill Switch" },
      { code: "BT", key: "BT", description: "1990–2026 Strategy Backtest & 10,000-Path Monte Carlo" },
      { code: "WEIT", key: "WEIT", description: "World Equity Indices & 70+ Global Market Heatmaps" },
      { code: "ECO", key: "ECO", description: "FRED Macroeconomic Data Series & Central Bank Rates" },
      { code: "NEWS", key: "TOP / NEWS", description: "Real-time EODHD & MarketAux News Headlines" },
      { code: "GEO", key: "F5 / GEO <GO>", description: "NUR Earth 3D — Küresel Çatışma, Nükleer Tesisler (IAEA) & Boğazlar Petrol Radarı (Açılış Ekranı)" },
      { code: "SWARM", key: "SWARM", description: "Autonomous AI Swarm Telemetry, Task Queue & Subagents" },
      { code: "HELP", key: "HELP", description: "Display System Documentation & Regulatory Constitution" },
    ],
  },
  {
    category: "Global Navigation & Workspace Shortcuts",
    items: [
      { key: "Ctrl + K / ⌘K", description: "Open Global Command Palette / Bloomberg Code Dispatcher" },
      { key: "Ctrl + 1..9", description: "Direct Jump to Active Panel View (1: Editor, 2: Dash, 3: Port, 4: Chart...)" },
      { key: "Ctrl + B", description: "Toggle Left Navigation Sidebar" },
      { key: "Ctrl + H", description: "Toggle Risk HUD Audio Drawer" },
      { key: "Ctrl + Enter", description: "Execute Active Python / TypeScript Quant File in Monaco Editor" },
      { key: "Shift + ?", description: "Toggle This Bloomberg Function & Keyboard Overlay" },
      { key: "Esc", description: "Close Active Modal / Floating Window / Command Palette" },
    ],
  },
  {
    category: "Execution & Pre-Trade Risk Protocols",
    items: [
      { key: "Alt + B", description: "Pre-load BUY Ticket at Ask Price" },
      { key: "Alt + S", description: "Pre-load SELL Ticket at Bid Price" },
      { key: "Shift + Esc", description: "Trigger Portfolio Emergency Kill Switch (Flatten All Open Positions)" },
      { key: "$100k Guard", description: "Pre-trade risk filter rejects orders > $100,000 without manual override" },
    ],
  },
];

export default function KeyboardShortcutsModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<number>(0);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;

      if (e.key === "?" || (e.shiftKey && e.key === "/")) {
        e.preventDefault();
        cyberSound.playClick();
        setIsOpen((prev) => !prev);
      } else if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  if (!isOpen) {
    return (
      <button
        onClick={() => {
          cyberSound.playClick();
          setIsOpen(true);
        }}
        title="Keyboard Shortcuts & Bloomberg Function Codes (Press ?)"
        aria-label="Open Keyboard Shortcuts Guide"
        className="fixed bottom-2 left-2 z-40 flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono rounded-full bg-[#0a0e17]/90 hover:bg-cyan-950/80 text-cyan-400 border border-cyan-500/30 backdrop-blur-md shadow-lg transition-all hover:scale-105"
      >
        <span>⌨️</span>
        <span className="hidden sm:inline">Shortcuts &amp; Bloomberg Codes (Press ?)</span>
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150"
    >
      <div className="bg-[#090f1a] border border-cyan-500/40 rounded-2xl max-w-3xl w-full p-6 text-slate-200 shadow-2xl space-y-4 max-h-[90vh] overflow-hidden flex flex-col font-sans">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <EagleCrest size={32} animate={false} />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white font-mono">
                  KEYBOARD SHORTCUTS &amp; BLOOMBERG CODES
                </h3>
                <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-bold">
                  NUR-CLI
                </span>
              </div>
              <p className="text-[10px] font-mono text-slate-400">
                Institutional hotkeys and sovereign Bloomberg Terminal emulation codes
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 font-mono text-sm"
          >
            ✕
          </button>
        </div>

        {/* Tab navigation */}
        <div className="flex gap-2 border-b border-white/5 pb-2 shrink-0 overflow-x-auto text-xs font-mono">
          {SHORTCUT_GROUPS.map((group, idx) => (
            <button
              key={group.category}
              onClick={() => {
                cyberSound.playClick();
                setActiveTab(idx);
              }}
              className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${
                activeTab === idx
                  ? "bg-cyan-500 text-black font-bold shadow-md"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {group.category}
            </button>
          ))}
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 text-xs">
          {SHORTCUT_GROUPS[activeTab].items.map((item, i) => (
            <div
              key={i}
              className="p-3 rounded-xl border border-white/5 bg-[#0d1627]/60 flex items-center justify-between gap-4 hover:border-cyan-500/30 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                {item.code && (
                  <span className="px-2 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono font-bold text-[11px] shrink-0">
                    {item.code}
                  </span>
                )}
                <span className="text-slate-300 font-sans text-xs leading-relaxed">
                  {item.description}
                </span>
              </div>

              <kbd className="px-2.5 py-1 rounded bg-black/60 border border-white/10 text-cyan-300 font-mono text-[11px] font-bold shrink-0 shadow-inner">
                {item.key}
              </kbd>
            </div>
          ))}
        </div>

        {/* Footer info */}
        <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-400 shrink-0">
          <span>Tip: Press <kbd className="px-1.5 py-0.5 rounded bg-black/40 border border-white/10 text-cyan-300">Ctrl+K</kbd> anywhere to execute commands.</span>
          <button
            onClick={() => setIsOpen(false)}
            className="px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold transition-all"
          >
            Got It (Esc)
          </button>
        </div>
      </div>
    </div>
  );
}
