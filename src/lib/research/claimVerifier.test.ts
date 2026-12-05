import { describe, it, expect } from "vitest";
import {
  verifyFinancialClaim,
  recomputeFormula,
  suggestColumnsForMandate,
  buildVerifiedIcMemo,
  type MatrixRunResponse,
} from "./claimVerifier";

describe("Zero-Hallucination Claim Verifier (PART E Hardened)", () => {
  it("verifies a primary-sourced metric within relative 0.5% tolerance", () => {
    const now = new Date("2026-12-05T12:00:00.000Z");
    const res = verifyFinancialClaim({
      metricKey: "spot_price",
      displayedValue: "138.81 USD",
      numericValue: 138.81,
      recomputedValue: 138.80,
      sourceName: "Yahoo Chart v8 (Primary)",
      fetchedAtIso: now.toISOString(),
      nowMs: now.getTime(),
      formula: "Close[t_latest]",
      citationUrl: "https://finance.yahoo.com/quote/NVDA",
    });

    expect(res.status).toBe("VERIFIED");
    expect(res.confidencePct).toBe(100);
    expect(res.escalate).toBe(false);
    expect(res.checks.mathRecomputedMatch).toBe(true);
    expect(res.checks.unitGuardPassed).toBe(true);
    expect(res.auditHash).toMatch(/^NUR-[0-9A-F]{16}$/);
  });

  it("blocks synthetic/scraped sources and fails closed on relative math mismatch", () => {
    const now = new Date("2026-12-05T12:00:00.000Z");
    const mockBlocked = verifyFinancialClaim({
      metricKey: "sharpe_1y",
      displayedValue: "3.10",
      numericValue: 3.1,
      sourceName: "Simulated Mock Feed",
      fetchedAtIso: now.toISOString(),
      nowMs: now.getTime(),
      formula: "random()",
    });
    expect(mockBlocked.status).toBe("UNVERIFIED_BLOCKED");
    expect(mockBlocked.displayValue).toBe("⚠ VERIFY");
    expect(mockBlocked.escalate).toBe(true);

    const scrapedBlocked = verifyFinancialClaim({
      metricKey: "kap_rev",
      displayedValue: "120B TRY",
      numericValue: 120,
      sourceName: "Scraped KAP HTML",
      fetchedAtIso: now.toISOString(),
      nowMs: now.getTime(),
      formula: "html-parse",
    });
    expect(scrapedBlocked.status).toBe("UNVERIFIED_BLOCKED");

    const mathBlocked = verifyFinancialClaim({
      metricKey: "return_1y",
      displayedValue: "+42.0%",
      numericValue: 42.0,
      recomputedValue: 38.0, // >10% relative error
      sourceName: "Yahoo Chart v8 (Primary)",
      fetchedAtIso: now.toISOString(),
      nowMs: now.getTime(),
      formula: "(P1-P0)/P0",
    });
    expect(mathBlocked.status).toBe("UNVERIFIED_BLOCKED");
    expect(mathBlocked.checks.mathRecomputedMatch).toBe(false);
    expect(mathBlocked.escalate).toBe(true);
  });

  it("recomputes in-engine formulas (growth_yoy, margin, per_share, weighted_avg) and enforces Unit Guard", () => {
    const now = new Date("2026-12-05T12:00:00.000Z");
    const yoy = recomputeFormula("growth_yoy", {
      curr: { id: "fy25", label: "Rev FY25", value: 394.3, unit: "USD" },
      prev: { id: "fy24", label: "Rev FY24", value: 383.3, unit: "USD" },
    });
    expect(yoy.value).toBeCloseTo(2.8698, 2);

    const verifiedMargin = verifyFinancialClaim({
      metricKey: "op_margin",
      displayedValue: "62.1%",
      numericValue: 62.1,
      formulaId: "margin",
      formulaInputs: {
        numerator: { id: "opinc", label: "Operating Income", value: 81.0, unit: "USD" },
        revenue: { id: "rev", label: "Revenue", value: 130.5, unit: "USD" },
      },
      sourceName: "US SEC EDGAR XBRL companyfacts",
      fetchedAtIso: now.toISOString(),
      nowMs: now.getTime(),
      formula: "OperatingIncome / Revenues",
      citationUrl: "https://data.sec.gov/api/xbrl/companyfacts/CIK0001045810.json",
    });
    expect(verifiedMargin.status).toBe("VERIFIED");
    expect(verifiedMargin.escalate).toBe(false);

    // Unit guard must block per_share when denominator is USD instead of shares
    const unitFail = verifyFinancialClaim({
      metricKey: "eps",
      displayedValue: "2.50",
      numericValue: 2.5,
      formulaId: "per_share",
      formulaInputs: {
        total: { id: "ni", label: "Net Income", value: 100, unit: "USD" },
        shares: { id: "bad", label: "Wrong Unit", value: 40, unit: "USD" },
      },
      sourceName: "US SEC EDGAR XBRL companyfacts",
      fetchedAtIso: now.toISOString(),
      nowMs: now.getTime(),
      formula: "NetIncome / Shares",
    });
    expect(unitFail.status).toBe("UNVERIFIED_BLOCKED");
    expect(unitFail.checks.unitGuardPassed).toBe(false);
    expect(unitFail.escalate).toBe(true);
  });

  it("flags STALE timestamps and escalates restatement alerts", () => {
    const now = new Date("2026-12-05T12:00:00.000Z");
    const oldTs = new Date("2026-11-01T12:00:00.000Z").toISOString();

    const stale = verifyFinancialClaim({
      metricKey: "spot_price",
      displayedValue: "100.00 USD",
      numericValue: 100,
      recomputedValue: 100,
      sourceName: "Yahoo Chart v8 (Primary)",
      fetchedAtIso: oldTs,
      nowMs: now.getTime(),
      maxAgeMinutes: 60,
      formula: "Close[t]",
    });
    expect(stale.status).toBe("STALE");
    expect(stale.escalate).toBe(true);
    expect(stale.confidencePct).toBe(60);

    const restated = verifyFinancialClaim({
      metricKey: "restatements",
      displayedValue: "2 RESTATEMENTS",
      numericValue: 2,
      recomputedValue: 2,
      sourceName: "US SEC EDGAR XBRL companyfacts",
      fetchedAtIso: now.toISOString(),
      nowMs: now.getTime(),
      formula: "XBRL accession diff",
      citationUrl: "https://data.sec.gov/api/xbrl/companyfacts/CIK0001045810.json",
      restatementCount: 2,
    });
    expect(restated.status).toBe("VERIFIED");
    expect(restated.escalate).toBe(true);
    expect(restated.restatementCount).toBe(2);
  });

  it("caps numeric claims at PARTIAL when independent recompute OR primary https citationUrl is missing (Review Fix B)", () => {
    const now = new Date("2026-12-05T12:00:00.000Z");

    const noRecompute = verifyFinancialClaim({
      metricKey: "revenue",
      displayedValue: "$100.00B",
      numericValue: 100,
      sourceName: "US SEC EDGAR XBRL companyfacts",
      fetchedAtIso: now.toISOString(),
      nowMs: now.getTime(),
      formula: "Revenues",
      citationUrl: "https://data.sec.gov/api/xbrl/companyfacts/CIK0001045810.json",
    });
    expect(noRecompute.status).toBe("PARTIAL");
    expect(noRecompute.recomputed).toBe(false);
    expect(noRecompute.escalate).toBe(true);

    const noUrl = verifyFinancialClaim({
      metricKey: "revenue",
      displayedValue: "$100.00B",
      numericValue: 100,
      recomputedValue: 100,
      sourceName: "US SEC EDGAR XBRL companyfacts",
      fetchedAtIso: now.toISOString(),
      nowMs: now.getTime(),
      formula: "Revenues",
    });
    expect(noUrl.status).toBe("PARTIAL");
    expect(noUrl.checks.hasCitation).toBe(false);
    expect(noUrl.escalate).toBe(true);
  });

  it("suggests XBRL and restatement columns for fundamental forensic mandates", () => {
    const cols = suggestColumnsForMandate(
      "Audit revenue margin, XBRL restatements, and Hormuz shock stress for semiconductor peers"
    );
    expect(cols).toContain("xbrl_rev");
    expect(cols).toContain("restatements");
    expect(cols).toContain("stress_pnl");
  });

  it("builds a verified IC Memo with §32 KWG notice and audit digest", () => {
    const now = new Date().toISOString();
    const cell = verifyFinancialClaim({
      metricKey: "spot_price",
      displayedValue: "140.00 USD",
      numericValue: 140,
      recomputedValue: 140,
      sourceName: "Yahoo Chart v8",
      fetchedAtIso: now,
      formula: "Close[t]",
      citationUrl: "https://finance.yahoo.com/quote/NVDA",
    });

    const mockRun: MatrixRunResponse = {
      auditId: "AUD-TEST01",
      auditHash: "NUR-DEADBEEF12345678",
      mandate: "Compare AI leaders",
      generatedAt: now,
      latencyMs: 310,
      costUsd: 0,
      columns: ["spot_price"],
      summary: {
        totalCells: 1,
        verifiedCells: 1,
        partialCells: 0,
        staleCells: 0,
        blockedCells: 0,
        escalatedCells: 0,
        verificationRatePct: 100,
      },
      rows: [
        {
          symbol: "NVDA",
          apiSymbol: "NVDA",
          companyName: "NVIDIA Corporation",
          convictionScore: 84,
          cells: {
            spot_price: cell,
            return_1y: cell,
            sharpe_1y: cell,
            max_drawdown: cell,
            rsi_14: cell,
            conviction: cell,
            openfigi: cell,
            latest_sec: cell,
            xbrl_rev: cell,
            restatements: cell,
            stress_pnl: cell,
          },
        },
      ],
    };

    const memo = buildVerifiedIcMemo(mockRun);
    expect(memo).toContain("NUR-DEADBEEF12345678");
    expect(memo).toContain("§32 KWG");
    expect(memo).toContain("100% VERIFIED");
  });
});
