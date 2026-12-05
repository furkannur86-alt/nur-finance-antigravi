"use client";

import { useState, useMemo } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import { FileNode, PanelView } from "@/types";
import { cyberSound } from "@/lib/audio/sound-synth";

interface NavItem {
  id: PanelView;
  label: string;
  mnemonic: string;
  badge?: string;
}

interface NavGroup {
  id: string;
  title: string;
  items: NavItem[];
}

/**
 * BLOOMBERG-ALIGNED INSTITUTIONAL TAXONOMY (Dual-Color: Crimson Brand + Amber Function Codes)
 * Every unique NUR Finance advantage (Alpha Pulse, 3D Geo-Chokepoints, Supply Chain, Cyber Defense,
 * 4-AI Debate, Studio Broadcast) is organized into clear institutional desk workflows with mnemonics.
 */
const SIDEBAR_GROUPS: NavGroup[] = [
  {
    id: "desk",
    title: "1. MARKET DESK & LIVE",
    items: [
      { id: "dashboard", label: "Live Market Desk", mnemonic: "DASH" },
      { id: "research-matrix", label: "Research Matrix & Verifier", mnemonic: "MTX", badge: "AI" },
      { id: "dd-dossier", label: "DD Dossier & Stress Lab", mnemonic: "DD", badge: "CIT" },
      { id: "alpha-pulse", label: "Alpha Pulse (Future Desk)", mnemonic: "ALPHA", badge: "NEW" },
      { id: "global-markets", label: "World Equity & FX", mnemonic: "WEI" },
      { id: "news-feed", label: "Institutional News Wire", mnemonic: "TOP" },
      { id: "terminal", label: "NUR Command Shell", mnemonic: "CLI" },
    ],
  },
  {
    id: "equity",
    title: "2. EQUITY & SEC FILINGS",
    items: [
      { id: "charts", label: "Interactive Charts", mnemonic: "GP" },
      { id: "fundamentals", label: "Financial Analysis & SEC", mnemonic: "FA" },
      { id: "screener", label: "Equity & ETF Screener", mnemonic: "EQS" },
      { id: "company-comps", label: "Relative Valuation Comps", mnemonic: "RV" },
      { id: "dcf-calculator", label: "WACC & DCF Model", mnemonic: "DCF" },
      { id: "sector-heatmap", label: "Sector Heatmap", mnemonic: "IMAP" },
      { id: "earnings-calendar", label: "Earnings & I/B/E/S", mnemonic: "ERN" },
      { id: "earnings-transcript", label: "Transcript NLP AI", mnemonic: "TRNS" },
      { id: "insider-trading", label: "SEC Form 4 Insiders", mnemonic: "OWN" },
      { id: "congress-trading", label: "Congressional Trades", mnemonic: "POL" },
      { id: "esg-score", label: "ESG Ratings", mnemonic: "ESG" },
      { id: "style-box", label: "9-Box Equity Style", mnemonic: "BOX" },
    ],
  },
  {
    id: "macro",
    title: "3. MACRO, RATES & FX",
    items: [
      { id: "economic-data", label: "Economic Calendar (FRED)", mnemonic: "ECO" },
      { id: "yield-curve", label: "Sovereign Yield Curves", mnemonic: "YCRV" },
      { id: "currency-matrix", label: "Cross-FX Matrix", mnemonic: "FXIP" },
      { id: "macro-risk", label: "Systemic Macro Risk", mnemonic: "RISK" },
      { id: "sovereign-desk", label: "7 Regional Desks", mnemonic: "DESK" },
      { id: "briefing", label: "Neural Audio Briefing", mnemonic: "BRF" },
      { id: "research", label: "Macro Research Papers", mnemonic: "RES" },
    ],
  },
  {
    id: "quant",
    title: "4. DERIVATIVES & QUANT",
    items: [
      { id: "options", label: "Options Chains & Greeks", mnemonic: "OVME" },
      { id: "volatility-surface", label: "3D Volatility Surface", mnemonic: "OVDV" },
      { id: "portfolio", label: "Portfolio P&L", mnemonic: "PORT" },
      { id: "portfolio-attribution", label: "Attribution & VaR", mnemonic: "ATTR" },
      { id: "correlation-matrix", label: "Cross-Asset Correlation", mnemonic: "CORR" },
      { id: "backtest", label: "Backtest Studio", mnemonic: "BT" },
      { id: "backtest-results", label: "Deep Backtest Stats", mnemonic: "STAT" },
      { id: "chart-replay", label: "Tick Chart Replay", mnemonic: "RPLY" },
      { id: "sovereign-v6", label: "IASAM Regime & CVaR", mnemonic: "CVAR" },
      { id: "ai-tools", label: "ML & Quant Models", mnemonic: "ML" },
      { id: "editor", label: "Quant IDE (Monaco)", mnemonic: "IDE" },
    ],
  },
  {
    id: "geo",
    title: "5. GEO, SUPPLY & CYBER",
    items: [
      { id: "geopolitics", label: "NUR Earth 3D Chokepoints", mnemonic: "GEO", badge: "3D" },
      { id: "supply-chain", label: "4-Tier Supply Chain", mnemonic: "SPLC" },
      { id: "forensic-quant", label: "Forensic M-Score & Replay", mnemonic: "FORN" },
      { id: "sovereign-verticals", label: "10x Verticals & Satellite", mnemonic: "VERT" },
      { id: "cyber-radar", label: "Cyber Risk Radar", mnemonic: "CYB" },
      { id: "fcds-command", label: "NUR-FCDS Cyber Defense", mnemonic: "FCDS" },
      { id: "nuclear-radar", label: "Nuclear & Seismic Risk", mnemonic: "NUKE" },
    ],
  },
  {
    id: "execution",
    title: "6. EXECUTION & AI DESK",
    items: [
      { id: "oms-ems", label: "Order Prep (OPS Sandbox)", mnemonic: "EMSX" },
      { id: "ai-debate", label: "4-AI Debate Council", mnemonic: "DEB" },
      { id: "quant-copilot", label: "AI Quant Copilot", mnemonic: "COP" },
      { id: "gen-ui", label: "Generative UI Studio", mnemonic: "GEN" },
      { id: "swarm", label: "Autonomous AI Swarm", mnemonic: "SWM" },
      { id: "graphify", label: "Graphify Knowledge Map", mnemonic: "AST" },
      { id: "data-ingest", label: "Data Pipelines", mnemonic: "ING" },
      { id: "alerts", label: "Risk Alerts HUD", mnemonic: "ALRT" },
    ],
  },
  {
    id: "media",
    title: "7. BROADCAST & PLANS",
    items: [
      { id: "warroom-gainers", label: "Gainers Impact Desk", mnemonic: "GAIN" },
      { id: "warroom-losers", label: "Losers Impact Desk", mnemonic: "LOSE" },
      { id: "warroom-editorial", label: "Editorial Broadcast", mnemonic: "EDIT" },
      { id: "media-production", label: "5-PIP Studio Pipeline", mnemonic: "PIP" },
      { id: "social-distribution", label: "Social Distribution (28Ch)", mnemonic: "SOC" },
      { id: "media-library", label: "Media Master Library", mnemonic: "LIB" },
      { id: "news", label: "Curated Market Briefs", mnemonic: "NEWS" },
      { id: "social-sentiment", label: "MarketPsych Sentiment", mnemonic: "SENT" },
      { id: "pricing", label: "Open Self-Serve Plans", mnemonic: "PLAN" },
    ],
  },
];

function FileIcon({ type, name }: { type: string; name: string }) {
  if (type === "folder") {
    return (
      <svg width="12" height="12" viewBox="0 0 16 16" fill="#f59e0b" className="flex-shrink-0">
        <path d="M1 3h5l2 2h7v9H1V3z" />
      </svg>
    );
  }
  const ext = name.split(".").pop();
  const color =
    ext === "py" ? "#38bdf8"
    : ext === "json" ? "#f59e0b"
    : ext === "md" ? "#ef4444"
    : "#64748b";
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill={color} className="flex-shrink-0">
      <path d="M3 1h7l4 4v10H3V1z" />
      <path d="M10 1v4h4" fill="none" stroke={color} strokeWidth="0.5" />
    </svg>
  );
}

function TreeNode({ node, depth = 0 }: { node: FileNode; depth?: number }) {
  const [open, setOpen] = useState(true);
  const { openFile } = useIDEStore();

  const handleClick = () => {
    if (node.type === "folder") setOpen(!open);
    else openFile(node);
  };

  return (
    <div>
      <button
        onClick={handleClick}
        className="w-full flex items-center gap-1.5 py-1 px-2 text-left text-[11px] hover:bg-white/[0.04] rounded transition-colors cursor-pointer"
        style={{ paddingLeft: `${depth * 12 + 8}px`, color: "var(--ag-muted)" }}
      >
        {node.type === "folder" && (
          <span className="text-[9px] w-2.5 text-center">{open ? "▾" : "▸"}</span>
        )}
        <FileIcon type={node.type} name={node.name} />
        <span className="truncate font-mono">{node.name}</span>
      </button>
      {node.type === "folder" && open && node.children?.map((child) => (
        <TreeNode key={child.path} node={child} depth={depth + 1} />
      ))}
    </div>
  );
}

export default function Sidebar() {
  const { files, activeView, setActiveView } = useIDEStore();
  const [search, setSearch] = useState("");
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    desk: true,
    equity: true,
    macro: false,
    quant: false,
    geo: true,
    execution: false,
    media: false,
    files: false,
  });

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredGroups = useMemo(() => {
    if (!search.trim()) return SIDEBAR_GROUPS;
    const q = search.toLowerCase();
    return SIDEBAR_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q) ||
          item.mnemonic.toLowerCase().includes(q)
      ),
    })).filter((g) => g.items.length > 0);
  }, [search]);

  return (
    <div
      className="flex flex-col h-full overflow-hidden shrink-0 select-none"
      style={{
        width: 242,
        background: "var(--ag-surface)",
        borderRight: "1px solid var(--ag-border)",
      }}
    >
      {/* Quick Search by Panel Name or Mnemonic (GP, FA, ALPHA, GEO...) */}
      <div className="px-2 py-2 border-b" style={{ borderColor: "var(--ag-border)", background: "var(--ag-bg)" }}>
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter function or code (GP, ALPHA)…"
            className="w-full rounded px-2 py-1 text-[10px] font-mono outline-none border transition-colors"
            style={{
              background: "var(--ag-surface)",
              borderColor: "var(--ag-border)",
              color: "var(--ag-text)",
            }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-1.5 top-1 text-[10px] hover:text-white cursor-pointer"
              style={{ color: "var(--ag-muted)" }}
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Institutional Desk Taxonomy Accordion */}
      <div className="flex-1 overflow-y-auto px-1.5 py-1.5 space-y-1 text-xs">
        {filteredGroups.map((group) => {
          const isOpen = search ? true : openGroups[group.id];
          return (
            <div
              key={group.id}
              className="rounded border overflow-hidden"
              style={{ borderColor: "var(--ag-border)", background: "var(--ag-bg)" }}
            >
              <button
                onClick={() => toggleGroup(group.id)}
                className="w-full flex items-center justify-between px-2 py-1.5 text-left text-[10px] font-mono font-bold tracking-wider uppercase hover:bg-white/[0.03] transition cursor-pointer"
                style={{ color: "var(--ag-muted)" }}
              >
                <span className="truncate">{group.title}</span>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[8px] px-1 rounded" style={{ background: "var(--ag-surface2)", color: "var(--ag-muted)" }}>
                    {group.items.length}
                  </span>
                  <span className="text-[9px]">{isOpen ? "▾" : "▸"}</span>
                </div>
              </button>

              {isOpen && (
                <div className="py-0.5 space-y-0.5 border-t" style={{ borderColor: "var(--ag-border)" }}>
                  {group.items.map((item) => {
                    const isActive = activeView === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          cyberSound.playClick();
                          setActiveView(item.id);
                        }}
                        className="w-full flex items-center justify-between gap-1.5 px-2 py-1 text-left text-[11px] transition-colors cursor-pointer"
                        style={{
                          background: isActive ? "var(--ag-brand-soft)" : "transparent",
                          color: isActive ? "#ffffff" : "#cbd5e1",
                          borderLeft: isActive ? "2px solid var(--ag-brand)" : "2px solid transparent",
                          fontWeight: isActive ? 700 : 400,
                        }}
                      >
                        <span className="truncate">{item.label}</span>
                        <span className="flex items-center gap-1 shrink-0">
                          {item.badge && (
                            <span
                              className="text-[8px] font-mono font-bold px-1 rounded"
                              style={{ background: "var(--ag-brand)", color: "#ffffff" }}
                            >
                              {item.badge}
                            </span>
                          )}
                          <span
                            className="text-[9px] font-mono font-bold px-1 rounded"
                            style={{
                              background: isActive ? "rgba(245,158,11,0.22)" : "var(--ag-surface2)",
                              color: "var(--ag-accent)",
                            }}
                          >
                            {item.mnemonic}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* 8th Group: Quant IDE Workspace Files */}
        <div
          className="rounded border overflow-hidden"
          style={{ borderColor: "var(--ag-border)", background: "var(--ag-bg)" }}
        >
          <button
            onClick={() => toggleGroup("files")}
            className="w-full flex items-center justify-between px-2 py-1.5 text-left text-[10px] font-mono font-bold tracking-wider uppercase hover:bg-white/[0.03] transition cursor-pointer"
            style={{ color: "var(--ag-muted)" }}
          >
            <span className="truncate">8. WORKSPACE FILES</span>
            <div className="flex items-center gap-1">
              <span className="text-[8px] px-1 rounded" style={{ background: "var(--ag-surface2)", color: "var(--ag-muted)" }}>
                {files.length}
              </span>
              <span className="text-[9px]">{openGroups.files ? "▾" : "▸"}</span>
            </div>
          </button>
          {openGroups.files && (
            <div className="py-1 border-t" style={{ borderColor: "var(--ag-border)" }}>
              {files.map((node) => (
                <TreeNode key={node.path} node={node} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Institutional Brand Footer */}
      <div
        className="px-3 py-1.5 shrink-0 flex items-center justify-between border-t"
        style={{ borderColor: "var(--ag-border)", background: "var(--ag-bg)" }}
      >
        <div className="text-[8px] font-mono tracking-wider" style={{ color: "var(--ag-muted)" }}>
          NUR <span className="text-[#ef4444] font-bold">FINANCE</span> © 2026
        </div>
        <div className="text-[8px] font-mono flex items-center gap-1" style={{ color: "var(--ag-accent)" }}>
          <span className="w-1.5 h-1.5 rounded-full bg-[#dc2626]" />
          LIVE TERMINAL
        </div>
      </div>
    </div>
  );
}
