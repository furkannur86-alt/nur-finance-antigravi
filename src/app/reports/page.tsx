"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import EagleCrest from "@/components/ui/EagleCrest";
import ComplianceBanner from "@/components/compliance/ComplianceBanner";
import {
  generateDailyReport,
  THEMATIC_REPORT_ARCHIVE,
} from "@/lib/media/dailyReportGenerator";
import {
  REGIONAL_DISTRIBUTION_MATRIX,
  type MarketRegionCode,
} from "@/lib/media/omnichannelCatalog";

const VALID_MARKET_CODES = new Set<MarketRegionCode>(
  REGIONAL_DISTRIBUTION_MATRIX.map((r) => r.region)
);

export default function DailyReportsLeadMagnetPage() {
  const [region, setRegion] = useState<MarketRegionCode>("US");
  const [weeklyEmail, setWeeklyEmail] = useState("");
  const [weeklySubscribed, setWeeklySubscribed] = useState(false);

  useEffect(() => {
    const param = new URLSearchParams(window.location.search)
      .get("market")
      ?.toUpperCase() as MarketRegionCode | undefined;
    if (param && VALID_MARKET_CODES.has(param)) {
      setRegion(param);
    }
  }, []);

  const report = useMemo(() => generateDailyReport(region), [region]);

  const handleWeeklySignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!weeklyEmail.includes("@")) return;
    setWeeklySubscribed(true);
  };

  return (
    <div className="min-h-screen bg-[#06090f] text-[#eef0f6] font-sans flex flex-col">
      <header className="border-b border-white/10 bg-[#070b14]/95 backdrop-blur px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 font-extrabold tracking-wider text-sm">
            <EagleCrest size={26} />
            <span>NUR RESEARCH &amp; REPORTS</span>
          </Link>
          <span className="hidden sm:inline text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300">
            ÜCRETSİZ GÜNLÜK PDF &amp; WEB RAPORU
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <Link href="/media" className="px-2.5 py-1 rounded border border-white/15 text-slate-200 hover:bg-white/5">
            📺 Video Galeri
          </Link>
          <Link href="/terminal" className="px-2.5 py-1 rounded bg-emerald-400 text-black font-bold">
            🚀 Terminal
          </Link>
          <Link href="/pricing" className="hidden sm:inline-flex px-2.5 py-1 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 font-bold">
            Planlar
          </Link>
        </div>
      </header>

      <ComplianceBanner compact defaultDismissed={false} />

      <main className="max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6 flex-1">
        {/* Market Switcher + Instant Zero-Friction PDF CTA */}
        <section className="rounded-2xl border border-amber-400/30 bg-gradient-to-br from-[#0e1422] via-[#080d17] to-[#0b101d] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-mono font-bold text-amber-300">
                GÜNLÜK ÜCRETSİZ ARAŞTIRMA RAPORU • E-POSTA GEREKMEZ
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {report.title}
              </h1>
              <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
                {report.executiveSummary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href={`/api/reports/daily?market=${region}&format=pdf`}
                className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs font-mono shadow-lg"
              >
                📥 PDF İndir ({region} • {report.date})
              </a>
              <Link
                href={`/terminal?symbol=${encodeURIComponent(report.assetHighlights[0]?.symbol || "NVDA")}`}
                className="px-3.5 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 font-bold text-xs font-mono"
              >
                📊 Canlı Terminalde İncele →
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/10 font-mono text-[11px]">
            {REGIONAL_DISTRIBUTION_MATRIX.map((spec) => (
              <button
                key={spec.region}
                type="button"
                onClick={() => setRegion(spec.region)}
                className={`px-2.5 py-1.5 rounded-lg border transition ${
                  region === spec.region
                    ? "bg-amber-400/20 border-amber-400 text-amber-200 font-bold"
                    : "bg-black/40 border-white/10 text-slate-400 hover:text-white"
                }`}
              >
                {spec.flag} {spec.region} ({spec.language})
              </button>
            ))}
          </div>
        </section>

        {/* Interactive Web Edition of Daily Report */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 space-y-5">
            {/* Market Pulse */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
              {report.marketPulse.map((item) => (
                <div key={item.label} className="p-3.5 rounded-xl bg-[#0a0f1b] border border-white/10">
                  <div className="text-[10px] text-slate-400">{item.label}</div>
                  <div className="text-lg font-extrabold text-white mt-0.5">{item.value}</div>
                  <div className={`text-[11px] font-bold ${item.delta.startsWith("-") ? "text-red-400" : "text-emerald-400"}`}>
                    {item.delta}
                  </div>
                </div>
              ))}
            </div>

            {/* Technical Asset Highlights */}
            <div className="rounded-xl bg-[#0a0f1b] border border-white/10 p-5 space-y-3">
              <div className="text-xs font-mono font-bold text-cyan-300 uppercase">
                ÖNE ÇIKAN VARLIKLAR &amp; TEKNİK GÖSTERGELER
              </div>
              <div className="divide-y divide-white/10">
                {report.assetHighlights.map((asset) => (
                  <div key={asset.symbol} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 font-mono text-xs">
                        <span className="font-extrabold text-white">{asset.symbol}</span>
                        <span className="text-slate-400">{asset.name}</span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-900 text-cyan-300 text-[10px]">
                          RSI(14): {asset.rsi14}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 text-[10px]">
                          {asset.emaTrend}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{asset.technicalSummary}</p>
                    </div>
                    <div className="text-right font-mono shrink-0">
                      <div className="text-sm font-bold text-white">{asset.priceDisplay}</div>
                      <div className={`text-xs font-bold ${asset.change24hPct >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                        {asset.change24hPct >= 0 ? "+" : ""}
                        {asset.change24hPct}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sector Rotation */}
            <div className="rounded-xl bg-[#0a0f1b] border border-white/10 p-5 space-y-3">
              <div className="text-xs font-mono font-bold text-emerald-300 uppercase">
                SEKTÖR ROTASYONU HARİTASI
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                {report.sectorRotation.map((s) => (
                  <div key={s.sector} className="p-3 rounded-lg bg-black/40 border border-white/10 space-y-1">
                    <div className="font-bold text-white">{s.sector}</div>
                    <div
                      className={`text-[10px] font-mono font-bold ${
                        s.relativeFlow === "INFLOW"
                          ? "text-emerald-400"
                          : s.relativeFlow === "OUTFLOW"
                            ? "text-red-400"
                            : "text-amber-300"
                      }`}
                    >
                      {s.relativeFlow}
                    </div>
                    <div className="text-[11px] text-slate-400">{s.note}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar: Quant Signals, Thematic Reports Archive & Weekly Pro Opt-in */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="rounded-xl bg-[#0a0f1b] border border-cyan-500/25 p-5 space-y-3 font-mono text-xs">
              <div className="font-bold text-cyan-300">QUANT RİSK &amp; REJİM ÖZETİ</div>
              <div className="space-y-2 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">Aktif Rejim:</span>
                  <span className="text-emerald-300 font-bold">{report.quantSignals.regime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">VIX Risk Seviyesi:</span>
                  <span className="text-white font-bold">{report.quantSignals.vixLevel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">10Y–3M Getiri Eğrisi:</span>
                  <span className="text-white font-bold">{report.quantSignals.yieldCurveSlopeBps} bps</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">30G Monte Carlo Koridoru:</span>
                  <span className="text-amber-300 font-bold">{report.quantSignals.monteCarlo30dRange}</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[#0a0f1b] border border-white/10 p-5 space-y-3">
              <div className="text-xs font-mono font-bold text-white uppercase">TEMATİK RAPOR ARŞİVİ</div>
              <div className="space-y-2.5">
                {THEMATIC_REPORT_ARCHIVE.map((item) => (
                  <div key={item.slug} className="p-3 rounded-lg bg-black/40 border border-white/10 space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono text-amber-300">
                      <span>{item.category}</span>
                      <span>{item.pages} syf</span>
                    </div>
                    <div className="text-xs font-bold text-white">{item.title}</div>
                    <div className="text-[11px] text-slate-400">{item.summary}</div>
                    <div className="pt-1">
                      <a
                        href={`/api/reports/daily?market=${item.market}&format=pdf`}
                        className="text-[11px] font-mono text-cyan-300 hover:underline font-bold"
                      >
                        📥 PDF İndir →
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Optional Weekly Pro Report Email Capture */}
            <div className="rounded-xl bg-gradient-to-b from-cyan-950/30 to-[#0a0f1b] border border-cyan-500/30 p-5 space-y-3">
              <div className="text-xs font-mono font-bold text-cyan-300">HAFTALIK 10-15 SAYFA PRO BÜLTEN</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Günlük raporlar tamamen ücretsiz ve e-postasızdır. Haftalık derin makro &amp; quant rapor özeti için dilerseniz e-postanızı bırakabilirsiniz.
              </p>
              {weeklySubscribed ? (
                <div className="p-2.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-xs font-mono text-emerald-300">
                  ✓ {weeklyEmail} haftalık araştırma bülteni listesine eklendi.
                </div>
              ) : (
                <form onSubmit={handleWeeklySignup} className="space-y-2">
                  <input
                    type="email"
                    required
                    value={weeklyEmail}
                    onChange={(e) => setWeeklyEmail(e.target.value)}
                    placeholder="ornek@kurum.com"
                    className="w-full px-3 py-2 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-white"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs font-mono"
                  >
                    Haftalık Raporu E-Postaya Al
                  </button>
                </form>
              )}
            </div>
          </aside>
        </section>

        <footer className="text-[11px] text-slate-500 border-t border-white/10 pt-3">
          {report.disclaimer}
        </footer>
      </main>
    </div>
  );
}

