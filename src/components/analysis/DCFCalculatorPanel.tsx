"use client";

import React, { useState, useMemo, useCallback } from "react";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface DCFCalculatorPanelProps {
  className?: string;
}

type TerminalMethod = "gordon" | "exitMultiple";

interface DCFInputs {
  companyName: string;
  currentRevenue: number;
  sharesOutstanding: number;
  currentPrice: number;
  netDebt: number;
  revenueGrowth: number[];
  ebitdaMargin: number;
  taxRate: number;
  capexPct: number;
  nwcPct: number;
  wacc: number;
  terminalMethod: TerminalMethod;
  terminalGrowth: number;
  exitMultiple: number;
}

interface YearProjection {
  year: number;
  revenue: number;
  ebitda: number;
  taxes: number;
  capex: number;
  nwcChange: number;
  fcf: number;
  discountFactor: number;
  pvFcf: number;
}

// ─── Mock Presets ───────────────────────────────────────────────────────────

const PRESETS: Record<string, Omit<DCFInputs, "wacc" | "terminalMethod" | "terminalGrowth" | "exitMultiple">> = {
  AAPL: { companyName: "Apple Inc.", currentRevenue: 385, sharesOutstanding: 15.4, currentPrice: 192, netDebt: -65, revenueGrowth: [5, 6, 7, 6, 5], ebitdaMargin: 35, taxRate: 16, capexPct: 3, nwcPct: 1 },
  MSFT: { companyName: "Microsoft Corp.", currentRevenue: 236, sharesOutstanding: 7.43, currentPrice: 415, netDebt: -47, revenueGrowth: [15, 14, 13, 12, 10], ebitdaMargin: 53, taxRate: 18, capexPct: 12, nwcPct: 2 },
  NVDA: { companyName: "NVIDIA Corp.", currentRevenue: 80, sharesOutstanding: 24.5, currentPrice: 135, netDebt: -18, revenueGrowth: [50, 35, 25, 18, 12], ebitdaMargin: 65, taxRate: 12, capexPct: 4, nwcPct: 3 },
  GOOGL: { companyName: "Alphabet Inc.", currentRevenue: 340, sharesOutstanding: 12.3, currentPrice: 175, netDebt: -100, revenueGrowth: [12, 11, 10, 9, 8], ebitdaMargin: 38, taxRate: 14, capexPct: 14, nwcPct: 2 },
  META: { companyName: "Meta Platforms Inc.", currentRevenue: 160, sharesOutstanding: 2.54, currentPrice: 520, netDebt: -42, revenueGrowth: [18, 15, 12, 10, 8], ebitdaMargin: 48, taxRate: 15, capexPct: 18, nwcPct: 2 },
};

// ─── Component ──────────────────────────────────────────────────────────────

export default function DCFCalculatorPanel({ className }: DCFCalculatorPanelProps) {
  const [inputs, setInputs] = useState<DCFInputs>({
    ...PRESETS.AAPL,
    wacc: 10,
    terminalMethod: "gordon",
    terminalGrowth: 3,
    exitMultiple: 20,
  });

  const [sensitivityAxis, setSensitivityAxis] = useState<"wacc-growth" | "wacc-margin">("wacc-growth");

  const setField = useCallback(<K extends keyof DCFInputs>(key: K, value: DCFInputs[K]) => {
    setInputs(prev => ({ ...prev, [key]: value }));
  }, []);

  const setGrowth = useCallback((idx: number, val: number) => {
    setInputs(prev => {
      const next = [...prev.revenueGrowth];
      next[idx] = val;
      return { ...prev, revenueGrowth: next };
    });
  }, []);

  const loadPreset = useCallback((ticker: string) => {
    const p = PRESETS[ticker];
    if (p) setInputs(prev => ({ ...prev, ...p }));
  }, []);

  const projections = useMemo((): YearProjection[] => {
    const years: YearProjection[] = [];
    let rev = inputs.currentRevenue;
    for (let i = 0; i < 5; i++) {
      rev = rev * (1 + inputs.revenueGrowth[i] / 100);
      const ebitda = rev * (inputs.ebitdaMargin / 100);
      const taxes = ebitda * (inputs.taxRate / 100);
      const capex = rev * (inputs.capexPct / 100);
      const nwcChange = rev * (inputs.nwcPct / 100);
      const fcf = ebitda - taxes - capex - nwcChange;
      const df = 1 / Math.pow(1 + inputs.wacc / 100, i + 1);
      years.push({ year: i + 1, revenue: rev, ebitda, taxes, capex, nwcChange, fcf, discountFactor: df, pvFcf: fcf * df });
    }
    return years;
  }, [inputs]);

  const valuation = useMemo(() => {
    const pvFcfSum = projections.reduce((s, p) => s + p.pvFcf, 0);
    const lastFcf = projections[projections.length - 1]?.fcf ?? 0;
    const lastEbitda = projections[projections.length - 1]?.ebitda ?? 0;
    const df5 = 1 / Math.pow(1 + inputs.wacc / 100, 5);

    let terminalValue: number;
    if (inputs.terminalMethod === "gordon") {
      terminalValue = (lastFcf * (1 + inputs.terminalGrowth / 100)) / (inputs.wacc / 100 - inputs.terminalGrowth / 100);
    } else {
      terminalValue = lastEbitda * inputs.exitMultiple;
    }

    const pvTerminal = terminalValue * df5;
    const enterpriseValue = pvFcfSum + pvTerminal;
    const equityValue = enterpriseValue - inputs.netDebt;
    const impliedPrice = equityValue / inputs.sharesOutstanding;
    const upside = ((impliedPrice - inputs.currentPrice) / inputs.currentPrice) * 100;

    return { pvFcfSum, terminalValue, pvTerminal, enterpriseValue, equityValue, impliedPrice, upside };
  }, [projections, inputs]);

  const sensitivityTable = useMemo(() => {
    const waccRange = [-2, -1, 0, 1, 2].map(d => inputs.wacc + d);
    let secondRange: number[];
    let secondLabel: string;

    if (sensitivityAxis === "wacc-growth") {
      secondRange = [-1, -0.5, 0, 0.5, 1].map(d => inputs.terminalGrowth + d);
      secondLabel = "Terminal Growth";
    } else {
      secondRange = [-4, -2, 0, 2, 4].map(d => inputs.ebitdaMargin + d);
      secondLabel = "EBITDA Margin";
    }

    const cells: number[][] = [];
    for (const w of waccRange) {
      const row: number[] = [];
      for (const s of secondRange) {
        let rev = inputs.currentRevenue;
        let pvSum = 0;
        let lastFcf = 0;
        let lastEbitda = 0;
        const margin = sensitivityAxis === "wacc-margin" ? s : inputs.ebitdaMargin;
        const tg = sensitivityAxis === "wacc-growth" ? s : inputs.terminalGrowth;

        for (let i = 0; i < 5; i++) {
          rev = rev * (1 + inputs.revenueGrowth[i] / 100);
          const ebitda = rev * (margin / 100);
          const taxes = ebitda * (inputs.taxRate / 100);
          const capex = rev * (inputs.capexPct / 100);
          const nwc = rev * (inputs.nwcPct / 100);
          const fcf = ebitda - taxes - capex - nwc;
          const df = 1 / Math.pow(1 + w / 100, i + 1);
          pvSum += fcf * df;
          lastFcf = fcf;
          lastEbitda = ebitda;
        }

        const df5 = 1 / Math.pow(1 + w / 100, 5);
        let tv: number;
        if (inputs.terminalMethod === "gordon") {
          const denom = w / 100 - tg / 100;
          tv = denom > 0 ? (lastFcf * (1 + tg / 100)) / denom : 0;
        } else {
          tv = lastEbitda * inputs.exitMultiple;
        }
        const ev = pvSum + tv * df5;
        const eq = ev - inputs.netDebt;
        row.push(eq / inputs.sharesOutstanding);
      }
      cells.push(row);
    }

    return { waccRange, secondRange, secondLabel, cells };
  }, [inputs, sensitivityAxis]);

  const fmtB = (v: number) => `$${v.toFixed(1)}B`;
  const fmtPct = (v: number) => `${v.toFixed(1)}%`;
  const fmtPrice = (v: number) => `$${v.toFixed(2)}`;

  const inputStyle: React.CSSProperties = { background: "#161b22", color: "#e6edf3", border: "1px solid #30363d", borderRadius: 4, padding: "4px 8px", fontSize: 11, width: 72, textAlign: "right" };
  const labelStyle: React.CSSProperties = { fontSize: 10, color: "#8b949e", width: 100, textAlign: "right", paddingRight: 8 };

  return (
    <div className={className} style={{ background: "#0a0c10", color: "#e6edf3", height: "100%", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "12px 16px 8px", borderBottom: "1px solid #1e2028", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: "#f59e0b", letterSpacing: 1 }}>DCF CALCULATOR</span>
        <div style={{ display: "flex", gap: 4 }}>
          {Object.keys(PRESETS).map(t => (
            <button
              key={t}
              onClick={() => loadPreset(t)}
              style={{
                background: inputs.companyName === PRESETS[t].companyName ? "rgba(245,158,11,0.2)" : "transparent",
                color: inputs.companyName === PRESETS[t].companyName ? "#f59e0b" : "#8b949e",
                border: `1px solid ${inputs.companyName === PRESETS[t].companyName ? "#f59e0b" : "#30363d"}`,
                borderRadius: 4, padding: "2px 8px", fontSize: 10, cursor: "pointer",
              }}
            >{t}</button>
          ))}
        </div>
        <span style={{ fontSize: 12, color: "#e6edf3", fontWeight: 600, marginLeft: "auto" }}>{inputs.companyName}</span>
      </div>

      <div style={{ flex: 1, overflow: "auto", padding: 16 }}>
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
          {/* Inputs */}
          <div style={{ minWidth: 260 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "#8b949e", marginBottom: 8, letterSpacing: 0.5 }}>ASSUMPTIONS</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", alignItems: "center" }}>
                <span style={labelStyle}>Revenue ($B)</span>
                <input type="number" value={inputs.currentRevenue} onChange={e => setField("currentRevenue", +e.target.value)} style={inputStyle} />
              </div>
              <div style={{ display: "flex", alignItems: "center" }}>
                <span style={labelStyle}>Shares Out (B)</span>
                <input type="number" value={inputs.sharesOutstanding} onChange={e => setField("sharesOutstanding", +e.target.value)} style={inputStyle} step={0.01} />
              </div>
              <div style={{ display: "flex", alignItems: "center" }}>
                <span style={labelStyle}>Current Price</span>
                <input type="number" value={inputs.currentPrice} onChange={e => setField("currentPrice", +e.target.value)} style={inputStyle} />
              </div>
              <div style={{ display: "flex", alignItems: "center" }}>
                <span style={labelStyle}>Net Debt ($B)</span>
                <input type="number" value={inputs.netDebt} onChange={e => setField("netDebt", +e.target.value)} style={inputStyle} />
              </div>
              <div style={{ fontSize: 10, color: "#8b949e", marginTop: 8, marginBottom: 4 }}>Revenue Growth (Y1–Y5)</div>
              <div style={{ display: "flex", gap: 4 }}>
                {inputs.revenueGrowth.map((g, i) => (
                  <input key={i} type="number" value={g} onChange={e => setGrowth(i, +e.target.value)} style={{ ...inputStyle, width: 48 }} />
                ))}
              </div>
              <div style={{ display: "flex", alignItems: "center" }}>
                <span style={labelStyle}>EBITDA Margin %</span>
                <input type="number" value={inputs.ebitdaMargin} onChange={e => setField("ebitdaMargin", +e.target.value)} style={inputStyle} />
              </div>
              <div style={{ display: "flex", alignItems: "center" }}>
                <span style={labelStyle}>Tax Rate %</span>
                <input type="number" value={inputs.taxRate} onChange={e => setField("taxRate", +e.target.value)} style={inputStyle} />
              </div>
              <div style={{ display: "flex", alignItems: "center" }}>
                <span style={labelStyle}>CapEx % Rev</span>
                <input type="number" value={inputs.capexPct} onChange={e => setField("capexPct", +e.target.value)} style={inputStyle} />
              </div>
              <div style={{ display: "flex", alignItems: "center" }}>
                <span style={labelStyle}>NWC % Rev</span>
                <input type="number" value={inputs.nwcPct} onChange={e => setField("nwcPct", +e.target.value)} style={inputStyle} />
              </div>
              <div style={{ display: "flex", alignItems: "center" }}>
                <span style={labelStyle}>WACC %</span>
                <input type="number" value={inputs.wacc} onChange={e => setField("wacc", +e.target.value)} style={inputStyle} step={0.5} />
              </div>
              <div style={{ display: "flex", alignItems: "center", marginTop: 4 }}>
                <span style={labelStyle}>Terminal</span>
                <select value={inputs.terminalMethod} onChange={e => setField("terminalMethod", e.target.value as TerminalMethod)} style={{ ...inputStyle, width: 110, textAlign: "left" }}>
                  <option value="gordon">Gordon Growth</option>
                  <option value="exitMultiple">Exit Multiple</option>
                </select>
              </div>
              {inputs.terminalMethod === "gordon" ? (
                <div style={{ display: "flex", alignItems: "center" }}>
                  <span style={labelStyle}>Terminal Gw %</span>
                  <input type="number" value={inputs.terminalGrowth} onChange={e => setField("terminalGrowth", +e.target.value)} style={inputStyle} step={0.5} />
                </div>
              ) : (
                <div style={{ display: "flex", alignItems: "center" }}>
                  <span style={labelStyle}>Exit EV/EBITDA</span>
                  <input type="number" value={inputs.exitMultiple} onChange={e => setField("exitMultiple", +e.target.value)} style={inputStyle} />
                </div>
              )}
            </div>
          </div>

          {/* Projections */}
          <div style={{ flex: 1, minWidth: 400 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "#8b949e", marginBottom: 8, letterSpacing: 0.5 }}>5-YEAR PROJECTION ($B)</div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={{ padding: "4px 6px", fontSize: 10, color: "#8b949e", textAlign: "left", borderBottom: "1px solid #1e2028" }}>Year</th>
                  <th style={{ padding: "4px 6px", fontSize: 10, color: "#8b949e", textAlign: "right", borderBottom: "1px solid #1e2028" }}>Revenue</th>
                  <th style={{ padding: "4px 6px", fontSize: 10, color: "#8b949e", textAlign: "right", borderBottom: "1px solid #1e2028" }}>EBITDA</th>
                  <th style={{ padding: "4px 6px", fontSize: 10, color: "#8b949e", textAlign: "right", borderBottom: "1px solid #1e2028" }}>Taxes</th>
                  <th style={{ padding: "4px 6px", fontSize: 10, color: "#8b949e", textAlign: "right", borderBottom: "1px solid #1e2028" }}>CapEx</th>
                  <th style={{ padding: "4px 6px", fontSize: 10, color: "#8b949e", textAlign: "right", borderBottom: "1px solid #1e2028" }}>ΔNWC</th>
                  <th style={{ padding: "4px 6px", fontSize: 10, color: "#8b949e", textAlign: "right", borderBottom: "1px solid #1e2028" }}>FCF</th>
                  <th style={{ padding: "4px 6px", fontSize: 10, color: "#8b949e", textAlign: "right", borderBottom: "1px solid #1e2028" }}>DF</th>
                  <th style={{ padding: "4px 6px", fontSize: 10, color: "#8b949e", textAlign: "right", borderBottom: "1px solid #1e2028" }}>PV(FCF)</th>
                </tr>
              </thead>
              <tbody>
                {projections.map(p => (
                  <tr key={p.year} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <td style={{ padding: "4px 6px", fontSize: 11 }}>Y{p.year}</td>
                    <td style={{ padding: "4px 6px", fontSize: 11, textAlign: "right", fontFamily: "monospace" }}>{fmtB(p.revenue)}</td>
                    <td style={{ padding: "4px 6px", fontSize: 11, textAlign: "right", fontFamily: "monospace" }}>{fmtB(p.ebitda)}</td>
                    <td style={{ padding: "4px 6px", fontSize: 11, textAlign: "right", fontFamily: "monospace", color: "#f85149" }}>{fmtB(p.taxes)}</td>
                    <td style={{ padding: "4px 6px", fontSize: 11, textAlign: "right", fontFamily: "monospace", color: "#f85149" }}>{fmtB(p.capex)}</td>
                    <td style={{ padding: "4px 6px", fontSize: 11, textAlign: "right", fontFamily: "monospace", color: "#f85149" }}>{fmtB(p.nwcChange)}</td>
                    <td style={{ padding: "4px 6px", fontSize: 11, textAlign: "right", fontFamily: "monospace", color: "#3fb950", fontWeight: 600 }}>{fmtB(p.fcf)}</td>
                    <td style={{ padding: "4px 6px", fontSize: 11, textAlign: "right", fontFamily: "monospace", color: "#8b949e" }}>{p.discountFactor.toFixed(3)}</td>
                    <td style={{ padding: "4px 6px", fontSize: 11, textAlign: "right", fontFamily: "monospace", color: "#00d4aa" }}>{fmtB(p.pvFcf)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Valuation Summary */}
            <div style={{ marginTop: 16, padding: 12, background: "#161b22", borderRadius: 6, border: "1px solid #1e2028" }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#8b949e", marginBottom: 8, letterSpacing: 0.5 }}>VALUATION SUMMARY</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                <div><span style={{ fontSize: 10, color: "#8b949e" }}>PV of FCFs</span><div style={{ fontSize: 14, fontWeight: 700, color: "#00d4aa", fontFamily: "monospace" }}>{fmtB(valuation.pvFcfSum)}</div></div>
                <div><span style={{ fontSize: 10, color: "#8b949e" }}>Terminal Value</span><div style={{ fontSize: 14, fontWeight: 700, color: "#58a6ff", fontFamily: "monospace" }}>{fmtB(valuation.terminalValue)}</div></div>
                <div><span style={{ fontSize: 10, color: "#8b949e" }}>PV of Terminal</span><div style={{ fontSize: 14, fontWeight: 700, color: "#58a6ff", fontFamily: "monospace" }}>{fmtB(valuation.pvTerminal)}</div></div>
                <div><span style={{ fontSize: 10, color: "#8b949e" }}>Enterprise Value</span><div style={{ fontSize: 14, fontWeight: 700, color: "#e6edf3", fontFamily: "monospace" }}>{fmtB(valuation.enterpriseValue)}</div></div>
                <div><span style={{ fontSize: 10, color: "#8b949e" }}>Equity Value</span><div style={{ fontSize: 14, fontWeight: 700, color: "#e6edf3", fontFamily: "monospace" }}>{fmtB(valuation.equityValue)}</div></div>
                <div>
                  <span style={{ fontSize: 10, color: "#8b949e" }}>Implied Price</span>
                  <div style={{ fontSize: 18, fontWeight: 700, color: valuation.upside >= 0 ? "#3fb950" : "#f85149", fontFamily: "monospace" }}>
                    {fmtPrice(valuation.impliedPrice)}
                  </div>
                  <span style={{ fontSize: 11, color: valuation.upside >= 0 ? "#3fb950" : "#f85149" }}>
                    {valuation.upside >= 0 ? "+" : ""}{valuation.upside.toFixed(1)}% vs {fmtPrice(inputs.currentPrice)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sensitivity Table */}
        <div style={{ marginTop: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: "#8b949e", letterSpacing: 0.5 }}>SENSITIVITY ANALYSIS</span>
            <div style={{ display: "flex", gap: 4 }}>
              {(["wacc-growth", "wacc-margin"] as const).map(axis => (
                <button
                  key={axis}
                  onClick={() => setSensitivityAxis(axis)}
                  style={{
                    background: sensitivityAxis === axis ? "rgba(245,158,11,0.2)" : "transparent",
                    color: sensitivityAxis === axis ? "#f59e0b" : "#8b949e",
                    border: `1px solid ${sensitivityAxis === axis ? "#f59e0b" : "#30363d"}`,
                    borderRadius: 4, padding: "2px 8px", fontSize: 10, cursor: "pointer",
                  }}
                >{axis === "wacc-growth" ? "WACC × Growth" : "WACC × Margin"}</button>
              ))}
            </div>
          </div>
          <table style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ padding: "4px 8px", fontSize: 10, color: "#f59e0b", borderBottom: "1px solid #1e2028", textAlign: "left" }}>WACC ↓ / {sensitivityTable.secondLabel} →</th>
                {sensitivityTable.secondRange.map(v => (
                  <th key={v} style={{ padding: "4px 10px", fontSize: 10, color: "#8b949e", borderBottom: "1px solid #1e2028", textAlign: "center", fontFamily: "monospace" }}>
                    {fmtPct(v)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sensitivityTable.waccRange.map((w, ri) => (
                <tr key={w}>
                  <td style={{ padding: "4px 8px", fontSize: 10, color: "#8b949e", fontFamily: "monospace", borderRight: "1px solid #1e2028" }}>{fmtPct(w)}</td>
                  {sensitivityTable.cells[ri].map((price, ci) => {
                    const isCurrent = ri === 2 && ci === 2;
                    const upside = ((price - inputs.currentPrice) / inputs.currentPrice) * 100;
                    return (
                      <td
                        key={ci}
                        style={{
                          padding: "4px 10px", fontSize: 11, textAlign: "center", fontFamily: "monospace",
                          background: isCurrent ? "rgba(245,158,11,0.15)" : "transparent",
                          color: upside >= 20 ? "#3fb950" : upside >= 0 ? "#e6edf3" : upside > -20 ? "#f59e0b" : "#f85149",
                          fontWeight: isCurrent ? 700 : 400,
                          border: isCurrent ? "1px solid #f59e0b" : "none",
                        }}
                      >{fmtPrice(price)}</td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
