/**
 * NUR FINANCE — GLOBAL MULTI-REGION SOVEREIGN DESKS ARCHITECTURE
 *
 * Implements Phase 9 of Master Bible v5.0:
 * Provides Dual-Focus (Global Macro + Native Sovereign Market) layers
 * across 7 major linguistic & economic jurisdictions:
 *
 *  1. 🇬🇧/🇺🇸 EN — Global Core & North America (Fed / SEC / NYSE / US 10Y)
 *  2. 🇩🇪 DE — DACH & European Union (Bundesbank / ECB / BaFin / DAX / Bunds)
 *  3. 🇯🇵 JA — Japan & East Asia (BOJ / JFSA / Nikkei 225 / JGB 10Y)
 *  4. 🇨🇳 ZH — China & Greater China (PBOC / CSRC / CSI 300 / HKEX)
 *  5. 🇦🇪/🇸🇦 AR — GCC & Middle East (CBUAE / SAMA / Tadawul / DFM / Sukuk)
 *  6. 🇪🇸/🇲🇽 ES — Iberia & Latin America (CNMV / IBEX 35 / Banxico / BMV)
 *  7. 🇹🇷 TR — Türkiye & BIST (TCMB EVDS / SPK KAP / BIST 100 / TEFAS)
 *
 * Geo-Pricing Compliance (Reg. (EU) 2018/302):
 * Linguistic market desks (`RegionId`) are decoupled from Stripe billing zones
 * (`PricingZoneId`) via `resolvePricingZone()` so EU/EEA states share uniform EUR
 * pricing while non-EU jurisdictions (CH, LatAm, GCC, non-GCC MENA, IN) route cleanly.
 */

import type { PricingZoneId } from "@/lib/config/tierCatalog";

export type RegionId = "en" | "de" | "ja" | "zh" | "ar" | "es" | "tr";

export interface BenchmarkIndex {
  symbol: string;
  name: string;
  value: number;
  change24hPct: number;
}

export interface SovereignAsset {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  currency: string;
  changePct: number;
}

export interface RegionalDisclosure {
  id: string;
  publishDate: string;
  companyCode: string;
  companyTitle: string;
  disclosureType: "MATERIAL_EVENT" | "FINANCIAL_REPORT" | "REGULATORY_FILING" | "DIVIDEND";
  title: string;
  summary: string;
}

export interface RegionalDeskConfig {
  id: RegionId;
  name: string;
  nativeName: string;
  language: string;
  flag: string;
  jurisdiction: string;
  centralBank: {
    name: string;
    acronym: string;
    policyRatePct: number;
    inflationRatePct: number;
    policyStance: "HAWKISH" | "NEUTRAL" | "DOVISH";
  };
  sovereign10YYieldPct: number;
  currencyPair: {
    symbol: string;
    rateAgainstUsd: number;
    description: string;
  };
  benchmarkIndices: BenchmarkIndex[];
  regulatoryBody: {
    name: string;
    disclosureFeedName: string;
    portalUrl: string;
  };
  topSovereignAssets: SovereignAsset[];
  recentDisclosures: RegionalDisclosure[];
}

export const REGIONAL_DESKS: Record<RegionId, RegionalDeskConfig> = {
  en: {
    id: "en",
    name: "Global & North America",
    nativeName: "Global / North America",
    language: "English",
    flag: "🌐",
    jurisdiction: "United States & Global",
    centralBank: {
      name: "Federal Reserve System",
      acronym: "Fed",
      policyRatePct: 4.50,
      inflationRatePct: 2.40,
      policyStance: "NEUTRAL",
    },
    sovereign10YYieldPct: 4.38,
    currencyPair: {
      symbol: "DXY",
      rateAgainstUsd: 104.2,
      description: "US Dollar Index",
    },
    benchmarkIndices: [
      { symbol: "SPX", name: "S&P 500", value: 5890.4, change24hPct: 0.65 },
      { symbol: "NDX", name: "Nasdaq 100", value: 20620.1, change24hPct: 0.92 },
      { symbol: "DJI", name: "Dow Jones Industrial", value: 43450.8, change24hPct: 0.22 },
      { symbol: "UK100", name: "FTSE 100 (London)", value: 8320.5, change24hPct: 0.41 },
    ],
    regulatoryBody: {
      name: "U.S. Securities and Exchange Commission",
      disclosureFeedName: "SEC EDGAR Direct (10-K, 10-Q, 8-K)",
      portalUrl: "https://www.sec.gov/edgar",
    },
    topSovereignAssets: [
      { symbol: "NVDA", name: "NVIDIA Corp", sector: "Semiconductors", price: 122.35, currency: "USD", changePct: 2.4 },
      { symbol: "AAPL", name: "Apple Inc", sector: "Consumer Tech", price: 226.8, currency: "USD", changePct: 0.8 },
      { symbol: "MSFT", name: "Microsoft Corp", sector: "Cloud & AI", price: 448.6, currency: "USD", changePct: 1.1 },
      { symbol: "AZN.L", name: "AstraZeneca PLC", sector: "Healthcare", price: 118.4, currency: "GBP", changePct: -0.4 },
    ],
    recentDisclosures: [
      {
        id: "sec-8k-nvda",
        publishDate: new Date(Date.now() - 25 * 60000).toISOString(),
        companyCode: "NVDA",
        companyTitle: "NVIDIA Corporation",
        disclosureType: "MATERIAL_EVENT",
        title: "Form 8-K: Blackwell Ultra GPU Architecture Production Expansion",
        summary: "Notice of significant capacity expansion across TSMC 3nm packaging fabs for FY2027 enterprise delivery.",
      },
      {
        id: "sec-10q-aapl",
        publishDate: new Date(Date.now() - 90 * 60000).toISOString(),
        companyCode: "AAPL",
        companyTitle: "Apple Inc.",
        disclosureType: "FINANCIAL_REPORT",
        title: "Form 10-Q: Quarterly Report pursuant to Section 13",
        summary: "Services revenue hits $25.2B all-time high with gross margin expansion to 46.2%.",
      },
    ],
  },

  de: {
    id: "de",
    name: "DACH & European Union",
    nativeName: "DACH / Europäische Union",
    language: "Deutsch",
    flag: "🇩🇪",
    jurisdiction: "Germany / European Union",
    centralBank: {
      name: "European Central Bank & Deutsche Bundesbank",
      acronym: "ECB / Buba",
      policyRatePct: 3.25,
      inflationRatePct: 2.10,
      policyStance: "DOVISH",
    },
    sovereign10YYieldPct: 2.32,
    currencyPair: {
      symbol: "EUR/USD",
      rateAgainstUsd: 1.085,
      description: "Euro / US Dollar",
    },
    benchmarkIndices: [
      { symbol: "DAX", name: "DAX 40 (Frankfurt)", value: 19480.2, change24hPct: 0.54 },
      { symbol: "SX5E", name: "Euro Stoxx 50", value: 4980.6, change24hPct: 0.42 },
      { symbol: "MDAX", name: "MDAX Mid-Cap", value: 26850.0, change24hPct: 0.18 },
      { symbol: "SMI", name: "Swiss Market Index", value: 12150.3, change24hPct: 0.31 },
    ],
    regulatoryBody: {
      name: "Bundesanstalt für Finanzdienstleistungsaufsicht (BaFin)",
      disclosureFeedName: "DGAP / EQS Ad-hoc Mitteilungen",
      portalUrl: "https://www.bafin.de",
    },
    topSovereignAssets: [
      { symbol: "SAP.DE", name: "SAP SE", sector: "Enterprise Cloud", price: 215.4, currency: "EUR", changePct: 1.6 },
      { symbol: "SIE.DE", name: "Siemens AG", sector: "Industrial Automation", price: 182.9, currency: "EUR", changePct: 0.7 },
      { symbol: "ALV.DE", name: "Allianz SE", sector: "Insurance & Asset Mgmt", price: 294.0, currency: "EUR", changePct: 0.3 },
      { symbol: "ASML.AS", name: "ASML Holding NV", sector: "Lithography Tech", price: 742.0, currency: "EUR", changePct: 2.8 },
    ],
    recentDisclosures: [
      {
        id: "dgap-sap-01",
        publishDate: new Date(Date.now() - 40 * 60000).toISOString(),
        companyCode: "SAP",
        companyTitle: "SAP SE",
        disclosureType: "MATERIAL_EVENT",
        title: "Ad-hoc: Cloud-Auftragsbestand steigt um 28% im Q3 2026",
        summary: "Beschleunigte Migration von Großkunden auf S/4HANA Cloud treibt das bereinigte Betriebsergebnis um 14%.",
      },
      {
        id: "dgap-sie-02",
        publishDate: new Date(Date.now() - 110 * 60000).toISOString(),
        companyCode: "SIE",
        companyTitle: "Siemens AG",
        disclosureType: "MATERIAL_EVENT",
        title: "Digital Industries investiert 1,2 Mrd. € in KI-gestützte Robotik-Produktion",
        summary: "Ausbau des Werkes Erlangen zur globalen Leitfabrik für autonome Fertigungssysteme.",
      },
    ],
  },

  ja: {
    id: "ja",
    name: "Japan & East Asia",
    nativeName: "日本・東アジア市場",
    language: "日本語",
    flag: "🇯🇵",
    jurisdiction: "Japan",
    centralBank: {
      name: "Bank of Japan",
      acronym: "BOJ",
      policyRatePct: 0.25,
      inflationRatePct: 2.50,
      policyStance: "HAWKISH",
    },
    sovereign10YYieldPct: 0.98,
    currencyPair: {
      symbol: "USD/JPY",
      rateAgainstUsd: 151.85,
      description: "US Dollar / Japanese Yen",
    },
    benchmarkIndices: [
      { symbol: "N225", name: "日経平均株価 (Nikkei 225)", value: 39680.5, change24hPct: 0.88 },
      { symbol: "TPX", name: "東証株価指数 (TOPIX)", value: 2740.2, change24hPct: 0.62 },
      { symbol: "MTH", name: "東証グロース250", value: 654.1, change24hPct: 1.15 },
    ],
    regulatoryBody: {
      name: "金融庁 (JFSA) & 東京証券取引所",
      disclosureFeedName: "TDnet (適時開示情報閲覧サービス)",
      portalUrl: "https://www.release.tdnet.info",
    },
    topSovereignAssets: [
      { symbol: "7203.T", name: "トヨタ自動車 (Toyota)", sector: "Automotive / EV", price: 2980, currency: "JPY", changePct: 1.2 },
      { symbol: "6758.T", name: "ソニーグループ (Sony)", sector: "Entertainment & Sensors", price: 13850, currency: "JPY", changePct: 0.9 },
      { symbol: "8035.T", name: "東京エレクトロン (TEL)", sector: "Semiconductor Equipment", price: 26400, currency: "JPY", changePct: 2.1 },
      { symbol: "9984.T", name: "ソフトバンクグループ (SoftBank)", sector: "Tech Investment / Arm", price: 9240, currency: "JPY", changePct: 3.4 },
    ],
    recentDisclosures: [
      {
        id: "tdnet-7203-01",
        publishDate: new Date(Date.now() - 30 * 60000).toISOString(),
        companyCode: "7203",
        companyTitle: "トヨタ自動車株式会社",
        disclosureType: "MATERIAL_EVENT",
        title: "適時開示: 次世代全固体電池パイロットラインの稼働開始に関するお知らせ",
        summary: "2027年市販EV向け全固体電池の量産実証ラインを愛知県内工場にて正式稼働。",
      },
      {
        id: "tdnet-8035-02",
        publishDate: new Date(Date.now() - 140 * 60000).toISOString(),
        companyCode: "8035",
        companyTitle: "東京エレクトロン株式会社",
        disclosureType: "FINANCIAL_REPORT",
        title: "第2四半期決算短信（連結）— 営業利益前年同期比32％増",
        summary: "先端ロジックおよびHBM向け極微細エッチング装置の需要急増により業績予想を上方修正。",
      },
    ],
  },

  zh: {
    id: "zh",
    name: "China & Greater China",
    nativeName: "大中华区与香港市场",
    language: "中文 (简体)",
    flag: "🇨🇳",
    jurisdiction: "Mainland China & Hong Kong SAR",
    centralBank: {
      name: "People's Bank of China",
      acronym: "PBOC",
      policyRatePct: 3.10,
      inflationRatePct: 0.40,
      policyStance: "DOVISH",
    },
    sovereign10YYieldPct: 2.12,
    currencyPair: {
      symbol: "USD/CNY",
      rateAgainstUsd: 7.21,
      description: "US Dollar / Chinese Yuan",
    },
    benchmarkIndices: [
      { symbol: "CSI300", name: "沪深300指数 (CSI 300)", value: 3980.4, change24hPct: 1.45 },
      { symbol: "SSEC", name: "上证综合指数 (Shanghai)", value: 3380.2, change24hPct: 1.12 },
      { symbol: "HSI", name: "恒生指数 (Hang Seng HK)", value: 20560.8, change24hPct: 1.85 },
      { symbol: "CHINEXT", name: "创业板指 (ChiNext)", value: 2240.1, change24hPct: 2.30 },
    ],
    regulatoryBody: {
      name: "中国证券监督管理委员会 (CSRC) & 港交所",
      disclosureFeedName: "巨潮资讯网 (CNINFO) & HKEXnews",
      portalUrl: "http://www.cninfo.com.cn",
    },
    topSovereignAssets: [
      { symbol: "0700.HK", name: "腾讯控股 (Tencent)", sector: "Internet & Gaming", price: 422.0, currency: "HKD", changePct: 2.2 },
      { symbol: "9988.HK", name: "阿里巴巴 (Alibaba)", sector: "E-Commerce & Cloud", price: 98.5, currency: "HKD", changePct: 1.7 },
      { symbol: "600519.SS", name: "贵州茅台 (Kweichow Moutai)", sector: "Consumer Staples", price: 1540.0, currency: "CNY", changePct: 0.6 },
      { symbol: "300750.SZ", name: "宁德时代 (CATL)", sector: "New Energy & Batteries", price: 265.0, currency: "CNY", changePct: 3.8 },
    ],
    recentDisclosures: [
      {
        id: "cninfo-300750",
        publishDate: new Date(Date.now() - 50 * 60000).toISOString(),
        companyCode: "300750",
        companyTitle: "宁德时代新能源科技股份有限公司",
        disclosureType: "MATERIAL_EVENT",
        title: "重大合同公告：获得欧洲顶级汽车制造商超大规模动力电池定点",
        summary: "锁定未来五年累计超过120GWh磷酸铁锂及三元锂电池系统供货协议。",
      },
      {
        id: "hkex-0700",
        publishDate: new Date(Date.now() - 100 * 60000).toISOString(),
        companyCode: "0700",
        companyTitle: "腾讯控股有限公司",
        disclosureType: "REGULATORY_FILING",
        title: "翌日披露报表：在香港联合交易所回购股份总额达10亿港元",
        summary: "按计划持续执行常态化股份回购机制以注销提升每股收益收益率。",
      },
    ],
  },

  ar: {
    id: "ar",
    name: "GCC & Middle East",
    nativeName: "سوق دول مجلس التعاون الخليجي والشرق الأوسط",
    language: "العربية",
    flag: "🇦🇪",
    jurisdiction: "United Arab Emirates & Saudi Arabia",
    centralBank: {
      name: "Saudi Central Bank & Central Bank of UAE",
      acronym: "SAMA / CBUAE",
      policyRatePct: 5.00,
      inflationRatePct: 1.70,
      policyStance: "NEUTRAL",
    },
    sovereign10YYieldPct: 4.65,
    currencyPair: {
      symbol: "USD/AED",
      rateAgainstUsd: 3.6725,
      description: "US Dollar / UAE Dirham (Pegged)",
    },
    benchmarkIndices: [
      { symbol: "TASI", name: "مؤشر تاسي السعودي (Tadawul)", value: 12180.4, change24hPct: 0.45 },
      { symbol: "DFMGI", name: "سوق دبي المالي (DFM)", value: 4620.2, change24hPct: 0.38 },
      { symbol: "FTFADGI", name: "سوق أبوظبي المالي (ADX)", value: 9450.8, change24hPct: 0.15 },
      { symbol: "QE", name: "بورصة قطر (Qatar Index)", value: 10480.1, change24hPct: 0.28 },
    ],
    regulatoryBody: {
      name: "هيئة السوق المالية السعودية (CMA) وهيئة الأوراق والسلع (SCA)",
      disclosureFeedName: "تداول السعودية (Tadawul Disclosures)",
      portalUrl: "https://www.tadawul.com.sa",
    },
    topSovereignAssets: [
      { symbol: "2222.SR", name: "أرامكو السعودية (Aramco)", sector: "Integrated Energy", price: 27.8, currency: "SAR", changePct: 0.4 },
      { symbol: "1120.SR", name: "مصرف الراجحي (Al Rajhi)", sector: "Islamic Banking", price: 88.5, currency: "SAR", changePct: 0.9 },
      { symbol: "EMAAR.DFM", name: "إعمار العقارية (Emaar)", sector: "Real Estate & Mega Projects", price: 8.95, currency: "AED", changePct: 1.4 },
      { symbol: "IHC.ADX", name: "الشركة العالمية القابضة (IHC)", sector: "Sovereign Conglomerate", price: 402.0, currency: "AED", changePct: 0.1 },
    ],
    recentDisclosures: [
      {
        id: "tada-2222-01",
        publishDate: new Date(Date.now() - 35 * 60000).toISOString(),
        companyCode: "2222",
        companyTitle: "شركة الزيت العربية السعودية (أرامكو)",
        disclosureType: "DIVIDEND",
        title: "توزيع أرباح أساسية ومرتبطة بالأداء بقيمة 31.05 مليار دولار أمريكي",
        summary: "تأكيد التوزيعات النقدية للمساهمين عن الربع الثالث للعام المالي 2026.",
      },
      {
        id: "dfm-emaar-02",
        publishDate: new Date(Date.now() - 120 * 60000).toISOString(),
        companyCode: "EMAAR",
        companyTitle: "إعمار العقارية ش.م.ع",
        disclosureType: "MATERIAL_EVENT",
        title: "إطلاق مشروع الواجهة المائية الجديدة في دبي باستثمارات 20 مليار درهم",
        summary: "توسيع المحفظة التطويرية لتشمل 12,000 وحدة سكنية فاخرة ومرافق تجارية ومرفأ لليخوت.",
      },
    ],
  },

  es: {
    id: "es",
    name: "Iberia & Latin America",
    nativeName: "Iberia y Mercados de Latinoamérica",
    language: "Español",
    flag: "🇪🇸",
    jurisdiction: "Spain & Latin America (Mexico, Brazil)",
    centralBank: {
      name: "Banco de España & Banco de México",
      acronym: "BdE / Banxico",
      policyRatePct: 10.25,
      inflationRatePct: 4.50,
      policyStance: "NEUTRAL",
    },
    sovereign10YYieldPct: 3.15,
    currencyPair: {
      symbol: "USD/MXN",
      rateAgainstUsd: 19.85,
      description: "US Dollar / Mexican Peso",
    },
    benchmarkIndices: [
      { symbol: "IBEX", name: "IBEX 35 (Madrid)", value: 11840.0, change24hPct: 0.72 },
      { symbol: "MXX", name: "S&P/BMV IPC (México)", value: 52400.5, change24hPct: 0.48 },
      { symbol: "BVSP", name: "Ibovespa (Brasil)", value: 131200.0, change24hPct: 0.65 },
    ],
    regulatoryBody: {
      name: "Comisión Nacional del Mercado de Valores (CNMV)",
      disclosureFeedName: "Información Privilegiada y Otra Información Relevante",
      portalUrl: "https://www.cnmv.es",
    },
    topSovereignAssets: [
      { symbol: "SAN.MC", name: "Banco Santander SA", sector: "Global Banking", price: 4.62, currency: "EUR", changePct: 1.1 },
      { symbol: "ITX.MC", name: "Inditex SA (Zara)", sector: "Global Fashion Retail", price: 51.4, currency: "EUR", changePct: 0.8 },
      { symbol: "IBE.MC", name: "Iberdrola SA", sector: "Renewable Energy & Grids", price: 13.9, currency: "EUR", changePct: 0.4 },
      { symbol: "AMXL.MX", name: "América Móvil SAB", sector: "Telecom & Fiber", price: 16.2, currency: "MXN", changePct: 0.5 },
    ],
    recentDisclosures: [
      {
        id: "cnmv-san-01",
        publishDate: new Date(Date.now() - 45 * 60000).toISOString(),
        companyCode: "SAN",
        companyTitle: "Banco Santander S.A.",
        disclosureType: "MATERIAL_EVENT",
        title: "Hecho Relevante: Programa de recompra de acciones propias por 1.525 M€",
        summary: "Aprobación del segundo tramo de remuneración al accionista con cargo a los resultados de 2026.",
      },
      {
        id: "cnmv-ibe-02",
        publishDate: new Date(Date.now() - 130 * 60000).toISOString(),
        companyCode: "IBE",
        companyTitle: "Iberdrola S.A.",
        disclosureType: "MATERIAL_EVENT",
        title: "Iberdrola conecta el mayor parque eólico marino del Mar del Norte (1.400 MW)",
        summary: "Puesta en marcha comercial dentro del plazo y presupuesto establecido, asegurando contratos PPA a 15 años.",
      },
    ],
  },

  tr: {
    id: "tr",
    name: "Türkiye & Borsa İstanbul",
    nativeName: "Türkiye / Borsa İstanbul Masası",
    language: "Türkçe",
    flag: "🇹🇷",
    jurisdiction: "Türkiye",
    centralBank: {
      name: "Türkiye Cumhuriyet Merkez Bankası",
      acronym: "TCMB",
      policyRatePct: 50.00,
      inflationRatePct: 48.58,
      policyStance: "HAWKISH",
    },
    sovereign10YYieldPct: 28.4,
    currencyPair: {
      symbol: "USD/TRY",
      rateAgainstUsd: 38.45,
      description: "ABD Doları / Türk Lirası",
    },
    benchmarkIndices: [
      { symbol: "XU100", name: "BIST 100", value: 9240.5, change24hPct: 0.82 },
      { symbol: "XU030", name: "BIST 30", value: 10180.2, change24hPct: 0.95 },
      { symbol: "XBANK", name: "BIST Bankacılık", value: 13240.0, change24hPct: 1.45 },
      { symbol: "XUSIN", name: "BIST Sınai", value: 12850.3, change24hPct: 0.52 },
    ],
    regulatoryBody: {
      name: "Sermaye Piyasası Kurulu (SPK) & Borsa İstanbul",
      disclosureFeedName: "Kamuyu Aydınlatma Platformu (KAP)",
      portalUrl: "https://www.kap.org.tr",
    },
    topSovereignAssets: [
      { symbol: "THYAO", name: "Türk Hava Yolları", sector: "Havacılık / Lojistik", price: 298.5, currency: "TRY", changePct: 1.8 },
      { symbol: "ASELS", name: "Aselsan Elektronik", sector: "Savunma & Radar", price: 62.4, currency: "TRY", changePct: 2.1 },
      { symbol: "GARAN", name: "Garanti BBVA", sector: "Bankacılık", price: 114.8, currency: "TRY", changePct: 1.4 },
      { symbol: "TUPRS", name: "Tüpraş Rafineri", sector: "Petrol & Enerji", price: 148.0, currency: "TRY", changePct: 0.6 },
    ],
    recentDisclosures: [
      {
        id: "kap-thyao-01",
        publishDate: new Date(Date.now() - 20 * 60000).toISOString(),
        companyCode: "THYAO",
        companyTitle: "Türk Hava Yolları A.O.",
        disclosureType: "MATERIAL_EVENT",
        title: "Ekim 2026 Yolcu ve Kargo Trafik Sonuçları",
        summary: "Ekim ayında taşınan yolcu sayısı %8.4 artışla 7.8 milyona ulaştı; yolcu doluluk oranı %84.2 olarak gerçekleşti.",
      },
      {
        id: "kap-asels-02",
        publishDate: new Date(Date.now() - 85 * 60000).toISOString(),
        companyCode: "ASELS",
        companyTitle: "Aselsan Elektronik San. ve Tic. A.Ş.",
        disclosureType: "MATERIAL_EVENT",
        title: "Yeni Sözleşme: 145 Milyon USD Tutarında Radar ve Elektro-Optik Tedariği",
        summary: "Savunma Sanayii Başkanlığı ile yeni nesil radar ve elektro-optik sistemleri sözleşmesi imzalandı.",
      },
    ],
  },
};

/**
 * Returns configuration and asset universe for a specific sovereign market desk.
 */
export function getRegionalDesk(regionId: RegionId): RegionalDeskConfig {
  return REGIONAL_DESKS[regionId] || REGIONAL_DESKS.en;
}

/**
 * Lists all 7 available sovereign regional desks.
 */
export function listAvailableRegionalDesks(): Array<{
  id: RegionId;
  name: string;
  nativeName: string;
  language: string;
  flag: string;
  jurisdiction: string;
}> {
  return Object.values(REGIONAL_DESKS).map((d) => ({
    id: d.id,
    name: d.name,
    nativeName: d.nativeName,
    language: d.language,
    flag: d.flag,
    jurisdiction: d.jurisdiction,
  }));
}

/**
 * Detects appropriate linguistic regional market desk from browser locale, header, or user setting.
 * Defaults to "en" (Global Core) when undetermined.
 * Note: For Stripe billing & EU Geo-Blocking Reg. (EU) 2018/302 pricing zones, use `resolvePricingZone()`.
 */
export function detectUserRegion(localeStr?: string): RegionId {
  if (!localeStr) return "en";
  const normalized = localeStr.toLowerCase().trim();

  if (normalized.startsWith("de") || normalized.includes("-de") || normalized.includes("-at") || normalized.includes("-ch")) {
    return "de";
  }
  if (normalized.startsWith("ja") || normalized.includes("-jp")) {
    return "ja";
  }
  if (normalized.startsWith("zh") || normalized.includes("-cn") || normalized.includes("-hk") || normalized.includes("-tw")) {
    return "zh";
  }
  if (
    normalized.startsWith("ar") ||
    normalized.includes("-ae") ||
    normalized.includes("-sa") ||
    normalized.includes("-qa") ||
    normalized.includes("-kw") ||
    normalized.includes("-eg") ||
    normalized.includes("-ma")
  ) {
    return "ar";
  }
  if (normalized.startsWith("es") || normalized.includes("-es") || normalized.includes("-mx") || normalized.includes("-co") || normalized.includes("-ar")) {
    return "es";
  }
  if (normalized.startsWith("tr") || normalized.includes("-tr")) {
    return "tr";
  }

  return "en";
}

/**
 * India (IN / Hindi) desk alignment matching `src/lib/media/omnichannelCatalog.ts` (`region: "IN"`, `language: "HI"`).
 * Mapped to `zone5_mass_ppp` for localized PPP pricing without altering the 7 core `REGIONAL_DESKS` keys.
 */
export const INDIA_DESK_ALIGNMENT = {
  omnichannelRegion: "IN",
  languageCode: "HI",
  countryCode: "in",
  pricingZone: "zone5_mass_ppp" as PricingZoneId,
  localAssets: ["Nifty 50", "Sensex", "USD/INR", "RELIANCE"] as const,
  regulator: "SEBI",
} as const;

const EEA_EU_COUNTRIES = new Set([
  "at", "be", "bg", "hr", "cy", "cz", "dk", "ee", "fi", "fr",
  "de", "gr", "hu", "ie", "it", "lv", "lt", "lu", "mt", "nl",
  "pl", "pt", "ro", "sk", "si", "es", "se",
  // EEA EFTA states covered by Reg. (EU) 2018/302
  "no", "is", "li",
]);

const NON_EU_PREMIUM_COUNTRIES = new Set(["ch"]);

const SOVEREIGN_USD_COUNTRIES = new Set([
  // Gulf GCC (USD-pegged / Tier-1 sovereign)
  "ae", "sa", "qa", "kw", "bh", "om",
  // Developed non-EEA core
  "us", "usa", "gb", "uk", "ca", "au", "nz", "sg", "jp", "kr", "il", "hk", "tw",
]);

const EMERGING_TIER1_COUNTRIES = new Set([
  // Non-EU LatAm
  "mx", "br", "co", "ar", "cl", "pe", "uy", "ec", "pa", "cr", "do",
  // Türkiye & Mainland China
  "tr", "cn",
]);

const MASS_PPP_COUNTRIES = new Set([
  // India & South Asia (matches omnichannelCatalog.ts IN / HI)
  "in", "pk", "bd", "lk", "np",
  // Non-GCC MENA
  "eg", "ma", "tn", "dz", "jo", "lb", "iq",
  // Other mass PPP jurisdictions
  "id", "ph", "vn", "ng", "ke", "za",
]);

const VALID_PRICING_ZONES = new Set<PricingZoneId>([
  "zone1_sovereign_usd",
  "zone2_eea_eur",
  "zone3_non_eu_premium",
  "zone4_emerging_tier1",
  "zone5_mass_ppp",
]);

function mapCountryToPricingZone(country: string): PricingZoneId | null {
  if (EEA_EU_COUNTRIES.has(country)) return "zone2_eea_eur";
  if (NON_EU_PREMIUM_COUNTRIES.has(country)) return "zone3_non_eu_premium";
  if (SOVEREIGN_USD_COUNTRIES.has(country)) return "zone1_sovereign_usd";
  if (EMERGING_TIER1_COUNTRIES.has(country)) return "zone4_emerging_tier1";
  if (MASS_PPP_COUNTRIES.has(country)) return "zone5_mass_ppp";
  return null;
}

/**
 * Resolves the Reg. (EU) 2018/302-compliant `PricingZoneId` from an ISO country code,
 * desk split alias (`es-eu`, `latam`, `gcc`, `mena`), or BCP-47 / `Accept-Language` locale.
 *
 * Key splits enforced:
 * - Spain (`es-eu`, `es-ES`, `es`) -> `zone2_eea_eur` vs LatAm (`latam`, `mx`, `br`, `co`, `ar`) -> `zone4_emerging_tier1`
 * - Germany/Austria (`de`, `at`) -> `zone2_eea_eur` vs Switzerland (`ch`, `de-CH`) -> `zone3_non_eu_premium`
 * - Gulf GCC (`ae`, `sa`, `qa`, `kw`, `gcc`) -> `zone1_sovereign_usd` vs non-GCC MENA (`eg`, `ma`, `mena`) -> `zone5_mass_ppp`
 * - India (`in`, `hi`, `hi-IN`, `en-IN`) -> `zone5_mass_ppp`
 */
export function resolvePricingZone(regionOrCountry?: string): PricingZoneId {
  if (!regionOrCountry) return "zone2_eea_eur";

  const primary = regionOrCountry.trim().toLowerCase().split(",")[0]?.split(";")[0]?.trim() ?? "";
  if (!primary) return "zone2_eea_eur";

  if (VALID_PRICING_ZONES.has(primary as PricingZoneId)) {
    return primary as PricingZoneId;
  }

  // Explicit regional split aliases
  if (primary === "es-eu" || primary === "eu" || primary === "eea") return "zone2_eea_eur";
  if (primary === "latam" || primary === "es-419") return "zone4_emerging_tier1";
  if (primary === "gcc") return "zone1_sovereign_usd";
  if (primary === "mena") return "zone5_mass_ppp";

  const normalizedTag = primary.replace(/_/g, "-");
  const parts = normalizedTag.split("-").filter(Boolean);

  // Country subtag takes precedence over language subtag (e.g., de-CH -> ch, es-MX -> mx, ar-EG -> eg, en-IN -> in)
  if (parts.length >= 2) {
    const countrySubtag = parts[parts.length - 1];
    const byCountrySubtag = mapCountryToPricingZone(countrySubtag);
    if (byCountrySubtag) return byCountrySubtag;
  }

  // Single token: check country sets first (handles mx, br, co, ar, ch, de, at, ae, sa, qa, kw, eg, ma, in, tr, etc.)
  const token = parts[0] ?? "";
  const byToken = mapCountryToPricingZone(token);
  if (byToken) return byToken;

  // Bare language fallback when token is a language code (e.g. "hi", "en", "ja", "zh", "el")
  if (token === "hi") return "zone5_mass_ppp";
  if (token === "en" || token === "ja") return "zone1_sovereign_usd";
  if (token === "zh") return "zone4_emerging_tier1";
  if (token === "el") return "zone2_eea_eur";

  // Safe EU Geo-Blocking Reg. (EU) 2018/302 default: uniform EEA EUR schedule (no unauthorized PPP leakage)
  return "zone2_eea_eur";
}

