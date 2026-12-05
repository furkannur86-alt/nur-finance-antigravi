/**
 * NUR FINANCE — UNIFIED LIVE TERMINAL COMMAND EXECUTOR
 *
 * Single source of truth for ALL terminal surfaces (NURTerminalPanel, TerminalPanel,
 * TopBar, CommandPalette). Zero hardcoded fake quotes, zero Math.random() prices.
 * Every market, quant, macro, news, AI, OMS, and health command resolves both
 * Bloomberg Yellow-Key syntax (AAPL US Equity, THYAO TI Equity, EURUSD Curncy)
 * and Reuters/LSEG RICs (AAPL.O, THYAO.IS, EUR=, .VIX, XAU=) and hits live APIs.
 */

import {
  CANONICAL_COMMANDS,
  getDualCommandReference,
  normalizeTerminalSymbol,
  parseAndChoreograph,
  type NurAiBrainId,
  type WorkspaceChoreographyPlan,
} from "@/lib/terminal/omni-engine";
import type { SimulatedOrder, SimulatedPosition } from "@/types";

export type TerminalLineType = "cmd" | "info" | "success" | "warning" | "error" | "data" | "sep";

export interface TerminalOutputLine {
  type: TerminalLineType;
  text: string;
}

export interface TerminalExecutionContext {
  activeSymbol: string;
  selectedBrain: NurAiBrainId;
  orders: SimulatedOrder[];
  positions: SimulatedPosition[];
  executeOmniCommand: (rawInput: string) => WorkspaceChoreographyPlan;
  setActiveSymbol?: (symbol: string) => void;
  fetcher?: typeof fetch;
}

export interface TerminalExecutionResult {
  lines: TerminalOutputLine[];
  clear?: boolean;
  resolvedSymbol?: string;
  choreography?: WorkspaceChoreographyPlan;
}

export interface CliCommandMeta {
  code: string;
  aliases: string[];
  category: "SYSTEM" | "MARKET" | "RATES & FX" | "EQUITY & QUANT" | "CRYPTO & NEWS" | "TRADING & AI";
  usage: string;
  desc: string;
}

export const CLI_COMMAND_CATALOG: CliCommandMeta[] = [
  { code: "HELP", aliases: ["?"], category: "SYSTEM", usage: "HELP", desc: "Show all live terminal & BBG/LSEG commands" },
  { code: "CODES", aliases: ["BBG", "REUTERS", "EIKON", "LSEG", "MAP", "CHEAT"], category: "SYSTEM", usage: "CODES", desc: "Bloomberg ⟺ Reuters/LSEG dual code cheat sheet" },
  { code: "CLEAR", aliases: ["CLS"], category: "SYSTEM", usage: "CLEAR", desc: "Clear terminal output" },
  { code: "STATUS", aliases: ["PING", "HEALTH", "NUR"], category: "SYSTEM", usage: "STATUS", desc: "Live provider health & latency probes (/api/system-health)" },
  { code: "TIME", aliases: ["CLOCK"], category: "SYSTEM", usage: "TIME", desc: "Global exchange clock (NYSE, LSE, XETRA, BIST, TSE)" },
  { code: "VER", aliases: ["VERSION"], category: "SYSTEM", usage: "VER", desc: "NUR Finance Sovereign Terminal engine version" },

  { code: "QT", aliases: ["QUOTE", "BQ", "Q"], category: "MARKET", usage: "QT <SYM|RIC>", desc: "Live quote (supports AAPL.O, THYAO TI Equity, EUR=, BTC=)" },
  { code: "WATCHLIST", aliases: ["WL", "MON"], category: "MARKET", usage: "WATCHLIST", desc: "Live multi-asset watchlist quotes" },
  { code: "MRKT", aliases: ["WEI", "INDX"], category: "MARKET", usage: "MRKT", desc: "Live global equity indices snapshot" },
  { code: "VIX", aliases: [".VIX"], category: "MARKET", usage: "VIX", desc: "Live CBOE VIX spot & volatility regime" },
  { code: "SCREEN", aliases: ["EQS", "MOVERS"], category: "MARKET", usage: "SCREEN", desc: "Live top movers screener ranked by % change" },

  { code: "CURVE", aliases: ["YCRV", "YC"], category: "RATES & FX", usage: "CURVE", desc: "Live US Treasury Yield Curve (FRED)" },
  { code: "DXY", aliases: ["FX", "FXIP"], category: "RATES & FX", usage: "DXY", desc: "Live ECB FX spot majors (EUR, GBP, JPY, TRY, CHF, CNY)" },
  { code: "ECO", aliases: ["ECON", "ECAL", "NFP"], category: "RATES & FX", usage: "ECO", desc: "Live FRED & ECB/World Bank macro dashboard" },

  { code: "FA", aliases: ["FIN", "PE", "EPS", "DES", "OV"], category: "EQUITY & QUANT", usage: "FA <SYM|RIC>", desc: "Live company fundamentals (P/E, EPS, Mkt Cap, Beta)" },
  { code: "RSI", aliases: [], category: "EQUITY & QUANT", usage: "RSI <SYM> [14]", desc: "Live RSI(n) momentum indicator & overbought/oversold zone" },
  { code: "SMA", aliases: [], category: "EQUITY & QUANT", usage: "SMA <SYM> [20]", desc: "Live Simple Moving Average indicator" },
  { code: "STATS", aliases: ["SHARPE"], category: "EQUITY & QUANT", usage: "STATS <SYM>", desc: "Live 1Y Sharpe, Max Drawdown, Volatility & Total Return" },
  { code: "BACKTEST", aliases: ["BT"], category: "EQUITY & QUANT", usage: "BACKTEST <SYM>", desc: "Live 1Y SMA crossover backtest vs Buy & Hold Alpha" },

  { code: "BTC", aliases: ["CRYPTO"], category: "CRYPTO & NEWS", usage: "BTC", desc: "Live Binance/CoinCap crypto pulse (BTC, ETH, SOL)" },
  { code: "NEWS", aliases: ["TOP"], category: "CRYPTO & NEWS", usage: "NEWS [FILTER]", desc: "Live institutional RSS news wire (Reuters, CNBC, FT, Yahoo)" },

  { code: "OMS", aliases: ["ORDERS", "POS"], category: "TRADING & AI", usage: "OMS", desc: "Live OMS working/filled orders & portfolio positions" },
  { code: "RISK", aliases: [], category: "TRADING & AI", usage: "RISK [SYM]", desc: "Live portfolio exposure or symbol 1Y risk metrics" },
  { code: "ANALYZE", aliases: ["AI"], category: "TRADING & AI", usage: "ANALYZE <SYM>", desc: "Live NUR AI technical & risk signal engine" },
  { code: "BRIEF", aliases: [], category: "TRADING & AI", usage: "BRIEF", desc: "Live market morning/closing intelligence brief" },
  { code: "POLY", aliases: ["ODDS"], category: "MARKET", usage: "POLY", desc: "Live Polymarket crowd-priced macro & geo event odds ($0)" },
  { code: "COT", aliases: ["CFTC"], category: "RATES & FX", usage: "COT", desc: "Live CFTC institutional futures positioning (Asset Mgr vs HF)" },
  { code: "TGA", aliases: ["DEBT"], category: "RATES & FX", usage: "TGA", desc: "Live US Treasury Debt to the Penny & TGA cash liquidity" },
  { code: "FIGI", aliases: ["ISIN"], category: "EQUITY & QUANT", usage: "FIGI <SYM|ISIN>", desc: "Live Bloomberg OpenFIGI v3 global instrument symbology" },
  { code: "EDGAR", aliases: ["SEC"], category: "EQUITY & QUANT", usage: "EDGAR <SYM>", desc: "Live SEC EDGAR official 10-K/10-Q/8-K/Form 4 filings" },
  { code: "DD", aliases: ["DOSSIER", "STRESS"], category: "TRADING & AI", usage: "DD <SYM|RIC>", desc: "Run citation-backed institutional DD Dossier (0-100 score + SEC + FIGI)" },
  { code: "MATRIX", aliases: ["MTX", "GRID"], category: "TRADING & AI", usage: "MATRIX <S1,S2..>", desc: "Run parallel Zero-Hallucination Verified Research Matrix" },
  { code: "MCP", aliases: [], category: "SYSTEM", usage: "MCP", desc: "Inspect live NUR Finance MCP JSON-RPC 2.0 endpoint & tool catalog" },
];

const YELLOW_KEY_TOKENS = new Set([
  "US", "TI", "TR", "GR", "GY", "LN", "FP", "JP", "HK", "CN", "SW", "SM", "IM",
  "EQUITY", "INDEX", "CURNCY", "COMDTY", "GOVT", "CORP", "MTGE", "MUNI", "PFD", "MMKT",
]);

const BIST_TICKERS = new Set([
  "THYAO", "ASELS", "GARAN", "AKBNK", "TUPRS", "KCHOL", "BIMAS", "SASA",
  "EREGL", "SISE", "SAHOL", "YKBNK", "ISCTR", "PETKM", "TCELL", "FROTO", "TOASO",
]);

const API_SYMBOL_OVERRIDES: Record<string, string> = {
  SPX: "^GSPC",
  NDX: "^IXIC",
  DJI: "^DJI",
  DAX: "^GDAXI",
  FTSE: "^FTSE",
  NKY: "^N225",
  VIX: "^VIX",
  BIST100: "XU100.IS",
  XU100: "XU100.IS",
  US10Y: "^TNX",
  EURUSD: "EURUSD=X",
  GBPUSD: "GBPUSD=X",
  USDJPY: "JPY=X",
  USDTRY: "TRY=X",
  USDCHF: "CHF=X",
  AUDUSD: "AUDUSD=X",
  USDCNY: "CNY=X",
  XAUUSD: "GC=F",
  GOLD: "GC=F",
  XAGUSD: "SI=F",
  SILVER: "SI=F",
  OIL: "CL=F",
  WTI: "CL=F",
  BRENT: "BZ=F",
  NATGAS: "NG=F",
  BTC: "BTC-USD",
  BTCUSD: "BTC-USD",
  "BTC/USD": "BTC-USD",
  ETH: "ETH-USD",
  ETHUSD: "ETH-USD",
  "ETH/USD": "ETH-USD",
  SOL: "SOL-USD",
  SOLUSD: "SOL-USD",
  "SOL/USD": "SOL-USD",
};

export interface ResolvedInstrument {
  displaySymbol: string;
  apiSymbol: string;
  dialect: "Bloomberg" | "Reuters" | "Neutral";
  remainingArgs: string[];
}

/**
 * Extracts and normalizes a Bloomberg Yellow-Key expression (e.g. `THYAO TI Equity`, `AAPL US Equity`)
 * or Reuters/LSEG RIC (e.g. `AAPL.O`, `THYAO.IS`, `EUR=`, `.VIX`, `XAU=`) from CLI arguments.
 */
export function resolveInstrumentFromArgs(
  args: string[],
  fallbackSymbol = "AAPL"
): ResolvedInstrument {
  if (args.length === 0) {
    const base = normalizeTerminalSymbol(fallbackSymbol);
    const display = base.symbol || "AAPL";
    return {
      displaySymbol: display,
      apiSymbol: toApiSymbol(display, fallbackSymbol),
      dialect: base.dialect,
      remainingArgs: [],
    };
  }

  const rawFirst = args[0].trim();
  const norm = normalizeTerminalSymbol(rawFirst);
  let consumed = 1;
  let dialect: "Bloomberg" | "Reuters" | "Neutral" = norm.dialect;
  let isTurkeyYellowKey = false;
  let isGermanyYellowKey = false;

  while (consumed < args.length) {
    const nextUp = args[consumed].trim().toUpperCase();
    if (YELLOW_KEY_TOKENS.has(nextUp)) {
      dialect = "Bloomberg";
      if (nextUp === "TI" || nextUp === "TR") isTurkeyYellowKey = true;
      if (nextUp === "GR" || nextUp === "GY") isGermanyYellowKey = true;
      consumed++;
    } else {
      break;
    }
  }

  const display = norm.symbol || rawFirst.toUpperCase();
  const apiSymbol = toApiSymbol(display, rawFirst, isTurkeyYellowKey, isGermanyYellowKey);

  return {
    displaySymbol: display,
    apiSymbol,
    dialect,
    remainingArgs: args.slice(consumed),
  };
}

function toApiSymbol(
  displaySymbol: string,
  rawToken: string,
  isTurkeyYellowKey = false,
  isGermanyYellowKey = false
): string {
  const up = displaySymbol.toUpperCase();
  if (API_SYMBOL_OVERRIDES[up]) return API_SYMBOL_OVERRIDES[up];
  if (rawToken.toUpperCase().endsWith(".IS") || isTurkeyYellowKey || BIST_TICKERS.has(up)) {
    return up.endsWith(".IS") ? up : `${up}.IS`;
  }
  if (rawToken.toUpperCase().endsWith(".DE") || isGermanyYellowKey) {
    return up.endsWith(".DE") ? up : `${up}.DE`;
  }
  return up;
}

/**
 * Returns all autocomplete candidates combining live CLI commands + all 85+ Bloomberg/Reuters codes.
 */
export function getAllAutocompleteCodes(): string[] {
  const set = new Set<string>();
  for (const c of CLI_COMMAND_CATALOG) {
    set.add(c.code);
    for (const a of c.aliases) set.add(a);
  }
  for (const c of CANONICAL_COMMANDS) {
    set.add(c.code);
    if (c.bloombergCode) set.add(c.bloombergCode);
    if (c.reutersCode) set.add(c.reutersCode);
    for (const a of c.aliases) set.add(a);
  }
  return Array.from(set);
}

function fmtNum(v: unknown, digits = 2): string {
  const n = Number(v);
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function fmtCompact(v: unknown): string {
  const n = Number(v);
  if (!Number.isFinite(n) || n === 0) return "—";
  if (Math.abs(n) >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (Math.abs(n) >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  return n.toLocaleString("en-US");
}

function getExchangeClockLine(
  label: string,
  timeZone: string,
  openMin: number,
  closeMin: number
): TerminalOutputLine {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hour12: false,
  }).formatToParts(now);

  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
  const isWeekend = weekday === "Sat" || weekday === "Sun";
  const mins = hour * 60 + minute;
  const isOpen = !isWeekend && mins >= openMin && mins <= closeMin;
  const hhmm = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;

  return {
    type: isOpen ? "success" : "data",
    text: `  ${label.padEnd(18)} ${hhmm} (${weekday})   ${isOpen ? "● OPEN" : "○ CLOSED"}`,
  };
}

function buildHelpLines(): TerminalOutputLine[] {
  const cats = new Map<string, CliCommandMeta[]>();
  for (const item of CLI_COMMAND_CATALOG) {
    const arr = cats.get(item.category) ?? [];
    arr.push(item);
    cats.set(item.category, arr);
  }
  const out: TerminalOutputLine[] = [
    { type: "sep", text: "╔══════════════════════════════════════════════════════════════════╗" },
    { type: "info", text: "║   NUR FINANCE SOVEREIGN TERMINAL — UNIFIED LIVE COMMAND ENGINE   ║" },
    { type: "sep", text: "╠══════════════════════════════════════════════════════════════════╣" },
  ];
  for (const [cat, items] of cats.entries()) {
    out.push({ type: "data", text: `  ▸ ${cat}` });
    for (const c of items) {
      out.push({ type: "info", text: `    ${c.usage.padEnd(18)} ${c.desc}` });
    }
  }
  out.push(
    { type: "sep", text: "╠══════════════════════════════════════════════════════════════════╣" },
    { type: "success", text: "  BBG & LSEG RICs work everywhere: QT AAPL.O | RSI THYAO TI Equity" },
    { type: "info", text: "  Type CODES for full Bloomberg ⟺ Reuters/LSEG command parity map" },
    { type: "sep", text: "╚══════════════════════════════════════════════════════════════════╝" }
  );
  return out;
}

function buildDualCodesLines(): TerminalOutputLine[] {
  const refs = getDualCommandReference();
  const out: TerminalOutputLine[] = [
    { type: "sep", text: "╔══════════════════════════════════════════════════════════════╗" },
    { type: "info", text: "║     BLOOMBERG  ⟺  REUTERS / LSEG EIKON DUAL COMMAND MAP     ║" },
    { type: "sep", text: "╠════════════╦════════════╦════════════════════════════════════╣" },
    { type: "data", text: "║ BLOOMBERG  ║ LSEG/EIKON ║ PANEL / FUNCTION                   ║" },
    { type: "sep", text: "╠════════════╬════════════╬════════════════════════════════════╣" },
  ];
  for (const r of refs.slice(0, 30)) {
    out.push({
      type: "info",
      text: `║ ${r.bloomberg.padEnd(10)} ║ ${r.reuters.padEnd(10)} ║ ${r.targetView.toUpperCase().padEnd(34)} ║`,
    });
  }
  out.push(
    { type: "sep", text: "╚════════════╩════════════╩════════════════════════════════════╝" },
    { type: "success", text: "  RIC & Yellow-Key: AAPL.O CHART | AAPL US Equity GP | EUR= FX | THYAO.IS FA" }
  );
  return out;
}

/**
 * Executes any terminal command against live NUR Finance backend APIs,
 * Zustand OMS state, or the Dual Bloomberg/Reuters choreography engine.
 */
export async function executeTerminalCommand(
  rawInput: string,
  ctx: TerminalExecutionContext
): Promise<TerminalExecutionResult> {
  const trimmed = rawInput.trim();
  if (!trimmed) return { lines: [] };

  const tokens = trimmed.split(/\s+/);
  const cmd = tokens[0].toUpperCase();
  const args = tokens.slice(1);
  const doFetch = ctx.fetcher ?? fetch;

  const safeJson = async (url: string, init?: RequestInit): Promise<Record<string, unknown> | null> => {
    try {
      const res = await doFetch(url, init);
      if (!res.ok) return null;
      return (await res.json()) as Record<string, unknown>;
    } catch {
      return null;
    }
  };

  // ── 1. SYSTEM COMMANDS ────────────────────────────────────────────────────
  if (cmd === "CLEAR" || cmd === "CLS") {
    return { clear: true, lines: [{ type: "data", text: "  Terminal cleared." }] };
  }

  if (cmd === "HELP" || cmd === "?") {
    return { lines: buildHelpLines() };
  }

  if (["CODES", "BBG", "REUTERS", "EIKON", "LSEG", "MAP", "CHEAT"].includes(cmd)) {
    return { lines: buildDualCodesLines() };
  }

  if (cmd === "VER" || cmd === "VERSION") {
    return {
      lines: [
        { type: "info", text: "  NUR Finance Sovereign Terminal  v3.1.0-PRO" },
        { type: "data", text: "  Command Engine : Unified Omni-Engine (Bloomberg ⟺ Reuters/LSEG)" },
        { type: "data", text: "  Data Mode      : 100% Live API Routing (Zero Mock Fallback in CLI)" },
        { type: "data", text: `  Active Symbol  : ${ctx.activeSymbol}  |  AI Brain: ${ctx.selectedBrain}` },
      ],
    };
  }

  if (cmd === "TIME" || cmd === "CLOCK") {
    const now = new Date();
    return {
      lines: [
        { type: "data", text: "  GLOBAL MARKET CLOCK (DST-AWARE)" },
        { type: "sep", text: "  " + "─".repeat(48) },
        { type: "info", text: `  UTC                ${now.toISOString().slice(11, 19)} UTC` },
        getExchangeClockLine("New York (NYSE)", "America/New_York", 9 * 60 + 30, 16 * 60),
        getExchangeClockLine("London (LSE)", "Europe/London", 8 * 60, 16 * 60 + 30),
        getExchangeClockLine("Frankfurt (XETRA)", "Europe/Berlin", 9 * 60, 17 * 60 + 30),
        getExchangeClockLine("Istanbul (BIST)", "Europe/Istanbul", 10 * 60, 18 * 60),
        getExchangeClockLine("Tokyo (TSE)", "Asia/Tokyo", 9 * 60, 15 * 60 + 30),
      ],
    };
  }

  if (["STATUS", "PING", "HEALTH", "NUR"].includes(cmd)) {
    const data = await safeJson("/api/system-health");
    if (!data || !data.services) {
      return { lines: [{ type: "error", text: "  Failed to probe /api/system-health" }] };
    }
    const summary = data.summary as { healthy: number; total: number; overall: string };
    const services = data.services as Record<string, { ok: boolean; latency_ms: number; detail?: string }>;
    const lines: TerminalOutputLine[] = [
      {
        type: summary.overall === "green" ? "success" : summary.overall === "yellow" ? "warning" : "error",
        text: `  ◉ LIVE SYSTEM HEALTH: ${summary.healthy}/${summary.total} PROBES OK (${data.total_ms}ms total)`,
      },
      { type: "sep", text: "  " + "─".repeat(58) },
    ];
    for (const [name, probe] of Object.entries(services)) {
      const icon = probe.ok ? "●" : "○";
      const detail = probe.detail ? ` — ${probe.detail.slice(0, 38)}` : "";
      lines.push({
        type: probe.ok ? "success" : "warning",
        text: `  ${icon} ${name.padEnd(14)} ${String(probe.latency_ms).padStart(4)}ms${detail}`,
      });
    }
    return { lines };
  }

  // ── 2. LIVE MARKET QUOTES & WATCHLIST ─────────────────────────────────────
  if (["QT", "QUOTE", "BQ", "Q"].includes(cmd)) {
    const inst = resolveInstrumentFromArgs(args, ctx.activeSymbol || "AAPL");
    const data = await safeJson(`/api/market-data?type=quotes&symbols=${encodeURIComponent(inst.apiSymbol)}`);
    const quotes = (data?.data as Array<Record<string, unknown>> | undefined) ?? [];
    const q = quotes[0];
    if (!q) {
      return {
        lines: [{ type: "error", text: `  No live quote returned for ${inst.displaySymbol} (${inst.apiSymbol}).` }],
      };
    }
    ctx.setActiveSymbol?.(inst.displaySymbol);
    const chg = Number(q.change ?? 0);
    const chgPct = Number(q.changePercent ?? 0);
    const pos = chgPct >= 0;
    const dialectTag = inst.dialect !== "Neutral" ? ` [${inst.dialect} → ${inst.apiSymbol}]` : "";
    const providerTag = data?.provider ? `LIVE:${String(data.provider)}` : String(data?.source ?? "live");
    return {
      resolvedSymbol: inst.displaySymbol,
      lines: [
        { type: "info", text: `  ${inst.displaySymbol} (${String(q.name || inst.apiSymbol)})${dialectTag}  [${providerTag}]` },
        { type: "sep", text: "  " + "─".repeat(56) },
        {
          type: pos ? "success" : "error",
          text: `  Last: ${fmtNum(q.price)}   Chg: ${pos ? "+" : ""}${fmtNum(chg)} (${pos ? "+" : ""}${fmtNum(chgPct)}%)`,
        },
        {
          type: "data",
          text: `  Open: ${fmtNum(q.open)}   High: ${fmtNum(q.dayHigh)}   Low: ${fmtNum(q.dayLow)}   Vol: ${Number(q.volume ?? 0).toLocaleString()}`,
        },
      ],
    };
  }

  if (["WATCHLIST", "WL", "MON"].includes(cmd)) {
    const data = await safeJson("/api/market-data?type=quotes");
    const quotes = (data?.data as Array<Record<string, unknown>> | undefined) ?? [];
    if (quotes.length === 0) {
      return { lines: [{ type: "error", text: "  Failed to fetch live watchlist from /api/market-data." }] };
    }
    const provider = String(data?.provider || data?.source || "live");
    const lines: TerminalOutputLine[] = [
      { type: "info", text: `  LIVE WATCHLIST (${quotes.length} symbols · source: ${provider})` },
      { type: "sep", text: "  " + "─".repeat(52) },
    ];
    for (const q of quotes) {
      const pct = Number(q.changePercent ?? 0);
      const sign = pct >= 0 ? "+" : "";
      lines.push({
        type: pct >= 0 ? "success" : "error",
        text: `  ${String(q.symbol).padEnd(10)} ${fmtNum(q.price).padStart(12)}   ${sign}${pct.toFixed(2)}%`,
      });
    }
    return { lines };
  }

  if (["MRKT", "WEI", "INDX"].includes(cmd)) {
    const [keyless, globalMkt] = await Promise.all([
      safeJson("/api/market/keyless"),
      safeJson("/api/global-markets?type=indices"),
    ]);
    const lines: TerminalOutputLine[] = [
      { type: "info", text: "  GLOBAL EQUITY INDICES — LIVE SNAPSHOT" },
      { type: "sep", text: "  " + "─".repeat(56) },
    ];
    const gRows = (globalMkt?.data as Array<Record<string, unknown>> | undefined) ?? [];
    const kPulse = keyless?.pulse as { indices?: Array<Record<string, unknown>> } | undefined;
    const kRows = kPulse?.indices ?? [];

    if (gRows.length > 0 && globalMkt?.source !== "mock") {
      for (const idx of gRows.slice(0, 10)) {
        const pct = Number(idx.changePercent ?? 0);
        const sign = pct >= 0 ? "+" : "";
        lines.push({
          type: pct >= 0 ? "success" : "error",
          text: `  ${String(idx.name || idx.symbol).slice(0, 18).padEnd(19)} ${fmtNum(idx.price).padStart(11)}   ${sign}${pct.toFixed(2)}%`,
        });
      }
      lines.push({ type: "data", text: `  Source: ${String(globalMkt?.source)} (live)` });
      return { lines };
    }

    if (kRows.length > 0) {
      for (const idx of kRows) {
        const pct = Number(idx.changePct ?? 0);
        const sign = pct >= 0 ? "+" : "";
        lines.push({
          type: pct >= 0 ? "success" : "error",
          text: `  ${String(idx.name || idx.symbol).slice(0, 18).padEnd(19)} ${fmtNum(idx.close).padStart(11)}   ${sign}${pct.toFixed(2)}%  ${idx.live ? "● LIVE" : "○ EOD"}`,
        });
      }
      return { lines };
    }

    return { lines: [{ type: "error", text: "  Unable to fetch live global index feeds." }] };
  }

  if (cmd === "VIX" || cmd === ".VIX") {
    const [qRes, sRes] = await Promise.all([
      safeJson("/api/market-data?type=quotes&symbols=%5EVIX"),
      safeJson("/api/indicators?symbol=%5EVIX&indicator=stats&range=3mo"),
    ]);
    const q = ((qRes?.data as Array<Record<string, unknown>> | undefined) ?? [])[0];
    const stats = sRes?.stats as Record<string, number> | undefined;
    if (!q) {
      return { lines: [{ type: "error", text: "  Live CBOE VIX feed unavailable." }] };
    }
    const spot = Number(q.price ?? 0);
    const pct = Number(q.changePercent ?? 0);
    const regime = spot < 16 ? "COMPLACENT / RISK-ON" : spot < 22 ? "NORMAL" : spot < 30 ? "ELEVATED CAUTION" : "STRESS / HIGH VOL";
    const lines: TerminalOutputLine[] = [
      { type: "info", text: "  CBOE VIX VOLATILITY MONITOR (LIVE)" },
      { type: "sep", text: "  " + "─".repeat(48) },
      { type: spot > 25 ? "error" : "success", text: `  Spot VIX : ${fmtNum(spot)}  (${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%)` },
      { type: "data", text: `  Range    : Low ${fmtNum(q.dayLow)} — High ${fmtNum(q.dayHigh)}` },
      { type: spot > 25 ? "warning" : "info", text: `  Regime   : ${regime}` },
    ];
    if (stats) {
      lines.push({
        type: "data",
        text: `  3M Stats : Return ${stats.totalReturn >= 0 ? "+" : ""}${stats.totalReturn.toFixed(1)}%  |  Vol ${stats.volatility.toFixed(1)}%`,
      });
    }
    return { lines };
  }

  if (["SCREEN", "EQS", "MOVERS"].includes(cmd)) {
    const universe = "AAPL,MSFT,NVDA,AMZN,META,GOOGL,TSLA,JPM,XOM,THYAO.IS,ASELS.IS";
    const data = await safeJson(`/api/market-data?type=quotes&symbols=${encodeURIComponent(universe)}`);
    const quotes = ((data?.data as Array<Record<string, unknown>> | undefined) ?? [])
      .slice()
      .sort((a, b) => Math.abs(Number(b.changePercent ?? 0)) - Math.abs(Number(a.changePercent ?? 0)));
    if (quotes.length === 0) {
      return { lines: [{ type: "error", text: "  Live screener quotes unavailable." }] };
    }
    const lines: TerminalOutputLine[] = [
      { type: "info", text: `  LIVE TOP MOVERS SCREENER (source: ${String(data?.provider || data?.source || "live")})` },
      { type: "sep", text: "  " + "─".repeat(54) },
    ];
    for (const q of quotes.slice(0, 9)) {
      const pct = Number(q.changePercent ?? 0);
      const sign = pct >= 0 ? "+" : "";
      lines.push({
        type: pct >= 0 ? "success" : "error",
        text: `  ${String(q.symbol).padEnd(10)} ${fmtNum(q.price).padStart(10)}   ${(sign + pct.toFixed(2) + "%").padStart(8)}   Vol: ${fmtCompact(q.volume)}`,
      });
    }
    return { lines };
  }

  // ── 3. RATES, FX & MACRO ──────────────────────────────────────────────────
  if (["CURVE", "YCRV", "YC"].includes(cmd)) {
    const data = await safeJson("/api/economic-data?type=yield-curve");
    const points = (data?.data as Array<{ maturity?: string; label?: string; yield?: number; rate?: number }> | undefined) ?? [];
    if (points.length === 0) {
      return { lines: [{ type: "error", text: "  Live FRED yield curve unavailable (check FRED_API_KEY)." }] };
    }
    const lines: TerminalOutputLine[] = [
      { type: "info", text: "  US TREASURY YIELD CURVE — LIVE FRED" },
      { type: "sep", text: "  " + "─".repeat(50) },
    ];
    let y2: number | null = null;
    let y10: number | null = null;
    for (const pt of points) {
      const mat = String(pt.maturity || pt.label || "");
      const val = Number(pt.yield ?? pt.rate ?? NaN);
      if (!Number.isFinite(val)) continue;
      if (mat.includes("2Y") || mat === "2Y") y2 = val;
      if (mat.includes("10Y") || mat === "10Y") y10 = val;
      const bars = "█".repeat(Math.max(1, Math.min(24, Math.round(val * 3.5))));
      lines.push({ type: "data", text: `  ${mat.padEnd(5)} : ${val.toFixed(2)}%  ${bars}` });
    }
    if (y2 !== null && y10 !== null) {
      const spreadBps = Math.round((y10 - y2) * 100);
      lines.push({
        type: spreadBps < 0 ? "warning" : "success",
        text: `  2s10s Spread : ${spreadBps >= 0 ? "+" : ""}${spreadBps} bps (${spreadBps < 0 ? "INVERTED" : "NORMAL"})`,
      });
    }
    return { lines };
  }

  if (["DXY", "FX", "FXIP"].includes(cmd)) {
    const data = await safeJson("/api/market/keyless");
    const fx = (data?.pulse as { fx?: { base: string; date: string; live: boolean; rates: Record<string, number> } } | undefined)?.fx;
    if (!fx || !fx.rates) {
      return { lines: [{ type: "error", text: "  Live ECB FX feed unavailable." }] };
    }
    const eurUsd = fx.rates.EUR ? 1 / fx.rates.EUR : NaN;
    const gbpUsd = fx.rates.GBP ? 1 / fx.rates.GBP : NaN;
    return {
      lines: [
        { type: "info", text: `  ECB SPOT FX MAJORS  (Date: ${fx.date} · ${fx.live ? "● LIVE Frankfurter/ECB" : "○ Fallback"})` },
        { type: "sep", text: "  " + "─".repeat(52) },
        { type: "data", text: `  EUR/USD : ${fmtNum(eurUsd, 4)}    GBP/USD : ${fmtNum(gbpUsd, 4)}` },
        { type: "data", text: `  USD/JPY : ${fmtNum(fx.rates.JPY, 2)}    USD/CHF : ${fmtNum(fx.rates.CHF, 4)}` },
        { type: "data", text: `  USD/TRY : ${fmtNum(fx.rates.TRY, 4)}    USD/CNY : ${fmtNum(fx.rates.CNY, 4)}` },
      ],
    };
  }

  if (["ECO", "ECON", "ECAL", "NFP"].includes(cmd)) {
    const [dash, keyless] = await Promise.all([
      safeJson("/api/economic-data?type=dashboard"),
      safeJson("/api/market/keyless"),
    ]);
    const rows = (dash?.data as Array<{ id: string; name: string; latest?: { value: string | number; date: string } | null }> | undefined) ?? [];
    const kMacro = ((keyless?.pulse as { macro?: Array<{ label: string; value: number; unit: string; period: string; source: string }> } | undefined)?.macro) ?? [];
    const lines: TerminalOutputLine[] = [
      { type: "info", text: "  LIVE MACROECONOMIC DASHBOARD (FRED + ECB + WORLD BANK)" },
      { type: "sep", text: "  " + "─".repeat(58) },
    ];
    for (const r of rows) {
      if (r.latest) {
        lines.push({
          type: "data",
          text: `  ${r.id.padEnd(13)} ${String(r.latest.value).padStart(9)}  (${r.latest.date})  ${r.name.slice(0, 26)}`,
        });
      }
    }
    for (const m of kMacro) {
      lines.push({
        type: "success",
        text: `  ${m.label.slice(0, 24).padEnd(25)} ${m.value}${m.unit}  (${m.period} · ${m.source})`,
      });
    }
    return { lines };
  }

  // ── 4. EQUITY FUNDAMENTALS & QUANT INDICATORS ─────────────────────────────
  if (["FA", "FIN", "PE", "EPS", "DES", "OV"].includes(cmd)) {
    const inst = resolveInstrumentFromArgs(args, ctx.activeSymbol || "AAPL");
    const [fund, qRes] = await Promise.all([
      safeJson(`/api/fundamentals?symbol=${encodeURIComponent(inst.apiSymbol)}`),
      safeJson(`/api/market-data?type=quotes&symbols=${encodeURIComponent(inst.apiSymbol)}`),
    ]);
    const g = (fund?.general as Record<string, unknown> | undefined) ?? {};
    const h = (fund?.highlights as Record<string, unknown> | undefined) ?? {};
    const v = (fund?.valuation as Record<string, unknown> | undefined) ?? {};
    const q = ((qRes?.data as Array<Record<string, unknown>> | undefined) ?? [])[0];
    ctx.setActiveSymbol?.(inst.displaySymbol);

    const lines: TerminalOutputLine[] = [
      { type: "info", text: `  FUNDAMENTALS — ${inst.displaySymbol} (${String(g.name || q?.name || inst.apiSymbol)}) [${String(fund?._source || "live")}]` },
      { type: "sep", text: "  " + "─".repeat(56) },
    ];
    if (q) {
      const pct = Number(q.changePercent ?? 0);
      lines.push({
        type: pct >= 0 ? "success" : "error",
        text: `  Price: ${fmtNum(q.price)} (${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%)   Sector: ${String(g.sector || "N/A")}`,
      });
    }
    lines.push(
      { type: "data", text: `  Market Cap : ${fmtCompact(h.marketCap)}    EBITDA : ${fmtCompact(h.ebitda)}` },
      { type: "data", text: `  P/E Ratio  : ${fmtNum(h.peRatio ?? v.trailingPE)}x    Fwd P/E: ${fmtNum(v.forwardPE)}x    EPS: ${fmtNum(h.eps)}` },
      { type: "data", text: `  Div Yield  : ${fmtNum(Number(h.dividendYield ?? 0) * 100)}%    Beta   : ${fmtNum(h.beta)}` }
    );
    if (fund?._source === "none") {
      lines.push({ type: "warning", text: "  Note: Set EODHD_API_TOKEN / FINNHUB_API_KEY / ALPHA_VANTAGE_API_KEY for full 10-K ratios." });
    }
    return { resolvedSymbol: inst.displaySymbol, lines };
  }

  if (cmd === "RSI") {
    const inst = resolveInstrumentFromArgs(args, ctx.activeSymbol || "AAPL");
    const period = Math.max(2, Math.min(100, parseInt(inst.remainingArgs[0] || "14", 10) || 14));
    const data = await safeJson(`/api/indicators?symbol=${encodeURIComponent(inst.apiSymbol)}&indicator=rsi&period=${period}`);
    const series = (data?.rsi as number[] | undefined)?.filter((v) => Number.isFinite(v));
    if (!series || series.length === 0) {
      return { lines: [{ type: "error", text: `  Failed to compute RSI(${period}) for ${inst.displaySymbol}.` }] };
    }
    ctx.setActiveSymbol?.(inst.displaySymbol);
    const current = series[series.length - 1];
    const zone = current > 70 ? "OVERBOUGHT" : current < 30 ? "OVERSOLD" : "NEUTRAL";
    return {
      resolvedSymbol: inst.displaySymbol,
      lines: [
        { type: "info", text: `  ${inst.displaySymbol} RSI(${period}): ${current.toFixed(2)}` },
        { type: current > 70 ? "warning" : current < 30 ? "success" : "data", text: `  Zone: ${zone}  (${series.length} live observations)` },
      ],
    };
  }

  if (cmd === "SMA") {
    const inst = resolveInstrumentFromArgs(args, ctx.activeSymbol || "AAPL");
    const period = Math.max(2, Math.min(200, parseInt(inst.remainingArgs[0] || "20", 10) || 20));
    const data = await safeJson(`/api/indicators?symbol=${encodeURIComponent(inst.apiSymbol)}&indicator=sma&period=${period}`);
    const series = (data?.sma as number[] | undefined)?.filter((v) => Number.isFinite(v));
    if (!series || series.length === 0) {
      return { lines: [{ type: "error", text: `  Failed to compute SMA(${period}) for ${inst.displaySymbol}.` }] };
    }
    ctx.setActiveSymbol?.(inst.displaySymbol);
    const current = series[series.length - 1];
    return {
      resolvedSymbol: inst.displaySymbol,
      lines: [
        { type: "info", text: `  ${inst.displaySymbol} SMA(${period}): ${fmtNum(current)}` },
        { type: "data", text: `  Data points: ${String(data?.dataPoints ?? series.length)}` },
      ],
    };
  }

  if (cmd === "STATS" || cmd === "SHARPE") {
    const inst = resolveInstrumentFromArgs(args, ctx.activeSymbol || "SPY");
    const data = await safeJson(`/api/indicators?symbol=${encodeURIComponent(inst.apiSymbol)}&indicator=stats&range=1y`);
    const s = data?.stats as Record<string, number> | undefined;
    if (!s) {
      return { lines: [{ type: "error", text: `  Failed to compute 1Y quant stats for ${inst.displaySymbol}.` }] };
    }
    ctx.setActiveSymbol?.(inst.displaySymbol);
    return {
      resolvedSymbol: inst.displaySymbol,
      lines: [
        { type: "info", text: `  ${inst.displaySymbol} QUANT RISK / RETURN STATS (LIVE 1Y)` },
        { type: "sep", text: "  " + "─".repeat(48) },
        { type: s.sharpeRatio >= 1 ? "success" : "data", text: `  Sharpe Ratio  : ${s.sharpeRatio.toFixed(3)}` },
        { type: "error", text: `  Max Drawdown  : -${Math.abs(s.maxDrawdown).toFixed(2)}%` },
        { type: "data", text: `  Volatility    : ${s.volatility.toFixed(2)}%` },
        { type: s.totalReturn >= 0 ? "success" : "error", text: `  Total Return  : ${s.totalReturn >= 0 ? "+" : ""}${s.totalReturn.toFixed(2)}%` },
      ],
    };
  }

  if (cmd === "BACKTEST" || cmd === "BT") {
    const inst = resolveInstrumentFromArgs(args, ctx.activeSymbol || "AAPL");
    const strategy = inst.remainingArgs[0]?.toLowerCase() || "sma_crossover";
    const data = await safeJson(
      `/api/backtest?symbol=${encodeURIComponent(inst.apiSymbol)}&strategy=${encodeURIComponent(strategy)}&range=1y`
    );
    const r = data?.result as Record<string, number | string> | undefined;
    const bm = data?.benchmark as Record<string, number> | undefined;
    if (!r) {
      return { lines: [{ type: "error", text: `  Backtest failed for ${inst.displaySymbol}.` }] };
    }
    ctx.setActiveSymbol?.(inst.displaySymbol);
    const stratRet = Number(r.totalReturn ?? 0);
    const bmRet = Number(bm?.totalReturn ?? 0);
    const alpha = stratRet - bmRet;
    return {
      resolvedSymbol: inst.displaySymbol,
      lines: [
        { type: "success", text: `  BACKTEST ${String(r.strategy)} on ${inst.displaySymbol} (LIVE 1Y)` },
        { type: "sep", text: "  " + "─".repeat(52) },
        { type: stratRet >= 0 ? "success" : "error", text: `  Return     : ${stratRet >= 0 ? "+" : ""}${stratRet}%   |  Sharpe: ${r.sharpeRatio}` },
        { type: "data", text: `  Max DD     : -${Math.abs(Number(r.maxDrawdown ?? 0))}%   |  Trades: ${r.trades} (Win: ${r.winRate}%)` },
        { type: alpha >= 0 ? "success" : "warning", text: `  Buy & Hold : ${bmRet >= 0 ? "+" : ""}${bmRet}%   |  Alpha: ${alpha >= 0 ? "+" : ""}${alpha.toFixed(2)}%` },
      ],
    };
  }

  // ── 5. CRYPTO & LIVE NEWS ─────────────────────────────────────────────────
  if (cmd === "BTC" || cmd === "CRYPTO") {
    const data = await safeJson("/api/market/keyless");
    const crypto = ((data?.pulse as { crypto?: Array<{ symbol: string; priceUsd: number; change24hPct: number; volume24hUsd?: number }> } | undefined)?.crypto) ?? [];
    if (crypto.length === 0) {
      return { lines: [{ type: "error", text: "  Live Binance/CoinCap crypto pulse unavailable." }] };
    }
    const lines: TerminalOutputLine[] = [
      { type: "info", text: "  LIVE CRYPTO PULSE (BINANCE / COINCAP)" },
      { type: "sep", text: "  " + "─".repeat(54) },
    ];
    for (const c of crypto) {
      const sign = c.change24hPct >= 0 ? "+" : "";
      lines.push({
        type: c.change24hPct >= 0 ? "success" : "error",
        text: `  ${c.symbol.padEnd(6)} $${fmtNum(c.priceUsd).padStart(11)}   ${(sign + c.change24hPct.toFixed(2) + "%").padStart(8)}   24h Vol: ${fmtCompact(c.volume24hUsd)}`,
      });
    }
    return { lines };
  }

  if (cmd === "NEWS" || cmd === "TOP") {
    const filter = args.join(" ").toLowerCase();
    const rss = await safeJson("/api/news/rss?limit=12");
    const items = ((rss?.items as Array<{ title: string; source: string; category: string; pubDate: string }> | undefined) ?? [])
      .filter((it) => !filter || it.title.toLowerCase().includes(filter) || it.source.toLowerCase().includes(filter));
    if (items.length === 0) {
      return { lines: [{ type: "warning", text: `  No live RSS headlines matched${filter ? ` "${filter}"` : ""}.` }] };
    }
    const lines: TerminalOutputLine[] = [
      { type: "info", text: `  LIVE INSTITUTIONAL NEWS WIRE (${items.length} headlines)` },
      { type: "sep", text: "  " + "─".repeat(58) },
    ];
    for (const it of items.slice(0, 8)) {
      lines.push({
        type: "data",
        text: `  [${it.source.slice(0, 12).padEnd(12)}] ${it.title.slice(0, 74)}`,
      });
    }
    return { lines };
  }

  // ── 6. LIVE OMS, PORTFOLIO RISK & AI ENGINE ───────────────────────────────
  if (["OMS", "ORDERS", "POS"].includes(cmd)) {
    const working = ctx.orders.filter((o) => o.status === "WORKING");
    const filled = ctx.orders.filter((o) => o.status === "FILLED");
    const totalUnrealized = ctx.positions.reduce((s, p) => s + p.unrealizedPnl, 0);
    const totalMargin = ctx.positions.reduce((s, p) => s + p.marginUsed, 0);
    const lines: TerminalOutputLine[] = [
      { type: "info", text: "  OMS / EMS — LIVE WORKSPACE ORDER & POSITION BOOK" },
      { type: "sep", text: "  " + "─".repeat(56) },
      { type: "success", text: `  Working Orders: ${working.length}  |  Filled: ${filled.length}  |  Positions: ${ctx.positions.length}` },
      {
        type: totalUnrealized >= 0 ? "success" : "error",
        text: `  Unrealized PnL: ${totalUnrealized >= 0 ? "+" : ""}$${fmtNum(totalUnrealized)}  |  Margin Used: $${fmtNum(totalMargin)}`,
      },
    ];
    for (const p of ctx.positions) {
      const sign = p.unrealizedPnl >= 0 ? "+" : "";
      lines.push({
        type: p.unrealizedPnl >= 0 ? "success" : "error",
        text: `  ${p.side.padEnd(5)} ${p.symbol.padEnd(7)} Qty:${String(p.quantity).padStart(4)}  Avg:$${fmtNum(p.avgEntryPrice)}  PnL:${sign}$${fmtNum(p.unrealizedPnl)} (${sign}${p.unrealizedPnlPercent.toFixed(2)}%)`,
      });
    }
    return { lines };
  }

  if (cmd === "RISK") {
    if (args.length > 0) {
      return executeTerminalCommand(`STATS ${args.join(" ")}`, ctx);
    }
    const gross = ctx.positions.reduce((s, p) => s + Math.abs(p.quantity * p.currentPrice), 0);
    const net = ctx.positions.reduce(
      (s, p) => s + (p.side === "LONG" ? 1 : -1) * p.quantity * p.currentPrice,
      0
    );
    const unrealized = ctx.positions.reduce((s, p) => s + p.unrealizedPnl, 0);
    return {
      lines: [
        { type: "info", text: "  LIVE PORTFOLIO RISK MONITOR (STORE-SYNCED)" },
        { type: "sep", text: "  " + "─".repeat(48) },
        { type: "data", text: `  Gross Exposure : $${fmtNum(gross)}` },
        { type: "data", text: `  Net Exposure   : ${net >= 0 ? "+" : ""}$${fmtNum(net)}` },
        { type: unrealized >= 0 ? "success" : "error", text: `  Unrealized PnL : ${unrealized >= 0 ? "+" : ""}$${fmtNum(unrealized)}` },
        { type: "info", text: "  Tip: Run RISK <SYMBOL> (e.g. RISK NVDA.O) for live 1Y Sharpe/Drawdown" },
      ],
    };
  }

  if (cmd === "ANALYZE" || cmd === "AI") {
    const inst = resolveInstrumentFromArgs(args, ctx.activeSymbol || "NVDA");
    const [tech, risk] = await Promise.all([
      safeJson("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol: inst.apiSymbol, analysisType: "technical" }),
      }),
      safeJson("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol: inst.apiSymbol, analysisType: "risk" }),
      }),
    ]);
    if (!tech) {
      return { lines: [{ type: "error", text: `  AI analysis engine failed for ${inst.displaySymbol}.` }] };
    }
    ctx.setActiveSymbol?.(inst.displaySymbol);
    const sig = String(tech.signal || tech.trend || "NEUTRAL").toUpperCase();
    const lines: TerminalOutputLine[] = [
      { type: "info", text: `  NUR AI QUANT ANALYSIS — ${inst.displaySymbol} (${inst.apiSymbol})` },
      { type: "sep", text: "  " + "─".repeat(54) },
      {
        type: sig.includes("BULL") || sig.includes("BUY") ? "success" : sig.includes("BEAR") || sig.includes("SELL") ? "error" : "data",
        text: `  Signal: ${sig}   Score: ${String(tech.score ?? tech.confidence ?? "—")}   RSI: ${fmtNum(tech.rsi)}`,
      },
    ];
    if (tech.summary) {
      lines.push({ type: "data", text: `  Summary: ${String(tech.summary).slice(0, 110)}` });
    }
    if (risk && (risk.sharpe !== undefined || risk.var95 !== undefined)) {
      lines.push({
        type: "data",
        text: `  Risk   : Sharpe ${fmtNum(risk.sharpe)}  |  VaR(95%) ${fmtNum(risk.var95)}%  |  MaxDD ${fmtNum(risk.maxDrawdown)}%`,
      });
    }
    return { resolvedSymbol: inst.displaySymbol, lines };
  }

  if (cmd === "BRIEF") {
    const [brief, keyless, rss] = await Promise.all([
      safeJson("/api/ai/briefing?synthesize=false"),
      safeJson("/api/market/keyless"),
      safeJson("/api/news/rss?limit=3"),
    ]);
    const lines: TerminalOutputLine[] = [
      { type: "info", text: `  NUR LIVE MARKET BRIEF — ${new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}` },
      { type: "sep", text: "  " + "─".repeat(58) },
    ];
    if (brief?.headline) {
      lines.push({ type: "success", text: `  ▸ ${String(brief.headline)}` });
    }
    if (brief?.script) {
      lines.push({ type: "data", text: `  ${String(brief.script).slice(0, 220)}…` });
    }
    const crypto = ((keyless?.pulse as { crypto?: Array<{ symbol: string; priceUsd: number; change24hPct: number }> } | undefined)?.crypto) ?? [];
    const fx = (keyless?.pulse as { fx?: { rates?: Record<string, number> } } | undefined)?.fx?.rates;
    if (crypto.length > 0 || fx) {
      const btc = crypto.find((c) => c.symbol === "BTC");
      const eurUsd = fx?.EUR ? (1 / fx.EUR).toFixed(4) : "—";
      lines.push({
        type: "info",
        text: `  Pulse : BTC $${btc ? fmtNum(btc.priceUsd, 0) : "—"} | EUR/USD ${eurUsd} | USD/TRY ${fx?.TRY ? fmtNum(fx.TRY, 2) : "—"}`,
      });
    }
    const items = (rss?.items as Array<{ title: string; source: string }> | undefined) ?? [];
    for (const it of items.slice(0, 3)) {
      lines.push({ type: "data", text: `  • [${it.source}] ${it.title.slice(0, 68)}` });
    }
    return { lines };
  }

  // ── 6B. NEXT-GEN $0 INSTITUTIONAL FEEDS (POLYMARKET, CFTC, TGA, FIGI, EDGAR) ──
  if (cmd === "POLY" || cmd === "ODDS") {
    const data = await safeJson("/api/intelligence/alpha-pulse");
    const items = (data?.predictionMarkets as Array<{ title: string; probabilityPct: number | null; volume24hUsd: number }> | undefined) ?? [];
    if (items.length === 0) {
      return { lines: [{ type: "error", text: "  Live Polymarket Gamma API unavailable." }] };
    }
    const lines: TerminalOutputLine[] = [
      { type: "info", text: "  LIVE PREDICTION MARKETS — POLYMARKET (24H VOLUME RANK)" },
      { type: "sep", text: "  " + "─".repeat(60) },
    ];
    for (const ev of items.slice(0, 8)) {
      const pct = ev.probabilityPct != null ? `${ev.probabilityPct.toFixed(1)}%`.padStart(6) : "   —  ";
      lines.push({
        type: (ev.probabilityPct ?? 0) >= 50 ? "success" : "warning",
        text: `  ${pct}  [${fmtCompact(ev.volume24hUsd).padStart(7)}]  ${ev.title.slice(0, 52)}`,
      });
    }
    return { lines };
  }

  if (cmd === "COT" || cmd === "CFTC") {
    const data = await safeJson("/api/intelligence/alpha-pulse");
    const rows = (data?.cftcCot as Array<{ market: string; reportDate: string; assetMgrNet: number; levMoneyNet: number }> | undefined) ?? [];
    if (rows.length === 0) {
      return { lines: [{ type: "error", text: "  Live CFTC Commitments of Traders feed unavailable." }] };
    }
    const lines: TerminalOutputLine[] = [
      { type: "info", text: `  CFTC SMART MONEY POSITIONING (${rows[0].reportDate})` },
      { type: "sep", text: "  " + "─".repeat(58) },
      { type: "data", text: "  CONTRACT             ASSET MGR NET     HEDGE FUND NET" },
    ];
    for (const r of rows) {
      const am = `${r.assetMgrNet >= 0 ? "+" : ""}${Math.round(r.assetMgrNet).toLocaleString("en-US")}`;
      const lm = `${r.levMoneyNet >= 0 ? "+" : ""}${Math.round(r.levMoneyNet).toLocaleString("en-US")}`;
      lines.push({
        type: r.levMoneyNet >= 0 ? "success" : "error",
        text: `  ${r.market.padEnd(20)} ${am.padStart(13)}     ${lm.padStart(14)}`,
      });
    }
    return { lines };
  }

  if (cmd === "TGA" || cmd === "DEBT") {
    const data = await safeJson("/api/intelligence/alpha-pulse");
    const tf = data?.treasuryFiscal as {
      debtDate?: string;
      totalPublicDebtUsd?: number;
      debtChangeDailyUsd?: number;
      tgaDate?: string;
      tgaBalanceBillionsUsd?: number;
    } | undefined;
    if (!tf || (tf.totalPublicDebtUsd == null && tf.tgaBalanceBillionsUsd == null)) {
      return { lines: [{ type: "error", text: "  US Treasury Fiscal Data API unavailable." }] };
    }
    return {
      lines: [
        { type: "info", text: "  US TREASURY FISCAL & LIQUIDITY PULSE (LIVE OFFICIAL)" },
        { type: "sep", text: "  " + "─".repeat(54) },
        { type: "data", text: `  Total Public Debt : ${fmtCompact(tf.totalPublicDebtUsd)}  (${tf.debtDate ?? ""})` },
        {
          type: (tf.debtChangeDailyUsd ?? 0) > 0 ? "warning" : "success",
          text: `  Daily Debt Delta  : ${(tf.debtChangeDailyUsd ?? 0) >= 0 ? "+" : ""}${fmtCompact(tf.debtChangeDailyUsd)}`,
        },
        {
          type: "success",
          text: `  TGA Cash Balance  : ${tf.tgaBalanceBillionsUsd != null ? `$${tf.tgaBalanceBillionsUsd.toFixed(1)}B` : "—"}  (${tf.tgaDate ?? ""})`,
        },
      ],
    };
  }

  if (cmd === "FIGI" || cmd === "ISIN") {
    const q = (args[0] || ctx.activeSymbol || "AAPL").trim().toUpperCase();
    const data = await safeJson(`/api/symbology/openfigi?q=${encodeURIComponent(q)}`);
    const matches = (data?.matches as Array<{ figi: string; exchCode?: string; name?: string; marketSector?: string; securityType?: string }> | undefined) ?? [];
    if (matches.length === 0) {
      return { lines: [{ type: "warning", text: `  No OpenFIGI matches found for ${q}.` }] };
    }
    const lines: TerminalOutputLine[] = [
      { type: "info", text: `  BLOOMBERG OPENFIGI v3 RESOLUTION — ${q} (${String(data?.idType ?? "TICKER")})` },
      { type: "sep", text: "  " + "─".repeat(60) },
    ];
    for (const m of matches.slice(0, 6)) {
      lines.push({
        type: "success",
        text: `  ${m.figi}  ${String(m.exchCode || "--").padEnd(4)}  ${String(m.marketSector || "").padEnd(8)}  ${String(m.name || "").slice(0, 32)}`,
      });
    }
    return { lines };
  }

  if (cmd === "EDGAR" || cmd === "SEC") {
    const inst = resolveInstrumentFromArgs(args, ctx.activeSymbol || "AAPL");
    const data = await safeJson(`/api/sec/edgar?symbol=${encodeURIComponent(inst.displaySymbol)}&limit=8`);
    const filings = (data?.filings as Array<{ form: string; filingDate: string; description: string }> | undefined) ?? [];
    if (filings.length === 0) {
      return { lines: [{ type: "warning", text: `  ${String(data?.message || `No SEC EDGAR filings found for ${inst.displaySymbol}.`)}` }] };
    }
    ctx.setActiveSymbol?.(inst.displaySymbol);
    const lines: TerminalOutputLine[] = [
      { type: "info", text: `  SEC EDGAR OFFICIAL FILINGS — ${String(data?.companyName || inst.displaySymbol)} (CIK ${String(data?.cik || "")})` },
      { type: "sep", text: "  " + "─".repeat(60) },
    ];
    for (const f of filings) {
      lines.push({
        type: f.form === "10-K" || f.form === "10-Q" ? "success" : "data",
        text: `  ${f.form.padEnd(7)}  ${f.filingDate}  ${f.description.slice(0, 44)}`,
      });
    }
    return { resolvedSymbol: inst.displaySymbol, lines };
  }

  if (cmd === "DD" || cmd === "DOSSIER" || cmd === "STRESS") {
    const inst = resolveInstrumentFromArgs(args, ctx.activeSymbol || "NVDA");
    const data = await safeJson(`/api/research/dossier?symbol=${encodeURIComponent(inst.displaySymbol)}`);
    if (!data || data.convictionScore == null) {
      return { lines: [{ type: "error", text: `  Failed to generate DD Dossier for ${inst.displaySymbol}.` }] };
    }
    ctx.setActiveSymbol?.(inst.displaySymbol);
    const pillars = (data.pillars as Array<{ name: string; score: number; maxScore: number; rationale: string }> | undefined) ?? [];
    const figi = (data.openFigi as { figi?: string } | undefined)?.figi;
    const filings = (data.secFilings as Array<{ form: string; filingDate: string }> | undefined) ?? [];
    const lines: TerminalOutputLine[] = [
      {
        type: "info",
        text: `  AUDITED DD DOSSIER — ${String(data.symbol)} (${String(data.companyName)}) [${String(data.latencyMs)}ms · $0]`,
      },
      { type: "sep", text: "  " + "─".repeat(60) },
      {
        type: Number(data.convictionScore) >= 70 ? "success" : "warning",
        text: `  Conviction: ${String(data.convictionScore)}/100 (${String(data.convictionVerdict)})  |  OpenFIGI: ${figi || "N/A"}`,
      },
    ];
    for (const p of pillars) {
      lines.push({
        type: p.score >= 14 ? "success" : "data",
        text: `  [${String(p.score).padStart(2)}/${p.maxScore}] ${p.name.padEnd(28)} ${p.rationale.slice(0, 44)}`,
      });
    }
    if (filings.length > 0) {
      lines.push({
        type: "info",
        text: `  Latest SEC Filing: ${filings[0].form} (${filings[0].filingDate}) — Run DD view for Click-to-Citation & Stress Lab`,
      });
    }
    return { resolvedSymbol: inst.displaySymbol, lines };
  }

  if (cmd === "MATRIX" || cmd === "MTX" || cmd === "GRID") {
    const syms =
      args.length > 0
        ? args.join(",").split(/[,\s]+/).filter(Boolean).slice(0, 6)
        : ["NVDA", "AAPL", "MSFT", "THYAO.IS"];
    const data = await safeJson("/api/research/matrix", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ symbols: syms }),
    });
    const rows = (data?.rows as Array<{ symbol: string; convictionScore: number; cells: Record<string, { displayValue: string; status: string }> }> | undefined) ?? [];
    const summary = data?.summary as { verificationRatePct?: number; verifiedCells?: number; totalCells?: number } | undefined;
    if (rows.length === 0) {
      return { lines: [{ type: "error", text: "  Parallel Research Matrix failed." }] };
    }
    const lines: TerminalOutputLine[] = [
      {
        type: "info",
        text: `  VERIFIED RESEARCH MATRIX — ${summary?.verificationRatePct ?? 0}% VERIFIED (${summary?.verifiedCells}/${summary?.totalCells}) · Audit ${String(data?.auditHash || "")}`,
      },
      { type: "sep", text: "  " + "─".repeat(62) },
      { type: "data", text: "  TICKER    SCORE   PRICE         1Y RET    SHARPE   MAX DD" },
    ];
    for (const r of [...rows].sort((a, b) => b.convictionScore - a.convictionScore)) {
      lines.push({
        type: r.convictionScore >= 70 ? "success" : "data",
        text: `  ${r.symbol.padEnd(9)} ${String(r.convictionScore + "/100").padEnd(7)} ${(r.cells.spot_price?.displayValue || "—").padEnd(13)} ${(r.cells.return_1y?.displayValue || "—").padEnd(9)} ${(r.cells.sharpe_1y?.displayValue || "—").padEnd(8)} ${r.cells.max_drawdown?.displayValue || "—"}`,
      });
    }
    return { lines };
  }

  if (cmd === "MCP") {
    const data = await safeJson("/api/mcp");
    const tools = (data?.tools as Array<{ name: string; description: string }> | undefined) ?? [];
    if (tools.length === 0) {
      return { lines: [{ type: "error", text: "  MCP discovery endpoint /api/mcp unavailable." }] };
    }
    const lines: TerminalOutputLine[] = [
      { type: "success", text: `  🔌 NUR FINANCE MCP SERVER ONLINE — ${String(data?.endpoint || "/api/mcp")} (JSON-RPC 2.0)` },
      { type: "sep", text: "  " + "─".repeat(62) },
    ];
    for (const t of tools) {
      lines.push({ type: "info", text: `  • ${t.name.padEnd(22)} ${t.description.slice(0, 52)}` });
    }
    return { lines };
  }

  // ── 7. DEFAULT: DUAL BLOOMBERG ⟺ REUTERS/LSEG CHOREOGRAPHY DISPATCH ───────
  const plan = parseAndChoreograph(trimmed, ctx.selectedBrain, ctx.activeSymbol, "terminal");
  ctx.executeOmniCommand(trimmed);
  return {
    resolvedSymbol: plan.activeSymbol,
    choreography: plan,
    lines: [
      { type: "success", text: `  ✓ [BBG/LSEG] ${plan.summaryResponse}` },
      {
        type: "data",
        text: `    Active Symbol: ${plan.activeSymbol}  |  View: ${plan.primaryView.toUpperCase()}${plan.secondarySplitView ? ` + ${plan.secondarySplitView.toUpperCase()}` : ""}  (${plan.executionLatencyMs}ms)`,
      },
    ],
  };
}
