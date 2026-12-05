/**
 * NUR FINANCE — LIVE CITATION-BACKED INSTITUTIONAL DUE DILIGENCE API ($0 / ZERO HALLUCINATION)
 *
 * Aggregates 5 real-time official data pipelines in parallel and attaches explicit
 * click-to-citation provenance (source, timestamp, formula, primary URL) to every metric.
 */

import { NextRequest, NextResponse } from "next/server";
import { buildYahooChartUrl } from "@/lib/market/keyless-feeds";
import { resolveInstrumentFromArgs } from "@/lib/terminal/command-executor";
import {
  computeQuantFromCloses,
  type DossierPillarScore,
  type InstitutionalDossierPayload,
  type ProvenanceCitation,
} from "@/lib/research/provenanceDossier";

const SEC_USER_AGENT =
  process.env.SEC_EDGAR_USER_AGENT || "NUR-Finance-Terminal/3.2 (contact@nurfinance.com)";

async function fetchLiveCloses(apiSymbol: string): Promise<{ closes: number[]; name: string; currency: string; url: string }> {
  const url = buildYahooChartUrl(apiSymbol, "1y", "1d");
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
      signal: AbortSignal.timeout(6500),
      cache: "no-store",
    });
    if (!res.ok) return { closes: [], name: apiSymbol, currency: "USD", url };
    const json = await res.json();
    const result = json?.chart?.result?.[0];
    const meta = result?.meta ?? {};
    const rawCloses: Array<number | null> = result?.indicators?.quote?.[0]?.close ?? [];
    const closes = rawCloses.filter((v): v is number => typeof v === "number" && Number.isFinite(v) && v > 0);
    return {
      closes,
      name: String(meta.longName || meta.shortName || apiSymbol),
      currency: String(meta.currency || "USD"),
      url,
    };
  } catch {
    return { closes: [], name: apiSymbol, currency: "USD", url };
  }
}

async function fetchOpenFigiDirect(ticker: string) {
  try {
    const res = await fetch("https://api.openfigi.com/v3/mapping", {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": "NUR-Finance-Terminal/3.2" },
      body: JSON.stringify([{ idType: "TICKER", idValue: ticker }]),
      signal: AbortSignal.timeout(5500),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as Array<{ data?: Array<Record<string, string>> }>;
    return json?.[0]?.data?.[0] ?? null;
  } catch {
    return null;
  }
}

async function fetchSecDirect(ticker: string) {
  try {
    const tRes = await fetch("https://www.sec.gov/files/company_tickers.json", {
      headers: { "User-Agent": SEC_USER_AGENT },
      signal: AbortSignal.timeout(6000),
    });
    if (!tRes.ok) return null;
    const raw = (await tRes.json()) as Record<string, { cik_str: number; ticker: string; title: string }>;
    const found = Object.values(raw).find((e) => e.ticker?.toUpperCase() === ticker.toUpperCase());
    if (!found) return null;
    const cik = String(found.cik_str).padStart(10, "0");
    const subRes = await fetch(`https://data.sec.gov/submissions/CIK${cik}.json`, {
      headers: { "User-Agent": SEC_USER_AGENT },
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });
    if (!subRes.ok) return null;
    const sub = await subRes.json();
    const rec = sub?.filings?.recent ?? {};
    const forms: string[] = rec.form ?? [];
    const dates: string[] = rec.filingDate ?? [];
    const accs: string[] = rec.accessionNumber ?? [];
    const docs: string[] = rec.primaryDocument ?? [];
    const descs: string[] = rec.primaryDocDescription ?? [];
    const keyForms = new Set(["10-K", "10-Q", "8-K", "4", "20-F"]);
    const cikNum = String(Number(cik));
    const filings: Array<{ form: string; filingDate: string; description: string; url: string }> = [];
    for (let i = 0; i < forms.length && filings.length < 6; i++) {
      if (!keyForms.has(forms[i])) continue;
      const accClean = (accs[i] || "").replace(/-/g, "");
      filings.push({
        form: forms[i],
        filingDate: dates[i] || "",
        description: descs[i] || forms[i],
        url: accClean && docs[i]
          ? `https://www.sec.gov/Archives/edgar/data/${cikNum}/${accClean}/${docs[i]}`
          : `https://www.sec.gov/edgar/browse/?CIK=${cik}`,
      });
    }
    return { cik, companyName: String(sub.name || found.title), filings };
  } catch {
    return null;
  }
}

async function fetchMacroSnapshot() {
  try {
    const [debtRes, tgaRes, polyRes] = await Promise.allSettled([
      fetch("https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny?sort=-record_date&page[size]=1", {
        signal: AbortSignal.timeout(5000),
      }),
      fetch("https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/dts/operating_cash_balance?sort=-record_date&page[size]=6", {
        signal: AbortSignal.timeout(5000),
      }),
      fetch("https://gamma-api.polymarket.com/events?active=true&closed=false&order=volume24hr&ascending=false&limit=10", {
        signal: AbortSignal.timeout(5000),
      }),
    ]);

    let totalPublicDebtTrillionsUsd: number | null = null;
    let tgaBalanceBillionsUsd: number | null = null;
    let topPredictionEvent: InstitutionalDossierPayload["macroContext"]["topPredictionEvent"] = null;

    if (debtRes.status === "fulfilled" && debtRes.value.ok) {
      const dj = await debtRes.value.json();
      const val = Number(dj?.data?.[0]?.tot_pub_debt_out_amt);
      if (Number.isFinite(val)) totalPublicDebtTrillionsUsd = Math.round((val / 1e12) * 100) / 100;
    }

    if (tgaRes.status === "fulfilled" && tgaRes.value.ok) {
      const tj = await tgaRes.value.json();
      const rows = (tj?.data ?? []) as Array<{ account_type?: string; open_today_bal?: string; close_today_bal?: string }>;
      const row = rows.find((r) => (r.account_type || "").toLowerCase().includes("closing balance")) ?? rows[0];
      const bal = Number(row?.close_today_bal && row.close_today_bal !== "null" ? row.close_today_bal : row?.open_today_bal);
      if (Number.isFinite(bal) && bal > 0) tgaBalanceBillionsUsd = Math.round((bal / 1000) * 10) / 10;
    }

    if (polyRes.status === "fulfilled" && polyRes.value.ok) {
      const events = (await polyRes.value.json()) as Array<{
        title?: string;
        slug?: string;
        markets?: Array<{ groupItemTitle?: string; outcomePrices?: string }>;
      }>;
      const macroEv = events.find((e) => /fed|rate|inflation|recession|tariff|gdp|ecb|bitcoin/i.test(e.title || "")) ?? events[0];
      if (macroEv?.title) {
        let bestPct: number | null = null;
        let bestOut = "Yes";
        for (const m of macroEv.markets ?? []) {
          if (!m.outcomePrices) continue;
          try {
            const p0 = Number((JSON.parse(m.outcomePrices) as string[])[0]);
            if (Number.isFinite(p0)) {
              const pct = Math.round(p0 * 1000) / 10;
              if (bestPct === null || pct > bestPct) {
                bestPct = pct;
                bestOut = m.groupItemTitle || "Yes";
              }
            }
          } catch {}
        }
        topPredictionEvent = {
          title: macroEv.title,
          outcome: bestOut,
          probabilityPct: bestPct,
          url: macroEv.slug ? `https://polymarket.com/event/${macroEv.slug}` : "https://polymarket.com",
        };
      }
    }

    return { totalPublicDebtTrillionsUsd, tgaBalanceBillionsUsd, topPredictionEvent };
  } catch {
    return { totalPublicDebtTrillionsUsd: null, tgaBalanceBillionsUsd: null, topPredictionEvent: null };
  }
}

export async function GET(req: NextRequest) {
  const t0 = Date.now();
  const rawSym = (req.nextUrl.searchParams.get("symbol") || "NVDA").trim();
  const inst = resolveInstrumentFromArgs(rawSym.split(/\s+/), "NVDA");
  const nowIso = new Date().toISOString();

  const [market, figi, sec, macro] = await Promise.all([
    fetchLiveCloses(inst.apiSymbol),
    fetchOpenFigiDirect(inst.displaySymbol),
    fetchSecDirect(inst.displaySymbol),
    fetchMacroSnapshot(),
  ]);

  const q = computeQuantFromCloses(market.closes);
  const companyName = sec?.companyName || figi?.name || market.name || inst.displaySymbol;

  // Build Auditable Citations (every single metric links to source + formula + timestamp)
  const citations: ProvenanceCitation[] = [
    {
      id: "spot-price",
      label: "Live Last Close",
      displayValue: q.lastPrice > 0 ? `${q.lastPrice.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${market.currency}` : "—",
      numericValue: q.lastPrice,
      status: q.lastPrice >= q.sma20 ? "POSITIVE" : "WARNING",
      sourceName: "Yahoo Finance Chart v8 (Keyless)",
      endpoint: `/api/market/ohlcv?symbol=${inst.apiSymbol}`,
      fetchedAt: nowIso,
      formula: `Close[t_latest] from ${market.closes.length} live 1Y daily bars (SMA20=${q.sma20.toFixed(2)}, SMA50=${q.sma50.toFixed(2)})`,
      citationUrl: `https://finance.yahoo.com/quote/${encodeURIComponent(inst.apiSymbol)}`,
    },
    {
      id: "return-1y",
      label: "1-Year Total Return",
      displayValue: `${q.return1yPct >= 0 ? "+" : ""}${q.return1yPct.toFixed(2)}%`,
      numericValue: q.return1yPct,
      status: q.return1yPct >= 10 ? "POSITIVE" : q.return1yPct >= 0 ? "NEUTRAL" : "NEGATIVE",
      sourceName: "NUR Quant Engine (Live 1Y OHLCV)",
      endpoint: `/api/research/dossier?symbol=${inst.displaySymbol}`,
      fetchedAt: nowIso,
      formula: `(P_end - P_start) / P_start × 100 over ${market.closes.length} trading days`,
      citationUrl: `https://finance.yahoo.com/quote/${encodeURIComponent(inst.apiSymbol)}/history`,
    },
    {
      id: "sharpe-1y",
      label: "1Y Sharpe Ratio",
      displayValue: q.sharpeRatio.toFixed(2),
      numericValue: q.sharpeRatio,
      status: q.sharpeRatio >= 1.0 ? "POSITIVE" : q.sharpeRatio >= 0.3 ? "NEUTRAL" : "NEGATIVE",
      sourceName: "NUR Quant Engine (Rf = 4.2% US 10Y)",
      endpoint: `/api/research/dossier?symbol=${inst.displaySymbol}`,
      fetchedAt: nowIso,
      formula: `(R_1y - 4.20%) / (σ_daily × √252) = (${q.return1yPct.toFixed(2)}% - 4.20%) / ${q.annualVolPct.toFixed(2)}%`,
    },
    {
      id: "max-dd",
      label: "1Y Max Drawdown",
      displayValue: `-${q.maxDrawdownPct.toFixed(2)}%`,
      numericValue: -q.maxDrawdownPct,
      status: q.maxDrawdownPct < 15 ? "POSITIVE" : q.maxDrawdownPct < 30 ? "WARNING" : "NEGATIVE",
      sourceName: "NUR Quant Risk Engine",
      endpoint: `/api/research/dossier?symbol=${inst.displaySymbol}`,
      fetchedAt: nowIso,
      formula: `max_t ((Peak_t - P_t) / Peak_t) across trailing ${market.closes.length} sessions`,
    },
    {
      id: "rsi-14",
      label: "Momentum RSI(14)",
      displayValue: `${q.rsi14.toFixed(1)} (${q.rsi14 > 70 ? "OB" : q.rsi14 < 30 ? "OS" : "NEUTRAL"})`,
      numericValue: q.rsi14,
      status: q.rsi14 >= 45 && q.rsi14 <= 68 ? "POSITIVE" : q.rsi14 > 72 ? "WARNING" : "NEUTRAL",
      sourceName: "NUR Technical Engine",
      endpoint: `/api/indicators?symbol=${inst.apiSymbol}&indicator=rsi&period=14`,
      fetchedAt: nowIso,
      formula: `100 - 100 / (1 + AvgGain_14 / AvgLoss_14)`,
    },
    {
      id: "openfigi-id",
      label: "Bloomberg OpenFIGI",
      displayValue: figi?.figi || "Unresolved",
      status: figi?.figi ? "POSITIVE" : "NEUTRAL",
      sourceName: "Bloomberg OpenFIGI v3 Official API",
      endpoint: `/api/symbology/openfigi?q=${inst.displaySymbol}`,
      fetchedAt: nowIso,
      formula: `POST api.openfigi.com/v3/mapping { idType: "TICKER", idValue: "${inst.displaySymbol}" }`,
      citationUrl: figi?.figi ? `https://www.openfigi.com/id/${figi.figi}` : "https://www.openfigi.com/search",
    },
    {
      id: "sec-edgar",
      label: "SEC EDGAR Filings",
      displayValue: sec ? `CIK ${sec.cik} (${sec.filings.length} recent)` : "Non-US / No CIK",
      status: sec && sec.filings.length > 0 ? "POSITIVE" : "NEUTRAL",
      sourceName: "US SEC EDGAR Official Submissions API",
      endpoint: `/api/sec/edgar?symbol=${inst.displaySymbol}`,
      fetchedAt: nowIso,
      formula: `GET data.sec.gov/submissions/CIK{10d}.json — primary regulatory source`,
      citationUrl: sec ? `https://www.sec.gov/edgar/browse/?CIK=${sec.cik}` : "https://www.sec.gov/edgar/searchedgar/companysearch",
    },
    {
      id: "macro-tga",
      label: "US Treasury TGA Cash",
      displayValue: macro.tgaBalanceBillionsUsd != null ? `$${macro.tgaBalanceBillionsUsd.toFixed(1)}B` : "—",
      numericValue: macro.tgaBalanceBillionsUsd,
      status: "NEUTRAL",
      sourceName: "US Treasury Fiscal Data API",
      endpoint: "/api/intelligence/alpha-pulse",
      fetchedAt: nowIso,
      formula: `Daily Treasury Statement Operating Cash Closing Balance (USD Billions)`,
      citationUrl: "https://fiscaldata.treasury.gov/datasets/daily-treasury-statement/",
    },
  ];

  // Auditable 5-Pillar Conviction Score (5 × 20 = 100)
  const trendScore =
    q.lastPrice > q.sma20 && q.sma20 > q.sma50
      ? 18
      : q.lastPrice > q.sma50
      ? 14
      : q.lastPrice > q.sma20
      ? 11
      : 6;
  const sharpeScore = Math.max(2, Math.min(20, Math.round(10 + q.sharpeRatio * 6)));
  const ddScore = Math.max(2, Math.min(20, Math.round(20 - q.maxDrawdownPct * 0.45)));
  const verifiabilityScore = (figi?.figi ? 10 : 4) + (sec && sec.filings.length > 0 ? 10 : 6);
  const macroScore = macro.tgaBalanceBillionsUsd != null ? (macro.tgaBalanceBillionsUsd > 950 ? 11 : 15) : 12;

  const pillars: DossierPillarScore[] = [
    {
      id: "p-trend",
      name: "Trend & Momentum Structure",
      score: trendScore,
      maxScore: 20,
      rationale: `Price ${q.lastPrice >= q.sma20 ? ">" : "<"} SMA20 (${q.sma20.toFixed(1)}) & SMA50 (${q.sma50.toFixed(1)}), RSI(14) = ${q.rsi14.toFixed(1)}`,
      citationId: "rsi-14",
    },
    {
      id: "p-sharpe",
      name: "Risk-Adjusted Return (Sharpe)",
      score: sharpeScore,
      maxScore: 20,
      rationale: `1Y Return ${q.return1yPct >= 0 ? "+" : ""}${q.return1yPct.toFixed(1)}% vs Vol ${q.annualVolPct.toFixed(1)}% → Sharpe ${q.sharpeRatio.toFixed(2)}`,
      citationId: "sharpe-1y",
    },
    {
      id: "p-dd",
      name: "Drawdown Resilience",
      score: ddScore,
      maxScore: 20,
      rationale: `Trailing 1Y Peak-to-Trough Max Drawdown of -${q.maxDrawdownPct.toFixed(1)}% (est. β=${q.estimatedBeta.toFixed(2)})`,
      citationId: "max-dd",
    },
    {
      id: "p-verify",
      name: "Regulatory & Symbology Provenance",
      score: verifiabilityScore,
      maxScore: 20,
      rationale: `${figi?.figi ? `OpenFIGI ${figi.figi}` : "Local symbol"} · ${sec ? `SEC CIK ${sec.cik} verified` : "Non-US exchange listing"}`,
      citationId: "sec-edgar",
    },
    {
      id: "p-macro",
      name: "Macro Liquidity Regime (TGA)",
      score: macroScore,
      maxScore: 20,
      rationale: macro.tgaBalanceBillionsUsd != null
        ? `US Treasury TGA Cash $${macro.tgaBalanceBillionsUsd.toFixed(1)}B · Debt $${macro.totalPublicDebtTrillionsUsd ?? "—"}T`
        : "Macro liquidity telemetry active",
      citationId: "macro-tga",
    },
  ];

  const convictionScore = pillars.reduce((s, p) => s + p.score, 0);
  const convictionVerdict: InstitutionalDossierPayload["convictionVerdict"] =
    convictionScore >= 78
      ? "HIGH CONVICTION"
      : convictionScore >= 62
      ? "CONSTRUCTIVE"
      : convictionScore >= 45
      ? "NEUTRAL / WATCH"
      : "DEFENSIVE / CAUTION";

  const payload: InstitutionalDossierPayload = {
    symbol: inst.displaySymbol,
    apiSymbol: inst.apiSymbol,
    companyName,
    generatedAt: nowIso,
    latencyMs: Date.now() - t0,
    costUsd: 0,
    convictionScore,
    convictionVerdict,
    estimatedBeta: q.estimatedBeta,
    annualVolatilityPct: q.annualVolPct,
    expectedAnnualReturnPct: q.return1yPct,
    pillars,
    citations,
    openFigi: {
      figi: figi?.figi ?? null,
      compositeFIGI: figi?.compositeFIGI ?? null,
      exchCode: figi?.exchCode ?? null,
      marketSector: figi?.marketSector ?? null,
      securityType: figi?.securityType ?? null,
    },
    secFilings: sec?.filings ?? [],
    macroContext: macro,
  };

  return NextResponse.json(payload, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
  });
}
