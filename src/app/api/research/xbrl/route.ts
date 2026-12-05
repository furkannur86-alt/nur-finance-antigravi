/**
 * NUR FINANCE — MULTI-JURISDICTION $0 OFFICIAL XBRL FUNDAMENTALS & RESTATEMENT AUDIT API
 *
 * GET /api/research/xbrl?symbol=NVDA
 * GET /api/research/xbrl?jurisdiction=EU_ESEF&q=DE
 */

import { NextRequest, NextResponse } from "next/server";
import { fetchSecXbrlAudit } from "@/lib/data/xbrl/edgarXbrl";
import { fetchEuEsefFilings } from "@/lib/data/xbrl/esef";
import { computeAuditFingerprint } from "@/lib/research/claimVerifier";

export async function GET(req: NextRequest) {
  const jurisdiction = (req.nextUrl.searchParams.get("jurisdiction") || "").toUpperCase();
  const symbol = (req.nextUrl.searchParams.get("symbol") || req.nextUrl.searchParams.get("q") || "NVDA").trim();

  try {
    if (jurisdiction === "EU_ESEF") {
      const esef = await fetchEuEsefFilings(symbol);
      return NextResponse.json(esef);
    }

    if (jurisdiction === "TR_KAP" || symbol.toUpperCase().endsWith(".IS")) {
      const fetchedAtIso = new Date().toISOString();
      return NextResponse.json({
        symbol: symbol.toUpperCase(),
        entityName: symbol.toUpperCase(),
        jurisdiction: "TR_KAP",
        sourceName: "KAP Disclosure Portal (Non-Primary — Official JSON API Not Available)",
        sourceUrl: "https://www.kap.org.tr/en/",
        costUsd: 0,
        fetchedAtIso,
        auditHash: computeAuditFingerprint(`TR_KAP|${symbol}|${fetchedAtIso}`),
        latestAnnual: null,
        history: [],
        restatements: [],
        forensic: {
          altmanZScore: null,
          altmanZone: "INSUFFICIENT_DATA",
          beneishMScore: null,
          beneishZone: "INSUFFICIENT_DATA",
          cashConversionRatio: null,
          restatementCount: 0,
          restatementSeverity: "CLEAN",
          formulaNote:
            "Per NUR Zero-Hallucination Policy (PART E §1), KAP HTML/PDF disclosures are never labeled as VERIFIED primary XBRL feeds.",
        },
        note: "Borsa Istanbul KAP does not expose an official free XBRL JSON API; price & OpenFIGI remain VERIFIED while XBRL fundamentals stay honestly marked PARTIAL.",
      });
    }

    const secAudit = await fetchSecXbrlAudit(symbol);
    if (!secAudit) {
      // Fallback to EU ESEF search if non-US issuer
      const esef = await fetchEuEsefFilings(symbol, 6);
      return NextResponse.json(esef);
    }

    return NextResponse.json(secAudit);
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "XBRL audit lookup failed",
      },
      { status: 500 }
    );
  }
}
