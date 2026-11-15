/**
 * NUR Finance — 28-Channel YouTube Network Configuration
 * 15 main market channels + 13 individual anchor channels.
 * Implements "Flood the Algorithm" synchronized posting strategy.
 */

import type { MediaLanguageCode, MarketRegionCode } from "./omnichannelCatalog";

export type ChannelContentType =
  | "trading-desk"
  | "market-open"
  | "market-close"
  | "breaking-news"
  | "shorts"
  | "deep-dive"
  | "individual-take";

export interface NURYouTubeChannel {
  id: string;
  handle: string;
  type: "main" | "individual";
  name: string;
  language: MediaLanguageCode;
  region: MarketRegionCode;
  hostIds: string[];
  description: string;
  contentTypes: ChannelContentType[];
  postingSchedule: {
    tradingDeskWave: "07:00" | "07:15" | "07:30" | null;
    shortsCutoffMinutes: number;
  };
  crossPromoPartners: string[];
}

// ── 15 MAIN MARKET CHANNELS ─────────────────────────────────────────────────

const MAIN_CHANNELS: NURYouTubeChannel[] = [
  {
    id: "nur-global",
    handle: "@NURFinance",
    type: "main",
    name: "NUR Finance Global",
    language: "EN",
    region: "US",
    hostIds: ["umay-nur", "victoria-ashworth"],
    description: "Global macro, cross-market analysis, and NUR Trading Desk sessions in English.",
    contentTypes: ["trading-desk", "market-open", "market-close", "breaking-news", "shorts", "deep-dive"],
    postingSchedule: { tradingDeskWave: "07:00", shortsCutoffMinutes: 30 },
    crossPromoPartners: ["nur-usa", "nur-turkey", "nur-deutsch"],
  },
  {
    id: "nur-usa",
    handle: "@NURWallStreet",
    type: "main",
    name: "NUR Wall Street",
    language: "EN",
    region: "US",
    hostIds: ["serena-blake", "maya-rivera"],
    description: "US equities, Nasdaq, S&P 500, Fed policy, tech & crypto markets.",
    contentTypes: ["trading-desk", "market-open", "market-close", "breaking-news", "shorts"],
    postingSchedule: { tradingDeskWave: "07:00", shortsCutoffMinutes: 30 },
    crossPromoPartners: ["nur-global", "nur-deutsch"],
  },
  {
    id: "nur-turkey",
    handle: "@NURBorsa",
    type: "main",
    name: "NUR Borsa Türkiye",
    language: "TR",
    region: "TR",
    hostIds: ["defne-aras", "umay-nur"],
    description: "BIST 100, TCMB, döviz, Türkiye ekonomisi ve Avrasya makro analizi.",
    contentTypes: ["trading-desk", "market-open", "market-close", "breaking-news", "shorts", "deep-dive"],
    postingSchedule: { tradingDeskWave: "07:00", shortsCutoffMinutes: 30 },
    crossPromoPartners: ["nur-global", "nur-arabic"],
  },
  {
    id: "nur-arabic",
    handle: "@NURMarkets_AR",
    type: "main",
    name: "أسواق NUR",
    language: "AR",
    region: "MENA",
    hostIds: ["nadia-haddad", "rania-al-sayed"],
    description: "أسواق الخليج، النفط والطاقة، الصكوك والتمويل الإسلامي، تداول والأسواق العربية.",
    contentTypes: ["trading-desk", "market-open", "market-close", "breaking-news", "shorts"],
    postingSchedule: { tradingDeskWave: "07:00", shortsCutoffMinutes: 30 },
    crossPromoPartners: ["nur-global", "nur-turkey", "nur-india"],
  },
  {
    id: "nur-deutsch",
    handle: "@NURFinanz",
    type: "main",
    name: "NUR Finanz Deutschland",
    language: "DE",
    region: "DE",
    hostIds: ["katharina-vogt"],
    description: "DAX, EZB-Politik, Bundesanleihen, europäische Märkte und Fixed Income.",
    contentTypes: ["trading-desk", "market-open", "market-close", "breaking-news", "shorts"],
    postingSchedule: { tradingDeskWave: "07:00", shortsCutoffMinutes: 30 },
    crossPromoPartners: ["nur-global", "nur-france"],
  },
  {
    id: "nur-france",
    handle: "@NURMarchés",
    type: "main",
    name: "NUR Marchés France",
    language: "EN",
    region: "DE",
    hostIds: ["eloise-dupont"],
    description: "CAC 40, secteur luxe, politique monétaire BCE, marchés francophones.",
    contentTypes: ["trading-desk", "market-open", "market-close", "shorts"],
    postingSchedule: { tradingDeskWave: "07:00", shortsCutoffMinutes: 30 },
    crossPromoPartners: ["nur-deutsch", "nur-africa"],
  },
  {
    id: "nur-japan",
    handle: "@NUR日経",
    type: "main",
    name: "NUR 日経マーケット",
    language: "JA",
    region: "JP",
    hostIds: ["misaki-tanaka"],
    description: "日経225、日銀政策、半導体セクター、アジア市場分析。",
    contentTypes: ["trading-desk", "market-open", "market-close", "breaking-news", "shorts"],
    postingSchedule: { tradingDeskWave: "07:00", shortsCutoffMinutes: 30 },
    crossPromoPartners: ["nur-china", "nur-korea"],
  },
  {
    id: "nur-china",
    handle: "@NUR中国市场",
    type: "main",
    name: "NUR 中国市场",
    language: "ZH",
    region: "CN",
    hostIds: ["mingyu-li"],
    description: "A股、港股、人民币、中国宏观经济与跨境资本流动。",
    contentTypes: ["trading-desk", "market-open", "market-close", "breaking-news", "shorts"],
    postingSchedule: { tradingDeskWave: "07:00", shortsCutoffMinutes: 30 },
    crossPromoPartners: ["nur-japan", "nur-korea"],
  },
  {
    id: "nur-india",
    handle: "@NURIndiaMarkets",
    type: "main",
    name: "NUR India Markets",
    language: "HI",
    region: "IN",
    hostIds: ["ananya-sharma"],
    description: "Nifty 50, RBI policy, South Asia tech flows, Indian economic reform.",
    contentTypes: ["trading-desk", "market-open", "market-close", "breaking-news", "shorts"],
    postingSchedule: { tradingDeskWave: "07:00", shortsCutoffMinutes: 30 },
    crossPromoPartners: ["nur-global", "nur-arabic"],
  },
  {
    id: "nur-korea",
    handle: "@NUR코스피",
    type: "main",
    name: "NUR 코스피 마켓",
    language: "EN",
    region: "JP",
    hostIds: [],
    description: "KOSPI, semiconductor industry, Samsung-TSMC, Korea-Japan tech flows.",
    contentTypes: ["market-open", "market-close", "shorts"],
    postingSchedule: { tradingDeskWave: "07:00", shortsCutoffMinutes: 30 },
    crossPromoPartners: ["nur-japan", "nur-china"],
  },
  {
    id: "nur-brazil",
    handle: "@NURBrasil",
    type: "main",
    name: "NUR Brasil Mercados",
    language: "ES",
    region: "LATAM",
    hostIds: ["lucia-fernandez"],
    description: "Bovespa, Selic, commodities, mercados latino-americanos.",
    contentTypes: ["market-open", "market-close", "shorts"],
    postingSchedule: { tradingDeskWave: "07:00", shortsCutoffMinutes: 30 },
    crossPromoPartners: ["nur-latam", "nur-usa"],
  },
  {
    id: "nur-latam",
    handle: "@NURLatAm",
    type: "main",
    name: "NUR LatAm Markets",
    language: "ES",
    region: "LATAM",
    hostIds: ["lucia-fernandez"],
    description: "IBEX 35, LatAm integration, commodities cycles, Spanish-speaking markets.",
    contentTypes: ["trading-desk", "market-open", "market-close", "shorts"],
    postingSchedule: { tradingDeskWave: "07:00", shortsCutoffMinutes: 30 },
    crossPromoPartners: ["nur-brazil", "nur-usa"],
  },
  {
    id: "nur-africa",
    handle: "@NURAfrica",
    type: "main",
    name: "NUR Africa Markets",
    language: "EN",
    region: "US",
    hostIds: [],
    description: "AfCFTA, African fintech, resource economics, pan-African development.",
    contentTypes: ["market-open", "deep-dive", "shorts"],
    postingSchedule: { tradingDeskWave: "07:00", shortsCutoffMinutes: 30 },
    crossPromoPartners: ["nur-france", "nur-global"],
  },
  {
    id: "nur-russia",
    handle: "@NURРынки",
    type: "main",
    name: "NUR Рынки СНГ",
    language: "EN",
    region: "US",
    hostIds: [],
    description: "CIS energy markets, rare earth metals, Central Asia economics.",
    contentTypes: ["deep-dive", "shorts"],
    postingSchedule: { tradingDeskWave: "07:00", shortsCutoffMinutes: 30 },
    crossPromoPartners: ["nur-turkey", "nur-global"],
  },
  {
    id: "nur-sea",
    handle: "@NURSEA",
    type: "main",
    name: "NUR Southeast Asia",
    language: "EN",
    region: "US",
    hostIds: [],
    description: "ASEAN integration, supply chain economics, digital economy.",
    contentTypes: ["deep-dive", "shorts"],
    postingSchedule: { tradingDeskWave: "07:00", shortsCutoffMinutes: 30 },
    crossPromoPartners: ["nur-china", "nur-india"],
  },
];

// ── 13 INDIVIDUAL ANCHOR CHANNELS ───────────────────────────────────────────

interface IndividualSpec {
  anchorId: string;
  handle: string;
  name: string;
  language: MediaLanguageCode;
  region: MarketRegionCode;
  description: string;
}

const INDIVIDUAL_SPECS: IndividualSpec[] = [
  { anchorId: "umay-nur", handle: "@NURUmayNur", name: "Umay Nur | NUR Finance", language: "TR", region: "TR", description: "Chief Anchor & Global Face. EM, FX stratejisi, küresel makro analiz." },
  { anchorId: "victoria-ashworth", handle: "@NURVictoria", name: "Victoria Ashworth | NUR Finance", language: "EN", region: "US", description: "Global macro strategy, central banks, G7 policy analysis." },
  { anchorId: "nadia-haddad", handle: "@NURNadia", name: "Nadia Haddad | NUR Finance", language: "AR", region: "MENA", description: "Energy & commodities, Gulf markets, OPEC+ strategy." },
  { anchorId: "maya-rivera", handle: "@NURMaya", name: "Maya Rivera | NUR Finance", language: "EN", region: "US", description: "Tech, semiconductors, digital assets, quant analysis." },
  { anchorId: "katharina-vogt", handle: "@NURKatharina", name: "Katharina Vogt | NUR Finance", language: "DE", region: "DE", description: "European fixed income, EZB, Bundesbank, Anleihenmarkt." },
  { anchorId: "defne-aras", handle: "@NURDefne", name: "Defne Aras | NUR Finance", language: "TR", region: "TR", description: "BIST 100, Türkiye makro, Avrasya piyasaları." },
  { anchorId: "serena-blake", handle: "@NURSerena", name: "Serena Blake | NUR Finance", language: "EN", region: "US", description: "US equities, Wall Street, power desk analysis." },
  { anchorId: "eloise-dupont", handle: "@NUREloïse", name: "Éloïse Dupont | NUR Finance", language: "EN", region: "DE", description: "CAC 40, luxury sector, French & European markets." },
  { anchorId: "misaki-tanaka", handle: "@NURMisaki", name: "Misaki Tanaka | NUR Finance", language: "JA", region: "JP", description: "日経225、日銀政策、半導体セクター分析。" },
  { anchorId: "mingyu-li", handle: "@NURMingyu", name: "Mingyu Li | NUR Finance", language: "ZH", region: "CN", description: "A股港股、人民币、中国宏观与跨境资本。" },
  { anchorId: "ananya-sharma", handle: "@NURAnanya", name: "Ananya Sharma | NUR Finance", language: "HI", region: "IN", description: "Nifty 50, RBI policy, South Asia tech flows." },
  { anchorId: "lucia-fernandez", handle: "@NURLucia", name: "Lucia Fernandez | NUR Finance", language: "ES", region: "LATAM", description: "IBEX 35, LatAm commodities, Iberian markets." },
  { anchorId: "rania-al-sayed", handle: "@NURRania", name: "Rania Al-Sayed | NUR Finance", language: "AR", region: "MENA", description: "Gulf capital flows, Tadawul, GCC sovereign wealth." },
];

const INDIVIDUAL_CHANNELS: NURYouTubeChannel[] = INDIVIDUAL_SPECS.map((spec) => ({
  id: `ind-${spec.anchorId}`,
  handle: spec.handle,
  type: "individual" as const,
  name: spec.name,
  language: spec.language,
  region: spec.region,
  hostIds: [spec.anchorId],
  description: spec.description,
  contentTypes: ["individual-take", "shorts", "deep-dive"] as ChannelContentType[],
  postingSchedule: { tradingDeskWave: "07:15" as const, shortsCutoffMinutes: 15 },
  crossPromoPartners: ["nur-global"],
}));

// ── COMBINED REGISTRY ────────────────────────────────────────────────────────

const ALL_CHANNELS: NURYouTubeChannel[] = [...MAIN_CHANNELS, ...INDIVIDUAL_CHANNELS];

export function getAllChannels(): NURYouTubeChannel[] {
  return ALL_CHANNELS;
}

export function getChannelsByLanguage(lang: MediaLanguageCode): NURYouTubeChannel[] {
  return ALL_CHANNELS.filter((ch) => ch.language === lang);
}

export function getChannelsByWave(wave: string): NURYouTubeChannel[] {
  return ALL_CHANNELS.filter((ch) => ch.postingSchedule.tradingDeskWave === wave);
}

export function getIndividualChannel(anchorId: string): NURYouTubeChannel | undefined {
  return INDIVIDUAL_CHANNELS.find((ch) => ch.hostIds.includes(anchorId));
}

export function getMainChannels(): NURYouTubeChannel[] {
  return MAIN_CHANNELS;
}

export { MAIN_CHANNELS, INDIVIDUAL_CHANNELS };
