"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import { PanelView } from "@/types";
import {
  CANONICAL_COMMANDS,
  NUR_AI_BRAINS,
  NurAiBrainId,
} from "@/lib/terminal/omni-engine";

interface Command {
  id: string;
  label: string;
  shortcut?: string;
  group: string;
  action: () => void;
}

const views: { id: PanelView; label: string; num?: number; group: string }[] = [
  { id: "dashboard", label: "Dashboard & Treasury", num: 1, group: "Core" },
  { id: "charts", label: "Charts (GP)", num: 2, group: "Core" },
  { id: "portfolio", label: "Portfolio & Kelly Sizer (PORT)", num: 3, group: "Core" },
  { id: "oms-ems", label: "L2 DOM & Smart Order Router (EMSX)", num: 4, group: "Core" },

  { id: "cyber-radar", label: "🛡️ Siber Savaş, BGP & Ransomware Radarı (CYBER)", num: 5, group: "Doctoral v5.0 (GTCRA & AI)" },
  { id: "nuclear-radar", label: "☢️ Nükleer, CTBTO Sismik & Uzay Havası (NUKE)", num: 6, group: "Doctoral v5.0 (GTCRA & AI)" },
  { id: "ai-debate", label: "⚖️ 4-Ajanlı Münazara Mahkemesi (DEBATE)", num: 7, group: "Doctoral v5.0 (GTCRA & AI)" },
  { id: "gen-ui", label: "🧬 Sıfırdan Ekran & Bot Sentezleyici (GEN)", num: 8, group: "Doctoral v5.0 (GTCRA & AI)" },
  { id: "forensic-quant", label: "🕵️‍♂️ Adli Muhasebe, 4-Halka Tedarik & Kriz Makinesi (FORENSIC)", num: 9, group: "Doctoral v5.0 (GTCRA & AI)" },

  { id: "global-markets", label: "Global Markets (WEI)", group: "Markets" },
  { id: "economic-data", label: "FRED & Central Banks (ECO)", group: "Markets" },
  { id: "fundamentals", label: "SEC & KAP XBRL Financials (FA)", group: "Markets" },
  { id: "screener", label: "Multi-Factor Screener (EQS)", group: "Markets" },
  { id: "options", label: "Options, Greeks & GEX (OVME)", group: "Markets" },
  { id: "backtest", label: "1990–2026 Strategy Backtester (BTST)", group: "Trading" },

  { id: "quant-copilot", label: "AI Quant Copilot (AI)", group: "Analysis" },
  { id: "macro-risk", label: "10-Factor Macro Risk & Curves (CURVE)", group: "Analysis" },
  { id: "geopolitics", label: "3D Earth & Maritime Chokepoints (CHOKE)", group: "Analysis" },
  { id: "ai-tools", label: "Quant Lab, HRP & Tatar Finans (+EV)", group: "Analysis" },
  { id: "swarm", label: "Autonomous AI Swarm Telemetry (SWARM)", group: "Analysis" },
  { id: "terminal", label: "NUR Sovereign CLI Shell (CLI)", group: "NFS" },
  { id: "editor", label: "Monaco Python/PineScript Quant IDE (IDE)", group: "NFS" },
];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const {
    setActiveView,
    toggleSidebar,
    executeOmniCommand,
    selectedBrain,
    setSelectedBrain,
    activeSymbol,
  } = useIDEStore();

  const commands: Command[] = [
    ...CANONICAL_COMMANDS.map((cmd) => ({
      id: `omni-${cmd.code}`,
      label: `${cmd.code} — ${cmd.title} (${cmd.description.slice(0, 65)}...)`,
      shortcut: cmd.fKey ? `${cmd.code} • ${cmd.fKey}` : cmd.code,
      group: `${cmd.classicOrigin} Codes (${cmd.category})`,
      action: () => executeOmniCommand(`${activeSymbol} ${cmd.code}`),
    })),
    ...views.map((v) => ({
      id: `view-${v.id}`,
      label: `Aç: ${v.label}`,
      shortcut: v.num ? `Ctrl+${v.num}` : undefined,
      group: v.group,
      action: () => setActiveView(v.id),
    })),
  ];

  const filtered = query
    ? commands.filter(
        (c) =>
          c.label.toLowerCase().includes(query.toLowerCase()) ||
          (c.shortcut && c.shortcut.toLowerCase().includes(query.toLowerCase())) ||
          c.group.toLowerCase().includes(query.toLowerCase())
      )
    : commands;

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setSelectedIndex(0);
  }, []);

  useEffect(() => {
    const numViews = views.filter((v) => v.num);

    function handleGlobalKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setOpen((o) => !o);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === "b") {
        e.preventDefault();
        toggleSidebar();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key >= "1" && e.key <= "9") {
        const target = e.target as HTMLElement;
        if (target.tagName === "TEXTAREA" || target.tagName === "INPUT") return;
        e.preventDefault();
        const idx = parseInt(e.key) - 1;
        if (idx < numViews.length) {
          setActiveView(numViews[idx].id);
        }
      }
    }

    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, [setActiveView, toggleSidebar]);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  if (!open) return null;

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, Math.max(0, filtered.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (
        query.trim() &&
        (query.includes("+") ||
          query.trim().split(/\s+/).length >= 2 ||
          filtered.length === 0)
      ) {
        executeOmniCommand(query);
        close();
      } else if (filtered[selectedIndex]) {
        filtered[selectedIndex].action();
        close();
      } else if (query.trim()) {
        executeOmniCommand(query);
        close();
      }
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh]"
      style={{ background: "rgba(0,0,0,0.68)", backdropFilter: "blur(6px)" }}
      onClick={close}
    >
      <div
        className="w-full max-w-2xl rounded-xl border shadow-2xl overflow-hidden"
        style={{ background: "var(--ag-surface)", borderColor: "rgba(0,212,170,0.4)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Brain Selector Strip */}
        <div className="px-3 py-2 bg-black/50 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] font-mono text-emerald-400 font-bold">
            🧠 BEDAVA NUR AI BEYNİ ($0.00):
          </span>
          <div className="flex flex-wrap gap-1">
            {NUR_AI_BRAINS.map((b) => (
              <button
                key={b.id}
                onClick={() => setSelectedBrain(b.id as NurAiBrainId)}
                className={`px-2 py-0.5 rounded text-[10px] font-mono transition-all border ${
                  selectedBrain === b.id
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50 font-bold"
                    : "bg-white/5 text-slate-400 border-white/10 hover:text-white"
                }`}
              >
                {b.icon} {b.shortLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div
          className="flex items-center px-3 border-b"
          style={{ borderColor: "var(--ag-border)" }}
        >
          <span className="text-emerald-400 mr-2 font-mono font-bold text-sm">⌘</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKey}
            placeholder='Bloomberg/Reuters Kodu ("THYAO GP + FA", "CYBER", "NUKE", "DEBATE BTC") veya Doğal Dil Yazın...'
            className="flex-1 bg-transparent py-3 text-sm outline-none font-mono text-white placeholder-slate-500"
          />
          <kbd className="text-[10px] px-1.5 py-0.5 rounded border border-white/15 text-slate-400 font-mono">
            ESC
          </kbd>
        </div>

        {/* Direct Omni-Execution Banner when user types a query */}
        {query.trim() && (
          <button
            onClick={() => {
              executeOmniCommand(query);
              close();
            }}
            className="w-full text-left px-4 py-2.5 bg-emerald-500/15 hover:bg-emerald-500/25 border-b border-emerald-500/30 flex items-center justify-between text-xs font-mono text-emerald-300"
          >
            <span>
              ⚡ <strong>NUR AI Omni-Command Çalıştır:</strong> &ldquo;{query}&rdquo;
            </span>
            <span className="px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-bold">
              ENTER ↵
            </span>
          </button>
        )}

        {/* Results */}
        <div className="max-h-80 overflow-auto py-1">
          {filtered.map((cmd, i) => (
            <button
              key={cmd.id}
              onClick={() => {
                cmd.action();
                close();
              }}
              onMouseEnter={() => setSelectedIndex(i)}
              className="flex items-center justify-between w-full px-3 py-2 text-xs text-left transition-colors"
              style={{
                background: i === selectedIndex ? "rgba(0,212,170,0.14)" : "transparent",
                color: "var(--ag-text)",
              }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-slate-400 font-mono shrink-0">
                  {cmd.group}
                </span>
                <span className="truncate">{cmd.label}</span>
              </div>
              {cmd.shortcut && (
                <kbd className="text-[10px] px-1.5 py-0.5 rounded border border-white/15 font-mono text-emerald-300 shrink-0 ml-2">
                  {cmd.shortcut}
                </kbd>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
