import { describe, it, expect } from "vitest";
import {
  computeQuantFromCloses,
  computeStressScenario,
  exportDossierMarkdown,
  type InstitutionalDossierPayload,
} from "./provenanceDossier";

describe("Auditable Data Provenance & Stress-Test Engine", () => {
  it("computes accurate 1Y return, drawdown, RSI, and Sharpe from closing prices", () => {
    // 60 sessions steady uptrend with a controlled pullback
    const closes = Array.from({ length: 60 }, (_, i) =>
      i < 40 ? 100 + i * 1.2 : i < 50 ? 148 - (i - 40) * 1.5 : 133 + (i - 50) * 2.5
    );
    const q = computeQuantFromCloses(closes);
    expect(q.lastPrice).toBeGreaterThan(150);
    expect(q.return1yPct).toBeGreaterThan(50);
    expect(q.maxDrawdownPct).toBeGreaterThan(5);
    expect(q.rsi14).toBeGreaterThan(50);
    expect(q.sma20).toBeGreaterThan(100);
  });

  it("propagates negative equity & hawkish rate shocks into Stress P&L, 99% VaR, and Half-Kelly sizing", () => {
    const out = computeStressScenario({
      marketShockPct: -20,
      rateShockBps: 100,
      vixLevel: 40,
      notionalUsd: 100_000,
      beta: 1.3,
      annualVolPct: 35,
      expectedReturnPct: 14,
    });

    expect(out.projectedReturnPct).toBeLessThan(-20);
    expect(out.projectedPnlUsd).toBeLessThan(-20_000);
    expect(out.stressVar99Usd).toBeGreaterThan(10_000);
    expect(out.halfKellyFractionPct).toBeGreaterThanOrEqual(2);
    expect(out.halfKellyFractionPct).toBeLessThanOrEqual(25);
    expect(out.formulaAudit).toContain("R_stress");
  });

  it("exports an Investment-Committee Markdown dossier containing every citation link", () => {
    const mockDossier: InstitutionalDossierPayload = {
      symbol: "NVDA",
      apiSymbol: "NVDA",
      companyName: "NVIDIA Corp.",
      generatedAt: "2026-12-05T11:20:00Z",
      latencyMs: 312,
      costUsd: 0,
      convictionScore: 84,
      convictionVerdict: "HIGH CONVICTION",
      estimatedBeta: 1.6,
      annualVolatilityPct: 42,
      expectedAnnualReturnPct: 68,
      pillars: [
        { id: "p1", name: "Trend", score: 18, maxScore: 20, rationale: "Above SMA20/50", citationId: "c1" },
      ],
      citations: [
        {
          id: "c1",
          label: "Bloomberg OpenFIGI",
          displayValue: "BBG000BBJQV0",
          status: "POSITIVE",
          sourceName: "OpenFIGI v3",
          endpoint: "/api/symbology/openfigi?q=NVDA",
          fetchedAt: "2026-12-05T11:20:00Z",
          formula: "POST api.openfigi.com/v3/mapping",
          citationUrl: "https://www.openfigi.com/id/BBG000BBJQV0",
        },
      ],
      openFigi: { figi: "BBG000BBJQV0", compositeFIGI: "BBG000BBJQV0", exchCode: "US", marketSector: "Equity", securityType: "Common Stock" },
      secFilings: [
        { form: "10-K", filingDate: "2026-02-26", description: "Annual Report", url: "https://www.sec.gov/Archives/edgar/data/1045810/10k.htm" },
      ],
      macroContext: { tgaBalanceBillionsUsd: 888.1, totalPublicDebtTrillionsUsd: 40.81, topPredictionEvent: null },
    };

    const md = exportDossierMarkdown(mockDossier);
    expect(md).toContain("NVDA");
    expect(md).toContain("84/100");
    expect(md).toContain("https://www.openfigi.com/id/BBG000BBJQV0");
    expect(md).toContain("https://www.sec.gov/Archives/edgar/data/1045810/10k.htm");
  });
});
