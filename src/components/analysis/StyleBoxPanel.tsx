"use client";

import React, { useState, useMemo } from "react";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface StyleBoxPanelProps {
  className?: string;
}

type StyleValue = "Value" | "Blend" | "Growth";
type SizeValue = "Large" | "Mid" | "Small";
type ViewMode = "portfolio" | "fund-drift";

interface Holding {
  name: string;
  ticker: string;
  weight: number;
  style: StyleValue;
  size: SizeValue;
  moatRating: "Wide" | "Narrow" | "None";
  fairValue: number;
  currentPrice: number;
  starRating: number;
}

interface FundSnapshot {
  date: string;
  style: StyleValue;
  size: SizeValue;
  valueScore: number;
  growthScore: number;
  sizeScore: number;
}

// ─── Mock Data ──────────────────────────────────────────────────────────────

const HOLDINGS: Holding[] = [
  { name: "Apple Inc.", ticker: "AAPL", weight: 8.2, style: "Growth", size: "Large", moatRating: "Wide", fairValue: 185, currentPrice: 192, starRating: 3 },
  { name: "Microsoft Corp.", ticker: "MSFT", weight: 7.8, style: "Growth", size: "Large", moatRating: "Wide", fairValue: 420, currentPrice: 415, starRating: 3 },
  { name: "Berkshire Hathaway", ticker: "BRK.B", weight: 5.4, style: "Value", size: "Large", moatRating: "Wide", fairValue: 410, currentPrice: 385, starRating: 4 },
  { name: "JPMorgan Chase", ticker: "JPM", weight: 4.8, style: "Value", size: "Large", moatRating: "Wide", fairValue: 210, currentPrice: 198, starRating: 4 },
  { name: "NVIDIA Corp.", ticker: "NVDA", weight: 6.2, style: "Growth", size: "Large", moatRating: "Wide", fairValue: 120, currentPrice: 135, starRating: 2 },
  { name: "Johnson & Johnson", ticker: "JNJ", weight: 3.8, style: "Value", size: "Large", moatRating: "Wide", fairValue: 175, currentPrice: 158, starRating: 4 },
  { name: "Procter & Gamble", ticker: "PG", weight: 3.2, style: "Blend", size: "Large", moatRating: "Wide", fairValue: 168, currentPrice: 162, starRating: 3 },
  { name: "Palo Alto Networks", ticker: "PANW", weight: 2.8, style: "Growth", size: "Mid", moatRating: "Narrow", fairValue: 320, currentPrice: 310, starRating: 3 },
  { name: "Chipotle Mexican", ticker: "CMG", weight: 2.4, style: "Growth", size: "Mid", moatRating: "Narrow", fairValue: 62, currentPrice: 58, starRating: 4 },
  { name: "Regions Financial", ticker: "RF", weight: 1.8, style: "Value", size: "Mid", moatRating: "None", fairValue: 22, currentPrice: 20, starRating: 4 },
  { name: "First Solar", ticker: "FSLR", weight: 1.6, style: "Growth", size: "Mid", moatRating: "Narrow", fairValue: 240, currentPrice: 215, starRating: 4 },
  { name: "Crocs Inc.", ticker: "CROX", weight: 1.4, style: "Value", size: "Small", moatRating: "Narrow", fairValue: 145, currentPrice: 118, starRating: 5 },
  { name: "Axon Enterprise", ticker: "AXON", weight: 1.2, style: "Growth", size: "Small", moatRating: "Narrow", fairValue: 340, currentPrice: 362, starRating: 2 },
  { name: "Agilon Health", ticker: "AGL", weight: 0.8, style: "Blend", size: "Small", moatRating: "None", fairValue: 8, currentPrice: 5, starRating: 5 },
  { name: "Dillard's Inc.", ticker: "DDS", weight: 0.6, style: "Value", size: "Small", moatRating: "None", fairValue: 420, currentPrice: 380, starRating: 4 },
  { name: "Comfort Systems", ticker: "FIX", weight: 1.2, style: "Blend", size: "Mid", moatRating: "Narrow", fairValue: 380, currentPrice: 365, starRating: 3 },
];

const FUND_DRIFT: FundSnapshot[] = [
  { date: "2020-Q1", style: "Blend", size: "Large", valueScore: 48, growthScore: 52, sizeScore: 78 },
  { date: "2020-Q3", style: "Blend", size: "Large", valueScore: 45, growthScore: 55, sizeScore: 76 },
  { date: "2021-Q1", style: "Growth", size: "Large", valueScore: 38, growthScore: 62, sizeScore: 74 },
  { date: "2021-Q3", style: "Growth", size: "Large", valueScore: 35, growthScore: 65, sizeScore: 72 },
  { date: "2022-Q1", style: "Growth", size: "Large", valueScore: 40, growthScore: 60, sizeScore: 70 },
  { date: "2022-Q3", style: "Blend", size: "Large", valueScore: 46, growthScore: 54, sizeScore: 71 },
  { date: "2023-Q1", style: "Blend", size: "Large", valueScore: 44, growthScore: 56, sizeScore: 69 },
  { date: "2023-Q3", style: "Growth", size: "Large", valueScore: 37, growthScore: 63, sizeScore: 67 },
  { date: "2024-Q1", style: "Growth", size: "Large", valueScore: 34, growthScore: 66, sizeScore: 65 },
  { date: "2024-Q3", style: "Growth", size: "Mid", valueScore: 36, growthScore: 64, sizeScore: 58 },
];

// ─── Helpers ────────────────────────────────────────────────────────────────

const STYLES: StyleValue[] = ["Value", "Blend", "Growth"];
const SIZES: SizeValue[] = ["Large", "Mid", "Small"];

function cellKey(style: StyleValue, size: SizeValue): string { return `${size}-${style}`; }

function styleCol(style: StyleValue): number { return STYLES.indexOf(style); }
function sizeRow(size: SizeValue): number { return SIZES.indexOf(size); }

function moatColor(m: string): string {
  if (m === "Wide") return "#3fb950";
  if (m === "Narrow") return "#f59e0b";
  return "#8b949e";
}

function starDisplay(n: number): string { return "★".repeat(n) + "☆".repeat(5 - n); }

function pvRatio(current: number, fair: number): { label: string; color: string } {
  const r = current / fair;
  if (r < 0.8) return { label: "Undervalued", color: "#3fb950" };
  if (r < 1.1) return { label: "Fair Value", color: "#f59e0b" };
  return { label: "Overvalued", color: "#f85149" };
}

// ─── Component ──────────────────────────────────────────────────────────────

export default function StyleBoxPanel({ className }: StyleBoxPanelProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("portfolio");
  const [selectedCell, setSelectedCell] = useState<string | null>(null);

  const cellWeights = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of SIZES) for (const st of STYLES) map[cellKey(st, s)] = 0;
    for (const h of HOLDINGS) map[cellKey(h.style, h.size)] += h.weight;
    return map;
  }, []);

  const maxWeight = useMemo(() => Math.max(...Object.values(cellWeights), 1), [cellWeights]);

  const cellHoldings = useMemo(() => {
    if (!selectedCell) return [];
    return HOLDINGS.filter(h => cellKey(h.style, h.size) === selectedCell);
  }, [selectedCell]);

  return (
    <div className={className} style={{ background: "#0a0c10", color: "#e6edf3", height: "100%", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "12px 16px 8px", borderBottom: "1px solid #1e2028", display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: "#a855f7", letterSpacing: 1 }}>MORNINGSTAR STYLE BOX</span>
        <div style={{ display: "flex", gap: 4, marginLeft: "auto" }}>
          {(["portfolio", "fund-drift"] as ViewMode[]).map(m => (
            <button
              key={m}
              onClick={() => setViewMode(m)}
              style={{
                background: viewMode === m ? "rgba(168,85,247,0.2)" : "transparent",
                color: viewMode === m ? "#a855f7" : "#8b949e",
                border: `1px solid ${viewMode === m ? "#a855f7" : "#30363d"}`,
                borderRadius: 4, padding: "2px 10px", fontSize: 10, cursor: "pointer", fontWeight: viewMode === m ? 600 : 400,
              }}
            >{m === "portfolio" ? "Portfolio" : "Style Drift"}</button>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, overflow: "auto", padding: 16 }}>
        {viewMode === "portfolio" ? (
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            {/* 3x3 Grid */}
            <div>
              <div style={{ display: "flex", marginBottom: 4 }}>
                <div style={{ width: 52 }} />
                {STYLES.map(st => (
                  <div key={st} style={{ width: 80, textAlign: "center", fontSize: 10, color: "#8b949e", fontWeight: 600 }}>{st}</div>
                ))}
              </div>
              {SIZES.map(sz => (
                <div key={sz} style={{ display: "flex", alignItems: "center" }}>
                  <div style={{ width: 52, fontSize: 10, color: "#8b949e", fontWeight: 600, textAlign: "right", paddingRight: 8 }}>{sz}</div>
                  {STYLES.map(st => {
                    const key = cellKey(st, sz);
                    const w = cellWeights[key];
                    const intensity = w / maxWeight;
                    const isSelected = selectedCell === key;
                    return (
                      <div
                        key={key}
                        onClick={() => setSelectedCell(isSelected ? null : key)}
                        style={{
                          width: 80, height: 64,
                          background: `rgba(168,85,247,${0.05 + intensity * 0.45})`,
                          border: `2px solid ${isSelected ? "#a855f7" : "rgba(168,85,247,0.2)"}`,
                          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                          cursor: "pointer", transition: "all 0.2s",
                          margin: 1, borderRadius: 2,
                        }}
                      >
                        <span style={{ fontSize: 16, fontWeight: 700, color: "#e6edf3" }}>{w.toFixed(1)}%</span>
                        <span style={{ fontSize: 9, color: "#8b949e" }}>{HOLDINGS.filter(h => cellKey(h.style, h.size) === key).length} stocks</span>
                      </div>
                    );
                  })}
                </div>
              ))}
              <div style={{ marginTop: 12, display: "flex", gap: 12, alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <div style={{ width: 12, height: 12, background: "rgba(168,85,247,0.1)", border: "1px solid rgba(168,85,247,0.3)", borderRadius: 2 }} />
                  <span style={{ fontSize: 9, color: "#8b949e" }}>Low</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <div style={{ width: 12, height: 12, background: "rgba(168,85,247,0.5)", border: "1px solid rgba(168,85,247,0.6)", borderRadius: 2 }} />
                  <span style={{ fontSize: 9, color: "#8b949e" }}>High</span>
                </div>
              </div>
            </div>

            {/* Moat Summary */}
            <div style={{ minWidth: 200 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#8b949e", marginBottom: 8, letterSpacing: 0.5 }}>ECONOMIC MOAT</div>
              {(["Wide", "Narrow", "None"] as const).map(m => {
                const count = HOLDINGS.filter(h => h.moatRating === m).length;
                const w = HOLDINGS.filter(h => h.moatRating === m).reduce((s, h) => s + h.weight, 0);
                return (
                  <div key={m} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: moatColor(m) }} />
                    <span style={{ fontSize: 11, color: moatColor(m), fontWeight: 600, width: 50 }}>{m}</span>
                    <span style={{ fontSize: 11, color: "#8b949e" }}>{count} stocks</span>
                    <span style={{ fontSize: 11, color: "#e6edf3", marginLeft: "auto", fontFamily: "monospace" }}>{w.toFixed(1)}%</span>
                  </div>
                );
              })}
              <div style={{ fontSize: 11, fontWeight: 600, color: "#8b949e", marginTop: 16, marginBottom: 8, letterSpacing: 0.5 }}>VALUATION</div>
              {(["Undervalued", "Fair Value", "Overvalued"] as const).map(label => {
                const color = label === "Undervalued" ? "#3fb950" : label === "Fair Value" ? "#f59e0b" : "#f85149";
                const count = HOLDINGS.filter(h => pvRatio(h.currentPrice, h.fairValue).label === label).length;
                return (
                  <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />
                    <span style={{ fontSize: 11, color, fontWeight: 600, width: 80 }}>{label}</span>
                    <span style={{ fontSize: 11, color: "#8b949e" }}>{count} stocks</span>
                  </div>
                );
              })}
            </div>

            {/* Cell detail */}
            {selectedCell && cellHoldings.length > 0 && (
              <div style={{ minWidth: 320, flex: 1 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#8b949e", marginBottom: 8, letterSpacing: 0.5 }}>
                  {selectedCell.replace("-", " / ").toUpperCase()} HOLDINGS
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th style={{ padding: "4px 6px", fontSize: 10, color: "#8b949e", textAlign: "left", borderBottom: "1px solid #1e2028" }}>Ticker</th>
                      <th style={{ padding: "4px 6px", fontSize: 10, color: "#8b949e", textAlign: "right", borderBottom: "1px solid #1e2028" }}>Weight</th>
                      <th style={{ padding: "4px 6px", fontSize: 10, color: "#8b949e", textAlign: "center", borderBottom: "1px solid #1e2028" }}>Moat</th>
                      <th style={{ padding: "4px 6px", fontSize: 10, color: "#8b949e", textAlign: "center", borderBottom: "1px solid #1e2028" }}>Stars</th>
                      <th style={{ padding: "4px 6px", fontSize: 10, color: "#8b949e", textAlign: "right", borderBottom: "1px solid #1e2028" }}>P/FV</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cellHoldings.map(h => {
                      const pv = pvRatio(h.currentPrice, h.fairValue);
                      return (
                        <tr key={h.ticker}>
                          <td style={{ padding: "4px 6px", fontSize: 11 }}>
                            <span style={{ color: "#58a6ff", fontWeight: 600 }}>{h.ticker}</span>
                            <span style={{ color: "#8b949e", fontSize: 9, marginLeft: 4 }}>{h.name}</span>
                          </td>
                          <td style={{ padding: "4px 6px", fontSize: 11, textAlign: "right", fontFamily: "monospace" }}>{h.weight.toFixed(1)}%</td>
                          <td style={{ padding: "4px 6px", fontSize: 10, textAlign: "center", color: moatColor(h.moatRating), fontWeight: 600 }}>{h.moatRating}</td>
                          <td style={{ padding: "4px 6px", fontSize: 10, textAlign: "center", color: "#f59e0b" }}>{starDisplay(h.starRating)}</td>
                          <td style={{ padding: "4px 6px", fontSize: 11, textAlign: "right", color: pv.color, fontFamily: "monospace" }}>{(h.currentPrice / h.fairValue).toFixed(2)}x</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          /* Fund Drift View */
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: "#8b949e", marginBottom: 12, letterSpacing: 0.5 }}>STYLE DRIFT ANALYSIS</div>
            <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
              {/* Drift timeline */}
              <div style={{ flex: 1, minWidth: 400 }}>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 180 }}>
                  {FUND_DRIFT.map((snap, i) => (
                    <div key={snap.date} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", gap: 1 }}>
                        <div style={{ width: "100%", height: snap.growthScore * 1.2, background: `rgba(168,85,247,${0.3 + (snap.growthScore / 100) * 0.5})`, borderRadius: "2px 2px 0 0", transition: "height 0.3s" }} title={`Growth: ${snap.growthScore}`} />
                        <div style={{ width: "100%", height: snap.valueScore * 1.2, background: `rgba(0,212,170,${0.3 + (snap.valueScore / 100) * 0.5})`, borderRadius: "0 0 2px 2px", transition: "height 0.3s" }} title={`Value: ${snap.valueScore}`} />
                      </div>
                      <span style={{ fontSize: 8, color: "#8b949e", transform: "rotate(-45deg)", transformOrigin: "center", whiteSpace: "nowrap" }}>{snap.date}</span>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 16, marginTop: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <div style={{ width: 12, height: 12, background: "rgba(168,85,247,0.6)", borderRadius: 2 }} />
                    <span style={{ fontSize: 9, color: "#8b949e" }}>Growth Score</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <div style={{ width: 12, height: 12, background: "rgba(0,212,170,0.6)", borderRadius: 2 }} />
                    <span style={{ fontSize: 9, color: "#8b949e" }}>Value Score</span>
                  </div>
                </div>
              </div>

              {/* Drift mini style boxes */}
              <div style={{ minWidth: 200 }}>
                <div style={{ fontSize: 10, color: "#8b949e", marginBottom: 6 }}>Style Box Path (earliest → latest)</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 40px)", gridTemplateRows: "repeat(3, 32px)", gap: 1 }}>
                  {SIZES.map(sz => STYLES.map(st => {
                    const hits = FUND_DRIFT.filter(s => s.style === st && s.size === sz);
                    const isLatest = hits.length > 0 && FUND_DRIFT[FUND_DRIFT.length - 1].style === st && FUND_DRIFT[FUND_DRIFT.length - 1].size === sz;
                    return (
                      <div key={`${sz}-${st}`} style={{
                        background: hits.length > 0 ? `rgba(168,85,247,${0.1 + (hits.length / FUND_DRIFT.length) * 0.6})` : "rgba(255,255,255,0.03)",
                        border: isLatest ? "2px solid #a855f7" : "1px solid rgba(255,255,255,0.06)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 9, color: hits.length > 0 ? "#e6edf3" : "#484f58", borderRadius: 2,
                      }}>{hits.length > 0 ? hits.length : ""}</div>
                    );
                  }))}
                </div>
                <div style={{ marginTop: 8, fontSize: 9, color: "#8b949e" }}>
                  Current: <span style={{ color: "#a855f7", fontWeight: 600 }}>{FUND_DRIFT[FUND_DRIFT.length - 1].style} / {FUND_DRIFT[FUND_DRIFT.length - 1].size}</span>
                </div>
              </div>
            </div>

            {/* Timeline table */}
            <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 16 }}>
              <thead>
                <tr>
                  <th style={{ padding: "4px 8px", fontSize: 10, color: "#8b949e", textAlign: "left", borderBottom: "1px solid #1e2028" }}>Period</th>
                  <th style={{ padding: "4px 8px", fontSize: 10, color: "#8b949e", textAlign: "center", borderBottom: "1px solid #1e2028" }}>Style</th>
                  <th style={{ padding: "4px 8px", fontSize: 10, color: "#8b949e", textAlign: "center", borderBottom: "1px solid #1e2028" }}>Size</th>
                  <th style={{ padding: "4px 8px", fontSize: 10, color: "#8b949e", textAlign: "right", borderBottom: "1px solid #1e2028" }}>Value Score</th>
                  <th style={{ padding: "4px 8px", fontSize: 10, color: "#8b949e", textAlign: "right", borderBottom: "1px solid #1e2028" }}>Growth Score</th>
                  <th style={{ padding: "4px 8px", fontSize: 10, color: "#8b949e", textAlign: "right", borderBottom: "1px solid #1e2028" }}>Size Score</th>
                </tr>
              </thead>
              <tbody>
                {FUND_DRIFT.map((snap, i) => (
                  <tr key={snap.date} style={{ background: i === FUND_DRIFT.length - 1 ? "rgba(168,85,247,0.08)" : "transparent" }}>
                    <td style={{ padding: "4px 8px", fontSize: 11 }}>{snap.date}</td>
                    <td style={{ padding: "4px 8px", fontSize: 11, textAlign: "center", color: snap.style === "Growth" ? "#a855f7" : snap.style === "Value" ? "#00d4aa" : "#f59e0b" }}>{snap.style}</td>
                    <td style={{ padding: "4px 8px", fontSize: 11, textAlign: "center" }}>{snap.size}</td>
                    <td style={{ padding: "4px 8px", fontSize: 11, textAlign: "right", fontFamily: "monospace", color: "#00d4aa" }}>{snap.valueScore}</td>
                    <td style={{ padding: "4px 8px", fontSize: 11, textAlign: "right", fontFamily: "monospace", color: "#a855f7" }}>{snap.growthScore}</td>
                    <td style={{ padding: "4px 8px", fontSize: 11, textAlign: "right", fontFamily: "monospace" }}>{snap.sizeScore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
