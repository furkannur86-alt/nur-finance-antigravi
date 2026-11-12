import {
  getRegionalComplianceNotice,
  type RegionalComplianceLocale,
} from "@/lib/compliance/disclaimers";
import type { MarketRegionCode, MediaLanguageCode } from "./omnichannelCatalog";

export interface ReportAssetHighlight {
  symbol: string;
  name: string;
  priceDisplay: string;
  change24hPct: number;
  rsi14: number;
  emaTrend: "ABOVE_EMA20_50" | "NEUTRAL_CROSS" | "BELOW_EMA20";
  technicalSummary: string;
}

export interface DailyReportDocument {
  id: string;
  date: string;
  region: MarketRegionCode;
  language: MediaLanguageCode;
  title: string;
  executiveSummary: string;
  marketPulse: Array<{ label: string; value: string; delta: string }>;
  assetHighlights: ReportAssetHighlight[];
  quantSignals: {
    regime: string;
    vixLevel: number;
    yieldCurveSlopeBps: number;
    monteCarlo30dRange: string;
    spxGoldCorrelation: number;
  };
  sectorRotation: Array<{ sector: string; relativeFlow: "INFLOW" | "NEUTRAL" | "OUTFLOW"; note: string }>;
  disclaimer: string;
  tier: "FREE_DAILY" | "PRO_WEEKLY" | "THEMATIC_FREE";
}

export const THEMATIC_REPORT_ARCHIVE: Array<{
  slug: string;
  title: string;
  category: string;
  pages: number;
  publishedDate: string;
  summary: string;
  market: MarketRegionCode;
}> = [
  {
    slug: "btc-post-halving-6m",
    title: "Bitcoin Halving Sonrası 6 Aylık Likidite & ETF Akışı Analizi",
    category: "THEMATIC • CRYPTO",
    pages: 8,
    publishedDate: "2026-11-09",
    summary: "Kurumsal spot ETF girişleri, gerçekleşen volatilite sıkışması ve zincir üstü uzun vadeli arz dinamikleri.",
    market: "US",
  },
  {
    slug: "tr-inflation-bist-real-alpha",
    title: "Türkiye Enflasyon Muhasebesi (TMS 29) & BIST 30 Reel Getiri Raporu",
    category: "THEMATIC • BIST",
    pages: 10,
    publishedDate: "2026-11-08",
    summary: "Enflasyondan arındırılmış nakit akışı güçlü havacılık, savunma ve banka bilançolarının karşılaştırmalı incelemesi.",
    market: "TR",
  },
  {
    slug: "ai-semiconductor-chokepoints",
    title: "Küresel AI Yarı İletken Tedarik Zinciri & Jeopolitik Risk Raporu",
    category: "THEMATIC • SEMIS",
    pages: 12,
    publishedDate: "2026-11-05",
    summary: "Tayvan Boğazı deniz taşımacılığı, nadir toprak elementleri ve EUV litografi yoğunlaşma riskleri.",
    market: "CN",
  },
];

const DISCLAIMER_TEXT =
  "Bu rapor NUR Finance tarafindan otomatik olarak uretilmistir — yatirim tavsiyesi degildir (Non-custodial & BaFin §32 KWG exempt research).";

const BASE_REPORTS: Record<MarketRegionCode, Omit<DailyReportDocument, "date">> = {
  US: {
    id: "rep-us-daily",
    region: "US",
    language: "EN",
    title: "NUR Finance Daily Global & US Quant Market Dossier",
    executiveSummary:
      "US mega-cap technology leads breadth while Treasury 10Y-3M slope and Brent freight spreads guide macro risk appetite.",
    marketPulse: [
      { label: "S&P 500", value: "5,982.4", delta: "+0.62%" },
      { label: "BTC / USD", value: "$89,450", delta: "+2.40%" },
      { label: "EUR / USD", value: "1.0842", delta: "-0.18%" },
      { label: "US 10Y Yield", value: "4.28%", delta: "-4 bps" },
    ],
    assetHighlights: [
      { symbol: "NVDA", name: "NVIDIA Corp.", priceDisplay: "$147.20", change24hPct: 1.85, rsi14: 61.4, emaTrend: "ABOVE_EMA20_50", technicalSummary: "Price holds above 20/50 EMA trend support with steady volume profile." },
      { symbol: "BTC/USD", name: "Bitcoin Spot", priceDisplay: "$89,450", change24hPct: 2.4, rsi14: 64.2, emaTrend: "ABOVE_EMA20_50", technicalSummary: "Breakout volatility compression observed within upper Bollinger envelope." },
      { symbol: "BRENT", name: "Brent Crude", priceDisplay: "$74.85", change24hPct: 1.15, rsi14: 54.8, emaTrend: "NEUTRAL_CROSS", technicalSummary: "Maritime insurance risk keeps front-month backwardation firm." },
    ],
    quantSignals: {
      regime: "RISK_ON_CONTROLLED_VOL",
      vixLevel: 15.8,
      yieldCurveSlopeBps: 24,
      monteCarlo30dRange: "5,740 – 6,210 (P5–P95)",
      spxGoldCorrelation: 0.14,
    },
    sectorRotation: [
      { sector: "Semiconductors & AI Infra", relativeFlow: "INFLOW", note: "Institutional momentum persistence" },
      { sector: "Energy & Shipping", relativeFlow: "INFLOW", note: "Strait chokepoint hedging flows" },
      { sector: "Utilities / Staples", relativeFlow: "OUTFLOW", note: "Yield curve steepening rotation" },
    ],
    disclaimer: DISCLAIMER_TEXT,
    tier: "FREE_DAILY",
  },
  TR: {
    id: "rep-tr-daily",
    region: "TR",
    language: "TR",
    title: "NUR Finans Günlük BIST 100, Döviz & Emtia Teknik Raporu",
    executiveSummary:
      "BIST 100 sanayi ve savunma/havacılık öncülüğünde dengeli seyrederken, gram altın ve enerji korelasyonları öne çıkıyor.",
    marketPulse: [
      { label: "BIST 100", value: "9,845.2", delta: "+0.94%" },
      { label: "USD / TRY", value: "34.42", delta: "+0.08%" },
      { label: "Ons Altın", value: "$2,684", delta: "+0.75%" },
      { label: "TR 2Y Tahvil", value: "%41.20", delta: "-15 bps" },
    ],
    assetHighlights: [
      { symbol: "THYAO", name: "Türk Hava Yolları", priceDisplay: "₺294.50", change24hPct: 1.45, rsi14: 58.6, emaTrend: "ABOVE_EMA20_50", technicalSummary: "20 günlük üssel ortalama üzerinde pozitif hacim akışı korunuyor." },
      { symbol: "ASELS", name: "Aselsan Elektronik", priceDisplay: "₺68.90", change24hPct: 2.1, rsi14: 63.1, emaTrend: "ABOVE_EMA20_50", technicalSummary: "Savunma ihracat backlog ivmesi momentum göstergesini destekliyor." },
      { symbol: "TUPRS", name: "Tüpraş", priceDisplay: "₺158.40", change24hPct: 0.65, rsi14: 51.2, emaTrend: "NEUTRAL_CROSS", technicalSummary: "Rafineri marjı ve Brent spredi yatay-pozitif dengede." },
    ],
    quantSignals: {
      regime: "BIST_ACCUMULATION_NEUTRAL_FX",
      vixLevel: 15.8,
      yieldCurveSlopeBps: -180,
      monteCarlo30dRange: "9,310 – 10,480 (P5–P95)",
      spxGoldCorrelation: 0.14,
    },
    sectorRotation: [
      { sector: "Savunma & Havacılık", relativeFlow: "INFLOW", note: "Yabancı takas ve backlog odaklı talep" },
      { sector: "Altın & Değerli Maden", relativeFlow: "INFLOW", note: "Küresel ons desteği" },
      { sector: "Geleneksel Perakende", relativeFlow: "NEUTRAL", note: "Reel marj seçiciliği" },
    ],
    disclaimer: DISCLAIMER_TEXT,
    tier: "FREE_DAILY",
  },
  DE: {
    id: "rep-de-daily",
    region: "DE",
    language: "DE",
    title: "NUR Finance DAX 40 & Eurozone Makro-Quant Tagesbericht",
    executiveSummary:
      "SAP und europäische Industrie führen den DAX, während Bund-Renditen und EUR/USD die Exportbewertung prägen.",
    marketPulse: [
      { label: "DAX 40", value: "19,420.5", delta: "+0.48%" },
      { label: "EUR / USD", value: "1.0842", delta: "-0.18%" },
      { label: "10Y Bund", value: "2.34%", delta: "-2 bps" },
      { label: "TTF Gas", value: "€41.80", delta: "+1.10%" },
    ],
    assetHighlights: [
      { symbol: "SAP", name: "SAP SE", priceDisplay: "€218.40", change24hPct: 1.25, rsi14: 62.0, emaTrend: "ABOVE_EMA20_50", technicalSummary: "Cloud backlog resilience keeps trend above EMA 20." },
      { symbol: "DAX", name: "DAX 40 Index", priceDisplay: "19,420", change24hPct: 0.48, rsi14: 55.4, emaTrend: "ABOVE_EMA20_50", technicalSummary: "Orderly consolidation above key institutional support." },
      { symbol: "EUR/USD", name: "Euro Spot", priceDisplay: "1.0842", change24hPct: -0.18, rsi14: 46.7, emaTrend: "BELOW_EMA20", technicalSummary: "ECB/Fed rate differential drives narrow range trading." },
    ],
    quantSignals: {
      regime: "EUROPEAN_INDUSTRIAL_DISPERSION",
      vixLevel: 16.2,
      yieldCurveSlopeBps: 12,
      monteCarlo30dRange: "18,650 – 20,180 (P5–P95)",
      spxGoldCorrelation: 0.14,
    },
    sectorRotation: [
      { sector: "Enterprise Software", relativeFlow: "INFLOW", note: "Margin durability" },
      { sector: "Defense & Grid Infra", relativeFlow: "INFLOW", note: "EU sovereign capex" },
      { sector: "Chemicals / Auto", relativeFlow: "OUTFLOW", note: "Energy cost sensitivity" },
    ],
    disclaimer: DISCLAIMER_TEXT,
    tier: "FREE_DAILY",
  },
  CN: {
    id: "rep-cn-daily",
    region: "CN",
    language: "ZH",
    title: "NUR Finance 中国市场每日量化与宏观简报 (CSI 300 / CNH)",
    executiveSummary: "沪深300与恒生科技关注政策刺激预期，同时关注全球半导体与大宗商品航运溢价。",
    marketPulse: [
      { label: "CSI 300", value: "3,985.4", delta: "+0.72%" },
      { label: "USD / CNH", value: "7.184", delta: "-0.09%" },
      { label: "Hang Seng", value: "20,410", delta: "+1.12%" },
      { label: "Copper", value: "$9,420/t", delta: "+0.85%" },
    ],
    assetHighlights: [
      { symbol: "NVDA", name: "Global Compute & Grid Proxy", priceDisplay: "$147.20", change24hPct: 1.85, rsi14: 60.2, emaTrend: "ABOVE_EMA20_50", technicalSummary: "AI data center power & industrial compute demand remains firm." },
      { symbol: "COPPER", name: "COMEX Copper", priceDisplay: "$4.28", change24hPct: 0.85, rsi14: 54.1, emaTrend: "ABOVE_EMA20_50", technicalSummary: "Grid expansion demand offsets macro noise." },
    ],
    quantSignals: {
      regime: "ASIA_POLICY_STIMULUS_WATCH",
      vixLevel: 17.4,
      yieldCurveSlopeBps: 45,
      monteCarlo30dRange: "3,780 – 4,210 (P5–P95)",
      spxGoldCorrelation: 0.19,
    },
    sectorRotation: [
      { sector: "EV & Grid Storage", relativeFlow: "INFLOW", note: "Lithium & copper demand" },
      { sector: "Consumer Discretionary", relativeFlow: "NEUTRAL", note: "Awaiting fiscal impulse" },
    ],
    disclaimer: DISCLAIMER_TEXT,
    tier: "FREE_DAILY",
  },
  IN: {
    id: "rep-in-daily",
    region: "IN",
    language: "HI",
    title: "NUR Finance भारत डेली मार्केट रिपोर्ट (Nifty 50 / Sensex)",
    executiveSummary: "Nifty 50 घरेलू संस्थागत प्रवाह (DII) और बैंकिंग मजबूती से समर्थित है।",
    marketPulse: [
      { label: "Nifty 50", value: "24,380", delta: "+0.54%" },
      { label: "Sensex", value: "80,145", delta: "+0.49%" },
      { label: "USD / INR", value: "84.38", delta: "+0.04%" },
      { label: "India 10Y", value: "6.82%", delta: "-1 bps" },
    ],
    assetHighlights: [
      { symbol: "USD/INR", name: "Rupee FX Corridor", priceDisplay: "84.38", change24hPct: 0.04, rsi14: 59.0, emaTrend: "ABOVE_EMA20_50", technicalSummary: "RBI FX reserve intervention dampens intraday rupee volatility alongside strong DII/SIP inflows." },
      { symbol: "BRENT", name: "Brent Crude", priceDisplay: "$74.85", change24hPct: 1.15, rsi14: 54.8, emaTrend: "NEUTRAL_CROSS", technicalSummary: "Key macro input for India import bill." },
    ],
    quantSignals: {
      regime: "DOMESTIC_LIQUIDITY_EXPANSION",
      vixLevel: 14.9,
      yieldCurveSlopeBps: 38,
      monteCarlo30dRange: "23,600 – 25,250 (P5–P95)",
      spxGoldCorrelation: 0.11,
    },
    sectorRotation: [
      { sector: "Private Banks & Infra", relativeFlow: "INFLOW", note: "Steady SIP/DII inflows" },
      { sector: "Oil Refining", relativeFlow: "NEUTRAL", note: "Watching Brent spreads" },
    ],
    disclaimer: DISCLAIMER_TEXT,
    tier: "FREE_DAILY",
  },
  JP: {
    id: "rep-jp-daily",
    region: "JP",
    language: "JA",
    title: "NUR Finance 日本市場クオンツ日報 (日経225・USD/JPY)",
    executiveSummary: "日経225はUSD/JPYキャリー動向とBoJ金利観測を中心に推移しています。",
    marketPulse: [
      { label: "Nikkei 225", value: "39,480", delta: "+0.78%" },
      { label: "USD / JPY", value: "153.45", delta: "+0.32%" },
      { label: "10Y JGB", value: "0.98%", delta: "+1 bps" },
      { label: "TOPIX", value: "2,742", delta: "+0.61%" },
    ],
    assetHighlights: [
      { symbol: "USD/JPY", name: "Dollar Yen", priceDisplay: "¥153.45", change24hPct: 0.32, rsi14: 57.5, emaTrend: "ABOVE_EMA20_50", technicalSummary: "US-Japan rate differential anchors yen volatility." },
      { symbol: "NVDA", name: "AI Robotics Proxy", priceDisplay: "$147.20", change24hPct: 1.85, rsi14: 61.4, emaTrend: "ABOVE_EMA20_50", technicalSummary: "Positive spillover into Tokyo Electron & Advantest." },
    ],
    quantSignals: {
      regime: "BOJ_NORMALIZATION_CARRY_WATCH",
      vixLevel: 18.1,
      yieldCurveSlopeBps: 52,
      monteCarlo30dRange: "37,900 – 41,200 (P5–P95)",
      spxGoldCorrelation: 0.14,
    },
    sectorRotation: [
      { sector: "Export Tech & Autos", relativeFlow: "INFLOW", note: "Yen cushion above 152" },
      { sector: "Megabanks", relativeFlow: "INFLOW", note: "Positive JGB steepening" },
    ],
    disclaimer: DISCLAIMER_TEXT,
    tier: "FREE_DAILY",
  },
  MENA: {
    id: "rep-mena-daily",
    region: "MENA",
    language: "AR",
    title: "التقرير الكمي اليومي للأسواق الخليجية والطاقة — NUR Finance",
    executiveSummary: "تتركز التدفقات في أسواق الخليج على تسعير خام برنت وممرات الشحن البحري والطلب السيادي.",
    marketPulse: [
      { label: "Brent Crude", value: "$74.85", delta: "+1.15%" },
      { label: "Tadawul TASI", value: "12,140", delta: "+0.44%" },
      { label: "Gold Spot", value: "$2,684", delta: "+0.75%" },
      { label: "AED / USD", value: "3.6725", delta: "0.00%" },
    ],
    assetHighlights: [
      { symbol: "BRENT", name: "Brent Crude", priceDisplay: "$74.85", change24hPct: 1.15, rsi14: 54.8, emaTrend: "NEUTRAL_CROSS", technicalSummary: "Red Sea & Hormuz transit spreads maintain risk floor." },
      { symbol: "XAU/USD", name: "Gold Spot", priceDisplay: "$2,684", change24hPct: 0.75, rsi14: 59.3, emaTrend: "ABOVE_EMA20_50", technicalSummary: "Central bank reserve accumulation intact." },
    ],
    quantSignals: {
      regime: "ENERGY_CHOKEPOINT_PREMIUM",
      vixLevel: 16.0,
      yieldCurveSlopeBps: 20,
      monteCarlo30dRange: "$69.40 – $82.10 Brent",
      spxGoldCorrelation: 0.14,
    },
    sectorRotation: [
      { sector: "Upstream Energy & Petrochemicals", relativeFlow: "INFLOW", note: "Spot premium support" },
      { sector: "GCC Sovereign Infra", relativeFlow: "INFLOW", note: "Non-oil GDP capex" },
    ],
    disclaimer: DISCLAIMER_TEXT,
    tier: "FREE_DAILY",
  },
  LATAM: {
    id: "rep-latam-daily",
    region: "LATAM",
    language: "ES",
    title: "NUR Finance Informe Cuantitativo Diario LatAm y Materias Primas",
    executiveSummary: "El cobre, el litio y los diferenciales de tasas en México y Brasil marcan los flujos regionales.",
    marketPulse: [
      { label: "Bovespa", value: "129,850", delta: "+0.51%" },
      { label: "USD / MXN", value: "19.84", delta: "-0.22%" },
      { label: "Copper", value: "$4.28/lb", delta: "+0.85%" },
      { label: "Lithium ETF", value: "$44.20", delta: "+1.35%" },
    ],
    assetHighlights: [
      { symbol: "COPPER", name: "Copper Futures", priceDisplay: "$4.28", change24hPct: 0.85, rsi14: 54.1, emaTrend: "ABOVE_EMA20_50", technicalSummary: "Andean supply tightens against grid electrification orders." },
      { symbol: "LITHIUM", name: "Battery Metals", priceDisplay: "$44.20", change24hPct: 1.35, rsi14: 56.0, emaTrend: "ABOVE_EMA20_50", technicalSummary: "South American brine output stabilizes." },
    ],
    quantSignals: {
      regime: "COMMODITY_CARRY_BALANCED",
      vixLevel: 16.5,
      yieldCurveSlopeBps: 30,
      monteCarlo30dRange: "125,400 – 135,200 Bovespa",
      spxGoldCorrelation: 0.14,
    },
    sectorRotation: [
      { sector: "Mining & Battery Metals", relativeFlow: "INFLOW", note: "EV & AI power grid orders" },
      { sector: "LatAm Financials", relativeFlow: "NEUTRAL", note: "Real policy rate cushion" },
    ],
    disclaimer: DISCLAIMER_TEXT,
    tier: "FREE_DAILY",
  },
};

const REGION_TO_LOCALE: Record<MarketRegionCode, RegionalComplianceLocale> = {
  US: "en",
  TR: "tr",
  DE: "de",
  CN: "zh",
  IN: "hi",
  JP: "ja",
  MENA: "ar",
  LATAM: "es",
};

const ASCII_SUMMARY_FALLBACK: Partial<Record<MarketRegionCode, { title: string; summary: string; disclaimer: string }>> = {
  TR: {
    title: "NUR Finance BIST 100, TMS-29 & Commodities Daily Dossier",
    summary: "BIST 100 valuation cushion, aviation/defense FX backlog, and Gram Altin macro corridor.",
    disclaimer: "Informational only — yatirim tavsiyesi degildir (SPK Teblig V-101.1 / Non-Custodial §32 KWG).",
  },
  CN: {
    title: "NUR Finance China Industrial Grid, CSI 300 & CNH Quant Dossier",
    summary: "CSI 300 and Hang Seng Tech policy stimulus watch alongside industrial copper & global compute flows.",
    disclaimer: "CAC Deep Synthesis / CSRC boundary — Quantitative research only, zero retail crypto CTA.",
  },
  IN: {
    title: "NUR Finance India Nifty 50, Sensex & DII/SIP Quant Dossier",
    summary: "Nifty 50 supported by domestic SIP/DII institutional flows, banking breadth, and USD/INR range.",
    disclaimer: "SEBI Non-Advisory Research Boundary — Educational macro & quantitative data only.",
  },
  JP: {
    title: "NUR Finance Japan Nikkei 225, USD/JPY & 10Y JGB Quant Dossier",
    summary: "Nikkei 225 exporter margins, USD/JPY carry-trade sensitivity, and BoJ policy corridor.",
    disclaimer: "Japan FSA Non-Advisory Research Notice — Past figures do not guarantee future performance.",
  },
  MENA: {
    title: "NUR Finance GCC Tadawul, Brent & Sharia-Compliant Gold Dossier",
    summary: "GCC Sunday-Thursday flows led by Brent underwriting spreads, Tadawul infrastructure, and gold reserves.",
    disclaimer: "GCC Non-Custodial / AAOIFI Informational Research — No brokerage or leveraged derivatives.",
  },
};

const REGION_GOLD_CORR: Record<MarketRegionCode, number> = {
  US: 0.14,
  TR: -0.22,
  DE: 0.08,
  CN: 0.19,
  IN: 0.11,
  JP: -0.17,
  MENA: 0.28,
  LATAM: 0.34,
};

export function generateDailyReport(
  region: MarketRegionCode = "US",
  dateIso: string = new Date().toISOString().slice(0, 10),
): DailyReportDocument {
  const base = BASE_REPORTS[region] || BASE_REPORTS.US;
  const locale = REGION_TO_LOCALE[region] || "en";
  const regionalDisclaimer =
    region === "TR"
      ? `${getRegionalComplianceNotice("tr")} (Bilgilendirme — yatirim tavsiyesi degildir.)`
      : getRegionalComplianceNotice(locale);

  return {
    ...base,
    quantSignals: {
      ...base.quantSignals,
      spxGoldCorrelation: REGION_GOLD_CORR[region] ?? base.quantSignals.spxGoldCorrelation,
    },
    disclaimer: regionalDisclaimer,
    date: dateIso,
  };
}

function escapePdfText(text: string): string {
  // Transliterate common Latin diacritics cleanly for Type1 Helvetica PDF stability
  const ascii = text
    .replace(/ğ/g, "g").replace(/Ğ/g, "G")
    .replace(/ü/g, "u").replace(/Ü/g, "U")
    .replace(/ş/g, "s").replace(/Ş/g, "S")
    .replace(/ı/g, "i").replace(/İ/g, "I")
    .replace(/ö/g, "o").replace(/Ö/g, "O")
    .replace(/ç/g, "c").replace(/Ç/g, "C")
    .replace(/ä/g, "ae").replace(/Ä/g, "Ae")
    .replace(/ß/g, "ss")
    .replace(/[áà]/g, "a").replace(/[éè]/g, "e").replace(/[íì]/g, "i").replace(/[óò]/g, "o").replace(/[úù]/g, "u").replace(/ñ/g, "n")
    .replace(/–|—/g, "-")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return ascii.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

/**
 * Generates a valid binary %PDF-1.4 document buffer in pure TypeScript ($0 dependencies).
 * Falls back to institutional ASCII executive summary lines for non-Latin scripts (ZH/HI/JA/AR)
 * so Type1 Helvetica PDF downloads never emit blank glyph strips.
 */
export function buildDailyReportPdfBytes(report: DailyReportDocument): Uint8Array {
  const asciiFallback = ASCII_SUMMARY_FALLBACK[report.region];
  const hasNonLatin = (s: string) => /[^\u0000-\u024F]/.test(s);

  const pdfTitle =
    asciiFallback && hasNonLatin(report.title) ? asciiFallback.title : report.title;
  const pdfSummary =
    asciiFallback && hasNonLatin(report.executiveSummary)
      ? asciiFallback.summary
      : report.executiveSummary;
  const pdfDisclaimer =
    asciiFallback && hasNonLatin(report.disclaimer)
      ? asciiFallback.disclaimer
      : report.disclaimer;

  const lines: string[] = [
    `NUR FINANCE - DAILY QUANT & MARKET BRIEFING (${report.region} / ${report.language})`,
    `Date: ${report.date}   |   Portal: https://nurfinance.com/reports/${report.region}/${report.date}`,
    "--------------------------------------------------------------------------------",
    pdfTitle,
    pdfSummary,
    "",
    "1. MARKET PULSE:",
    ...report.marketPulse.map((m) => `   - ${m.label}: ${m.value} (${m.delta})`),
    "",
    "2. TECHNICAL ASSET HIGHLIGHTS:",
    ...report.assetHighlights.map(
      (a) => `   - ${a.symbol} (${a.name}): ${a.priceDisplay} | 24h: ${a.change24hPct}% | RSI14: ${a.rsi14} | ${a.emaTrend}`
    ),
    "",
    "3. QUANTITATIVE SIGNALS:",
    `   - Regime: ${report.quantSignals.regime} | VIX: ${report.quantSignals.vixLevel}`,
    `   - Yield Curve Slope (10Y-3M): ${report.quantSignals.yieldCurveSlopeBps} bps | SPX/Gold Corr: ${report.quantSignals.spxGoldCorrelation}`,
    `   - 30D Monte Carlo Corridor: ${report.quantSignals.monteCarlo30dRange}`,
    "",
    "4. SECTOR ROTATION:",
    ...report.sectorRotation.map((s) => `   - ${s.sector}: ${s.relativeFlow} (${s.note})`),
    "",
    "--------------------------------------------------------------------------------",
    pdfDisclaimer,
  ];

  const streamOps = [
    "BT",
    "/F1 10 Tf",
    "42 750 Td",
    "14 TL",
    ...lines.map((line, idx) =>
      idx === 0 ? `(${escapePdfText(line)}) Tj` : `T* (${escapePdfText(line)}) Tj`
    ),
    "ET",
  ].join("\n");

  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamOps, "utf8")} >>\nstream\n${streamOps}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, "utf8");
}

