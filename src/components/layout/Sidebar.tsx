"use client";

import { useState, useMemo } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import { FileNode, PanelView } from "@/types";
import { cyberSound } from "@/lib/audio/sound-synth";

interface NavItem {
  id: PanelView;
  label: string;
  icon: string;
  badge?: string;
  badgeColor?: string;
}

interface NavGroup {
  id: string;
  title: string;
  icon: string;
  items: NavItem[];
}

const SIDEBAR_GROUPS: NavGroup[] = [
  {
    id: "doctoral",
    title: "1. DOCTORAL v5.0 (AI & DEF)",
    icon: "🌐",
    items: [
      { id: "geopolitics", label: "NUR Earth 3D (GEO)", icon: "🌍", badge: "HOT", badgeColor: "bg-cyan-500/20 text-cyan-300" },
      { id: "sovereign-verticals", label: "Sovereign Verticals (10x)", icon: "🛰️", badge: "NEW", badgeColor: "bg-emerald-500/20 text-emerald-300" },
      { id: "fcds-command", label: "NUR-FCDS Cyber Defense", icon: "🔐", badge: "5 MOD", badgeColor: "bg-rose-500/20 text-rose-300" },
      { id: "cyber-radar", label: "Cyber Radar (CYBER)", icon: "🛡️" },
      { id: "nuclear-radar", label: "Nuclear & DEFCON", icon: "☢️" },
      { id: "ai-debate", label: "4-AI Council Debate", icon: "⚖️" },
      { id: "gen-ui", label: "Generative UI (GEN)", icon: "🧬" },
      { id: "forensic-quant", label: "Forensic SPLC & Replay", icon: "🕵️" },
      { id: "swarm", label: "Autonomous Swarm", icon: "🧠" },
      { id: "sovereign-v6", label: "Sovereign v6.5 CVaR", icon: "👑" },
      { id: "graphify", label: "Graphify AST Map", icon: "🕸️" },
    ],
  },
  {
    id: "core",
    title: "2. CORE TERMINAL",
    icon: "📊",
    items: [
      { id: "dashboard", label: "Live Dashboard", icon: "📊" },
      { id: "alpha-pulse", label: "Alpha Pulse (Future Desk)", icon: "⚡", badge: "LIVE $0", badgeColor: "bg-emerald-500/20 text-emerald-300" },
      { id: "portfolio", label: "Portfolio P&L", icon: "💼" },
      { id: "charts", label: "Interactive Charts", icon: "📈" },
      { id: "backtest", label: "Backtest Studio", icon: "⏪" },
      { id: "editor", label: "Quant IDE (Monaco)", icon: "🧑‍💻" },
    ],
  },
  {
    id: "markets",
    title: "3. MARKETS & MACRO",
    icon: "🏦",
    items: [
      { id: "global-markets", label: "Global Markets & FX", icon: "🌐" },
      { id: "economic-data", label: "Macro Data (FRED)", icon: "🏛️" },
      { id: "fundamentals", label: "Company Fundamentals", icon: "📋" },
      { id: "screener", label: "Equities Screener", icon: "🔍" },
      { id: "news-feed", label: "Live Market Wire", icon: "📡" },
      { id: "options", label: "Options & Greeks", icon: "⚙️" },
      { id: "sovereign-desk", label: "7 Sovereign Desks", icon: "🏛️" },
      { id: "briefing", label: "Neural Audio Brief", icon: "🎙️" },
    ],
  },
  {
    id: "quant",
    title: "4. QUANT & ANALYSIS",
    icon: "🧮",
    items: [
      { id: "portfolio-attribution", label: "PORT Attribution & VaR", icon: "📊", badge: "PRO", badgeColor: "bg-emerald-500/20 text-emerald-300" },
      { id: "supply-chain", label: "SPLC Supply Chain", icon: "🔗" },
      { id: "yield-curve", label: "Sovereign Yield Curve", icon: "📉" },
      { id: "sector-heatmap", label: "Sector Heatmap (IMAP)", icon: "🗺️" },
      { id: "correlation-matrix", label: "Cross-Asset Matrix", icon: "🔢" },
      { id: "volatility-surface", label: "3D Volatility Surface", icon: "📐" },
      { id: "dcf-calculator", label: "DCF Valuation Model", icon: "🧮" },
      { id: "earnings-calendar", label: "Earnings Calendar", icon: "📅" },
      { id: "congress-trading", label: "Congress Trading", icon: "🏛️" },
      { id: "insider-trading", label: "SEC Form 4 Insiders", icon: "👁️" },
      { id: "esg-score", label: "ESG Transparency", icon: "🌱" },
      { id: "currency-matrix", label: "Cross-FX Rates", icon: "💱" },
      { id: "social-sentiment", label: "Social Sentiment", icon: "💬" },
      { id: "earnings-transcript", label: "Transcript NLP AI", icon: "🎙️" },
      { id: "chart-replay", label: "Tick Chart Replay", icon: "⏯️" },
      { id: "company-comps", label: "Company Comps", icon: "📋" },
      { id: "style-box", label: "Style Box Grid", icon: "📦" },
      { id: "backtest-results", label: "Deep Backtest Stats", icon: "🧪" },
    ],
  },
  {
    id: "trading",
    title: "5. TRADING & EXECUTION",
    icon: "⚡",
    items: [
      { id: "oms-ems", label: "OPS / Paper Sandbox", icon: "⚡", badge: "LIVE", badgeColor: "bg-amber-500/20 text-amber-300" },
      { id: "quant-copilot", label: "Quant Copilot AI", icon: "🤖" },
      { id: "macro-risk", label: "Systemic Macro Risk", icon: "⚠️" },
      { id: "ai-tools", label: "ML & Math Models", icon: "🧮" },
      { id: "data-ingest", label: "Data Pipelines", icon: "📥" },
    ],
  },
  {
    id: "warroom",
    title: "6. WAR ROOM & MEDIA",
    icon: "🎬",
    items: [
      { id: "warroom-gainers", label: "Gainers Impact Desk", icon: "🟢" },
      { id: "warroom-losers", label: "Losers Impact Desk", icon: "🔴" },
      { id: "warroom-editorial", label: "Editorial Broadcast", icon: "📡" },
      { id: "media-production", label: "5-PIP Studio Pipeline", icon: "🎙️", badge: "TV", badgeColor: "bg-rose-500/20 text-rose-300" },
      { id: "social-distribution", label: "YouTube · TikTok · Social", icon: "📡", badge: "28 CH", badgeColor: "bg-fuchsia-500/20 text-fuchsia-300" },
      { id: "media-library", label: "Media Master Library", icon: "🎬", badge: "6 VID", badgeColor: "bg-rose-500/20 text-rose-300" },
    ],
  },
  {
    id: "nfs",
    title: "7. NFS & PLANS",
    icon: "💎",
    items: [
      { id: "terminal", label: "NUR Terminal CLI", icon: "💻" },
      { id: "news", label: "Market Briefs", icon: "📰" },
      { id: "alerts", label: "Risk Alerts HUD", icon: "🔔" },
      { id: "research", label: "Macro Research", icon: "🔬" },
      { id: "pricing", label: "Plans & Pricing (B/R)", icon: "💎", badge: "B/R", badgeColor: "bg-purple-500/20 text-purple-300" },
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
    ext === "py" ? "#60a5fa"
    : ext === "json" ? "#f59e0b"
    : ext === "md" ? "#a78bfa"
    : "rgba(78,98,128,0.8)";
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
        className="flex items-center gap-1.5 w-full text-left text-[11px] py-[3px] px-2 rounded transition-colors"
        style={{
          paddingLeft: `${depth * 10 + 6}px`,
          color: "var(--ag-text)",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(0,212,170,0.05)")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
      >
        {node.type === "folder" && (
          <svg
            width="6" height="6" viewBox="0 0 8 8" fill="rgba(78,98,128,0.7)"
            className={`transition-transform flex-shrink-0 ${open ? "rotate-90" : ""}`}
          >
            <path d="M2 0 L6 4 L2 8 Z" />
          </svg>
        )}
        <FileIcon type={node.type} name={node.name} />
        <span className="truncate font-mono text-[10px]" style={{ color: node.type === "folder" ? "#94a3b8" : "#8fa3bc" }}>
          {node.name}
        </span>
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
    doctoral: true,
    core: true,
    quant: false,
    markets: false,
    trading: false,
    warroom: false,
    nfs: false,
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
        (item) => item.label.toLowerCase().includes(q) || item.id.toLowerCase().includes(q)
      ),
    })).filter((g) => g.items.length > 0);
  }, [search]);

  return (
    <div
      className="flex flex-col h-full overflow-hidden shrink-0 select-none"
      style={{
        width: 240,
        background: "linear-gradient(180deg, #070d1b 0%, #05091500 100%), #060c18",
        borderRight: "1px solid rgba(0,212,170,0.12)",
        boxShadow: "inset -4px 0 16px rgba(0,0,0,0.4)",
      }}
    >
      {/* Pinned NUR Earth 3D Radar Card */}
      <div className="p-2 border-b border-cyan-500/20 bg-gradient-to-b from-cyan-950/40 to-transparent">
        <button
          onClick={() => {
            cyberSound.playClick();
            setActiveView("geopolitics");
          }}
          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg border text-left transition-all group shadow-sm ${
            activeView === "geopolitics"
              ? "bg-gradient-to-r from-cyan-900/50 to-blue-900/50 border-cyan-400 text-cyan-200 shadow-[0_0_12px_rgba(6,182,212,0.3)]"
              : "bg-slate-900/80 hover:bg-slate-800/90 border-cyan-500/30 hover:border-cyan-400 text-slate-300"
          }`}
          title="NUR Earth 3D — Live Global Conflict, Nuclear & Chokepoint Radar (GEO • F5)"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-base group-hover:scale-110 transition-transform flex-shrink-0">🌍</span>
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] font-bold text-cyan-300 font-mono flex items-center gap-1.5 truncate">
                NUR EARTH 3D
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping flex-shrink-0" />
              </span>
              <span className="text-[9px] text-slate-400 truncate">Conflicts, Nuclear, Energy</span>
            </div>
          </div>
          <span className="text-[8px] font-mono font-bold px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex-shrink-0">
            GEO
          </span>
        </button>
      </div>

      {/* Quick Search Input */}
      <div className="px-2 py-1.5 border-b border-slate-800/60 bg-slate-950/40">
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter 8 groups..."
            className="w-full bg-slate-900/80 border border-slate-800 rounded px-2 py-1 text-[10px] text-slate-200 placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-500/50"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-1.5 top-1 text-[10px] text-slate-500 hover:text-white"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* 8 Groups Accordion Container */}
      <div className="flex-1 overflow-y-auto px-1 py-1 space-y-1 custom-scroll text-xs">
        {filteredGroups.map((group) => {
          const isOpen = search ? true : openGroups[group.id];
          return (
            <div key={group.id} className="rounded border border-slate-800/40 bg-slate-950/20 overflow-hidden">
              <button
                onClick={() => toggleGroup(group.id)}
                className="w-full flex items-center justify-between px-2 py-1.5 text-left text-[10px] font-mono font-bold tracking-wider uppercase text-slate-400 hover:text-cyan-300 hover:bg-slate-900/40 transition"
              >
                <div className="flex items-center gap-1.5 truncate">
                  <span>{group.icon}</span>
                  <span className="truncate">{group.title}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-[8px] px-1 rounded bg-slate-800/60 text-slate-400">
                    {group.items.length}
                  </span>
                  <span className="text-[9px] text-slate-500 transition-transform">
                    {isOpen ? "▾" : "▸"}
                  </span>
                </div>
              </button>

              {isOpen && (
                <div className="py-0.5 space-y-0.5">
                  {group.items.map((item) => {
                    const isActive = activeView === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          cyberSound.playClick();
                          setActiveView(item.id);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-1 text-left text-[11px] rounded transition-all ${
                          isActive
                            ? "bg-emerald-500/15 text-emerald-300 font-bold border-l-2 border-emerald-400 pl-2"
                            : "text-slate-300 hover:text-white hover:bg-slate-900/50"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 truncate">
                          <span className="text-xs">{item.icon}</span>
                          <span className="truncate">{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className={`text-[8px] font-mono px-1 py-0.2 rounded font-bold ${item.badgeColor || "bg-slate-800 text-slate-300"}`}>
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* 8th Group: File Explorer Tree */}
        <div className="rounded border border-slate-800/40 bg-slate-950/20 overflow-hidden">
          <button
            onClick={() => toggleGroup("files")}
            className="w-full flex items-center justify-between px-2 py-1.5 text-left text-[10px] font-mono font-bold tracking-wider uppercase text-slate-400 hover:text-cyan-300 hover:bg-slate-900/40 transition"
          >
            <div className="flex items-center gap-1.5 truncate">
              <span>📁</span>
              <span className="truncate">8. WORKSPACE FILES</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[8px] px-1 rounded bg-slate-800/60 text-slate-400">
                {files.length}
              </span>
              <span className="text-[9px] text-slate-500">
                {openGroups.files ? "▾" : "▸"}
              </span>
            </div>
          </button>
          {openGroups.files && (
            <div className="py-1">
              {files.map((node) => (
                <TreeNode key={node.path} node={node} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer Status */}
      <div
        className="px-3 py-1.5 shrink-0 flex items-center justify-between"
        style={{ borderTop: "1px solid rgba(0,212,170,0.08)", background: "rgba(0,0,0,0.3)" }}
      >
        <div className="text-[8px] font-mono tracking-wider text-slate-500">
          NUR FINANCE © 2026
        </div>
        <div className="text-[8px] font-mono text-emerald-400 flex items-center gap-1">
          <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
          SOVEREIGN
        </div>
      </div>
    </div>
  );
}
