import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EagleCrest from "@/components/ui/EagleCrest";
import ComplianceBanner from "@/components/compliance/ComplianceBanner";
import { generateDailyReport } from "@/lib/media/dailyReportGenerator";
import {
  REGIONAL_DISTRIBUTION_MATRIX,
  type MarketRegionCode,
} from "@/lib/media/omnichannelCatalog";

export const revalidate = 3600;

const VALID_REGIONS = new Set<string>(
  REGIONAL_DISTRIBUTION_MATRIX.map((r) => r.region)
);

function parseMarketParam(raw: string): MarketRegionCode | null {
  const upper = raw.toUpperCase();
  return VALID_REGIONS.has(upper) ? (upper as MarketRegionCode) : null;
}

function isValidIsoDate(raw: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(raw);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ market: string; date: string }>;
}): Promise<Metadata> {
  const { market, date } = await params;
  const region = parseMarketParam(market);
  if (!region || !isValidIsoDate(date)) {
    return { title: "Report Not Found | NUR Finance" };
  }
  const report = generateDailyReport(region, date);
  const canonicalUrl = `https://nurfinance.com/reports/${region}/${date}`;
  return {
    title: `${report.title} (${date}) | NUR Finance Research`,
    description: report.executiveSummary,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${report.title} (${date})`,
      description: report.executiveSummary,
      url: canonicalUrl,
      type: "article",
    },
  };
}

export default async function ProgrammaticDailyReportPage({
  params,
}: {
  params: Promise<{ market: string; date: string }>;
}) {
  const { market, date } = await params;
  const region = parseMarketParam(market);
  if (!region || !isValidIsoDate(date)) {
    notFound();
  }

  const report = generateDailyReport(region, date);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AnalysisNewsArticle",
    headline: report.title,
    datePublished: date,
    inLanguage: report.language.toLowerCase(),
    description: report.executiveSummary,
    publisher: {
      "@type": "Organization",
      name: "NUR Finance",
      url: "https://nurfinance.com",
    },
  };

  return (
    <div className="min-h-screen bg-[#06090f] text-[#eef0f6] font-sans flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="border-b border-white/10 bg-[#070b14]/95 px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 font-extrabold tracking-wider text-sm">
            <EagleCrest size={24} />
            <span>NUR RESEARCH DOSSIER</span>
          </Link>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300">
            {region} • {date}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <Link href={`/reports?market=${region}`} className="px-2.5 py-1 rounded border border-white/15 hover:bg-white/5">
            All Markets
          </Link>
          <Link href="/media" className="px-2.5 py-1 rounded border border-white/15 hover:bg-white/5">
            Video Gallery
          </Link>
          <Link href="/terminal" className="px-2.5 py-1 rounded bg-emerald-400 text-black font-bold">
            Open Terminal
          </Link>
        </div>
      </header>

      <ComplianceBanner compact defaultDismissed={false} />

      <main className="max-w-5xl w-full mx-auto p-4 sm:p-6 space-y-6 flex-1">
        <section className="rounded-2xl border border-amber-400/30 bg-[#0b111d] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-mono text-amber-300 font-bold">
                ARCHIVED SSR EDITION • ZERO GATE FREE PDF
              </div>
              <h1 className="text-2xl font-extrabold">{report.title}</h1>
              <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
                {report.executiveSummary}
              </p>
            </div>
            <a
              href={`/api/reports/daily?market=${region}&date=${date}&format=pdf`}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs font-mono shrink-0 text-center"
            >
              📥 Download PDF ({region})
            </a>
          </div>
        </section>

        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {report.marketPulse.map((item) => (
            <div key={item.label} className="rounded-xl border border-white/10 bg-[#090d16] p-3.5">
              <div className="text-[11px] font-mono text-slate-400">{item.label}</div>
              <div className="text-lg font-extrabold mt-0.5">{item.value}</div>
              <div className="text-xs font-mono text-emerald-300">{item.delta}</div>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#090d16] p-5 space-y-3">
          <h2 className="text-sm font-mono font-bold text-cyan-300">
            TECHNICAL &amp; QUANTITATIVE SIGNALS ({report.quantSignals.regime})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {report.assetHighlights.map((asset) => (
              <div key={asset.symbol} className="rounded-xl border border-white/10 bg-black/40 p-3.5 space-y-1">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="font-bold text-white">{asset.symbol} — {asset.name}</span>
                  <span className="text-cyan-300">{asset.priceDisplay} ({asset.change24hPct >= 0 ? "+" : ""}{asset.change24hPct}%)</span>
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  RSI(14): {asset.rsi14} • Trend: {asset.emaTrend}
                </div>
                <p className="text-xs text-slate-300">{asset.technicalSummary}</p>
              </div>
            ))}
          </div>
          <div className="text-xs font-mono text-slate-400 pt-2 border-t border-white/10">
            VIX: {report.quantSignals.vixLevel} • 10Y-3M Slope: {report.quantSignals.yieldCurveSlopeBps} bps • 30D Monte Carlo: {report.quantSignals.monteCarlo30dRange}
          </div>
        </section>

        <footer className="rounded-xl border border-white/10 bg-black/40 p-4 text-[11px] font-mono text-slate-400">
          {report.disclaimer}
        </footer>
      </main>
    </div>
  );
}

