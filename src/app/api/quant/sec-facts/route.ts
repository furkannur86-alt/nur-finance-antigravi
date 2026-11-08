/**
 * GET /api/quant/sec-facts
 *
 * Query modes
 * ───────────
 *   ?ticker=AAPL
 *     → { ticker, cik, entityName, revenues: { recent: [...8 latest], latest } }
 *
 *   ?cik=320193&concept=Revenues
 *     → { cik, concept, data: CompanyFact }
 *
 * Status codes
 *   400  missing / conflicting params
 *   404  ticker / company / concept not found
 *   429  SEC EDGAR rate-limited us
 *   500  upstream SEC failure
 */

import { NextRequest, NextResponse } from "next/server";
import {
  getCompanyByTicker,
  getCompanyFacts,
  getFinancialConcept,
  SECError,
  type CompanyFactUnit,
} from "@/lib/api/sec";

export const dynamic = "force-dynamic";

const REVENUE_TAGS = [
  "Revenues",
  "RevenueFromContractWithCustomerExcludingAssessedTax",
  "SalesRevenueNet",
];

export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const ticker = url.searchParams.get("ticker");
  const cik = url.searchParams.get("cik");
  const concept = url.searchParams.get("concept");

  try {
    // ── Mode 2: single concept ────────────────────────────────────────────────
    if (cik && concept) {
      const fact = await getFinancialConcept(cik, concept);
      if (!fact) {
        return NextResponse.json(
          { error: `concept "${concept}" not found for CIK ${cik}` },
          { status: 404 },
        );
      }
      return NextResponse.json({ cik, concept, data: fact });
    }

    // ── Mode 1: ticker → revenues snapshot ───────────────────────────────────
    if (ticker) {
      const company = await getCompanyByTicker(ticker);
      if (!company) {
        return NextResponse.json(
          { error: `ticker "${ticker}" not found` },
          { status: 404 },
        );
      }

      const facts = await getCompanyFacts(company.cik);
      const gaap = facts.facts["us-gaap"] ?? {};

      let picked: { tag: string; units: CompanyFactUnit[] } | null = null;
      for (const tag of REVENUE_TAGS) {
        const f = gaap[tag];
        const units = f?.units?.USD;
        if (units && units.length > 0) {
          picked = { tag, units };
          break;
        }
      }

      const sorted = picked
        ? [...picked.units].sort((a, b) => a.end.localeCompare(b.end))
        : [];
      const recent = sorted.slice(-8);
      const latest = sorted.length ? sorted[sorted.length - 1] : null;

      return NextResponse.json({
        ticker: company.ticker,
        cik: company.cik,
        entityName: facts.entityName,
        revenues: {
          tag: picked?.tag ?? null,
          recent,
          latest,
        },
      });
    }

    return NextResponse.json(
      {
        error:
          'missing params — provide "ticker=X" OR "cik=N&concept=Tag"',
      },
      { status: 400 },
    );
  } catch (err: unknown) {
    if (err instanceof SECError) {
      if (err.status === 404) {
        return NextResponse.json({ error: err.message }, { status: 404 });
      }
      if (err.status === 429) {
        return NextResponse.json(
          { error: "rate-limited by SEC EDGAR, retry shortly" },
          { status: 429 },
        );
      }
      return NextResponse.json(
        { error: `upstream SEC failure: ${err.message}` },
        { status: 500 },
      );
    }
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: `upstream SEC failure: ${msg}` },
      { status: 500 },
    );
  }
}
