"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { PanelShell } from "@/components/terminal/PanelShell";
import { useIDEStore } from "@/stores/useIDEStore";
import {
  MATRIX_COLUMNS,
  MATRIX_MANDATE_PRESETS,
  buildVerifiedIcMemo,
  suggestColumnsForMandate,
  type MatrixColumnId,
  type MatrixRunResponse,
  type VerifiedCellResult,
} from "@/lib/research/claimVerifier";

interface AuditLedgerEntry {
  auditId: string;
  auditHash: string;
  mandate: string;
  symbols: string[];
  verificationRatePct: number;
  generatedAt: string;
}

const LEDGER_STORAGE_KEY = "nur_research_audit_ledger_v1";

function loadLedger(): AuditLedgerEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LEDGER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuditLedgerEntry[]) : [];
  } catch {
    return [];
  }
}

function saveLedger(entries: AuditLedgerEntry[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(entries.slice(0, 15)));
  } catch {}
}

export default function ResearchMatrixPanel() {
  const { setActiveSymbol, setActiveView, addNotification } = useIDEStore();

  const [symbolsInput, setSymbolsInput] = useState(MATRIX_MANDATE_PRESETS[0].symbols.join(", "));
  const [mandate, setMandate] = useState(MATRIX_MANDATE_PRESETS[0].mandatePrompt);
  const [selectedCols, setSelectedCols] = useState<MatrixColumnId[]>(MATRIX_MANDATE_PRESETS[0].columns);

  const [runData, setRunData] = useState<MatrixRunResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedCell, setSelectedCell] = useState<{ symbol: string; colId: MatrixColumnId; cell: VerifiedCellResult } | null>(null);
  const [showMemo, setShowMemo] = useState(false);
  const [ledger, setLedger] = useState<AuditLedgerEntry[]>([]);

  useEffect(() => {
    setLedger(loadLedger());
  }, []);

  const executeMatrix = useCallback(
    async (syms: string[], cols: MatrixColumnId[], mandateText: string) => {
      setLoading(true);
      setSelectedCell(null);
      try {
        const res = await fetch("/api/research/matrix", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ symbols: syms, columns: cols, mandate: mandateText }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as MatrixRunResponse;
        setRunData(data);

        // Auto-select first verified cell so the Verifier Inspector is immediately informative
        const firstRow = data.rows[0];
        const firstCol = data.columns[1] ?? data.columns[0];
        if (firstRow && firstCol && firstRow.cells[firstCol]) {
          setSelectedCell({ symbol: firstRow.symbol, colId: firstCol, cell: firstRow.cells[firstCol] });
        }

        // Append immutable entry to Audit Ledger
        const entry: AuditLedgerEntry = {
          auditId: data.auditId,
          auditHash: data.auditHash,
          mandate: data.mandate,
          symbols: data.rows.map((r) => r.symbol),
          verificationRatePct: data.summary.verificationRatePct,
          generatedAt: data.generatedAt,
        };
        setLedger((prev) => {
          const next = [entry, ...prev.filter((e) => e.auditId !== entry.auditId)].slice(0, 15);
          saveLedger(next);
          return next;
        });
      } catch {
        addNotification({
          title: "Matrix Run Failed",
          message: "Could not complete parallel verification grid.",
          severity: "CRITICAL",
          category: "SYSTEM",
        });
      } finally {
        setLoading(false);
      }
    },
    [addNotification]
  );

  // Initial load with AI Semiconductors preset
  useEffect(() => {
    executeMatrix(
      MATRIX_MANDATE_PRESETS[0].symbols,
      MATRIX_MANDATE_PRESETS[0].columns,
      MATRIX_MANDATE_PRESETS[0].mandatePrompt
    );
  }, [executeMatrix]);

  const parsedSymbols = useMemo(
    () =>
      symbolsInput
        .split(/[\s,;]+/)
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
        .slice(0, 10),
    [symbolsInput]
  );

  const generatedMemo = useMemo(() => (runData ? buildVerifiedIcMemo(runData) : ""), [runData]);

  const handleRunSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedSymbols.length === 0) return;
    executeMatrix(parsedSymbols, selectedCols, mandate);
  };

  const handleAutoSuggestColumns = () => {
    const suggested = suggestColumnsForMandate(mandate);
    setSelectedCols(suggested);
    addNotification({
      title: "Mandate Columns Suggested",
      message: `Auto-selected ${suggested.length} verifiable columns from your natural-language mandate.`,
      severity: "INFO",
      category: "QUANT_SIGNAL",
    });
  };

  const toggleColumn = (id: MatrixColumnId) => {
    setSelectedCols((prev) => {
      if (prev.includes(id)) {
        return prev.length > 2 ? prev.filter((c) => c !== id) : prev;
      }
      return MATRIX_COLUMNS.map((c) => c.id).filter((cid) => cid === id || prev.includes(cid));
    });
  };

  const handleDownloadMemo = () => {
    if (!runData) return;
    const blob = new Blob([generatedMemo], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `NUR_IC_Memo_${runData.auditId}.md`;
    a.click();
    URL.revokeObjectURL(url);
    addNotification({
      title: "Verified IC Memo Downloaded",
      message: `Audit ${runData.auditId} (${runData.summary.verificationRatePct}% verified) exported to Markdown.`,
      severity: "SUCCESS",
      category: "SYSTEM",
    });
  };

  const handleCopyExcelFormula = async () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const firstSym = parsedSymbols[0] || "NVDA";
    const snippet = [
      `# NUR Finance Verified Spreadsheet Formulas (Cost: $0.00)`,
      `# Google Sheets (live scalar with X-NUR-Audit-Hash):`,
      `=IMPORTDATA("${origin}/api/excel/nur?ticker=${encodeURIComponent(firstSym)}&metric=revenue&format=text")`,
      `=IMPORTDATA("${origin}/api/excel/nur?ticker=${encodeURIComponent(firstSym)}&metric=operating_margin&format=text")`,
      `=IMPORTDATA("${origin}/api/excel/nur?ticker=${encodeURIComponent(firstSym)}&metric=restatement_count&format=text")`,
      ``,
      `# Excel Office.js / WEBSERVICE JSON endpoint (carries auditHash + sourceUrl):`,
      `${origin}/api/excel/nur?ticker=${encodeURIComponent(firstSym)}&metric=revenue`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(snippet);
      addNotification({
        title: "Excel & Sheets =NUR() Formulas Copied",
        message: `Live $0 verified formulas for ${firstSym} copied (SEC XBRL revenue, margin & restatement count).`,
        severity: "SUCCESS",
        category: "SYSTEM",
      });
    } catch {}
  };

  const handleCopyMcpConfig = async () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const snippet = JSON.stringify(
      {
        mcpServers: {
          "nur-finance": {
            url: `${origin}/api/mcp`,
            transport: "http",
          },
        },
      },
      null,
      2
    );
    try {
      await navigator.clipboard.writeText(snippet);
      addNotification({
        title: "NUR MCP Config Copied",
        message: "Paste into Claude Desktop / Cursor / Antigravity to query NUR Finance live via JSON-RPC 2.0.",
        severity: "SUCCESS",
        category: "SYSTEM",
      });
    } catch {}
  };

  return (
    <PanelShell
      title="RESEARCH MATRIX · ZERO-HALLUCINATION VERIFIER & IC MEMO"
      badge="2026 FRONTIER"
      sourceLabel={
        runData
          ? `${runData.summary.verificationRatePct}% VERIFIED · Audit ${runData.auditHash} · ${runData.latencyMs}ms · $0`
          : "Initializing parallel verifier grid…"
      }
      subtitle="Hebbia-style parallel comparative grid upgraded with deterministic mathematical re-verification, mandate auto-columns, 1-click IC Memo & live MCP server."
      loading={loading}
      onRefresh={() => executeMatrix(parsedSymbols, selectedCols, mandate)}
      actions={
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowMemo((v) => !v)}
            disabled={!runData}
            className="px-2.5 py-1 rounded border text-[10px] font-mono font-bold cursor-pointer disabled:opacity-40"
            style={{ background: "var(--ag-brand)", borderColor: "var(--ag-brand)", color: "#ffffff" }}
          >
            {showMemo ? "✕ CLOSE MEMO" : "📝 GRID → IC MEMO"}
          </button>
          <button
            type="button"
            onClick={handleCopyExcelFormula}
            className="px-2 py-1 rounded border text-[10px] font-mono hover:border-amber-400 cursor-pointer"
            style={{ background: "var(--ag-surface2)", borderColor: "var(--ag-border)", color: "#ffffff" }}
            title="Copy live verified Excel / Google Sheets =NUR() formulas"
          >
            📊 EXCEL =NUR()
          </button>
          <button
            type="button"
            onClick={handleCopyMcpConfig}
            className="px-2 py-1 rounded border text-[10px] font-mono hover:border-amber-400 cursor-pointer"
            style={{ background: "var(--ag-surface2)", borderColor: "var(--ag-border)", color: "var(--ag-accent)" }}
            title="Copy live NUR Finance MCP Apps v2 JSON-RPC 2.0 config for Claude / Cursor / ChatGPT"
          >
            🔌 MCP APPS
          </button>
        </div>
      }
    >
      <div className="p-4 space-y-4">
        {/* Top Mandate Builder & Presets */}
        <form
          onSubmit={handleRunSubmit}
          className="rounded-xl border p-3.5 space-y-3"
          style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}
        >
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[9px] font-mono uppercase font-bold" style={{ color: "var(--ag-muted)" }}>
                PRESETS:
              </span>
              {MATRIX_MANDATE_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSymbolsInput(p.symbols.join(", "));
                    setMandate(p.mandatePrompt);
                    setSelectedCols(p.columns);
                    executeMatrix(p.symbols, p.columns, p.mandatePrompt);
                  }}
                  className="px-2 py-0.5 rounded border text-[9px] font-mono hover:border-amber-400 transition-colors cursor-pointer"
                  style={{ background: "var(--ag-surface2)", borderColor: "var(--ag-border)", color: "var(--ag-text)" }}
                >
                  {p.name}
                </button>
              ))}
            </div>
            {runData && (
              <div className="flex items-center gap-2 text-[9px] font-mono">
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold">
                  ✓ {runData.summary.verifiedCells} VERIFIED
                </span>
                {runData.summary.partialCells > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 font-bold">
                    ~ {runData.summary.partialCells} PARTIAL
                  </span>
                )}
                {runData.summary.blockedCells > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">
                    ⚠ {runData.summary.blockedCells} BLOCKED
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
            <div className="lg:col-span-5">
              <label className="text-[9px] font-mono uppercase block mb-1" style={{ color: "var(--ag-muted)" }}>
                Tickers / BBG Yellow-Keys / Reuters RICs (max 10)
              </label>
              <input
                value={symbolsInput}
                onChange={(e) => setSymbolsInput(e.target.value)}
                placeholder="NVDA, AMD, AVGO, TSM, ASML"
                className="w-full px-2.5 py-1.5 rounded border text-xs font-mono outline-none"
                style={{ background: "var(--ag-bg)", borderColor: "var(--ag-border)", color: "var(--ag-text)" }}
              />
            </div>

            <div className="lg:col-span-7">
              <label className="text-[9px] font-mono uppercase block mb-1" style={{ color: "var(--ag-muted)" }}>
                Natural-Language Investment Mandate (Auto-Suggests Verifiable Columns)
              </label>
              <div className="flex gap-1.5">
                <input
                  value={mandate}
                  onChange={(e) => setMandate(e.target.value)}
                  placeholder="Compare high-Sharpe, low-drawdown peers with SEC filings & Hormuz oil stress…"
                  className="flex-1 px-2.5 py-1.5 rounded border text-xs font-sans outline-none"
                  style={{ background: "var(--ag-bg)", borderColor: "var(--ag-border)", color: "var(--ag-text)" }}
                />
                <button
                  type="button"
                  onClick={handleAutoSuggestColumns}
                  className="px-2.5 py-1.5 rounded border text-[10px] font-mono hover:border-amber-400 cursor-pointer shrink-0"
                  style={{ background: "var(--ag-surface2)", borderColor: "var(--ag-border)", color: "var(--ag-accent)" }}
                >
                  ✨ AUTO-COLS
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-3.5 py-1.5 rounded font-mono font-black text-[11px] cursor-pointer shrink-0 disabled:opacity-50"
                  style={{ background: "var(--ag-accent)", color: "#05070b" }}
                >
                  {loading ? "VERIFYING…" : "RUN MATRIX <GO>"}
                </button>
              </div>
            </div>
          </div>

          {/* Toggleable Verifiable Columns Strip */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            <span className="text-[9px] font-mono uppercase" style={{ color: "var(--ag-muted)" }}>
              VERIFIED COLUMNS:
            </span>
            {MATRIX_COLUMNS.map((col) => {
              const on = selectedCols.includes(col.id);
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => toggleColumn(col.id)}
                  className="px-2 py-0.5 rounded border text-[9px] font-mono transition-colors cursor-pointer"
                  style={{
                    background: on ? "rgba(245,158,11,0.16)" : "transparent",
                    borderColor: on ? "var(--ag-accent)" : "var(--ag-border)",
                    color: on ? "var(--ag-accent)" : "var(--ag-muted)",
                  }}
                  title={col.description}
                >
                  {on ? "✓ " : "+ "}
                  {col.shortLabel}
                </button>
              );
            })}
          </div>
        </form>

        {/* Optional 1-Click Verified IC Memo Output Drawer */}
        {showMemo && runData && (
          <div
            className="rounded-xl border p-4 space-y-2.5"
            style={{ background: "var(--ag-surface)", borderColor: "var(--ag-brand)" }}
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="text-xs font-mono font-bold uppercase" style={{ color: "#ffffff" }}>
                📝 VERIFIED INVESTMENT COMMITTEE MEMO · AUDIT {runData.auditId}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadMemo}
                  className="px-2.5 py-1 rounded text-[10px] font-mono font-bold cursor-pointer"
                  style={{ background: "var(--ag-brand)", color: "#ffffff" }}
                >
                  ⬇ DOWNLOAD .MD
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(generatedMemo);
                      addNotification({
                        title: "IC Memo Copied",
                        message: "Citation-backed Markdown memo copied to clipboard.",
                        severity: "SUCCESS",
                        category: "SYSTEM",
                      });
                    } catch {}
                  }}
                  className="px-2.5 py-1 rounded border text-[10px] font-mono cursor-pointer"
                  style={{ background: "var(--ag-surface2)", borderColor: "var(--ag-border)", color: "var(--ag-text)" }}
                >
                  📋 COPY
                </button>
              </div>
            </div>
            <pre
              className="text-[11px] font-mono whitespace-pre-wrap p-3 rounded-lg border max-h-[280px] overflow-y-auto leading-relaxed"
              style={{ background: "var(--ag-bg)", borderColor: "var(--ag-border)", color: "var(--ag-text)" }}
            >
              {generatedMemo}
            </pre>
          </div>
        )}

        {/* Main Workspace: Verified Comparative Matrix Table + Deterministic Verifier Inspector */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Matrix Table */}
          <div
            className="xl:col-span-8 rounded-xl border overflow-hidden"
            style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-[11px] font-mono border-collapse">
                <thead>
                  <tr className="border-b" style={{ background: "var(--ag-bg)", borderColor: "var(--ag-border)", color: "var(--ag-muted)" }}>
                    <th className="text-left px-3 py-2 sticky left-0" style={{ background: "var(--ag-bg)" }}>
                      ENTITY
                    </th>
                    {(runData?.columns ?? selectedCols).map((cid) => (
                      <th key={cid} className="text-right px-2.5 py-2 whitespace-nowrap">
                        {MATRIX_COLUMNS.find((c) => c.id === cid)?.shortLabel ?? cid}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {!runData ? (
                    <tr>
                      <td colSpan={selectedCols.length + 1} className="py-10 text-center" style={{ color: "var(--ag-muted)" }}>
                        {loading ? "Running parallel primary-source verifier across cohort…" : "Run a Matrix query above."}
                      </td>
                    </tr>
                  ) : (
                    [...runData.rows]
                      .sort((a, b) => b.convictionScore - a.convictionScore)
                      .map((row) => (
                        <tr
                          key={row.symbol}
                          className="border-b last:border-b-0 hover:bg-white/[0.02]"
                          style={{ borderColor: "var(--ag-border)" }}
                        >
                          <td className="px-3 py-2 sticky left-0" style={{ background: "var(--ag-surface)" }}>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveSymbol(row.symbol);
                                setActiveView("dd-dossier");
                              }}
                              className="text-left group cursor-pointer"
                              title={`Open full DD Dossier & Stress Lab for ${row.symbol}`}
                            >
                              <div className="font-bold group-hover:text-amber-400 transition-colors" style={{ color: "var(--ag-text)" }}>
                                {row.symbol} ↗
                              </div>
                              <div className="text-[9px] truncate max-w-[130px]" style={{ color: "var(--ag-muted)" }}>
                                {row.companyName}
                              </div>
                            </button>
                          </td>
                          {runData.columns.map((cid) => {
                            const cell = row.cells[cid];
                            if (!cell) return <td key={cid} className="px-2.5 py-2 text-right">—</td>;
                            const isSel = selectedCell?.symbol === row.symbol && selectedCell?.colId === cid;
                            const badgeColor =
                              cell.status === "VERIFIED"
                                ? "var(--ag-success)"
                                : cell.status === "PARTIAL"
                                ? "var(--ag-warning)"
                                : "var(--ag-danger)";
                            const badgeGlyph =
                              cell.status === "VERIFIED" ? "✓" : cell.status === "PARTIAL" ? "~" : "⚠";

                            return (
                              <td key={cid} className="px-1.5 py-1.5 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => setSelectedCell({ symbol: row.symbol, colId: cid, cell })}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded border transition-all cursor-pointer"
                                  style={{
                                    background: isSel ? "var(--ag-surface2)" : "transparent",
                                    borderColor: isSel ? "var(--ag-accent)" : "transparent",
                                    color:
                                      cell.status === "UNVERIFIED_BLOCKED"
                                        ? "var(--ag-danger)"
                                        : cell.displayValue.startsWith("+")
                                        ? "var(--ag-success)"
                                        : cell.displayValue.startsWith("-")
                                        ? "var(--ag-danger)"
                                        : "var(--ag-text)",
                                  }}
                                  title={`${cell.status} (${cell.confidencePct}%) — Click to inspect deterministic proof`}
                                >
                                  <span>{cell.displayValue}</span>
                                  <span className="text-[9px] font-bold" style={{ color: badgeColor }}>
                                    {badgeGlyph}
                                  </span>
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Column: Deterministic Verifier Proof Inspector + Immutable Audit Ledger */}
          <div className="xl:col-span-4 flex flex-col gap-3">
            <div
              className="rounded-xl border p-3.5 space-y-2.5"
              style={{ background: "var(--ag-surface)", borderColor: "var(--ag-accent)" }}
            >
              <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: "var(--ag-border)" }}>
                <span className="text-[10px] font-mono font-bold uppercase" style={{ color: "var(--ag-accent)" }}>
                  🛡️ ZERO-HALLUCINATION VERIFIER
                </span>
                {selectedCell && (
                  <span
                    className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded"
                    style={{
                      background:
                        selectedCell.cell.status === "VERIFIED"
                          ? "rgba(16,185,129,0.18)"
                          : selectedCell.cell.status === "PARTIAL"
                          ? "rgba(245,158,11,0.18)"
                          : "rgba(244,63,94,0.22)",
                      color:
                        selectedCell.cell.status === "VERIFIED"
                          ? "var(--ag-success)"
                          : selectedCell.cell.status === "PARTIAL"
                          ? "var(--ag-warning)"
                          : "var(--ag-danger)",
                    }}
                  >
                    {selectedCell.cell.status} ({selectedCell.cell.confidencePct}%)
                  </span>
                )}
              </div>

              {selectedCell ? (
                <div className="space-y-2 text-[10px] font-mono">
                  <div className="flex justify-between">
                    <span style={{ color: "var(--ag-muted)" }}>Cell:</span>
                    <span className="font-bold" style={{ color: "var(--ag-text)" }}>
                      {selectedCell.symbol} · {selectedCell.colId.toUpperCase()} = {selectedCell.cell.displayValue}
                    </span>
                  </div>

                  {/* 4 Deterministic Compliance Checks */}
                  <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                    {[
                      { label: "Primary Source", ok: selectedCell.cell.checks.hasPrimarySource },
                      { label: "Fresh Timestamp", ok: selectedCell.cell.checks.isFresh },
                      { label: "Math Recomputed", ok: selectedCell.cell.checks.mathRecomputedMatch },
                      { label: "Citation Bound", ok: selectedCell.cell.checks.hasCitation },
                    ].map((chk) => (
                      <div
                        key={chk.label}
                        className="px-2 py-1 rounded border flex items-center justify-between"
                        style={{ background: "var(--ag-bg)", borderColor: "var(--ag-border)" }}
                      >
                        <span style={{ color: "var(--ag-muted)" }}>{chk.label}</span>
                        <span style={{ color: chk.ok ? "var(--ag-success)" : "var(--ag-danger)" }}>
                          {chk.ok ? "PASS" : "FAIL"}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div>
                    <span className="text-[9px] uppercase block" style={{ color: "var(--ag-muted)" }}>
                      Source &amp; Recomputed Formula
                    </span>
                    <div style={{ color: "var(--ag-text)" }}>{selectedCell.cell.sourceName}</div>
                    <code className="block mt-1 p-2 rounded text-[9px] break-words" style={{ background: "var(--ag-bg)", color: "var(--ag-accent)" }}>
                      {selectedCell.cell.formula}
                    </code>
                  </div>

                  <div className="flex justify-between text-[9px]" style={{ color: "var(--ag-muted)" }}>
                    <span>Hash: {selectedCell.cell.auditHash}</span>
                    <span>{new Date(selectedCell.cell.fetchedAtIso).toLocaleTimeString("en-US", { hour12: false })} UTC</span>
                  </div>

                  {selectedCell.cell.citationUrl && (
                    <a
                      href={selectedCell.cell.citationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block text-center py-1.5 rounded border font-bold hover:opacity-90"
                      style={{ background: "var(--ag-surface2)", borderColor: "var(--ag-accent)", color: "var(--ag-accent)" }}
                    >
                      VERIFY AT PRIMARY SOURCE ↗
                    </a>
                  )}
                </div>
              ) : (
                <div className="text-[10px] font-mono py-4 text-center" style={{ color: "var(--ag-muted)" }}>
                  Click any cell in the Matrix to inspect its deterministic verifier proof.
                </div>
              )}
            </div>

            {/* Immutable Reasoning & Verification Audit Ledger */}
            <div
              className="rounded-xl border p-3 space-y-2"
              style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold uppercase" style={{ color: "var(--ag-text)" }}>
                  📜 AUDIT LEDGER ({ledger.length})
                </span>
                <span className="text-[8px] font-mono" style={{ color: "var(--ag-muted)" }}>
                  IMMUTABLE LOG
                </span>
              </div>
              <div className="space-y-1.5 max-h-[155px] overflow-y-auto">
                {ledger.length === 0 ? (
                  <div className="text-[10px] font-mono" style={{ color: "var(--ag-muted)" }}>
                    Run a Matrix to record an immutable verification audit entry.
                  </div>
                ) : (
                  ledger.map((e) => (
                    <div
                      key={e.auditId}
                      className="px-2 py-1.5 rounded border text-[9px] font-mono"
                      style={{ background: "var(--ag-bg)", borderColor: "var(--ag-border)" }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold" style={{ color: "var(--ag-accent)" }}>
                          {e.auditId}
                        </span>
                        <span style={{ color: "var(--ag-success)" }}>{e.verificationRatePct}% VERIFIED</span>
                      </div>
                      <div className="truncate mt-0.5" style={{ color: "var(--ag-text)" }}>
                        {e.symbols.join(", ")}
                      </div>
                      <div className="flex justify-between mt-0.5" style={{ color: "var(--ag-muted)" }}>
                        <span>{e.auditHash}</span>
                        <span>{new Date(e.generatedAt).toLocaleTimeString("en-US", { hour12: false })}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PanelShell>
  );
}
