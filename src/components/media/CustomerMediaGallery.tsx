"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import EagleCrest from "@/components/ui/EagleCrest";
import NurAudioBriefing from "@/components/media/NurAudioBriefing";
import {
  CUSTOMER_VIDEO_GALLERY,
  filterCustomerVideos,
  type CustomerVideoItem,
  type MediaLanguageCode,
  type MediaTopic,
} from "@/lib/media/omnichannelCatalog";

const LANG_FILTERS: Array<{ id: "ALL" | MediaLanguageCode; label: string }> = [
  { id: "ALL", label: "🌐 Tüm Diller" },
  { id: "EN", label: "🇺🇸 EN" },
  { id: "TR", label: "🇹🇷 TR" },
  { id: "DE", label: "🇩🇪 DE" },
  { id: "ZH", label: "🇨🇳 ZH" },
  { id: "HI", label: "🇮🇳 HI" },
  { id: "JA", label: "🇯🇵 JA" },
  { id: "AR", label: "🇦🇪 AR" },
  { id: "ES", label: "🇲🇽 ES" },
];

const TOPIC_FILTERS: Array<{ id: "ALL" | MediaTopic; label: string }> = [
  { id: "ALL", label: "Tümü" },
  { id: "MARKET_SUMMARY", label: "Piyasa Özeti" },
  { id: "QUANT_ANALYSIS", label: "Quant Analiz" },
  { id: "RESEARCH", label: "Araştırma" },
];

const TOPIC_BADGE: Record<MediaTopic, string> = {
  MARKET_SUMMARY: "Piyasa Özeti",
  QUANT_ANALYSIS: "Quant Analiz",
  RESEARCH: "Araştırma",
};

export default function CustomerMediaGallery() {
  const [selectedLang, setSelectedLang] = useState<"ALL" | MediaLanguageCode>("ALL");
  const [selectedTopic, setSelectedTopic] = useState<"ALL" | MediaTopic>("ALL");
  const [activeVideo, setActiveVideo] = useState<CustomerVideoItem>(CUSTOMER_VIDEO_GALLERY[0]);
  const [showAudioTab, setShowAudioTab] = useState(false);

  const visibleVideos = useMemo(
    () => filterCustomerVideos(CUSTOMER_VIDEO_GALLERY, selectedLang, selectedTopic),
    [selectedLang, selectedTopic]
  );

  const featured = visibleVideos.find((v) => v.id === activeVideo.id) || visibleVideos[0] || CUSTOMER_VIDEO_GALLERY[0];

  return (
    <div className="min-h-screen bg-[#06090f] text-[#eef0f6] font-sans flex flex-col">
      {/* Clean Customer Header — zero internal pipeline clutter */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070b14]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-15 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 font-extrabold tracking-wider text-sm sm:text-base">
              <EagleCrest size={28} />
              <span>NUR FINANCE MEDIA</span>
            </Link>
            <span className="hidden md:inline-block text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
              8 KÜRESEL PAZAR YAYINI
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <Link
              href="/reports"
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-black font-extrabold transition"
            >
              📥 Günlük PDF Raporlar
            </Link>
            <Link
              href="/terminal/free"
              className="hidden sm:inline-flex px-3 py-1.5 rounded-lg border border-white/15 hover:bg-white/5 text-slate-200"
            >
              Ücretsiz Terminal
            </Link>
            <Link
              href="/terminal/pro"
              className="px-3 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 font-bold hover:bg-cyan-500/30"
            >
              Pro Terminal ➔
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6 flex-1">
        {/* Top Filters + Audio Toggle */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Küresel Piyasa Videoları &amp; Araştırma Yayınları
            </h1>
            <p className="text-xs text-slate-400">
              8 bölgede günlük borsa özetleri, quant analizler ve her yayınla birlikte ücretsiz indirilebilir teknik PDF raporlar.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <button
              type="button"
              onClick={() => setShowAudioTab(false)}
              className={`px-3 py-1.5 rounded-lg font-bold border ${
                !showAudioTab
                  ? "bg-cyan-500 text-black border-cyan-400"
                  : "bg-slate-900 text-slate-300 border-slate-800"
              }`}
            >
              🎬 Video Galerisi ({visibleVideos.length})
            </button>
            <button
              type="button"
              onClick={() => setShowAudioTab(true)}
              className={`px-3 py-1.5 rounded-lg font-bold border ${
                showAudioTab
                  ? "bg-emerald-400 text-black border-emerald-300"
                  : "bg-slate-900 text-slate-300 border-slate-800"
              }`}
            >
              🎙️ Sesli Piyasa Brifingi
            </button>
          </div>
        </div>

        {/* Language & Topic Filter Strip */}
        {!showAudioTab && (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
              {LANG_FILTERS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setSelectedLang(l.id)}
                  className={`px-2.5 py-1 rounded-md border transition ${
                    selectedLang === l.id
                      ? "bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold"
                      : "bg-[#0c111d] border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
              {TOPIC_FILTERS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTopic(t.id)}
                  className={`px-2.5 py-1 rounded-md border transition ${
                    selectedTopic === t.id
                      ? "bg-cyan-500/20 border-cyan-400 text-cyan-200 font-bold"
                      : "bg-[#0c111d] border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {showAudioTab ? (
          <div className="rounded-2xl bg-[#0a0f1a] border border-white/10 p-4 sm:p-6">
            <NurAudioBriefing />
          </div>
        ) : (
          <>
            {/* Active Video Theater + Lead-Magnet Report Panel */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-8 rounded-2xl border border-cyan-500/25 bg-[#090e19] overflow-hidden flex flex-col">
                <div className="aspect-video bg-black relative flex items-center justify-center">
                  {featured.videoPreviewSrc ? (
                    <video
                      key={featured.videoPreviewSrc}
                      src={featured.videoPreviewSrc}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : (
                    <div className="p-8 text-center space-y-3 max-w-lg">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-[11px] font-mono text-cyan-300">
                        {featured.language} • {TOPIC_BADGE[featured.topic]} • {featured.durationLabel}
                      </div>
                      <h2 className="text-xl font-bold text-white">{featured.title}</h2>
                      <p className="text-xs text-slate-400 leading-relaxed">{featured.summary}</p>
                      <div className="flex flex-wrap justify-center gap-1.5 pt-2">
                        {featured.featuredAssets.map((a) => (
                          <span key={a} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[11px] font-mono text-cyan-300">
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Lead-Magnet Overlay Strip */}
                <div className="p-4 border-t border-white/10 bg-[#0b1120] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-white">{featured.title}</div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      Yayın Tarihi: {featured.publishedDate} • Süre: {featured.durationLabel} • Dağıtım: {featured.distributionChannels.join(" · ")}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/api/reports/daily?market=${featured.region}&format=pdf`}
                      className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-xs font-extrabold font-mono"
                    >
                      📥 PDF Raporu İndir
                    </Link>
                    <Link
                      href={`/reports?market=${featured.region}`}
                      className="px-3 py-2 rounded-lg border border-white/15 hover:bg-white/5 text-xs font-mono text-slate-200"
                    >
                      Web Raporu
                    </Link>
                  </div>
                </div>
              </div>

              {/* Lead Magnet + Terminal CTA Side Panel */}
              <aside className="lg:col-span-4 rounded-2xl border border-emerald-500/25 bg-gradient-to-b from-[#0b1520] to-[#080c15] p-5 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="text-[11px] font-mono font-bold text-emerald-300 uppercase">
                    ÜCRETSİZ ARAŞTIRMA DOSYASI
                  </div>
                  <h3 className="text-lg font-extrabold leading-snug">
                    Videoda Anlatılan Tüm Grafikler &amp; Quant Veriler Tek Rapor Halinde
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    E-posta gerekmeden bugünkü{" "}
                    <strong className="text-white">{featured.region}</strong> piyasası teknik PDF raporunu hemen indirin veya interaktif grafiklerle web üzerinde inceleyin.
                  </p>
                  <div className="rounded-xl bg-black/50 border border-white/10 p-3 space-y-1.5 text-xs font-mono">
                    <div className="text-slate-400">Raporda Yer Alan Varlıklar:</div>
                    <div className="flex flex-wrap gap-1.5">
                      {featured.featuredAssets.map((asset) => (
                        <span key={asset} className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                          {asset}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <Link
                    href={`/reports?market=${featured.region}`}
                    className="block w-full text-center py-2.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-black font-extrabold text-xs font-mono transition"
                  >
                    📄 Bugünkü Detaylı Raporu Aç (/reports)
                  </Link>
                  <Link
                    href={`/terminal/pro?symbol=${encodeURIComponent(featured.primaryTicker)}`}
                    className="block w-full text-center py-2.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 font-bold text-xs font-mono transition"
                  >
                    📊 Pro Terminalde Canlı Verilerle İzle →
                  </Link>
                  <p className="text-[10px] text-slate-500 text-center">
                    Yatırım tavsiyesi değildir — bilgilendirme ve araştırma amaçlıdır.
                  </p>
                </div>
              </aside>
            </section>

            {/* Video Gallery Grid */}
            <section className="space-y-3">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Tüm Bölgesel Yayınlar ({visibleVideos.length})
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {visibleVideos.map((vid) => {
                  const isSelected = vid.id === featured.id;
                  return (
                    <article
                      key={vid.id}
                      className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition ${
                        isSelected
                          ? "border-cyan-400 bg-cyan-950/20"
                          : "border-white/10 bg-[#0a0f1a] hover:border-white/25"
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="px-2 py-0.5 rounded bg-white/5 text-cyan-300 font-bold">
                            {vid.language} · {TOPIC_BADGE[vid.topic]}
                          </span>
                          <span className="text-slate-400">{vid.durationLabel}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveVideo(vid)}
                          className="text-left text-sm font-bold text-white hover:text-cyan-300 leading-snug block"
                        >
                          {vid.title}
                        </button>
                        <p className="text-[11px] text-slate-400 line-clamp-2">{vid.summary}</p>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {vid.featuredAssets.slice(0, 3).map((a) => (
                            <span key={a} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-300">
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] font-mono">
                        <button
                          type="button"
                          onClick={() => setActiveVideo(vid)}
                          className="text-cyan-300 font-bold hover:underline"
                        >
                          ▶ İzle
                        </button>
                        <Link
                          href={vid.reportSlug}
                          className="text-amber-300 font-bold hover:underline"
                        >
                          📥 PDF Rapor
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
