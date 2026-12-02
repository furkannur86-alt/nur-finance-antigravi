"use client";

import React, { useEffect, useMemo, useState } from "react";
import PanelShell from "@/components/ui/PanelShell";
import StatCard from "@/components/ui/StatCard";
import TabBar, { TabItem } from "@/components/ui/TabBar";
import {
  getAllChannels,
  getMainChannels,
  INDIVIDUAL_CHANNELS,
  type NURYouTubeChannel,
} from "@/lib/media/channelNetworkConfig";
import {
  REGIONAL_DISTRIBUTION_MATRIX,
  type MediaLanguageCode,
} from "@/lib/media/omnichannelCatalog";
import {
  SOCIAL_PLATFORM_SPECS,
  buildOmnichannelBundle,
  type OmnichannelDispatchResult,
  type PlatformReadiness,
  type SocialPlatformId,
} from "@/lib/media/socialDistributor";
import {
  generateCrossPromoLinks,
  generateDescriptionBlock,
  generateEndScreenRecommendations,
} from "@/lib/media/crossPromoEngine";
import {
  createBreakingNewsConfig,
  createDefaultScheduleConfig,
  generateScheduledPosts,
  getPostsByWave,
  type ScheduleMode,
} from "@/lib/media/syncScheduler";
import {
  getBreakingNewsTemplate,
  getIndividualTakeTemplate,
  getShortsTemplate,
  getTradingDeskTemplate,
  type ThumbnailStyle,
} from "@/lib/media/thumbnailTemplates";

export type OmnichannelTabKey = "packager" | "network-28" | "scheduler" | "factory";

export const OMNICHANNEL_TABS: TabItem[] = [
  { key: "packager", label: "Multi-Platform Packager", icon: "🚀", badge: "8 PLAT" },
  { key: "network-28", label: "28-Channel YouTube", icon: "📺", badge: "15+13" },
  { key: "scheduler", label: "3-Wave Sync Scheduler", icon: "⏱️", badge: "FLOOD" },
  { key: "factory", label: "Local Video Factory", icon: "🎬", badge: "$0 GPU" },
];

const LANGUAGES: MediaLanguageCode[] = ["TR", "EN", "DE", "AR", "ZH", "JA", "HI", "ES"];

const CONTENT_PRESETS: Array<{
  id: string;
  label: string;
  ticker: string;
  language: MediaLanguageCode;
  headline: string;
  summary: string;
}> = [
  {
    id: "tr-bist",
    label: "🇹🇷 BIST 100 & THYAO",
    ticker: "THYAO",
    language: "TR",
    headline: "BIST 100 Yabancı Akışı Hızlandı: THYAO ve Bankacılıkta Hacim Kırılımı",
    summary:
      "İstanbul kapanış verilerinde havacılık ve banka endeksinde kurumsal alım iştahı öne çıkıyor. USD/TRY dengesi ve TCMB likidite adımları canlı terminalde.",
  },
  {
    id: "en-nvda",
    label: "🇺🇸 NVDA & AI Capex",
    ticker: "NVDA",
    language: "EN",
    headline: "NVIDIA & TSMC Foundry Surge: Hyperscaler AI Capex Enters New Regime",
    summary:
      "Advanced 3nm/2nm wafer utilization tops 96% as sovereign AI datacenter orders tighten global semiconductor supply chains.",
  },
  {
    id: "de-dax",
    label: "🇩🇪 DAX & EZB Zinspfad",
    ticker: "SAP.DE",
    language: "DE",
    headline: "DAX 40 & Bundesanleihen: EZB-Liquidität stützt europäische Technologiewerte",
    summary:
      "Frankfurt Quant Desk analysiert Bund-Spreads, SAP-Auftragsbücher und institutionelle Kapitalflüsse im Euroraum.",
  },
  {
    id: "ar-energy",
    label: "🇦🇪 Hormuz & Brent",
    ticker: "BRENT",
    language: "AR",
    headline: "مضيق هرمز وأسعار برنت: ارتفاع علاوة التأمين البحري وتدفقات الطاقة في الخليج",
    summary:
      "رصد مباشر لحركة الناقلات في الخليج العربي وتأثيرها على عقود النفط الخام وأسواق الأسهم الإقليمية.",
  },
];

export default function OmnichannelDistributionPanel() {
  const [activeTab, setActiveTab] = useState<OmnichannelTabKey>("packager");

  // Tab 1: Multi-Platform Packager & Dispatch
  const [ticker, setTicker] = useState(CONTENT_PRESETS[0].ticker);
  const [language, setLanguage] = useState<MediaLanguageCode>(CONTENT_PRESETS[0].language);
  const [headline, setHeadline] = useState(CONTENT_PRESETS[0].headline);
  const [summary, setSummary] = useState(CONTENT_PRESETS[0].summary);
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatformId[]>([
    "youtube_shorts",
    "youtube_long",
    "tiktok",
    "instagram_reels",
    "x_twitter",
    "linkedin",
    "telegram",
    "regional_local",
  ]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [dispatching, setDispatching] = useState(false);
  const [dispatchResult, setDispatchResult] = useState<OmnichannelDispatchResult | null>(null);
  const [readiness, setReadiness] = useState<PlatformReadiness[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/media/distribute")
      .then((r) => r.json())
      .then((data: { readiness?: PlatformReadiness[] }) => {
        if (active && Array.isArray(data.readiness)) {
          setReadiness(data.readiness);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const bundle = useMemo(
    () =>
      buildOmnichannelBundle({
        ticker,
        headline: headline || "NUR Finance Global Market Pulse",
        summary: summary || "Cross-asset institutional market telemetry.",
        language,
        platforms: selectedPlatforms,
      }),
    [ticker, headline, summary, language, selectedPlatforms]
  );

  const togglePlatform = (id: SocialPlatformId) => {
    setSelectedPlatforms((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((p) => p !== id)
          : prev
        : [...prev, id]
    );
  };

  const copyText = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const runDispatch = async (mode: "dry-run" | "live") => {
    setDispatching(true);
    try {
      const res = await fetch("/api/media/distribute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticker,
          headline,
          summary,
          language,
          platforms: selectedPlatforms,
          mode,
          scheduleMode,
        }),
      });
      const data = (await res.json()) as { dispatch?: OmnichannelDispatchResult };
      if (data.dispatch) {
        setDispatchResult(data.dispatch);
      }
    } finally {
      setDispatching(false);
    }
  };

  // Tab 2: 28-Channel YouTube Network & Cross-Promo
  const allChannels = useMemo(() => getAllChannels(), []);
  const mainChannels = useMemo(() => getMainChannels(), []);
  const [channelTypeFilter, setChannelTypeFilter] = useState<"all" | "main" | "individual">("all");
  const [channelLangFilter, setChannelLangFilter] = useState<MediaLanguageCode | "ALL">("ALL");
  const [promoSourceId, setPromoSourceId] = useState<string>("nur-turkey");

  const filteredChannels = useMemo(() => {
    return allChannels.filter((ch) => {
      if (channelTypeFilter !== "all" && ch.type !== channelTypeFilter) return false;
      if (channelLangFilter !== "ALL" && ch.language !== channelLangFilter) return false;
      return true;
    });
  }, [allChannels, channelTypeFilter, channelLangFilter]);

  const promoBlock = useMemo(() => {
    const ids = allChannels.map((c) => c.id);
    const links = generateCrossPromoLinks(`desk-${ticker.toLowerCase()}`, ids, language).filter(
      (l) => l.sourceChannelId === promoSourceId
    );
    const description = generateDescriptionBlock(links);
    const endScreen = generateEndScreenRecommendations(promoSourceId, "latest_session", ids);
    return { description, endScreen };
  }, [allChannels, promoSourceId, ticker, language]);

  // Tab 3: Flood-the-Algorithm 3-Wave Scheduler
  const [scheduleMode, setScheduleMode] = useState<ScheduleMode>("normal");
  const scheduleData = useMemo(() => {
    const cfg =
      scheduleMode === "breaking"
        ? createBreakingNewsConfig(`brk-${ticker}`, "critical")
        : createDefaultScheduleConfig();
    const posts = generateScheduledPosts(
      `session-${ticker.toLowerCase()}`,
      cfg,
      allChannels.map((c) => c.id),
      language
    );
    return {
      cfg,
      total: posts.length,
      waveMain: getPostsByWave(posts, "main"),
      waveInd: getPostsByWave(posts, "individual"),
      waveShorts: getPostsByWave(posts, "shorts"),
    };
  }, [scheduleMode, ticker, allChannels, language]);

  // Tab 4: Local Zero-Cost Video Factory & Thumbnail Studio
  const [factoryLang, setFactoryLang] = useState<string>("tr");
  const [factoryAspect, setFactoryAspect] = useState<"shorts" | "landscape" | "all">("all");
  const [thumbStyle, setThumbStyle] = useState<ThumbnailStyle>("shorts");

  const factoryCommand = useMemo(() => {
    const formatFlag = factoryAspect === "all" ? "both" : factoryAspect;
    const today = new Date().toISOString().slice(0, 10);
    return [
      `python scripts/quark19-media/daily_shorts.py --lang ${factoryLang} --format ${formatFlag}`,
      `python scripts/quark19-media/social_packager.py --video "$env:USERPROFILE\\nur-media\\video\\${today}\\nur_short_${factoryLang}.mp4" --meta "$env:USERPROFILE\\nur-media\\video\\${today}\\meta_${factoryLang}.json"`,
      `python scripts/quark19-media/youtube_uploader.py --video "$env:USERPROFILE\\nur-media\\video\\${today}\\nur_short_${factoryLang}.mp4" --meta "$env:USERPROFILE\\nur-media\\video\\${today}\\meta_${factoryLang}.json" --lang ${factoryLang}`,
    ].join("\n");
  }, [factoryLang, factoryAspect]);

  const activeThumbTemplate = useMemo(() => {
    switch (thumbStyle) {
      case "trading-desk":
        return getTradingDeskTemplate(
          ["umay-nur", "victoria-ashworth", "nadia-haddad", "maya-rivera", "katharina-vogt"],
          headline
        );
      case "breaking-news":
        return getBreakingNewsTemplate("Umay Nur", headline);
      case "individual-take":
        return getIndividualTakeTemplate("defne-aras", "Defne Aras", headline, language);
      case "shorts":
      default:
        return getShortsTemplate("Umay Nur", headline);
    }
  }, [thumbStyle, headline, language]);

  return (
    <PanelShell
      title="NUR Media Empire — Omnichannel Social Distribution Command"
      icon="📡"
      badge="YT 28 · TIKTOK · REELS · X · LI · TG"
      badgeColor="bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40"
      subtitle="YouTube (Shorts & 16:9) · TikTok API v2 · Instagram Reels · X/Twitter · LinkedIn · Telegram · Douyin/LINE/Snapchat · Local FFmpeg + Edge-TTS Factory"
      actions={
        <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-700/60 text-emerald-300">
          C2PA 2.1 · EU AI ACT ART. 50
        </span>
      }
      contentClassName="space-y-4"
    >
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <StatCard
          title="YouTube Network"
          value={`${allChannels.length} Channels`}
          change={`${mainChannels.length} Main + ${INDIVIDUAL_CHANNELS.length} Anchors`}
          changeType="positive"
          changePeriod="API v3"
          icon="📺"
          subtext="Synchronized 3-wave flood"
        />
        <StatCard
          title="Omnichannel Targets"
          value={`${SOCIAL_PLATFORM_SPECS.length} Platforms`}
          change={`${selectedPlatforms.length} Active`}
          changeType="neutral"
          changePeriod="LIVE"
          icon="🚀"
          subtext="YT · TikTok · Reels · X · LI · TG"
        />
        <StatCard
          title="Global Markets"
          value={`${REGIONAL_DISTRIBUTION_MATRIX.length} Languages`}
          change={language}
          changeType="positive"
          changePeriod={bundle.region}
          icon="🌍"
          subtext="EN · TR · DE · AR · ZH · JA · HI · ES"
        />
        <StatCard
          title="Gate A QA & Safety"
          value={bundle.qaSanitized ? "PASSED" : "REVIEW"}
          change={`${bundle.totalSanitizedFlags} sanitized`}
          changeType="positive"
          changePeriod="C2PA"
          icon="🛡️"
          subtext="Algorithm-safe + §32 KWG footer"
        />
      </div>

      {/* Tabs */}
      <TabBar
        tabs={OMNICHANNEL_TABS}
        activeTab={activeTab}
        onTabChange={(k) => setActiveTab(k as OmnichannelTabKey)}
      />

      {/* TAB 1: Multi-Platform Packager & Dispatch */}
      {activeTab === "packager" && (
        <div className="space-y-4 font-mono">
          <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase text-cyan-300">
                Omnichannel Campaign Composer (One Brief → 8 Platforms)
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {CONTENT_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setTicker(p.ticker);
                      setLanguage(p.language);
                      setHeadline(p.headline);
                      setSummary(p.summary);
                    }}
                    className="text-[10px] px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 text-[11px]">
              <label className="md:col-span-2 space-y-1">
                <span className="text-slate-400">Primary Ticker</span>
                <input
                  type="text"
                  value={ticker}
                  onChange={(e) => setTicker(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-cyan-300 font-bold"
                />
              </label>
              <label className="md:col-span-2 space-y-1">
                <span className="text-slate-400">Market Language</span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as MediaLanguageCode)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-white"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
              <label className="md:col-span-8 space-y-1">
                <span className="text-slate-400">Broadcast Hook / Headline</span>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-white"
                />
              </label>
              <label className="md:col-span-12 space-y-1">
                <span className="text-slate-400">Key Institutional Facts / Summary</span>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-slate-100"
                />
              </label>
            </div>

            {/* Platform selector chips */}
            <div className="flex flex-wrap gap-1.5">
              {SOCIAL_PLATFORM_SPECS.map((spec) => {
                const active = selectedPlatforms.includes(spec.id);
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => togglePlatform(spec.id)}
                    className={`text-[10px] px-2.5 py-1 rounded border flex items-center gap-1.5 cursor-pointer transition-all ${
                      active
                        ? "bg-fuchsia-500/20 border-fuchsia-400 text-fuchsia-200 font-bold"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span>{spec.icon}</span>
                    <span>{spec.name}</span>
                    <span className="text-[9px] opacity-70">{spec.aspectRatio}</span>
                  </button>
                );
              })}
            </div>

            {/* Dispatch action bar */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                disabled={dispatching}
                onClick={() => runDispatch("dry-run")}
                className="px-3 py-1.5 rounded bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-extrabold text-xs cursor-pointer"
              >
                {dispatching ? "Validating..." : `Run Safe Dry-Run (${bundle.packages.length} Platforms)`}
              </button>
              <button
                type="button"
                disabled={dispatching}
                onClick={() => runDispatch("live")}
                className="px-3 py-1.5 rounded bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-400/50 text-fuchsia-200 font-bold text-xs cursor-pointer"
              >
                Dispatch Live APIs (Configured Tokens Only)
              </button>
              <span className="text-[10px] text-slate-400">
                Bundle ID: <code className="text-slate-200">{bundle.bundleId}</code>
              </span>
            </div>

            {dispatchResult && (
              <div className="p-2.5 rounded border border-emerald-500/30 bg-emerald-950/20 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-300">
                    Dispatch Receipt ({dispatchResult.mode.toUpperCase()}) — {dispatchResult.succeeded}/
                    {dispatchResult.totalPlatforms} Ready
                  </span>
                  <span className="text-[10px] text-slate-400">{dispatchResult.dispatchedAtIso}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                  {dispatchResult.receipts.map((r) => (
                    <div
                      key={r.platform}
                      className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-slate-900/70 border border-slate-800 text-[10px]"
                    >
                      <span className="font-bold text-white">{r.platform}</span>
                      <span className="text-slate-300 truncate">{r.detail}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded font-bold shrink-0 ${
                          r.status === "PUBLISHED" || r.status === "DRY_RUN_OK"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : r.status === "SKIPPED_NO_TOKEN"
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-rose-500/20 text-rose-300"
                        }`}
                      >
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Generated Platform Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {bundle.packages.map((pkg) => (
              <div
                key={pkg.platform}
                className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-bold text-white truncate">{pkg.platformName}</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 font-bold">
                      {pkg.aspectRatio} · {pkg.resolution}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[10px] tabular-nums ${
                        pkg.withinLimit ? "text-emerald-300" : "text-rose-400"
                      }`}
                    >
                      {pkg.charCount}/{pkg.maxChars}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(pkg.platform, pkg.caption)}
                      className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-200 cursor-pointer"
                    >
                      {copiedId === pkg.platform ? "✓ Copied" : "Copy"}
                    </button>
                  </div>
                </div>
                <div className="text-[10px] text-amber-300 truncate">Title: {pkg.title}</div>
                <pre className="p-2 rounded bg-slate-900/80 border border-slate-800/80 text-[10px] text-slate-200 whitespace-pre-wrap break-words max-h-36 overflow-auto">
                  {pkg.caption}
                </pre>
                <div className="flex flex-wrap gap-1">
                  {pkg.hashtags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[9px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-fuchsia-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: 28-Channel YouTube Network & Cross-Promo */}
      {activeTab === "network-28" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 font-mono">
          <div className="xl:col-span-8 rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase text-cyan-300">
                28-Channel NUR YouTube Empire ({filteredChannels.length} shown)
              </h3>
              <div className="flex flex-wrap gap-1.5 text-[10px]">
                {(["all", "main", "individual"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setChannelTypeFilter(t)}
                    className={`px-2 py-0.5 rounded border uppercase cursor-pointer ${
                      channelTypeFilter === t
                        ? "bg-cyan-500/20 border-cyan-400 text-cyan-200 font-bold"
                        : "bg-slate-900 border-slate-800 text-slate-400"
                    }`}
                  >
                    {t}
                  </button>
                ))}
                <select
                  value={channelLangFilter}
                  onChange={(e) =>
                    setChannelLangFilter(e.target.value as MediaLanguageCode | "ALL")
                  }
                  className="bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-white"
                >
                  <option value="ALL">ALL LANGS</option>
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[480px] overflow-auto pr-1">
              {filteredChannels.map((ch: NURYouTubeChannel) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setPromoSourceId(ch.id)}
                  className={`text-left p-2.5 rounded border transition-all cursor-pointer ${
                    promoSourceId === ch.id
                      ? "bg-cyan-950/30 border-cyan-400"
                      : "bg-slate-900/50 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold text-white truncate">{ch.name}</span>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                        ch.type === "main"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-violet-500/15 text-violet-300"
                      }`}
                    >
                      {ch.language} · {ch.postingSchedule.tradingDeskWave ?? "FLEX"}
                    </span>
                  </div>
                  <div className="text-[10px] text-cyan-300">{ch.handle}</div>
                  <div className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">
                    {ch.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="xl:col-span-4 rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase text-fuchsia-300">
                Cross-Promo &amp; End-Screen Engine
              </h3>
              <button
                type="button"
                onClick={() => copyText("promo-block", promoBlock.description)}
                className="text-[10px] px-2 py-0.5 rounded bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-200 cursor-pointer"
              >
                {copiedId === "promo-block" ? "✓ Copied" : "Copy Footer"}
              </button>
            </div>
            <div className="text-[10px] text-slate-400">
              Selected Source Channel: <strong className="text-white">{promoSourceId}</strong>
            </div>
            <pre className="p-2.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-emerald-200 whitespace-pre-wrap">
              {promoBlock.description}
            </pre>
            <div className="space-y-1.5">
              <div className="text-[10px] uppercase text-slate-400 font-bold">
                End-Screen 4-Quadrant Recommendations
              </div>
              {promoBlock.endScreen.recommendations.map((rec) => (
                <div
                  key={rec.position}
                  className="flex items-center justify-between p-1.5 rounded bg-slate-900/70 border border-slate-800 text-[10px]"
                >
                  <span className="text-cyan-300 font-bold">{rec.position}</span>
                  <span className="text-white">{rec.targetChannelId}</span>
                  <span className="text-slate-400">{rec.reason}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Flood-the-Algorithm 3-Wave Scheduler */}
      {activeTab === "scheduler" && (
        <div className="space-y-3 font-mono">
          <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold uppercase text-amber-300">
                &quot;Flood the Algorithm&quot; Synchronized Multi-Wave Cascade
              </h3>
              <p className="text-[10px] text-slate-400">
                Total queued slots across 28 channels × 3 waves: <strong>{scheduleData.total}</strong>{" "}
                posts · Retries: {scheduleData.cfg.maxRetries}x
              </p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setScheduleMode("normal")}
                className={`text-[10px] px-2.5 py-1 rounded border font-bold cursor-pointer ${
                  scheduleMode === "normal"
                    ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                    : "bg-slate-900 border-slate-700 text-slate-400"
                }`}
              >
                Normal Daily (T+0 / +15m / +30m)
              </button>
              <button
                type="button"
                onClick={() => setScheduleMode("breaking")}
                className={`text-[10px] px-2.5 py-1 rounded border font-bold cursor-pointer ${
                  scheduleMode === "breaking"
                    ? "bg-rose-500/20 border-rose-400 text-rose-200"
                    : "bg-slate-900 border-slate-700 text-slate-400"
                }`}
              >
                🚨 Breaking Shock (T+0 / +2m / +5m)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {[
              {
                title: `Wave 1 — Main Channels (T+${scheduleData.cfg.waveOffsets.main}m)`,
                color: "text-cyan-300",
                posts: scheduleData.waveMain,
              },
              {
                title: `Wave 2 — Individual Anchors (T+${scheduleData.cfg.waveOffsets.individual}m)`,
                color: "text-violet-300",
                posts: scheduleData.waveInd,
              },
              {
                title: `Wave 3 — Shorts + TikTok + Reels (T+${scheduleData.cfg.waveOffsets.shorts}m)`,
                color: "text-fuchsia-300",
                posts: scheduleData.waveShorts,
              },
            ].map((wave) => (
              <div
                key={wave.title}
                className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2"
              >
                <div className={`text-xs font-bold ${wave.color}`}>{wave.title}</div>
                <div className="text-[10px] text-slate-400">
                  {wave.posts.length} synchronized posts · Dispatch:{" "}
                  <span className="text-white">
                    {wave.posts[0]?.scheduledAt.slice(11, 19)} UTC
                  </span>
                </div>
                <div className="space-y-1 max-h-64 overflow-auto pr-1">
                  {wave.posts.slice(0, 12).map((p) => (
                    <div
                      key={p.postId}
                      className="flex items-center justify-between px-2 py-1 rounded bg-slate-900/60 border border-slate-800/80 text-[10px]"
                    >
                      <span className="text-slate-200 truncate">{p.channelId}</span>
                      <span className="text-emerald-300 font-bold">{p.status.toUpperCase()}</span>
                    </div>
                  ))}
                  {wave.posts.length > 12 && (
                    <div className="text-[10px] text-slate-500 text-center pt-1">
                      +{wave.posts.length - 12} more channels queued
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Local Zero-Cost Video Factory & Thumbnail Studio */}
      {activeTab === "factory" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 font-mono">
          <div className="xl:col-span-7 space-y-3">
            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase text-emerald-300">
                  Local Zero-Cost Video Factory (FFmpeg + Edge-TTS + RTX 2050)
                </h3>
                <button
                  type="button"
                  onClick={() => copyText("factory-cmd", factoryCommand)}
                  className="text-[10px] px-2.5 py-1 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-bold cursor-pointer"
                >
                  {copiedId === "factory-cmd" ? "✓ Commands Copied" : "Copy 3-Step Pipeline"}
                </button>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px]">
                <select
                  value={factoryLang}
                  onChange={(e) => setFactoryLang(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-white"
                >
                  {["tr", "en", "de", "ar", "ja", "zh", "es", "hi"].map((l) => (
                    <option key={l} value={l}>
                      Language: {l.toUpperCase()}
                    </option>
                  ))}
                </select>
                <select
                  value={factoryAspect}
                  onChange={(e) =>
                    setFactoryAspect(e.target.value as "shorts" | "landscape" | "all")
                  }
                  className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-white"
                >
                  <option value="all">All Aspects (9:16 TikTok/Shorts + 16:9 YouTube + 1:1)</option>
                  <option value="shorts">9:16 Vertical Only (1080x1920)</option>
                  <option value="landscape">16:9 Landscape Only (1920x1080)</option>
                </select>
              </div>
              <pre className="p-2.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-cyan-200 whitespace-pre-wrap break-all">
                {factoryCommand}
              </pre>
            </div>

            {/* Platform API Token Readiness */}
            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2">
              <h3 className="text-xs font-bold uppercase text-cyan-300">
                Platform API Credential Readiness (.env.local)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10px]">
                {(readiness.length > 0
                  ? readiness
                  : SOCIAL_PLATFORM_SPECS.map((s) => ({
                      platform: s.id,
                      name: s.name,
                      envKeyName: s.envKeyName,
                      configured: s.id === "regional_local",
                      mode: s.id === "regional_local" ? "LIVE_READY" : "DRY_RUN_READY",
                    }))
                ).map((item) => (
                  <div
                    key={item.platform}
                    className="flex items-center justify-between p-2 rounded bg-slate-900/60 border border-slate-800"
                  >
                    <div>
                      <div className="font-bold text-white">{item.name}</div>
                      <div className="text-[9px] text-slate-400">{item.envKeyName}</div>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded font-bold text-[9px] border ${
                        item.configured
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                          : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                      }`}
                    >
                      {item.mode}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Thumbnail Layout Spec Inspector */}
          <div className="xl:col-span-5 rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase text-amber-300">
                Thumbnail Template Composer
              </h3>
              <span className="text-[10px] text-cyan-300 font-bold">
                {activeThumbTemplate.width}×{activeThumbTemplate.height}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(["shorts", "trading-desk", "breaking-news", "individual-take"] as ThumbnailStyle[]).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setThumbStyle(st)}
                    className={`text-[10px] px-2 py-0.5 rounded border cursor-pointer ${
                      thumbStyle === st
                        ? "bg-amber-500/20 border-amber-400 text-amber-200 font-bold"
                        : "bg-slate-900 border-slate-800 text-slate-400"
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>
            <div className="space-y-1.5 text-[10px]">
              {activeThumbTemplate.layers.map((layer, idx) => (
                <div
                  key={`${layer.type}-${idx}`}
                  className="flex items-center justify-between gap-2 p-2 rounded bg-slate-900/60 border border-slate-800"
                >
                  <span className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 font-bold uppercase">
                    z{layer.zIndex} · {layer.type}
                  </span>
                  <span className="text-slate-200 truncate flex-1">{layer.content}</span>
                  <span className="text-slate-400 tabular-nums shrink-0">
                    {Math.round(layer.position.width)}×{Math.round(layer.position.height)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </PanelShell>
  );
}

