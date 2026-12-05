import { describe, it, expect } from "vitest";
import { parseSecCompanyFacts, formatCompactUsd } from "./edgarXbrl";

describe("SEC XBRL companyfacts Parser & Point-in-Time Restatement Auditor", () => {
  it("normalizes annual fundamentals, computes margins/FCF/Altman Z, and detects a prior-period restatement", () => {
    const samplePayload = {
      cik: 1045810,
      entityName: "NVIDIA CORP",
      facts: {
        "us-gaap": {
          RevenueFromContractWithCustomerExcludingAssessedTax: {
            units: {
              USD: [
                // FY2024 originally filed at 60.9B, then restated in next 10-K to 62.5B (+2.63% restatement!)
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
                // FY2025 clean annual revenue 130.5B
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
                {
                  start: "2024-01-29",
                  end: "2025-01-26",
                  val: 81_453_000_000,
                  accn: "0001045810-25-000023",
                  fy: 2025,
                  fp: "FY",
                  form: "10-K",
                  filed: "2025-02-26",
                },
              ],
            },
          },
          NetIncomeLoss: {
            units: {
              USD: [
                {
                  start: "2024-01-29",
                  end: "2025-01-26",
                  val: 72_880_000_000,
                  accn: "0001045810-25-000023",
                  fy: 2025,
                  fp: "FY",
                  form: "10-K",
                  filed: "2025-02-26",
                },
              ],
            },
          },
          NetCashProvidedByUsedInOperatingActivities: {
            units: {
              USD: [
                {
                  start: "2024-01-29",
                  end: "2025-01-26",
                  val: 64_089_000_000,
                  accn: "0001045810-25-000023",
                  fy: 2025,
                  fp: "FY",
                  form: "10-K",
                  filed: "2025-02-26",
                },
              ],
            },
          },
          PaymentsToAcquirePropertyPlantAndEquipment: {
            units: {
              USD: [
                {
                  start: "2024-01-29",
                  end: "2025-01-26",
                  val: 3_236_000_000,
                  accn: "0001045810-25-000023",
                  fy: 2025,
                  fp: "FY",
                  form: "10-K",
                  filed: "2025-02-26",
                },
              ],
            },
          },
          Assets: {
            units: {
              USD: [
                {
                  end: "2025-01-26",
                  val: 111_601_000_000,
                  accn: "0001045810-25-000023",
                  fy: 2025,
                  fp: "FY",
                  form: "10-K",
                  filed: "2025-02-26",
                },
              ],
            },
          },
          Liabilities: {
            units: {
              USD: [
                {
                  end: "2025-01-26",
                  val: 32_274_000_000,
                  accn: "0001045810-25-000023",
                  fy: 2025,
                  fp: "FY",
                  form: "10-K",
                  filed: "2025-02-26",
                },
              ],
            },
          },
          StockholdersEquity: {
            units: {
              USD: [
                {
                  end: "2025-01-26",
                  val: 79_327_000_000,
                  accn: "0001045810-25-000023",
                  fy: 2025,
                  fp: "FY",
                  form: "10-K",
                  filed: "2025-02-26",
                },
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
    expect(res.forensic.altmanZone).toBe("SAFE");
    expect(res.forensic.altmanZScore).toBeGreaterThan(3);

    // Must catch the FY2024 restatement across the two accessions!
    expect(res.restatements.length).toBe(1);
    expect(res.restatements[0].concept).toBe("Revenues");
    expect(res.restatements[0].deltaPct).toBeCloseTo(2.63, 1);
    expect(res.forensic.restatementSeverity).toBe("WATCH");
    expect(formatCompactUsd(130_497_000_000)).toBe("$130.50B");
  });
});
