"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import { PanelView } from "@/types";

interface Command {
  id: string;
  label: string;
  shortcut?: string;
  group: string;
  action: () => void;
}

const views: { id: PanelView; label: string; num?: number; group: string }[] = [
  { id: "editor", label: "Editor", num: 1, group: "Core" },
  { id: "dashboard", label: "Dashboard", num: 2, group: "Core" },
  { id: "portfolio", label: "Portfolio", num: 3, group: "Core" },
  { id: "charts", label: "Charts", num: 4, group: "Core" },

  { id: "global-markets", label: "Global Markets", num: 5, group: "Markets" },
  { id: "economic-data", label: "Economic Data", num: 6, group: "Markets" },
  { id: "fundamentals", label: "Company Fundamentals", num: 7, group: "Markets" },
  { id: "screener", label: "Stock Screener", num: 8, group: "Markets" },
  { id: "news-feed", label: "Live News Feed", num: 9, group: "Markets" },
  { id: "options", label: "Options & Derivatives", group: "Markets" },

  { id: "oms-ems", label: "OMS/EMS Trading", group: "Trading" },
  { id: "backtest", label: "Backtesting Engine", group: "Trading" },

  { id: "quant-copilot", label: "AI Quant Copilot", group: "Analysis" },
  { id: "macro-risk", label: "Macro Risk & Scenarios", group: "Analysis" },
  { id: "geopolitics", label: "Geopolitics", group: "Analysis" },
  { id: "ai-tools", label: "AI Analysis Tools", group: "Analysis" },
  { id: "data-ingest", label: "Data Ingestion", group: "Analysis" },

  { id: "terminal", label: "NUR Terminal", group: "NFS" },
  { id: "news", label: "Market Briefs", group: "NFS" },
  { id: "alerts", label: "Risk Alerts", group: "NFS" },
  { id: "research", label: "Research", group: "NFS" },
  { id: "pricing", label: "Plans & Pricing", group: "NFS" },
];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { setActiveView, toggleSidebar, runActiveFile, clearConsole, toggleHUDDrawer } = useIDEStore();

  const commands: Command[] = [
    ...views.map((v) => ({
      id: `view-${v.id}`,
      label: `Go to ${v.label}`,
      shortcut: v.num ? `Ctrl+${v.num}` : undefined,
      group: v.group,
      action: () => setActiveView(v.id),
    })),
    {
      id: "toggle-hud",
      label: "Toggle Alert Drawer",
      shortcut: "Ctrl+H",
      group: "View",
      action: () => toggleHUDDrawer(),
    },
    {
      id: "toggle-sidebar",
      label: "Toggle Sidebar",
      shortcut: "Ctrl+B",
      group: "View",
      action: toggleSidebar,
    },
    {
      id: "run-file",
      label: "Run Active File",
      shortcut: "Ctrl+Enter",
      group: "Actions",
      action: runActiveFile,
    },
    {
      id: "clear-terminal",
      label: "Clear Terminal",
      group: "Actions",
      action: clearConsole,
    },
    // Bloomberg Function Codes
    { id: "bbg-quote", label: "QUOTE — L2 DOM Order Depth & Transmit", shortcut: "QUOTE", group: "Bloomberg Codes", action: () => setActiveView("oms-ems") },
    { id: "bbg-gp", label: "GP / GPO — Graph Price & Technical Candlesticks", shortcut: "GP", group: "Bloomberg Codes", action: () => setActiveView("charts") },
    { id: "bbg-fa", label: "FA — Company Financials & SEC EDGAR XBRL", shortcut: "FA", group: "Bloomberg Codes", action: () => setActiveView("fundamentals") },
    { id: "bbg-ovme", label: "OVME — Options Volatility Surface & Greeks", shortcut: "OVME", group: "Bloomberg Codes", action: () => setActiveView("options") },
    { id: "bbg-port", label: "PORT — Portfolio Manager & Kelly Leverage", shortcut: "PORT", group: "Bloomberg Codes", action: () => setActiveView("portfolio") },
    { id: "bbg-risk", label: "RISK / MARS — 10-Factor Macro Risk & Scenarios", shortcut: "RISK", group: "Bloomberg Codes", action: () => setActiveView("macro-risk") },
    { id: "bbg-bt", label: "BT — 1990–2026 Strategy Backtesting Engine", shortcut: "BT", group: "Bloomberg Codes", action: () => setActiveView("backtest") },
    { id: "bbg-weit", label: "WEIT — World Equity Indices & Global Heatmaps", shortcut: "WEIT", group: "Bloomberg Codes", action: () => setActiveView("global-markets") },
    { id: "bbg-eco", label: "ECO — FRED Macroeconomic Calendar & Rates", shortcut: "ECO", group: "Bloomberg Codes", action: () => setActiveView("economic-data") },
    { id: "bbg-news", label: "NEWS / TOP — Real-Time Breaking Financial Wire", shortcut: "NEWS", group: "Bloomberg Codes", action: () => setActiveView("news-feed") },
    { id: "bbg-geo", label: "GEO — 3D Geopolitical Earth & ACLED Chokepoints", shortcut: "GEO", group: "Bloomberg Codes", action: () => setActiveView("geopolitics") },
    { id: "bbg-copilot", label: "COPILOT — AI Quant Natural Language Assistant", shortcut: "AI", group: "Bloomberg Codes", action: () => setActiveView("quant-copilot") },
    { id: "bbg-swarm", label: "SWARM — Autonomous Multi-Agent Telemetry & Queue", shortcut: "SWARM", group: "Bloomberg Codes", action: () => setActiveView("swarm") },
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
      setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        filtered[selectedIndex].action();
        close();
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]" onClick={close}>
      <div className="absolute inset-0 bg-black/50" />
      <div
        className="relative w-full max-w-md rounded-lg border overflow-hidden shadow-2xl"
        style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 px-3 py-2.5 border-b" style={{ borderColor: "var(--ag-border)" }}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="var(--ag-muted)">
            <circle cx="7" cy="7" r="5.5" fill="none" stroke="var(--ag-muted)" strokeWidth="1.5" />
            <line x1="11" y1="11" x2="14" y2="14" stroke="var(--ag-muted)" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
            onKeyDown={handleKey}
            placeholder="Type a command..."
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: "var(--ag-text)" }}
            spellCheck={false}
          />
          <kbd className="text-[9px] px-1.5 py-0.5 rounded border" style={{ borderColor: "var(--ag-border)", color: "var(--ag-muted)" }}>
            ESC
          </kbd>
        </div>
        <div className="max-h-64 overflow-y-auto py-1">
          {filtered.length === 0 && (
            <div className="px-3 py-4 text-center text-xs" style={{ color: "var(--ag-muted)" }}>
              No matching commands
            </div>
          )}
          {filtered.map((cmd, i) => (
            <button
              key={cmd.id}
              className="w-full flex items-center justify-between px-3 py-1.5 text-left text-xs transition-colors"
              style={{
                background: i === selectedIndex ? "rgba(0,212,170,0.1)" : "transparent",
                color: i === selectedIndex ? "var(--ag-text)" : "var(--ag-muted)",
              }}
              onMouseEnter={() => setSelectedIndex(i)}
              onClick={() => { cmd.action(); close(); }}
            >
              <span>{cmd.label}</span>
              {cmd.shortcut && (
                <kbd className="text-[9px] px-1 py-0.5 rounded" style={{ background: "rgba(255,255,255,0.05)", color: "var(--ag-muted)" }}>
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
