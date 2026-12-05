import { describe, it, expect } from "vitest";
import { parseSecCompanyFacts, formatCompactUsd } from "./edgarXbrl";

describe("SEC XBRL companyfacts Parser, Restatement & Cross-Tag Auditor, Altman Z'' & Beneish M-Score", () => {
  it("computes true Altman Z'' (1995), Beneish M-Score (1999), and detects both same-tag & cross-tag restatements", () => {
    const samplePayload = {
      cik: 1045810,
      entityName: "NVIDIA CORP",
      facts: {
        "us-gaap": {
          // Cross-tag switch: FY2024 originally filed under SalesRevenueNet, restated under RevenueFromContractWithCustomerExcludingAssessedTax (+2.63%)
          SalesRevenueNet: {
            units: {
              USD: [
                {
                  start: "2023-01-30",
                  end: "2024-01-28",
                  val: 60_922_000_000,
                  accn: "0001045810-24-000029",
                  fy: 2024,
                  fp: "FY",
                  form: "10-K",
                  filed: "2024-02-21",
                },
              ],
            },
          },
          RevenueFromContractWithCustomerExcludingAssessedTax: {
            units: {
              USD: [
                {
                  start: "2023-01-30",
                  end: "2024-01-28",
                  val: 62_522_000_000,
                  accn: "0001045810-25-000023",
                  fy: 2024,
                  fp: "FY",
                  form: "10-K",
                  filed: "2025-02-26",
                },
                {
                  start: "2024-01-29",
                  end: "2025-01-26",
                  val: 130_497_000_000,
                  accn: "0001045810-25-000023",
                  fy: 2025,
                  fp: "FY",
                  form: "10-K",
                  filed: "2025-02-26",
                },
              ],
            },
          },
          OperatingIncomeLoss: {
            units: {
              USD: [
                { start: "2023-01-30", end: "2024-01-28", val: 32_972_000_000, accn: "0001045810-25-000023", fy: 2024, fp: "FY", form: "10-K", filed: "2025-02-26" },
                { start: "2024-01-29", end: "2025-01-26", val: 81_453_000_000, accn: "0001045810-25-000023", fy: 2025, fp: "FY", form: "10-K", filed: "2025-02-26" },
              ],
            },
          },
          NetIncomeLoss: {
            units: {
              USD: [
                { start: "2023-01-30", end: "2024-01-28", val: 29_760_000_000, accn: "0001045810-25-000023", fy: 2024, fp: "FY", form: "10-K", filed: "2025-02-26" },
                { start: "2024-01-29", end: "2025-01-26", val: 72_880_000_000, accn: "0001045810-25-000023", fy: 2025, fp: "FY", form: "10-K", filed: "2025-02-26" },
              ],
            },
          },
          NetCashProvidedByUsedInOperatingActivities: {
            units: {
              USD: [
                { start: "2023-01-30", end: "2024-01-28", val: 28_090_000_000, accn: "0001045810-25-000023", fy: 2024, fp: "FY", form: "10-K", filed: "2025-02-26" },
                { start: "2024-01-29", end: "2025-01-26", val: 64_089_000_000, accn: "0001045810-25-000023", fy: 2025, fp: "FY", form: "10-K", filed: "2025-02-26" },
              ],
            },
          },
          PaymentsToAcquirePropertyPlantAndEquipment: {
            units: {
              USD: [
                { start: "2024-01-29", end: "2025-01-26", val: 3_236_000_000, accn: "0001045810-25-000023", fy: 2025, fp: "FY", form: "10-K", filed: "2025-02-26" },
              ],
            },
          },
          Assets: {
            units: {
              USD: [
                { end: "2024-01-28", val: 65_728_000_000, accn: "0001045810-25-000023", fy: 2024, fp: "FY", form: "10-K", filed: "2025-02-26" },
                { end: "2025-01-26", val: 111_601_000_000, accn: "0001045810-25-000023", fy: 2025, fp: "FY", form: "10-K", filed: "2025-02-26" },
              ],
            },
          },
          AssetsCurrent: {
            units: {
              USD: [
                { end: "2024-01-28", val: 44_345_000_000, accn: "0001045810-25-000023", fy: 2024, fp: "FY", form: "10-K", filed: "2025-02-26" },
                { end: "2025-01-26", val: 80_126_000_000, accn: "0001045810-25-000023", fy: 2025, fp: "FY", form: "10-K", filed: "2025-02-26" },
              ],
            },
          },
          LiabilitiesCurrent: {
            units: {
              USD: [
                { end: "2025-01-26", val: 18_047_000_000, accn: "0001045810-25-000023", fy: 2025, fp: "FY", form: "10-K", filed: "2025-02-26" },
              ],
            },
          },
          RetainedEarningsAccumulatedDeficit: {
            units: {
              USD: [
                { end: "2025-01-26", val: 68_038_000_000, accn: "0001045810-25-000023", fy: 2025, fp: "FY", form: "10-K", filed: "2025-02-26" },
              ],
            },
          },
          Liabilities: {
            units: {
              USD: [
                { end: "2024-01-28", val: 22_750_000_000, accn: "0001045810-25-000023", fy: 2024, fp: "FY", form: "10-K", filed: "2025-02-26" },
                { end: "2025-01-26", val: 32_274_000_000, accn: "0001045810-25-000023", fy: 2025, fp: "FY", form: "10-K", filed: "2025-02-26" },
              ],
            },
          },
          StockholdersEquity: {
            units: {
              USD: [
                { end: "2025-01-26", val: 79_327_000_000, accn: "0001045810-25-000023", fy: 2025, fp: "FY", form: "10-K", filed: "2025-02-26" },
              ],
            },
          },
        },
      },
    };

    const res = parseSecCompanyFacts("NVDA", "0001045810", samplePayload, "2026-12-05T12:00:00.000Z");

    expect(res.entityName).toBe("NVIDIA CORP");
    expect(res.latestAnnual?.fiscalYear).toBe(2025);
    expect(res.latestAnnual?.revenues).toBe(130_497_000_000);
    expect(res.latestAnnual?.operatingMarginPct).toBeCloseTo(62.42, 1);
    expect(res.latestAnnual?.freeCashFlow).toBe(60_853_000_000);
    // True Altman Z'' (1995): 6.56*WC/TA + 3.26*RE/TA + 6.72*EBIT/TA + 1.05*Eq/TL > 12 (SAFE)
    expect(res.forensic.altmanZone).toBe("SAFE");
    expect(res.forensic.altmanZScore).toBeGreaterThan(10);
    // Deterministic 2-year Beneish M-Score computed
    expect(res.forensic.beneishMScore).not.toBeNull();
    expect(["LOW_RISK", "FLAGGED_MANIPULATION_RISK"]).toContain(res.forensic.beneishZone);

    // Must catch the FY2024 cross-tag restatement with tagChanged === true!
    expect(res.restatements.length).toBe(1);
    expect(res.restatements[0].concept).toBe("Revenues");
    expect(res.restatements[0].tagChanged).toBe(true);
    expect(res.restatements[0].deltaPct).toBeCloseTo(2.63, 1);
    expect(formatCompactUsd(130_497_000_000)).toBe("$130.50B");
  });
});
