"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import EagleCrest from "@/components/ui/EagleCrest";
import NurAudioBriefing from "@/components/media/NurAudioBriefing";
import { useIDEStore } from "@/stores/useIDEStore";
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

interface GalleryLocaleCopy {
  globalBadge: string;
  dailyReportsBtn: string;
  freeTerminalBtn: string;
  watchInTerminalBtn: string;
  heroTitle: string;
  heroSubtitle: string;
  videoTab: string;
  audioTab: string;
  allTopics: string;
  topicLabels: Record<MediaTopic, string>;
  c2paBadge: string;
  downloadPdf: string;
  webReport: string;
  freeResearchTag: string;
  sideHeadline: string;
  tripleSyncBtn: string;
  disclaimer: string;
  allBroadcasts: string;
  watchBtn: string;
  pdfBtn: string;
  assetsInReport: string;
}

const LOCALE_COPY: Record<MediaLanguageCode, GalleryLocaleCopy> = {
  TR: {
    globalBadge: "8 KÜRESEL PAZAR YAYINI",
    dailyReportsBtn: "📥 Günlük PDF Raporlar",
    freeTerminalBtn: "Ücretsiz Terminal",
    watchInTerminalBtn: "Terminalde İzle ➔",
    heroTitle: "Küresel Piyasa Videoları & Araştırma Yayınları",
    heroSubtitle:
      "8 bölgede günlük borsa özetleri, quant analizler ve her yayınla birlikte ücretsiz indirilebilir teknik PDF raporlar.",
    videoTab: "🎬 Video Galerisi",
    audioTab: "🎙️ Sesli Piyasa Brifingi",
    allTopics: "Tümü",
    topicLabels: {
      MARKET_SUMMARY: "Piyasa Özeti",
      QUANT_ANALYSIS: "Quant Analiz",
      RESEARCH: "Araştırma",
      WEEKEND_GUIDE: "Hafta Sonu Rehberi",
      GLOBAL_EVENTS: "Küresel Etkinlikler",
      PHOTO_ESSAY: "Fotoğraf Dosyası",
    },
    c2paBadge: "🛡️ C2PA 2.1 • EU AI Act Art. 50 Doğrulamalı Sentetik Yayın",
    downloadPdf: "📥 PDF Raporu İndir",
    webReport: "Web Raporu",
    freeResearchTag: "ÜCRETSİZ ARAŞTIRMA DOSYASI",
    sideHeadline: "Videoda Anlatılan Tüm Grafikler & Quant Veriler Tek Rapor Halinde",
    tripleSyncBtn: "📊 Terminalde Canlı Triple-Sync İzle →",
    disclaimer: "Yatırım tavsiyesi değildir — bilgilendirme ve araştırma amaçlıdır.",
    allBroadcasts: "Tüm Bölgesel Yayınlar",
    watchBtn: "▶ İzle",
    pdfBtn: "📥 PDF Rapor",
    assetsInReport: "Raporda Yer Alan Varlıklar:",
  },
  EN: {
    globalBadge: "8 GLOBAL MARKET BROADCASTS",
    dailyReportsBtn: "📥 Daily PDF Reports",
    freeTerminalBtn: "Free Terminal",
    watchInTerminalBtn: "Open in Terminal ➔",
    heroTitle: "Global Market Videos & Research Briefings",
    heroSubtitle:
      "Daily equity & macro recaps across 8 regions, paired with deterministic quantitative PDF research reports.",
    videoTab: "🎬 Video Gallery",
    audioTab: "🎙️ Audio Market Briefing",
    allTopics: "All",
    topicLabels: {
      MARKET_SUMMARY: "Market Summary",
      QUANT_ANALYSIS: "Quant Analysis",
      RESEARCH: "Research",
      WEEKEND_GUIDE: "Weekend Guide",
      GLOBAL_EVENTS: "Global Events",
      PHOTO_ESSAY: "Photo Essay",
    },
    c2paBadge: "🛡️ C2PA 2.1 • EU AI Act Art. 50 Synthetic Provenance",
    downloadPdf: "📥 Download PDF Report",
    webReport: "Web Report",
    freeResearchTag: "FREE RESEARCH DOSSIER",
    sideHeadline: "All Charts & Quantitative Metrics from This Broadcast in One Report",
    tripleSyncBtn: "📊 Launch Live Triple-Sync Terminal →",
    disclaimer: "Not investment advice — informational and educational research only.",
    allBroadcasts: "All Regional Broadcasts",
    watchBtn: "▶ Watch",
    pdfBtn: "📥 PDF Report",
    assetsInReport: "Covered Assets in Dossier:",
  },
  DE: {
    globalBadge: "8 GLOBALE MARKTSENDUNGEN",
    dailyReportsBtn: "📥 Tägliche PDF-Berichte",
    freeTerminalBtn: "Kostenloses Terminal",
    watchInTerminalBtn: "Im Terminal öffnen ➔",
    heroTitle: "Globale Markt-Videos & Research-Briefings",
    heroSubtitle:
      "Tägliche Börsenzusammenfassungen und quantitative Analysen aus 8 Regionen inkl. kostenlosem PDF-Bericht.",
    videoTab: "🎬 Videogalerie",
    audioTab: "🎙️ Audio-Marktbericht",
    allTopics: "Alle",
    topicLabels: {
      MARKET_SUMMARY: "Marktübersicht",
      QUANT_ANALYSIS: "Quant-Analyse",
      RESEARCH: "Research",
      WEEKEND_GUIDE: "Wochenend-Guide",
      GLOBAL_EVENTS: "Globale Events",
      PHOTO_ESSAY: "Foto-Essay",
    },
    c2paBadge: "🛡️ C2PA 2.1 • EU AI Act Art. 50 KI-Transparenz",
    downloadPdf: "📥 PDF-Bericht laden",
    webReport: "Webbericht",
    freeResearchTag: "KOSTENLOSES RESEARCH-DOSSIER",
    sideHeadline: "Alle Charts & Quant-Kennzahlen der Sendung in einem Bericht",
    tripleSyncBtn: "📊 Live Triple-Sync im Terminal →",
    disclaimer: "Keine Anlageberatung — ausschließlich zu Informationszwecken.",
    allBroadcasts: "Alle regionalen Sendungen",
    watchBtn: "▶ Ansehen",
    pdfBtn: "📥 PDF-Bericht",
    assetsInReport: "Enthaltene Werte:",
  },
  ZH: {
    globalBadge: "全球8大市场同步播报",
    dailyReportsBtn: "📥 每日PDF研报",
    freeTerminalBtn: "免费终端",
    watchInTerminalBtn: "在终端中查看 ➔",
    heroTitle: "全球市场视频与量化研究播报",
    heroSubtitle: "覆盖8个核心区域的每日股市摘要、量化分析及免费可下载PDF研究报告。",
    videoTab: "🎬 视频画廊",
    audioTab: "🎙️ 语音市场简报",
    allTopics: "全部",
    topicLabels: {
      MARKET_SUMMARY: "市场摘要",
      QUANT_ANALYSIS: "量化分析",
      RESEARCH: "深度研究",
      WEEKEND_GUIDE: "周末指南",
      GLOBAL_EVENTS: "全球活动",
      PHOTO_ESSAY: "视觉特辑",
    },
    c2paBadge: "🛡️ C2PA 2.1 • EU AI Act Art. 50 合成内容溯源标识",
    downloadPdf: "📥 下载PDF报告",
    webReport: "网页报告",
    freeResearchTag: "免费量化研究档案",
    sideHeadline: "本视频中的所有图表与确定性量化指标一站获取",
    tripleSyncBtn: "📊 启动终端 Triple-Sync 联动 →",
    disclaimer: "非投资建议 — 仅用于宏观与量化研究参考。",
    allBroadcasts: "全部区域播报",
    watchBtn: "▶ 播放",
    pdfBtn: "📥 PDF研报",
    assetsInReport: "报告涵盖资产:",
  },
  HI: {
    globalBadge: "8 वैश्विक बाज़ार प्रसारण",
    dailyReportsBtn: "📥 दैनिक PDF रिपोर्ट",
    freeTerminalBtn: "निःशुल्क टर्मिनल",
    watchInTerminalBtn: "टर्मिनल में देखें ➔",
    heroTitle: "वैश्विक बाज़ार वीडियो और क्वांट रिसर्च ब्रीफिंग",
    heroSubtitle: "8 क्षेत्रों के दैनिक मार्केट सारांश, क्वांट विश्लेषण और निःशुल्क PDF शोध रिपोर्ट।",
    videoTab: "🎬 वीडियो गैलरी",
    audioTab: "🎙️ ऑडियो मार्केट ब्रीफिंग",
    allTopics: "सभी",
    topicLabels: {
      MARKET_SUMMARY: "बाज़ार सारांश",
      QUANT_ANALYSIS: "क्वांट विश्लेषण",
      RESEARCH: "रिसर्च",
      WEEKEND_GUIDE: "वीकेंड गाइड",
      GLOBAL_EVENTS: "वैश्विक कार्यक्रम",
      PHOTO_ESSAY: "फ़ोटो निबंध",
    },
    c2paBadge: "🛡️ C2PA 2.1 • EU AI Act Art. 50 प्रमाणित सिंथेटिक मीडिया",
    downloadPdf: "📥 PDF रिपोर्ट डाउनलोड",
    webReport: "वेब रिपोर्ट",
    freeResearchTag: "निःशुल्क रिसर्च डॉसियर",
    sideHeadline: "इस प्रसारण के सभी चार्ट और क्वांट डेटा एक रिपोर्ट में",
    tripleSyncBtn: "📊 लाइव Triple-Sync टर्मिनल →",
    disclaimer: "निवेश सलाह नहीं — केवल सूचना और अनुसंधान हेतु।",
    allBroadcasts: "सभी क्षेत्रीय प्रसारण",
    watchBtn: "▶ देखें",
    pdfBtn: "📥 PDF रिपोर्ट",
    assetsInReport: "शामिल एसेट्स:",
  },
  JA: {
    globalBadge: "世界8市場デイリー配信",
    dailyReportsBtn: "📥 日次PDFレポート",
    freeTerminalBtn: "無料ターミナル",
    watchInTerminalBtn: "ターミナルで開く ➔",
    heroTitle: "グローバル市場動画＆クオンツ・ブリーフィング",
    heroSubtitle: "8地域の株式・マクロ解説と無料ダウンロード可能なテクニカルPDFレポート。",
    videoTab: "🎬 動画ギャラリー",
    audioTab: "🎙️ 音声ブリーフィング",
    allTopics: "すべて",
    topicLabels: {
      MARKET_SUMMARY: "市場サマリー",
      QUANT_ANALYSIS: "クオンツ分析",
      RESEARCH: "リサーチ",
      WEEKEND_GUIDE: "週末ガイド",
      GLOBAL_EVENTS: "世界イベント",
      PHOTO_ESSAY: "フォト特集",
    },
    c2paBadge: "🛡️ C2PA 2.1 • EU AI Act Art. 50 合成メディア認証",
    downloadPdf: "📥 PDFレポート保存",
    webReport: "Webレポート",
    freeResearchTag: "無料リサーチ資料",
    sideHeadline: "動画内のチャートと定量指標を1冊のレポートに集約",
    tripleSyncBtn: "📊 Triple-Sync ターミナル起動 →",
    disclaimer: "投資助言ではありません — 情報提供・調査目的のみ。",
    allBroadcasts: "地域別アーカイブ",
    watchBtn: "▶ 再生",
    pdfBtn: "📥 PDF資料",
    assetsInReport: "対象アセット:",
  },
  AR: {
    globalBadge: "بث لـ 8 أسواق عالمية",
    dailyReportsBtn: "📥 تقارير PDF اليومية",
    freeTerminalBtn: "المحطة المجانية",
    watchInTerminalBtn: "افتح في المحطة ➔",
    heroTitle: "فيديوهات الأسواق العالمية ونشرات الأبحاث الكمية",
    heroSubtitle: "ملخصات يومية للأسواق وتحليلات كمية عبر 8 مناطق مع تقارير PDF تقنية مجانية.",
    videoTab: "🎬 مكتبة الفيديو",
    audioTab: "🎙️ الموجز الصوتي للسوق",
    allTopics: "الكل",
    topicLabels: {
      MARKET_SUMMARY: "ملخص السوق",
      QUANT_ANALYSIS: "تحليل كمي",
      RESEARCH: "أبحاث",
      WEEKEND_GUIDE: "دليل عطلة الأسبوع",
      GLOBAL_EVENTS: "أحداث عالمية",
      PHOTO_ESSAY: "مقال مصور",
    },
    c2paBadge: "🛡️ C2PA 2.1 • EU AI Act Art. 50 موثق للوسائط التركيبية",
    downloadPdf: "📥 تحميل تقرير PDF",
    webReport: "تقرير الويب",
    freeResearchTag: "ملف أبحاث مجاني",
    sideHeadline: "جميع الرسوم البيانية والمؤشرات الكمية في تقرير واحد",
    tripleSyncBtn: "📊 إطلاق Triple-Sync في المحطة →",
    disclaimer: "ليست نصيحة استثمارية — لأغراض المعلومات والأبحاث فقط.",
    allBroadcasts: "جميع النشرات الإقليمية",
    watchBtn: "▶ مشاهدة",
    pdfBtn: "📥 تقرير PDF",
    assetsInReport: "الأصول المشمولة:",
  },
  ES: {
    globalBadge: "8 MERCADOS GLOBALES EN VIVO",
    dailyReportsBtn: "📥 Reportes PDF Diarios",
    freeTerminalBtn: "Terminal Gratis",
    watchInTerminalBtn: "Abrir en Terminal ➔",
    heroTitle: "Videos de Mercados Globales e Informes Cuantitativos",
    heroSubtitle:
      "Resúmenes diarios, análisis quant en 8 regiones y reportes técnicos en PDF descargables sin costo.",
    videoTab: "🎬 Galería de Video",
    audioTab: "🎙️ Briefing de Audio",
    allTopics: "Todos",
    topicLabels: {
      MARKET_SUMMARY: "Resumen de Mercado",
      QUANT_ANALYSIS: "Análisis Quant",
      RESEARCH: "Investigación",
      WEEKEND_GUIDE: "Guía de Fin de Semana",
      GLOBAL_EVENTS: "Eventos Globales",
      PHOTO_ESSAY: "Ensayo Fotográfico",
    },
    c2paBadge: "🛡️ C2PA 2.1 • EU AI Act Art. 50 Procedencia Verificada",
    downloadPdf: "📥 Descargar PDF",
    webReport: "Reporte Web",
    freeResearchTag: "DOSSIER DE INVESTIGACIÓN GRATIS",
    sideHeadline: "Todos los Gráficos y Métricas Quant de Este Video en Un Solo PDF",
    tripleSyncBtn: "📊 Abrir Triple-Sync en Terminal →",
    disclaimer: "No es asesoría financiera — solo fines informativos y de investigación.",
    allBroadcasts: "Todas las Emisiones Regionales",
    watchBtn: "▶ Ver",
    pdfBtn: "📥 Reporte PDF",
    assetsInReport: "Activos incluidos:",
  },
};

const REGION_TO_ARC_ID: Record<string, string> = {
  TR: "bist-tcmb-disinflation",
  EU: "ecb-bund-yield-shift",
  MENA: "hormuz-shipping-corridor",
  APAC: "taiwan-semi-supply-chain",
  CN: "taiwan-semi-supply-chain",
  IN: "hormuz-shipping-corridor",
  US: "hormuz-shipping-corridor",
  LATAM: "hormuz-shipping-corridor",
};

function resolveArcForVideo(vid: CustomerVideoItem): string {
  return REGION_TO_ARC_ID[vid.region] ?? "hormuz-shipping-corridor";
}

export default function CustomerMediaGallery() {
  const ideLocale = useIDEStore((s) => s.locale);
  const [selectedLang, setSelectedLang] = useState<"ALL" | MediaLanguageCode>("ALL");
  const [selectedTopic, setSelectedTopic] = useState<"ALL" | MediaTopic>("ALL");
  const [activeVideo, setActiveVideo] = useState<CustomerVideoItem>(CUSTOMER_VIDEO_GALLERY[0]);
  const [showAudioTab, setShowAudioTab] = useState(false);

  const defaultLocaleCode: MediaLanguageCode = useMemo(() => {
    const raw = (ideLocale || "en").toUpperCase();
    if (raw.startsWith("DE")) return "DE";
    if (raw.startsWith("TR")) return "TR";
    if (raw.startsWith("ES")) return "ES";
    if (raw.startsWith("ZH")) return "ZH";
    if (raw.startsWith("JA")) return "JA";
    if (raw.startsWith("AR")) return "AR";
    return "EN";
  }, [ideLocale]);

  const visibleVideos = useMemo(
    () => filterCustomerVideos(CUSTOMER_VIDEO_GALLERY, selectedLang, selectedTopic),
    [selectedLang, selectedTopic]
  );

  const featured =
    visibleVideos.find((v) => v.id === activeVideo.id) ||
    visibleVideos[0] ||
    CUSTOMER_VIDEO_GALLERY[0];

  const uiLocale: MediaLanguageCode = selectedLang === "ALL" ? defaultLocaleCode : selectedLang;
  const copy = LOCALE_COPY[uiLocale] || LOCALE_COPY.EN;
  const featuredArcId = resolveArcForVideo(featured);

  const allLangLabel = useMemo(() => {
    switch (defaultLocaleCode) {
      case "DE":
        return "🌐 Alle Sprachen";
      case "TR":
        return "🌐 Tüm Diller";
      case "ES":
        return "🌐 Todos los idiomas";
      case "ZH":
        return "🌐 全部语言";
      case "JA":
        return "🌐 全言語";
      case "AR":
        return "🌐 كل اللغات";
      default:
        return "🌐 All Languages";
    }
  }, [defaultLocaleCode]);

  const langFilters: Array<{ id: "ALL" | MediaLanguageCode; label: string }> = useMemo(
    () => [
      { id: "ALL", label: allLangLabel },
      { id: "EN", label: "🇺🇸 EN" },
      { id: "DE", label: "🇩🇪 DE" },
      { id: "TR", label: "🇹🇷 TR" },
      { id: "ES", label: "🇲🇽 ES" },
      { id: "ZH", label: "🇨🇳 ZH" },
      { id: "HI", label: "🇮🇳 HI" },
      { id: "JA", label: "🇯🇵 JA" },
      { id: "AR", label: "🇦🇪 AR" },
    ],
    [allLangLabel]
  );

  const topicFilters: Array<{ id: "ALL" | MediaTopic; label: string }> = [
    { id: "ALL", label: copy.allTopics },
    { id: "MARKET_SUMMARY", label: copy.topicLabels.MARKET_SUMMARY },
    { id: "QUANT_ANALYSIS", label: copy.topicLabels.QUANT_ANALYSIS },
    { id: "RESEARCH", label: copy.topicLabels.RESEARCH },
    { id: "WEEKEND_GUIDE", label: copy.topicLabels.WEEKEND_GUIDE },
    { id: "GLOBAL_EVENTS", label: copy.topicLabels.GLOBAL_EVENTS },
  ];

  return (
    <div
      dir={uiLocale === "AR" ? "rtl" : "ltr"}
      className="min-h-screen bg-[#06090f] text-[#eef0f6] font-sans flex flex-col"
    >
      {/* Clean Customer Header — zero internal pipeline clutter */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070b14]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-15 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 font-extrabold tracking-wider text-sm sm:text-base"
            >
              <EagleCrest size={28} />
              <span>NUR FINANCE MEDIA</span>
            </Link>
            <span className="hidden md:inline-block text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
              {copy.globalBadge}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <Link
              href="/reports"
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-black font-extrabold transition"
            >
              {copy.dailyReportsBtn}
            </Link>
            <Link
              href="/terminal"
              className="hidden sm:inline-flex px-3 py-1.5 rounded-lg border border-white/15 hover:bg-white/5 text-slate-200"
            >
              {copy.freeTerminalBtn}
            </Link>
            <Link
              href={`/terminal?arc=${encodeURIComponent(featuredArcId)}`}
              className="px-3 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 font-bold hover:bg-cyan-500/30"
            >
              {copy.watchInTerminalBtn}
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6 flex-1">
        {/* Top Filters + Audio Toggle */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{copy.heroTitle}</h1>
            <p className="text-xs text-slate-400">{copy.heroSubtitle}</p>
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
              {copy.videoTab} ({visibleVideos.length})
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
              {copy.audioTab}
            </button>
          </div>
        </div>

        {/* Language & Topic Filter Strip */}
        {!showAudioTab && (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
              {langFilters.map((l) => (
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
              {topicFilters.map((t) => (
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
                        {featured.language} • {copy.topicLabels[featured.topic]} •{" "}
                        {featured.durationLabel}
                      </div>
                      <h2 className="text-xl font-bold text-white">{featured.title}</h2>
                      <p className="text-xs text-slate-400 leading-relaxed">{featured.summary}</p>
                      <div className="flex flex-wrap justify-center gap-1.5 pt-2">
                        {featured.featuredAssets.map((a) => (
                          <span
                            key={a}
                            className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[11px] font-mono text-cyan-300"
                          >
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/80 border border-emerald-400/40 text-[10px] font-mono font-bold text-emerald-300 backdrop-blur-sm">
                    {copy.c2paBadge}
                  </span>
                </div>

                {/* Bottom Lead-Magnet Overlay Strip */}
                <div className="p-4 border-t border-white/10 bg-[#0b1120] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-white">{featured.title}</div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {featured.publishedDate} • {featured.durationLabel} •{" "}
                      {featured.distributionChannels.join(" · ")}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/api/reports/daily?market=${featured.region}&format=pdf`}
                      className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-xs font-extrabold font-mono"
                    >
                      {copy.downloadPdf}
                    </Link>
                    <Link
                      href={`/reports?market=${featured.region}`}
                      className="px-3 py-2 rounded-lg border border-white/15 hover:bg-white/5 text-xs font-mono text-slate-200"
                    >
                      {copy.webReport}
                    </Link>
                  </div>
                </div>
              </div>

              {/* Lead Magnet + Terminal CTA Side Panel */}
              <aside className="lg:col-span-4 rounded-2xl border border-emerald-500/25 bg-gradient-to-b from-[#0b1520] to-[#080c15] p-5 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="text-[11px] font-mono font-bold text-emerald-300 uppercase">
                    {copy.freeResearchTag}
                  </div>
                  <h3 className="text-lg font-extrabold leading-snug">{copy.sideHeadline}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    <strong className="text-white">{featured.region}</strong> — {featured.summary}
                  </p>
                  <div className="rounded-xl bg-black/50 border border-white/10 p-3 space-y-1.5 text-xs font-mono">
                    <div className="text-slate-400">{copy.assetsInReport}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {featured.featuredAssets.map((asset) => (
                        <span
                          key={asset}
                          className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300"
                        >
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
                    📄 {copy.webReport} (/reports)
                  </Link>
                  <Link
                    href={`/terminal?arc=${encodeURIComponent(featuredArcId)}&symbol=${encodeURIComponent(featured.primaryTicker)}`}
                    className="block w-full text-center py-2.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 font-bold text-xs font-mono transition"
                  >
                    {copy.tripleSyncBtn}
                  </Link>
                  <p className="text-[10px] text-slate-500 text-center">{copy.disclaimer}</p>
                </div>
              </aside>
            </section>

            {/* Video Gallery Grid */}
            <section className="space-y-3">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                {copy.allBroadcasts} ({visibleVideos.length})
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
                            {vid.language} · {copy.topicLabels[vid.topic]}
                          </span>
                          <span className="text-slate-400">{vid.durationLabel}</span>
                        </div>
                        <div className="inline-flex items-center px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/25 text-[9px] font-mono text-emerald-300">
                          C2PA 2.1 • EU AI Act Art. 50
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
                            <span
                              key={a}
                              className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-300"
                            >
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
                          {copy.watchBtn}
                        </button>
                        <Link
                          href={vid.reportSlug}
                          className="text-amber-300 font-bold hover:underline"
                        >
                          {copy.pdfBtn}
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
