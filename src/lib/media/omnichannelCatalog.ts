/**
 * Global 8-Market Omnichannel Media Catalog & Distribution Registry
 * Separates customer-facing video metadata (/tv, /media) from internal pipeline plumbing (/admin/media-pipeline).
 */

export type MarketRegionCode = "US" | "TR" | "DE" | "CN" | "IN" | "JP" | "MENA" | "LATAM";
export type MediaLanguageCode = "EN" | "TR" | "DE" | "ZH" | "HI" | "JA" | "AR" | "ES";
export type MediaTopic = "MARKET_SUMMARY" | "QUANT_ANALYSIS" | "RESEARCH";

export interface RegionalDistributionSpec {
  region: MarketRegionCode;
  language: MediaLanguageCode;
  marketName: string;
  flag: string;
  localAssets: string[];
  platforms: string[];
  aspectFormats: ("9:16" | "16:9" | "1:1")[];
  voiceProfileInternal: string; // Shown ONLY in /admin/media-pipeline
}

export interface CustomerVideoItem {
  id: string;
  region: MarketRegionCode;
  language: MediaLanguageCode;
  topic: MediaTopic;
  title: string;
  summary: string;
  publishedDate: string;
  durationLabel: string;
  featuredAssets: string[];
  formatLabel: "9:16 Kısa Video" | "16:9 Detaylı Yayın";
  reportSlug: string;
  primaryTicker: string;
  videoPreviewSrc?: string;
  distributionChannels: string[];
}

export const REGIONAL_DISTRIBUTION_MATRIX: RegionalDistributionSpec[] = [
  {
    region: "US",
    language: "EN",
    marketName: "ABD & Küresel",
    flag: "🇺🇸",
    localAssets: ["S&P 500", "Nasdaq 100", "BTC/USD", "EUR/USD"],
    platforms: ["YouTube Shorts & 16:9", "TikTok", "LinkedIn", "X", "Instagram Reels"],
    aspectFormats: ["9:16", "16:9", "1:1"],
    voiceProfileInternal: "en-US-AndrewMultilingualNeural",
  },
  {
    region: "TR",
    language: "TR",
    marketName: "Türkiye (BIST)",
    flag: "🇹🇷",
    localAssets: ["BIST 100", "THYAO", "USD/TRY", "Gram Altın", "TCMB"],
    platforms: ["YouTube TR", "TikTok TR", "Instagram Reels", "X"],
    aspectFormats: ["9:16", "16:9", "1:1"],
    voiceProfileInternal: "tr-TR-AhmetNeural",
  },
  {
    region: "DE",
    language: "DE",
    marketName: "Almanya & AB",
    flag: "🇩🇪",
    localAssets: ["DAX 40", "SAP", "EUR/USD", "ECB Faiz"],
    platforms: ["LinkedIn DACH", "YouTube DE", "TikTok DE"],
    aspectFormats: ["9:16", "16:9", "1:1"],
    voiceProfileInternal: "de-DE-KillianNeural",
  },
  {
    region: "CN",
    language: "ZH",
    marketName: "Çin & Hong Kong",
    flag: "🇨🇳",
    localAssets: ["CSI 300", "SSE Composite", "USD/CNY", "Hang Seng"],
    platforms: ["Douyin", "Bilibili", "WeChat Channels"],
    aspectFormats: ["9:16", "16:9", "1:1"],
    voiceProfileInternal: "zh-CN-YunxiNeural",
  },
  {
    region: "IN",
    language: "HI",
    marketName: "Hindistan",
    flag: "🇮🇳",
    localAssets: ["Nifty 50", "Sensex", "USD/INR", "RELIANCE"],
    platforms: ["YouTube India", "ShareChat", "Moj", "Josh"],
    aspectFormats: ["9:16", "16:9"],
    voiceProfileInternal: "hi-IN-MadhurNeural",
  },
  {
    region: "JP",
    language: "JA",
    marketName: "Japonya",
    flag: "🇯🇵",
    localAssets: ["Nikkei 225", "USD/JPY", "10Y JGB"],
    platforms: ["YouTube JP", "LINE VOOM", "TikTok JP", "Niconico"],
    aspectFormats: ["9:16", "16:9"],
    voiceProfileInternal: "ja-JP-KeitaNeural",
  },
  {
    region: "MENA",
    language: "AR",
    marketName: "Körfez & MENA",
    flag: "🇦🇪",
    localAssets: ["Tadawul TASI", "QE Index", "AED/USD", "Brent Petrol"],
    platforms: ["Snapchat Spotlight", "TikTok MENA", "YouTube AR"],
    aspectFormats: ["9:16", "16:9"],
    voiceProfileInternal: "ar-SA-HamedNeural",
  },
  {
    region: "LATAM",
    language: "ES",
    marketName: "Latin Amerika & İspanya",
    flag: "🇲🇽",
    localAssets: ["IBEX 35", "Bovespa", "USD/MXN", "Lityum & Bakır"],
    platforms: ["YouTube ES", "TikTok LatAm", "Instagram Reels"],
    aspectFormats: ["9:16", "16:9"],
    voiceProfileInternal: "es-ES-AlvaroNeural",
  },
];

export const CUSTOMER_VIDEO_GALLERY: CustomerVideoItem[] = [
  {
    id: "vid-us-daily",
    region: "US",
    language: "EN",
    topic: "MARKET_SUMMARY",
    title: "Wall Street & Crypto Daily Pulse: S&P 500, NVDA, BTC & VIX Regime",
    summary: "Daily closing recap across US large-cap equities, Bitcoin institutional flows, and Treasury yield spreads.",
    publishedDate: "2026-11-11",
    durationLabel: "01:12",
    featuredAssets: ["S&P 500", "NVDA", "BTC/USD", "EUR/USD"],
    formatLabel: "9:16 Kısa Video",
    reportSlug: "/reports?market=US",
    primaryTicker: "NVDA",
    videoPreviewSrc: "/videos/broadcasts/nur-usa.mp4",
    distributionChannels: ["YouTube", "TikTok", "LinkedIn", "X", "Instagram"],
  },
  {
    id: "vid-tr-daily",
    region: "TR",
    language: "TR",
    topic: "MARKET_SUMMARY",
    title: "BIST 100 Günlük Borsa & Emtia Analizi: THYAO, ASELS ve Altın Akışı",
    summary: "İstanbul açılış-kapanış dengesi, döviz kuru hassasiyeti, savunma/havacılık hisseleri ve teknik göstergeler.",
    publishedDate: "2026-11-11",
    durationLabel: "01:18",
    featuredAssets: ["BIST 100", "THYAO", "ASELS", "XAU/USD"],
    formatLabel: "9:16 Kısa Video",
    reportSlug: "/reports?market=TR",
    primaryTicker: "THYAO",
    videoPreviewSrc: "/videos/broadcasts/nur-turkey.mp4",
    distributionChannels: ["YouTube", "TikTok", "Instagram", "X"],
  },
  {
    id: "vid-de-quant",
    region: "DE",
    language: "DE",
    topic: "QUANT_ANALYSIS",
    title: "DAX 40 & Bund Rendite: Quantitative Risikoanalyse & Sektorenrotation",
    summary: "Institutional quantitative breakdown of DAX industrials, SAP momentum, and European sovereign yield curves.",
    publishedDate: "2026-11-11",
    durationLabel: "03:45",
    featuredAssets: ["DAX 40", "SAP", "EUR/USD"],
    formatLabel: "16:9 Detaylı Yayın",
    reportSlug: "/reports?market=DE",
    primaryTicker: "DAX",
    videoPreviewSrc: "/videos/broadcasts/nur-deutsch.mp4",
    distributionChannels: ["LinkedIn", "YouTube", "TikTok"],
  },
  {
    id: "vid-cn-macro",
    region: "CN",
    language: "ZH",
    topic: "MARKET_SUMMARY",
    title: "中国市场每日快报：沪深300、半导体供应链与离岸人民币动态",
    summary: "CSI 300, Shanghai Composite, Hang Seng tech leadership and CNH liquidity flow summary.",
    publishedDate: "2026-11-11",
    durationLabel: "01:08",
    featuredAssets: ["CSI 300", "SSE", "USD/CNY"],
    formatLabel: "9:16 Kısa Video",
    reportSlug: "/reports?market=CN",
    primaryTicker: "TSM",
    distributionChannels: ["Douyin", "Bilibili", "WeChat Channels"],
  },
  {
    id: "vid-in-equities",
    region: "IN",
    language: "HI",
    topic: "MARKET_SUMMARY",
    title: "निफ्टी 50 और सेंसेक्स डेली रिपोर्ट: बैंकिंग, आईटी और रुपया अपडेट",
    summary: "Nifty 50, Sensex momentum leaders, IT export sensitivity, and USD/INR macro summary.",
    publishedDate: "2026-11-11",
    durationLabel: "01:15",
    featuredAssets: ["Nifty 50", "Sensex", "USD/INR"],
    formatLabel: "9:16 Kısa Video",
    reportSlug: "/reports?market=IN",
    primaryTicker: "SPX",
    distributionChannels: ["YouTube IN", "ShareChat", "Moj", "Josh"],
  },
  {
    id: "vid-jp-fx",
    region: "JP",
    language: "JA",
    topic: "QUANT_ANALYSIS",
    title: "日経平均225・ドル円・国債利回り クオンツボラティリティ分析",
    summary: "Nikkei 225 exporters, USD/JPY carry regime shift, and 10Y JGB volatility regime model.",
    publishedDate: "2026-11-11",
    durationLabel: "02:30",
    featuredAssets: ["Nikkei 225", "USD/JPY", "10Y JGB"],
    formatLabel: "16:9 Detaylı Yayın",
    reportSlug: "/reports?market=JP",
    primaryTicker: "USD/JPY",
    distributionChannels: ["YouTube JP", "LINE VOOM", "TikTok JP"],
  },
  {
    id: "vid-mena-energy",
    region: "MENA",
    language: "AR",
    topic: "RESEARCH",
    title: "تقرير الأسواق الخليجية والنفط: تداول، برنت، ومخاطر الممرات البحرية",
    summary: "GCC equity flows, Brent crude chokepoint premium, and sovereign energy demand outlook.",
    publishedDate: "2026-11-11",
    durationLabel: "01:25",
    featuredAssets: ["Tadawul", "BRENT", "XAU/USD"],
    formatLabel: "9:16 Kısa Video",
    reportSlug: "/reports?market=MENA",
    primaryTicker: "BRENT",
    distributionChannels: ["Snapchat Spotlight", "TikTok MENA", "YouTube AR"],
  },
  {
    id: "vid-latam-commodities",
    region: "LATAM",
    language: "ES",
    topic: "RESEARCH",
    title: "Mercados LatAm y Materias Primas: Cobre, Litio, Bovespa y USD/MXN",
    summary: "Copper and lithium strategic supply trends across Chile, Brazil equities, and MXN carry dynamics.",
    publishedDate: "2026-11-11",
    durationLabel: "02:05",
    featuredAssets: ["Bovespa", "COPPER", "LITHIUM", "USD/MXN"],
    formatLabel: "16:9 Detaylı Yayın",
    reportSlug: "/reports?market=LATAM",
    primaryTicker: "COPPER",
    distributionChannels: ["YouTube ES", "TikTok", "Instagram Reels"],
  },
];

export function filterCustomerVideos(
  items: CustomerVideoItem[],
  language: "ALL" | MediaLanguageCode,
  topic: "ALL" | MediaTopic,
): CustomerVideoItem[] {
  return items.filter((item) => {
    const langOk = language === "ALL" || item.language === language;
    const topicOk = topic === "ALL" || item.topic === topic;
    return langOk && topicOk;
  });
}
