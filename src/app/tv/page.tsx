"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import EagleCrest from "@/components/ui/EagleCrest";
import NurAudioBriefing from "@/components/media/NurAudioBriefing";
import { useLocale } from "@/lib/i18n/useLocale";
import type { Locale } from "@/lib/i18n/translations";

type StudioTab = "DAILY_SHORTS" | "QUANT_SHOWCASE" | "RESEARCH_DIGEST" | "AUDIO_BRIEFING";

interface KeylessPulseResponse {
  status: string;
  costUsd: number;
  providers: string[];
  pulse: {
    timestamp: string;
    fx: { date: string; rates: Record<string, number>; live: boolean };
    crypto: Array<{ symbol: string; priceUsd: number; change24hPct: number }>;
    indices: Array<{ symbol: string; name: string; close: number; changePct?: number; date: string; live: boolean }>;
    macro: Array<{ id: string; label: string; value: number; unit: string; period: string; source: string; live: boolean }>;
    latencyMs: number;
  };
}

interface QuantSignalsResponse {
  status: string;
  source: string;
  signals: {
    updatedAtUtc: string;
    engine: string;
    spxSpot: number;
    spxAnnualizedDriftPct?: number;
    spxAnnualizedVolPct: number;
    iasamRegime: string;
    monteCarlo30d: { horizonDays: number; paths: number; p5: number; p50: number; p95: number };
    correlationMatrix: { labels: string[]; spxGoldCorr: number };
    nelsonSiegel: { curveSlope10yMinus3mBps: number };
  };
}

interface DigestPaper {
  id: string;
  title: string;
  summary: string;
  published: string;
  authors: string[];
  categories: string[];
}

interface ResearchDigestResponse {
  status: string;
  source?: string;
  updatedAtUtc?: string;
  papers: DigestPaper[];
}

interface BootstrapChannel {
  id: string;
  handle: string;
  lang: string;
  badge: string;
  scheduleUtc: string;
  voiceModel: string;
  formats: string[];
  brollDir: string;
  focusEn: string;
  focusTr: string;
  desks: string[];
}

const BOOTSTRAP_CHANNELS: BootstrapChannel[] = [
  {
    id: "en-daily",
    handle: "@NURFinance",
    lang: "EN",
    badge: "GLOBAL PRIMARY",
    scheduleUtc: "13:30 UTC • Mon–Fri",
    voiceModel: "en-US-AndrewMultilingualNeural",
    formats: ["1080×1920 Short", "1920×1080 Landscape"],
    brollDir: "~/nur-media/broll/en/",
    focusEn: "US Equities, S&P 500, EUR/USD, BTC/ETH, Fed yields & Mathematica quant regimes.",
    focusTr: "ABD Hisseleri, S&P 500, EUR/USD, BTC/ETH, Fed getirileri ve Mathematica quant rejimleri.",
    desks: ["Desk 01 • New York Studio", "Desk 02 • London Canary Wharf", "Desk 03 • Quant Lab"],
  },
  {
    id: "tr-daily",
    handle: "@NURFinans",
    lang: "TR",
    badge: "TURKEY & MENA",
    scheduleUtc: "06:45 UTC • Mon–Fri",
    voiceModel: "tr-TR-AhmetNeural",
    formats: ["1080×1920 Short", "1920×1080 Landscape"],
    brollDir: "~/nur-media/broll/tr/",
    focusEn: "BIST 100 morning pulse, USD/TRY, EUR/TRY, Gold, TCMB macro & global spillovers.",
    focusTr: "BIST 100 sabah nabzı, Dolar/TL, Euro/TL, Altın, TCMB makro ve küresel yansımalar.",
    desks: ["Masa 01 • İstanbul Maslak", "Masa 02 • Ankara Makro", "Masa 03 • Küresel Emtia"],
  },
];

const NEWSROOM_DESK_SPEC = [
  {
    step: "01",
    nameEn: "Zero-Key Data Ingest (06:00 UTC)",
    nameTr: "Key'siz Piyasa Veri Çekimi (06:00 UTC)",
    detailEn: "Frankfurter ECB FX, Binance Public, Yahoo Chart v8, World Bank & Mathematica 13.2 latest.json",
    detailTr: "Frankfurter ECB Kur, Binance Public, Yahoo Chart v8, World Bank ve Mathematica 13.2 latest.json",
  },
  {
    step: "02",
    nameEn: "Google Flow Newsroom B-Roll Pool",
    nameTr: "Google Flow Haber Masası B-Roll Havuzu",
    detailEn: "Rotating anchor-desk shots add visual variety while Pillow overlays lock 100% numeric & brand consistency.",
    detailTr: "Değişmeli ofis/masa görüntüleri görsel zenginlik sağlar; Pillow overlay ise rakam ve dil tutarlılığını %100 korur.",
  },
  {
    step: "03",
    nameEn: "Neural TTS + FFmpeg Dual Render (~90s)",
    nameTr: "Nöral Ses + FFmpeg Çift Format Üretim (~90sn)",
    detailEn: "Renders both 1080×1920 YouTube Shorts and 1920×1080 16:9 broadcasts on quark19 at $0.00 API cost.",
    detailTr: "quark19 üzerinde $0.00 maliyetle hem 1080×1920 Shorts hem 1920×1080 yatay yayın üretir.",
  },
  {
    step: "04",
    nameEn: "YouTube Auto-Publish + Laptop Review Sync",
    nameTr: "YouTube Otomatik Yayın + Yerel İnceleme Senkronu",
    detailEn: "Syncs to ~/Videos/nur-media/ or publishes with chaptered SEO descriptions linking nurfinance.com.",
    detailTr: "~/Videos/nur-media/ klasörüne indirir veya nurfinance.com bağlantılı SEO açıklamasıyla yayınlar.",
  },
];

const GROWTH_GATES = [
  {
    phase: "Phase 0 (ACTIVE)",
    gate: "$0 / mo",
    channels: "2 Channels (EN + TR)",
    cadence: "12–14 Videos / wk (Daily Shorts + Wed/Fri Quant)",
    engine: "edge-tts + Google Flow B-Roll + quark19 FFmpeg + Mathematica 13.2",
    status: "LIVE",
  },
  {
    phase: "Phase 1",
    gate: "$500+ MRR",
    channels: "4 Channels (+ES, +DE)",
    cadence: "24–28 Videos / wk",
    engine: "Multi-region YouTube Data API auto-publish + R2 CDN assets",
    status: "REVENUE-GATED",
  },
  {
    phase: "Phase 2",
    gate: "$2,000+ MRR",
    channels: "7 Channels (+AR, +JA, +ZH)",
    cadence: "50+ Videos / wk",
    engine: "ElevenLabs Creator ($22/mo) + Custom HeyGen / Kling avatars",
    status: "REVENUE-GATED",
  },
  {
    phase: "Phase 3",
    gate: "$5,000+ MRR",
    channels: "Dedicated 24/7 HLS Stream",
    cadence: "Continuous AI + Human Studio",
    engine: "Hetzner/Livepeer HLS CDN — zero laptop uptime dependency",
    status: "REVENUE-GATED",
  },
];

const QUANT_VISUALS = [
  {
    titleEn: "30-Day SPX Monte Carlo Cone (160 Paths)",
    titleTr: "30 Günlük SPX Monte Carlo Dağılımı (160 Senaryo)",
    file: "/quant-signals/monte_carlo_spx.png",
    descEn: "Nightly Mathematica 13.2 stochastic simulation exporting P5 / P50 / P95 quantile targets.",
    descTr: "Gece çalışan Mathematica 13.2 stokastik simülasyonu ile P5 / P50 / P95 güven aralıkları.",
  },
  {
    titleEn: "Cross-Asset Correlation Matrix",
    titleTr: "Çapraz Varlık Korelasyon Matrisi",
    file: "/quant-signals/correlation_heatmap.png",
    descEn: "Rolling regime correlations across S&P 500, DAX 40, BTC, Gold & US 20Y Treasuries.",
    descTr: "S&P 500, DAX 40, BTC, Altın ve ABD 20Y tahvilleri arasındaki dinamik korelasyon haritası.",
  },
  {
    titleEn: "Nelson-Siegel Sovereign Yield Curve",
    titleTr: "Nelson-Siegel Devlet Tahvili Getiri Eğrisi",
    file: "/quant-signals/yield_curve.png",
    descEn: "Parametric curve fit (3M–30Y) tracking 10Y–3M recession slope in basis points.",
    descTr: "10Y–3M getiri eğrisi eğimini baz puan cinsinden ölçen parametrik tahvil modeli.",
  },
];

const LANG_OPTIONS: Array<{ code: Locale; label: string }> = [
  { code: "en", label: "EN" },
  { code: "tr", label: "TR" },
  { code: "de", label: "DE" },
  { code: "es", label: "ES" },
  { code: "ar", label: "AR" },
  { code: "ja", label: "JA" },
  { code: "zh", label: "ZH" },
];

export default function MediaStudioPage() {
  const { locale, setLocale, isRTL } = useLocale();
  const isTr = locale === "tr";

  const [activeTab, setActiveTab] = useState<StudioTab>("DAILY_SHORTS");
  const [pulseData, setPulseData] = useState<KeylessPulseResponse | null>(null);
  const [quantData, setQuantData] = useState<QuantSignalsResponse | null>(null);
  const [digestData, setDigestData] = useState<ResearchDigestResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeDeskIdx, setActiveDeskIdx] = useState(0);

  const loadStudioFeeds = useCallback(async () => {
    setLoading(true);
    try {
      const [pulseRes, quantRes, digestRes] = await Promise.allSettled([
        fetch("/api/market/keyless", { cache: "no-store" }),
        fetch("/api/quant/open-signals", { cache: "no-store" }),
        fetch("/api/research/digest", { cache: "no-store" }),
      ]);

      if (pulseRes.status === "fulfilled" && pulseRes.value.ok) {
        setPulseData(await pulseRes.value.json());
      }
      if (quantRes.status === "fulfilled" && quantRes.value.ok) {
        setQuantData(await quantRes.value.json());
      }
      if (digestRes.status === "fulfilled" && digestRes.value.ok) {
        setDigestData(await digestRes.value.json());
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStudioFeeds();
  }, [loadStudioFeeds]);

  const pulse = pulseData?.pulse;
  const sig = quantData?.signals;
  const papers = digestData?.papers ?? [];

  const tabs: Array<{ id: StudioTab; labelEn: string; labelTr: string }> = [
    { id: "DAILY_SHORTS", labelEn: "1. Daily EN+TR Shorts & Flow B-Roll", labelTr: "1. Günlük EN+TR Shorts & Flow B-Roll" },
    { id: "QUANT_SHOWCASE", labelEn: "2. Mathematica 13.2 Quant Visuals", labelTr: "2. Mathematica 13.2 Quant Görselleri" },
    { id: "RESEARCH_DIGEST", labelEn: "3. arXiv q-fin Research Studio", labelTr: "3. arXiv q-fin Araştırma Stüdyosu" },
    { id: "AUDIO_BRIEFING", labelEn: "4. Voice Briefings & Scaling Gates", labelTr: "4. Sesli Brifing & Büyüme Fazları" },
  ];

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="min-h-screen bg-[#06080d] text-[#e8eaf0] font-sans">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-40 bg-[#06080d]/95 backdrop-blur-md border-b border-[#181f30]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <EagleCrest size={30} />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold tracking-wider text-sm sm:text-base text-white group-hover:text-[#00c896] transition-colors">
                    NUR MEDIA STUDIO
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#00c896]/15 border border-[#00c896]/35 text-[#00c896] font-mono text-[10px] font-bold">
                    PHASE 0 BOOTSTRAP • $0/MO
                  </span>
                </div>
                <p className="text-[10px] text-[#7a8294] hidden sm:block">
                  {isTr
                    ? "EN+TR Otomatik Shorts • Google Flow Haber Masası • Mathematica 13.2 • arXiv q-fin"
                    : "Automated EN+TR Shorts • Google Flow Newsroom • Mathematica 13.2 • arXiv q-fin"}
                </p>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center bg-[#0d121d] border border-[#1d263b] rounded-lg p-0.5">
              {LANG_OPTIONS.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLocale(item.code)}
                  className={`px-2 py-1 rounded text-[11px] font-mono font-bold transition-colors ${
                    locale === item.code
                      ? "bg-[#00c896] text-black"
                      : "text-[#8e97a8] hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <Link
              href="/terminal/free"
              className="px-3 py-1.5 rounded-lg border border-[#232c42] bg-[#0e1320] hover:border-[#00c896]/50 text-xs font-semibold text-white transition-colors"
            >
              {isTr ? "Ücretsiz Terminal" : "Free Terminal"}
            </Link>
            <Link
              href="/terminal/pro"
              className="px-3 py-1.5 rounded-lg bg-[#f5a623] hover:bg-[#e59819] text-black text-xs font-extrabold transition-colors"
            >
              Pro Terminal →
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Hero Status Banner */}
        <section className="rounded-2xl bg-gradient-to-br from-[#0b1120] via-[#090d16] to-[#081512] border border-[#1c2539] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00c896]/10 border border-[#00c896]/30 text-[#00c896] text-xs font-mono font-bold">
              <span className="h-2 w-2 rounded-full bg-[#00c896] animate-pulse" />
              {isTr
                ? "GERÇEKÇİ BOOTSTRAP MİMARİSİ — 2 YÜKSEK ETKİLİ KANAL & QUANT ÜRETİM HATTI"
                : "SOVEREIGN BOOTSTRAP ARCHITECTURE — 2 HIGH-IMPACT CHANNELS & QUANT PIPELINE"}
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              {isTr
                ? "Günlük EN+TR Shorts, Mathematica Quant & Araştırma Stüdyosu"
                : "Daily EN+TR Shorts, Mathematica Quant & Research Broadcast Studio"}
            </h1>
            <p className="text-sm text-[#95a0b5] leading-relaxed">
              {isTr
                ? "Eski 15 kanallı hayali TV kurgusu yerine gerçek gelir-odaklı üretim mimarisi: Google Flow değişmeli haber masası B-roll görselleriyle her videoda farklı ofis açısı yakalarken, Pillow veri katmanı rakam ve dil tutarlılığını %100 korur."
                : "Built for real customer acquisition at $0 fixed cost: Google Flow newsroom B-roll adds fresh desk variety per episode while deterministic Pillow market overlays guarantee 100% numeric, bilingual, and brand consistency."}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 shrink-0">
            <div className="rounded-xl bg-[#070b12]/90 border border-[#1a2234] p-3.5">
              <div className="text-[10px] font-mono text-[#7c879b]">FIXED COST</div>
              <div className="text-xl font-black text-[#00c896]">$0.00 / mo</div>
            </div>
            <div className="rounded-xl bg-[#070b12]/90 border border-[#1a2234] p-3.5">
              <div className="text-[10px] font-mono text-[#7c879b]">ACTIVE OUTPUT</div>
              <div className="text-xl font-black text-white">12–14 / wk</div>
            </div>
            <div className="rounded-xl bg-[#070b12]/90 border border-[#1a2234] p-3.5">
              <div className="text-[10px] font-mono text-[#7c879b]">QUANT ENGINE</div>
              <div className="text-sm font-black text-[#f5a623]">Mathematica 13.2</div>
            </div>
            <div className="rounded-xl bg-[#070b12]/90 border border-[#1a2234] p-3.5">
              <div className="text-[10px] font-mono text-[#7c879b]">FEED LATENCY</div>
              <div className="text-xl font-black text-cyan-400">
                {pulse ? `${pulse.latencyMs} ms` : loading ? "..." : "Cached"}
              </div>
            </div>
          </div>
        </section>

        {/* Live Keyless Feed Ticker */}
        <section className="rounded-xl bg-[#0a0f1a] border border-[#182032] p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
            <span className="px-2 py-1 rounded bg-[#00c896]/15 text-[#00c896] font-bold">
              KEYLESS FEED LIVE
            </span>
            {pulse && (
              <>
                <span className="text-white">
                  USD/TRY <strong className="text-[#f5a623]">{pulse.fx.rates.TRY?.toFixed(2) ?? "—"}</strong>
                </span>
                <span className="text-white">
                  USD/EUR <strong className="text-cyan-400">{pulse.fx.rates.EUR?.toFixed(4) ?? "—"}</strong>
                </span>
                {pulse.crypto.slice(0, 2).map((coin) => (
                  <span key={coin.symbol} className="text-white">
                    {coin.symbol}{" "}
                    <strong className={coin.change24hPct >= 0 ? "text-[#00c896]" : "text-rose-400"}>
                      ${coin.priceUsd.toLocaleString("en-US", { maximumFractionDigits: 0 })} (
                      {coin.change24hPct >= 0 ? "+" : ""}
                      {coin.change24hPct.toFixed(2)}%)
                    </strong>
                  </span>
                ))}
                {pulse.indices.slice(0, 2).map((idx) => (
                  <span key={idx.symbol} className="text-white">
                    {idx.name}{" "}
                    <strong className="text-slate-200">
                      {idx.close.toLocaleString("en-US", { maximumFractionDigits: 1 })}
                    </strong>
                  </span>
                ))}
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => void loadStudioFeeds()}
            className="px-3 py-1 rounded-lg border border-[#24304a] hover:border-[#00c896] text-[11px] font-mono text-[#9aa5b8] hover:text-white transition-colors"
          >
            {loading ? (isTr ? "Yenileniyor..." : "Refreshing...") : isTr ? "Veriyi Yenile" : "Refresh Feeds"}
          </button>
        </section>

        {/* Studio Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#182032] pb-3">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === tab.id
                  ? "bg-[#00c896] text-black shadow-lg shadow-[#00c896]/20"
                  : "bg-[#0c111c] text-[#95a0b5] border border-[#1a2234] hover:text-white hover:border-[#2a3652]"
              }`}
            >
              {isTr ? tab.labelTr : tab.labelEn}
            </button>
          ))}
        </div>

        {/* TAB 1: DAILY SHORTS & GOOGLE FLOW B-ROLL */}
        {activeTab === "DAILY_SHORTS" && (
          <section className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {BOOTSTRAP_CHANNELS.map((ch) => (
                <div
                  key={ch.id}
                  className="rounded-2xl bg-[#0a0f1a] border border-[#1b2438] p-6 space-y-4 hover:border-[#00c896]/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#f5a623]/15 text-[#f5a623] font-mono text-[10px] font-bold">
                          {ch.lang} • {ch.badge}
                        </span>
                        <span className="text-[11px] font-mono text-[#00c896]">{ch.scheduleUtc}</span>
                      </div>
                      <h2 className="text-xl font-black text-white mt-2">{ch.handle}</h2>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-[#0e1525] border border-[#222d44] font-mono text-[11px] text-cyan-300">
                      CRON READY
                    </span>
                  </div>

                  <p className="text-sm text-[#9aa5b8]">{isTr ? ch.focusTr : ch.focusEn}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl bg-[#070b13] border border-[#172033] p-3">
                      <div className="text-[10px] font-mono text-[#748096]">NEURAL VOICE</div>
                      <div className="font-mono text-white mt-1 truncate">{ch.voiceModel}</div>
                    </div>
                    <div className="rounded-xl bg-[#070b13] border border-[#172033] p-3">
                      <div className="text-[10px] font-mono text-[#748096]">FLOW B-ROLL POOL</div>
                      <div className="font-mono text-[#00c896] mt-1">{ch.brollDir}</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {ch.formats.map((fmt) => (
                      <span
                        key={fmt}
                        className="px-2.5 py-1 rounded-md bg-[#111827] text-[#c7d0e0] font-mono text-[11px]"
                      >
                        {fmt}
                      </span>
                    ))}
                    {ch.desks.map((desk, i) => (
                      <button
                        key={desk}
                        type="button"
                        onClick={() => setActiveDeskIdx(i)}
                        className={`px-2.5 py-1 rounded-md font-mono text-[11px] border transition-colors ${
                          activeDeskIdx === i
                            ? "border-[#00c896] bg-[#00c896]/15 text-[#00c896]"
                            : "border-[#1f293d] text-[#8e97a8] hover:text-white"
                        }`}
                      >
                        {desk}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* 4-Step Deterministic Pipeline Flow */}
            <div className="rounded-2xl bg-[#0a0f1a] border border-[#1b2438] p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <h3 className="text-lg font-bold text-white">
                  {isTr
                    ? "quark19 Otomatik Video Üretim Hattı (daily_shorts.py)"
                    : "quark19 Automated Render Pipeline (daily_shorts.py)"}
                </h3>
                <span className="text-xs font-mono text-[#f5a623]">
                  scripts/quark19-media/daily_shorts.py --aspect 9:16 | 16:9
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {NEWSROOM_DESK_SPEC.map((item) => (
                  <div key={item.step} className="rounded-xl bg-[#070b13] border border-[#172033] p-4 space-y-2">
                    <span className="text-xs font-mono font-bold text-[#00c896]">STEP {item.step}</span>
                    <h4 className="text-sm font-bold text-white">{isTr ? item.nameTr : item.nameEn}</h4>
                    <p className="text-xs text-[#8f99ad] leading-relaxed">{isTr ? item.detailTr : item.detailEn}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: MATHEMATICA 13.2 QUANT VISUALS */}
        {activeTab === "QUANT_SHOWCASE" && (
          <section className="space-y-6">
            {sig && (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <div className="rounded-xl bg-[#0a0f1a] border border-[#1b2438] p-4">
                  <div className="text-[10px] font-mono text-[#7c879b]">S&P 500 SPOT</div>
                  <div className="text-xl font-black text-white mt-1">{sig.spxSpot.toFixed(1)}</div>
                </div>
                <div className="rounded-xl bg-[#0a0f1a] border border-[#1b2438] p-4">
                  <div className="text-[10px] font-mono text-[#7c879b]">IASAM REGIME</div>
                  <div className="text-sm font-black text-[#00c896] mt-2">{sig.iasamRegime}</div>
                </div>
                <div className="rounded-xl bg-[#0a0f1a] border border-[#1b2438] p-4">
                  <div className="text-[10px] font-mono text-[#7c879b]">MC 30D P5 / P95</div>
                  <div className="text-sm font-black text-[#f5a623] mt-2">
                    {sig.monteCarlo30d.p5.toFixed(0)} – {sig.monteCarlo30d.p95.toFixed(0)}
                  </div>
                </div>
                <div className="rounded-xl bg-[#0a0f1a] border border-[#1b2438] p-4">
                  <div className="text-[10px] font-mono text-[#7c879b]">SPX / GOLD CORR</div>
                  <div className="text-xl font-black text-cyan-400 mt-1">
                    {sig.correlationMatrix.spxGoldCorr.toFixed(2)}
                  </div>
                </div>
                <div className="rounded-xl bg-[#0a0f1a] border border-[#1b2438] p-4">
                  <div className="text-[10px] font-mono text-[#7c879b]">10Y–3M SLOPE</div>
                  <div className="text-xl font-black text-white mt-1">
                    {sig.nelsonSiegel.curveSlope10yMinus3mBps.toFixed(0)} bps
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {QUANT_VISUALS.map((vis) => (
                <div key={vis.file} className="rounded-2xl bg-[#0a0f1a] border border-[#1b2438] overflow-hidden flex flex-col">
                  <div className="aspect-[16/10] bg-[#05070b] border-b border-[#182032] p-2 flex items-center justify-center">
                    <img
                      src={vis.file}
                      alt={isTr ? vis.titleTr : vis.titleEn}
                      className="w-full h-full object-contain rounded-lg"
                    />
                  </div>
                  <div className="p-5 space-y-2 flex-1">
                    <span className="text-[10px] font-mono text-[#f5a623] uppercase">
                      {sig?.engine ?? "Wolfram Mathematica 13.2"}
                    </span>
                    <h3 className="text-base font-bold text-white">{isTr ? vis.titleTr : vis.titleEn}</h3>
                    <p className="text-xs text-[#919bb0] leading-relaxed">{isTr ? vis.descTr : vis.descEn}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: ARXIV Q-FIN RESEARCH DIGEST */}
        {activeTab === "RESEARCH_DIGEST" && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {isTr ? "Haftalık arXiv q-fin Araştırma Stüdyosu" : "Weekly arXiv q-fin Research Studio"}
                </h2>
                <p className="text-xs text-[#8f99ad]">
                  {isTr
                    ? "quark19 her Pazar 22:00 UTC'de en güncel kantitatif finans makalelerini özetleyip haftalık YouTube Quant bölümü senaryosuna hazırlar."
                    : "quark19 digests open-access quantitative finance preprints every Sunday at 22:00 UTC for weekly Quant YouTube episodes & user newsletters."}
                </p>
              </div>
              <span className="px-3 py-1 rounded-lg bg-[#0d1424] border border-[#1d2842] font-mono text-xs text-cyan-400">
                {papers.length} {isTr ? "Makale Yüklü" : "Preprints Loaded"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {papers.map((paper) => (
                <article key={paper.id} className="rounded-2xl bg-[#0a0f1a] border border-[#1b2438] p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {paper.categories.map((cat) => (
                        <span
                          key={cat}
                          className="px-2 py-0.5 rounded bg-[#00c896]/15 text-[#00c896] font-mono text-[10px] font-bold"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                    <span className="text-[11px] font-mono text-[#7b869a]">{paper.published}</span>
                  </div>
                  <h3 className="text-sm font-bold text-white leading-snug">{paper.title}</h3>
                  <p className="text-xs text-[#94a0b5] leading-relaxed">{paper.summary}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-[#151d2e] text-[11px]">
                    <span className="text-[#7e899f] truncate max-w-[70%]">{paper.authors.join(", ")}</span>
                    <a
                      href={paper.id}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cyan-400 hover:text-cyan-300 font-semibold"
                    >
                      arXiv PDF →
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* TAB 4: VOICE BRIEFING & REVENUE-GATED SCALING */}
        {activeTab === "AUDIO_BRIEFING" && (
          <section className="space-y-6">
            <div className="rounded-2xl bg-[#0a0f1a] border border-[#1b2438] p-4 sm:p-6">
              <NurAudioBriefing />
            </div>

            <div className="rounded-2xl bg-[#0a0f1a] border border-[#1b2438] p-6 space-y-4">
              <h3 className="text-lg font-bold text-white">
                {isTr
                  ? "Gelire Bağlı Büyüme Kapıları (Revenue-Gated Medya Genişlemesi)"
                  : "Revenue-Gated Media Expansion Roadmap (Phase 0 → Phase 3)"}
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#1c2438] text-[#7f899f] font-mono">
                      <th className="py-2.5 pr-4">PHASE</th>
                      <th className="py-2.5 pr-4">REVENUE GATE</th>
                      <th className="py-2.5 pr-4">CHANNELS</th>
                      <th className="py-2.5 pr-4">WEEKLY CADENCE</th>
                      <th className="py-2.5 pr-4">STACK</th>
                      <th className="py-2.5">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#151d2f]">
                    {GROWTH_GATES.map((row) => (
                      <tr key={row.phase}>
                        <td className="py-3 pr-4 font-bold text-white">{row.phase}</td>
                        <td className="py-3 pr-4 font-mono text-[#00c896]">{row.gate}</td>
                        <td className="py-3 pr-4 text-slate-200">{row.channels}</td>
                        <td className="py-3 pr-4 text-[#9aa5b8]">{row.cadence}</td>
                        <td className="py-3 pr-4 text-[#8c96ab]">{row.engine}</td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                              row.status === "LIVE"
                                ? "bg-[#00c896]/20 text-[#00c896]"
                                : "bg-[#1a2234] text-[#9aa5b8]"
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-[#7a8499] pt-1">
                {isTr
                  ? "Uygunluk: Non-custodial araştırma ve medya yayınıdır (§32 KWG / BaFin kapsamı dışındadır; yatırım tavsiyesi değildir)."
                  : "Compliance: Strictly non-custodial analytics and educational market broadcasts (§32 KWG / BaFin compliant; not investment advice)."}
              </p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
