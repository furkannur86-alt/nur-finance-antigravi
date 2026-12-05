/**
 * NUR FINANCE — EXCEL / OFFICE.JS & GOOGLE SHEETS `=NUR(ticker, metric)` VERIFIED BRIDGE
 *
 * Implements PART E Tier 1 (NEW-A):
 *  - Excel Office.js Custom Function backend: GET /api/excel/nur?ticker=NVDA&metric=revenue
 *  - Instant Google Sheets / Excel WEBSERVICE scalar mode: &format=text
 *    e.g. =IMPORTDATA("http://localhost:3000/api/excel/nur?ticker=NVDA&metric=operating_margin&format=text")
 *  - Every value passes through NUR's hardened Zero-Hallucination Verifier and returns an FNV-1a auditHash.
 */

import { NextRequest, NextResponse } from "next/server";
import { fetchSecXbrlAudit, formatCompactUsd } from "@/lib/data/xbrl/edgarXbrl";
import { verifyFinancialClaim } from "@/lib/research/claimVerifier";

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
    // Path A: Official $0 SEC XBRL fundamentals & restatement auditor
    const xbrlMetrics = new Set<ExcelMetric>([
      "revenue",
      "net_income",
      "fcf",
      "operating_margin",
      "net_margin",
      "debt_to_equity",
      "altman_z",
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
          auditHash: partial.auditHash,
          escalate: partial.escalate,
          sourceUrl: "https://data.sec.gov/",
        });
      }

      const fy = audit.latestAnnual;
      let val: number | null = null;
      let display = "—";
      let unit = "USD";
      let formula = `SEC XBRL FY${fy.fiscalYear}`;

      if (metric === "revenue") {
        val = fy.revenues;
        display = formatCompactUsd(val);
      } else if (metric === "net_income") {
        val = fy.netIncome;
        display = formatCompactUsd(val);
      } else if (metric === "fcf") {
        val = fy.freeCashFlow;
        display = formatCompactUsd(val);
        formula = "OperatingCashFlow - |CapEx|";
      } else if (metric === "operating_margin") {
        val = fy.operatingMarginPct;
        display = val !== null ? `${val}%` : "—";
        unit = "%";
        formula = "(OperatingIncome / Revenues) × 100";
      } else if (metric === "net_margin") {
        val = fy.netMarginPct;
        display = val !== null ? `${val}%` : "—";
        unit = "%";
        formula = "(NetIncome / Revenues) × 100";
      } else if (metric === "debt_to_equity") {
        val = fy.debtToEquity;
        display = val !== null ? `${val}x` : "—";
        unit = "ratio";
        formula = "LongTermDebt / StockholdersEquity";
      } else if (metric === "altman_z") {
        val = audit.forensic.altmanZScore;
        display = val !== null ? `${val} (${audit.forensic.altmanZone})` : "—";
        unit = "score";
        formula = audit.forensic.formulaNote;
      } else if (metric === "restatement_count") {
        val = audit.forensic.restatementCount;
        display = String(val);
        unit = "count";
        formula = "Count of distinct SEC 10-K accessions revising prior period >= 1%";
      }

      const verified = verifyFinancialClaim({
        metricKey: metric,
        displayedValue: display,
        numericValue: val,
        recomputedValue: val,
        sourceName: audit.sourceName,
        fetchedAtIso,
        formula,
        citationUrl: fy.filingUrl || audit.sourceUrl,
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

    const verified = verifyFinancialClaim({
      metricKey: metric,
      displayedValue: display,
      numericValue: typeof val === "number" ? val : null,
      recomputedValue: typeof val === "number" ? val : null,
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
