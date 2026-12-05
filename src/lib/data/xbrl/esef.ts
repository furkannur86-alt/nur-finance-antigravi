/**
 * NUR FINANCE — EUROPEAN SINGLE ELECTRONIC FORMAT (ESEF / iXBRL) FREE OFFICIAL CLIENT
 *
 * Source: https://filings.xbrl.org/api/filings (XBRL International public repository, $0, no restrictions)
 * Provides verified European annual report iXBRL filing links and ESMA validation error/warning counts.
 */

import { computeAuditFingerprint } from "@/lib/research/claimVerifier";
import type { EsefFilingRecord, XbrlAuditResponse } from "./types";

const ESEF_BASE = "https://filings.xbrl.org";

interface XbrlOrgResponse {
  data?: Array<{
    id: string;
    attributes?: {
      country?: string;
      period_end?: string;
      processed?: string;
      package_url?: string;
      viewer_url?: string;
      json_url?: string;
      error_count?: number;
      warning_count?: number;
    };
    relationships?: {
      entity?: { data?: { id?: string } };
    };
  }>;
  included?: Array<{
    id: string;
    type: string;
    attributes?: {
      name?: string;
      identifier?: string;
    };
  }>;
}

export async function fetchEuEsefFilings(query: string, limit = 8): Promise<XbrlAuditResponse> {
  const cleanQ = query.trim();
  const fetchedAtIso = new Date().toISOString();
  const apiUrl = `${ESEF_BASE}/api/filings?include=entity&page[size]=${Math.min(Math.max(limit, 1), 20)}&sort=-period_end`;

  const esefFilings: EsefFilingRecord[] = [];
  let fetchError: string | undefined;
  try {
    const res = await fetch(apiUrl, {
      headers: {
        Accept: "application/vnd.api+json, application/json",
        "User-Agent": "NUR Finance Institutional Research (research@nurfinance.com)",
      },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });

    if (res.ok) {
      const json = (await res.json()) as XbrlOrgResponse;
      const entityNames = new Map<string, string>();
      for (const inc of json.included ?? []) {
        if (inc.type === "entity" && inc.attributes?.name) {
          entityNames.set(inc.id, inc.attributes.name);
        }
      }

      const qLower = cleanQ.toLowerCase();
      for (const item of json.data ?? []) {
        const entId = item.relationships?.entity?.data?.id ?? "";
        const entName = entityNames.get(entId) || entId || "EU Issuer";
        const country = item.attributes?.country || "EU";

        if (qLower && qLower !== "eu" && qLower !== "esef") {
          const hay = `${entName} ${country}`.toLowerCase();
          if (!hay.includes(qLower)) continue;
        }

        const toAbs = (u?: string) => (u ? (u.startsWith("http") ? u : `${ESEF_BASE}${u}`) : undefined);
        esefFilings.push({
          id: item.id,
          entityName: entName,
          country,
          periodEnd: item.attributes?.period_end || "",
          processedAt: item.attributes?.processed || "",
          packageUrl: toAbs(item.attributes?.package_url),
          viewerUrl: toAbs(item.attributes?.viewer_url),
          jsonUrl: toAbs(item.attributes?.json_url),
          errorCount: Number(item.attributes?.error_count ?? 0),
          warningCount: Number(item.attributes?.warning_count ?? 0),
        });
      }
    } else {
      fetchError = `filings.xbrl.org returned HTTP ${res.status}`;
    }
  } catch (err) {
    fetchError = err instanceof Error ? err.message : "ESEF upstream timeout";
  }

  const auditHash = computeAuditFingerprint(`ESEF|${cleanQ}|${esefFilings.length}|${fetchedAtIso.slice(0, 13)}`);

  return {
    symbol: cleanQ.toUpperCase() || "EU-ESEF",
    entityName: esefFilings[0]?.entityName || `EU ESEF Filings (${cleanQ || "Latest"})`,
    jurisdiction: "EU_ESEF",
    sourceName: "XBRL International EU ESEF Filing Discovery (filings.xbrl.org)",
    sourceUrl: `${ESEF_BASE}/`,
    costUsd: 0,
    fetchedAtIso,
    auditHash,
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
      formulaNote: "EU ESEF filing discovery & ESMA validation registry (xBRL-JSON statement normalization scheduled for Tier 2).",
    },
    esefFilings,
    note:
      fetchError ||
      (esefFilings.length === 0
        ? "No matching filing in the latest ESEF page; browse filings.xbrl.org or query by country code (DE, FR, NL)."
        : undefined),
  };
}
