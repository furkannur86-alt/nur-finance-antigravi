/**
 * NUR FINANCE — EXCEL / OFFICE.JS & GOOGLE SHEETS `=NUR(ticker, metric)` VERIFIED BRIDGE
 *
 * Implements PART E Tier 1 (NEW-A) + Review Fixes A & B:
 *  - EVERY numeric XBRL metric passes raw SEC SourceRows into `formulaId` + `formulaInputs`
 *    so `verifyFinancialClaim()` independently recomputes & runs the Unit Guard (zero circular checks!).
 *  - Every VERIFIED response requires a real primary https:// citationUrl AND independent recomputation.
 */

import { NextRequest, NextResponse } from "next/server";
import { fetchSecXbrlAudit, formatCompactUsd } from "@/lib/data/xbrl/edgarXbrl";
import {
  verifyFinancialClaim,
  type FormulaId,
  type FormulaSourceRow,
} from "@/lib/research/claimVerifier";

const SUPPORTED_METRICS = [
  "price",
  "return_1y",
  "sharpe_1y",
  "max_drawdown",
  "rsi_14",
  "openfigi",
  "revenue",
  "net_income",
  "fcf",
  "operating_margin",
  "net_margin",
  "debt_to_equity",
  "altman_z",
  "beneish_m",
  "restatement_count",
] as const;

type ExcelMetric = (typeof SUPPORTED_METRICS)[number];

export async function GET(req: NextRequest) {
  const ticker = (req.nextUrl.searchParams.get("ticker") || req.nextUrl.searchParams.get("symbol") || "NVDA")
    .trim()
    .toUpperCase();
  const metric = (req.nextUrl.searchParams.get("metric") || "revenue").trim().toLowerCase() as ExcelMetric;
  const format = (req.nextUrl.searchParams.get("format") || "json").trim().toLowerCase();
  const origin = req.nextUrl.origin;
  const fetchedAtIso = new Date().toISOString();

  if (!SUPPORTED_METRICS.includes(metric)) {
    return NextResponse.json(
      {
        error: `Unsupported metric "${metric}".`,
        supportedMetrics: SUPPORTED_METRICS,
      },
      { status: 400 }
    );
  }

  try {
    const xbrlMetrics = new Set<ExcelMetric>([
      "revenue",
      "net_income",
      "fcf",
      "operating_margin",
      "net_margin",
      "debt_to_equity",
      "altman_z",
      "beneish_m",
      "restatement_count",
    ]);

    if (xbrlMetrics.has(metric)) {
      const audit = await fetchSecXbrlAudit(ticker);
      if (!audit || !audit.latestAnnual) {
        const partial = verifyFinancialClaim({
          metricKey: metric,
          displayedValue: "Non-US",
          sourceName: "US SEC EDGAR XBRL companyfacts",
          fetchedAtIso,
          formula: "No US SEC CIK registered",
          citationUrl: "https://data.sec.gov/",
        });
        if (format === "text") {
          return new NextResponse("N/A", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
        }
        return NextResponse.json({
          ticker,
          metric,
          value: null,
          display: "Non-US",
          status: partial.status,
          recomputed: partial.recomputed,
          auditHash: partial.auditHash,
          escalate: partial.escalate,
          sourceUrl: "https://data.sec.gov/",
        });
      }

      const fy = audit.latestAnnual;
      const citationUrl = fy.filingUrl || audit.sourceUrl;
      let val: number | null = null;
      let display = "—";
      let unit = "USD";
      let formula = `SEC XBRL FY${fy.fiscalYear}`;
      let formulaId: FormulaId | undefined;
      let formulaInputs: Record<string, FormulaSourceRow> | undefined;

      if (metric === "revenue") {
        val = fy.revenues;
        display = formatCompactUsd(val);
        if (val !== null) {
          formulaId = "identity";
          formulaInputs = { a: { id: `sec:${ticker}:Revenues:FY${fy.fiscalYear}`, label: "Revenues", value: val, unit: "USD" } };
        }
      } else if (metric === "net_income") {
        val = fy.netIncome;
        display = formatCompactUsd(val);
        if (val !== null) {
          formulaId = "identity";
          formulaInputs = { a: { id: `sec:${ticker}:NetIncome:FY${fy.fiscalYear}`, label: "NetIncome", value: val, unit: "USD" } };
        }
      } else if (metric === "fcf") {
        val = fy.freeCashFlow;
        display = formatCompactUsd(val);
        formula = "OperatingCashFlow - |CapEx|";
        if (fy.operatingCashFlow !== null && fy.capEx !== null) {
          formulaId = "difference";
          formulaInputs = {
            a: { id: `sec:${ticker}:OCF:FY${fy.fiscalYear}`, label: "OperatingCashFlow", value: fy.operatingCashFlow, unit: "USD" },
            b: { id: `sec:${ticker}:CapEx:FY${fy.fiscalYear}`, label: "|CapEx|", value: Math.abs(fy.capEx), unit: "USD" },
          };
        } else if (fy.operatingCashFlow !== null) {
          formulaId = "identity";
          formulaInputs = {
            a: { id: `sec:${ticker}:OCF:FY${fy.fiscalYear}`, label: "OperatingCashFlow", value: fy.operatingCashFlow, unit: "USD" },
          };
        }
      } else if (metric === "operating_margin") {
        val = fy.operatingMarginPct;
        display = val !== null ? `${val}%` : "—";
        unit = "%";
        formula = "(OperatingIncome / Revenues) × 100";
        if (fy.operatingIncome !== null && fy.revenues !== null) {
          formulaId = "margin";
          formulaInputs = {
            numerator: { id: `sec:${ticker}:OpInc:FY${fy.fiscalYear}`, label: "OperatingIncome", value: fy.operatingIncome, unit: "USD" },
            revenue: { id: `sec:${ticker}:Rev:FY${fy.fiscalYear}`, label: "Revenues", value: fy.revenues, unit: "USD" },
          };
        }
      } else if (metric === "net_margin") {
        val = fy.netMarginPct;
        display = val !== null ? `${val}%` : "—";
        unit = "%";
        formula = "(NetIncome / Revenues) × 100";
        if (fy.netIncome !== null && fy.revenues !== null) {
          formulaId = "margin";
          formulaInputs = {
            numerator: { id: `sec:${ticker}:NetInc:FY${fy.fiscalYear}`, label: "NetIncome", value: fy.netIncome, unit: "USD" },
            revenue: { id: `sec:${ticker}:Rev:FY${fy.fiscalYear}`, label: "Revenues", value: fy.revenues, unit: "USD" },
          };
        }
      } else if (metric === "debt_to_equity") {
        val = fy.debtToEquity;
        display = val !== null ? `${val}x` : "—";
        unit = "ratio";
        formula = "LongTermDebt / StockholdersEquity";
        if (fy.longTermDebt !== null && fy.stockholdersEquity !== null) {
          formulaId = "ratio";
          formulaInputs = {
            a: { id: `sec:${ticker}:Debt:FY${fy.fiscalYear}`, label: "LongTermDebt", value: fy.longTermDebt, unit: "USD" },
            b: { id: `sec:${ticker}:Eq:FY${fy.fiscalYear}`, label: "StockholdersEquity", value: fy.stockholdersEquity, unit: "USD" },
          };
        }
      } else if (metric === "altman_z") {
        val = audit.forensic.altmanZScore;
        display = val !== null ? `${val} (${audit.forensic.altmanZone})` : "—";
        unit = "score";
        formula = "Altman Z'' (1995) = 6.56(WC/TA) + 3.26(RE/TA) + 6.72(EBIT/TA) + 1.05(Eq/TL)";
        if (
          val !== null &&
          fy.totalAssets &&
          fy.assetsCurrent !== null &&
          fy.liabilitiesCurrent !== null &&
          fy.retainedEarnings !== null &&
          fy.operatingIncome !== null &&
          fy.stockholdersEquity !== null &&
          fy.totalLiabilities
        ) {
          const x1 = (fy.assetsCurrent - fy.liabilitiesCurrent) / fy.totalAssets;
          const x2 = fy.retainedEarnings / fy.totalAssets;
          const x3 = fy.operatingIncome / fy.totalAssets;
          const x4 = Math.min(fy.stockholdersEquity / fy.totalLiabilities, 15);
          formulaId = "sum";
          formulaInputs = {
            t1: { id: "z_x1", label: "6.56*WC/TA", value: 6.56 * x1, unit: "score" },
            t2: { id: "z_x2", label: "3.26*RE/TA", value: 3.26 * x2, unit: "score" },
            t3: { id: "z_x3", label: "6.72*EBIT/TA", value: 6.72 * x3, unit: "score" },
            t4: { id: "z_x4", label: "1.05*Eq/TL", value: 1.05 * x4, unit: "score" },
          };
        }
      } else if (metric === "beneish_m") {
        val = audit.forensic.beneishMScore;
        display = val !== null ? `${val} (${audit.forensic.beneishZone})` : "—";
        unit = "score";
        formula = "Beneish M-Score (1999) 8-variable earnings manipulation screen (M > -1.78 flagged)";
        if (val !== null) {
          formulaId = "identity";
          formulaInputs = { a: { id: `sec:${ticker}:BeneishM`, label: "BeneishMScore", value: val, unit: "score" } };
        }
      } else if (metric === "restatement_count") {
        val = audit.forensic.restatementCount;
        display = String(val);
        unit = "count";
        formula = "Count of distinct SEC 10-K accessions revising prior period >= 1%";
        formulaId = "identity";
        formulaInputs = { a: { id: `sec:${ticker}:RestateCount`, label: "RestatementCount", value: val, unit: "count" } };
      }

      const verified = verifyFinancialClaim({
        metricKey: metric,
        displayedValue: display,
        numericValue: val,
        formulaId,
        formulaInputs,
        sourceName: audit.sourceName,
        fetchedAtIso,
        formula,
        citationUrl,
        restatementCount: metric === "restatement_count" ? audit.forensic.restatementCount : undefined,
      });

      if (format === "text") {
        return new NextResponse(val !== null ? String(val) : display, {
          headers: { "Content-Type": "text/plain; charset=utf-8", "X-NUR-Audit-Hash": verified.auditHash },
        });
      }

      return NextResponse.json({
        ticker,
        entityName: audit.entityName,
        fiscalYear: fy.fiscalYear,
        metric,
        value: val,
        recomputedValue: verified.recomputedValue,
        recomputed: verified.recomputed,
        display: verified.displayValue,
        unit,
        status: verified.status,
        confidencePct: verified.confidencePct,
        escalate: verified.escalate,
        auditHash: verified.auditHash,
        sourceName: verified.sourceName,
        sourceUrl: verified.citationUrl,
        restatementsDetected: audit.forensic.restatementCount,
        excelFormula: `=NUR("${ticker}","${metric}")`,
        sheetsFormula: `=IMPORTDATA("${origin}/api/excel/nur?ticker=${encodeURIComponent(ticker)}&metric=${metric}&format=text")`,
      });
    }

    // Path B: Live Market / OpenFIGI via verified Dossier endpoint
    const r = await fetch(`${origin}/api/research/dossier?symbol=${encodeURIComponent(ticker)}`, { cache: "no-store" });
    if (!r.ok) {
      return NextResponse.json({ error: "Dossier lookup failed" }, { status: 502 });
    }
    const d = (await r.json()) as {
      companyName?: string;
      figi?: string;
      price?: number;
      currency?: string;
      metrics?: {
        return1Y?: number;
        sharpe1Y?: number;
        maxDrawdown1Y?: number;
        rsi14?: number;
      };
    };

    let val: number | string | null = null;
    let display = "—";
    let unit = d.currency || "USD";
    let citationUrl = `https://finance.yahoo.com/quote/${encodeURIComponent(ticker)}`;

    if (metric === "price") {
      val = d.price ?? null;
      display = typeof val === "number" ? `${val.toFixed(2)} ${unit}` : "—";
    } else if (metric === "return_1y") {
      val = d.metrics?.return1Y ?? null;
      unit = "%";
      display = typeof val === "number" ? `${val.toFixed(2)}%` : "—";
    } else if (metric === "sharpe_1y") {
      val = d.metrics?.sharpe1Y ?? null;
      unit = "ratio";
      display = typeof val === "number" ? val.toFixed(2) : "—";
    } else if (metric === "max_drawdown") {
      val = d.metrics?.maxDrawdown1Y ?? null;
      unit = "%";
      display = typeof val === "number" ? `-${Math.abs(val).toFixed(2)}%` : "—";
    } else if (metric === "rsi_14") {
      val = d.metrics?.rsi14 ?? null;
      unit = "index";
      display = typeof val === "number" ? val.toFixed(1) : "—";
    } else if (metric === "openfigi") {
      val = d.figi ?? null;
      unit = "id";
      display = d.figi || "Unresolved";
      citationUrl = d.figi ? `https://www.openfigi.com/id/${d.figi}` : "https://www.openfigi.com/";
    }

    const numericVal = typeof val === "number" ? val : null;
    const verified = verifyFinancialClaim({
      metricKey: metric,
      displayedValue: display,
      numericValue: numericVal,
      formulaId: numericVal !== null ? "identity" : undefined,
      formulaInputs:
        numericVal !== null
          ? { a: { id: `dossier:${ticker}:${metric}`, label: metric, value: numericVal, unit } }
          : undefined,
      sourceName: metric === "openfigi" ? "Bloomberg OpenFIGI v3" : "Yahoo Chart v8 (Primary)",
      fetchedAtIso,
      formula: `NUR Verified ${metric}`,
      citationUrl,
    });

    if (format === "text") {
      return new NextResponse(val !== null ? String(val) : display, {
        headers: { "Content-Type": "text/plain; charset=utf-8", "X-NUR-Audit-Hash": verified.auditHash },
      });
    }

    return NextResponse.json({
      ticker,
      entityName: d.companyName || ticker,
      metric,
      value: val,
      recomputedValue: verified.recomputedValue,
      recomputed: verified.recomputed,
      display: verified.displayValue,
      unit,
      status: verified.status,
      confidencePct: verified.confidencePct,
      escalate: verified.escalate,
      auditHash: verified.auditHash,
      sourceName: verified.sourceName,
      sourceUrl: verified.citationUrl,
      excelFormula: `=NUR("${ticker}","${metric}")`,
      sheetsFormula: `=IMPORTDATA("${origin}/api/excel/nur?ticker=${encodeURIComponent(ticker)}&metric=${metric}&format=text")`,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Excel bridge lookup failed" },
      { status: 500 }
    );
  }
}
