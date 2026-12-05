import { describe, it, expect } from "vitest";
import {
  verifyFinancialClaim,
  suggestColumnsForMandate,
  buildVerifiedIcMemo,
  type MatrixRunResponse,
} from "./claimVerifier";

describe("Deterministic Zero-Hallucination Financial Verifier & Matrix Engine", () => {
  it("marks mathematically recomputed primary-source claims as VERIFIED with an audit hash", () => {
    const res = verifyFinancialClaim({
      metricKey: "sharpe_1y",
      displayedValue: "1.42",
      numericValue: 1.42,
      recomputedValue: 1.42,
      sourceName: "NUR Quant Engine (Yahoo Chart v8)",
      fetchedAtIso: new Date().toISOString(),
      formula: "(R_1y - 4.2%) / Vol_ann",
      citationUrl: "https://finance.yahoo.com/quote/NVDA",
    });

    expect(res.status).toBe("VERIFIED");
    expect(res.confidencePct).toBe(100);
    expect(res.auditHash).toMatch(/^NUR-[0-9A-F]{16}$/);
  });

  it("blocks synthetic/mock claims and math-mismatch hallucinations as UNVERIFIED_BLOCKED", () => {
    const mockRes = verifyFinancialClaim({
      metricKey: "spot_price",
      displayedValue: "$999.99",
      numericValue: 999.99,
      recomputedValue: 999.99,
      sourceName: "Mock Random Generator",
      fetchedAtIso: new Date().toISOString(),
      formula: "Math.random()",
    });
    expect(mockRes.status).toBe("UNVERIFIED_BLOCKED");
    expect(mockRes.displayValue).toBe("⚠ VERIFY");

    const mismatchRes = verifyFinancialClaim({
      metricKey: "sharpe_1y",
      displayedValue: "3.50",
      numericValue: 3.5,
      recomputedValue: 1.1,
      sourceName: "Yahoo Chart v8",
      fetchedAtIso: new Date().toISOString(),
      formula: "(R_1y - 4.2%) / Vol_ann",
    });
    expect(mismatchRes.status).toBe("UNVERIFIED_BLOCKED");
    expect(mismatchRes.rejectionReason).toContain("Recomputed math mismatch");
  });

  it("auto-suggests relevant verifiable Matrix columns from a natural-language mandate", () => {
    const cols = suggestColumnsForMandate("Find low drawdown high Sharpe stocks with fresh SEC 10-K filings and Hormuz oil stress");
    expect(cols).toContain("sharpe_1y");
    expect(cols).toContain("max_drawdown");
    expect(cols).toContain("latest_sec");
    expect(cols).toContain("stress_pnl");
  });

  it("synthesizes a ranked, citation-backed Investment Committee Memo from a Matrix run", () => {
    const cellOk = verifyFinancialClaim({
      metricKey: "return_1y",
      displayedValue: "+42.00%",
      numericValue: 42,
      recomputedValue: 42,
      sourceName: "Yahoo Chart v8",
      fetchedAtIso: new Date().toISOString(),
      formula: "(P_end-P_start)/P_start",
      citationUrl: "https://www.sec.gov/edgar/browse/?CIK=0001045810",
    });

    const run: MatrixRunResponse = {
      auditId: "AUD-TEST-1",
      auditHash: "NUR-ABCDEF0123456789",
      mandate: "AI Chips Audit",
      generatedAt: new Date().toISOString(),
      latencyMs: 620,
      costUsd: 0,
      columns: ["spot_price", "return_1y"],
      summary: { totalCells: 2, verifiedCells: 2, partialCells: 0, blockedCells: 0, verificationRatePct: 100 },
      rows: [
        {
          symbol: "NVDA",
          apiSymbol: "NVDA",
          companyName: "NVIDIA Corp",
          convictionScore: 85,
          cells: {
            spot_price: cellOk,
            return_1y: cellOk,
            sharpe_1y: cellOk,
            max_drawdown: cellOk,
            rsi_14: cellOk,
            conviction: cellOk,
            openfigi: cellOk,
            latest_sec: cellOk,
            stress_pnl: cellOk,
          },
        },
      ],
    };

    const memo = buildVerifiedIcMemo(run);
    expect(memo).toContain("VERIFIED INVESTMENT COMMITTEE MEMO");
    expect(memo).toContain("100% VERIFIED");
    expect(memo).toContain("NVDA");
    expect(memo).toContain("https://www.sec.gov/edgar/browse/?CIK=0001045810");
  });
});
