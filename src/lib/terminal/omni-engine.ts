import { PanelView } from "@/types";

export type NurAiBrainId =
  | "NUR-Flash"
  | "NUR-DeepReason"
  | "NUR-QuantCoder"
  | "NUR-MacroGeo"
  | "NUR-Council";

export interface NurAiBrainMeta {
  id: NurAiBrainId;
  name: string;
  shortLabel: string;
  icon: string;
  color: string;
  underlyingEngine: string;
  costLabel: string;
  latencyLabel: string;
  specialty: string;
}

export const NUR_AI_BRAINS: NurAiBrainMeta[] = [
  {
    id: "NUR-Flash",
    name: "NUR-Flash (Anlık Komut & Koreograf)",
    shortLabel: "NUR-Flash",
    icon: "⚡",
    color: "#00d4aa",
    underlyingEngine: "WebGPU Local 3B + Deterministic Omni-Lexer",
    costLabel: "BEDAVA ($0.00)",
    latencyLabel: "0.8 ms",
    specialty: "85+ Bloomberg/Reuters kodunu açar, çoklu ekran dizer ve kısayol öğretir.",
  },
  {
    id: "NUR-DeepReason",
    name: "NUR-DeepReason (Derin Matematik & Bilanço)",
    shortLabel: "DeepReason",
    icon: "🧮",
    color: "#38bdf8",
    underlyingEngine: "DeepSeek-R1-Distill-32B (Quark-19 Ollama & OmniRoute Free)",
    costLabel: "BEDAVA ($0.00)",
    latencyLabel: "180 ms",
    specialty: "SEC 10-K/KAP dipnot analizi, Beneish M-Score hile tespiti, DCF ve Black-Scholes Yunanlıları.",
  },
  {
    id: "NUR-QuantCoder",
    name: "NUR-QuantCoder (Canlı Bot & Ekran Kodlayıcı)",
    shortLabel: "QuantCoder",
    icon: "💻",
    color: "#a855f7",
    underlyingEngine: "Qwen-2.5-Coder-32B (Local Ollama & Free Waterfall)",
    costLabel: "BEDAVA ($0.00)",
    latencyLabel: "210 ms",
    specialty: "Terminalde olmayan yeni ekranları (Generative UI) ve Python/PineScript v6 botlarını canlı kodlar.",
  },
  {
    id: "NUR-MacroGeo",
    name: "NUR-MacroGeo (Siber, Nükleer & Jeopolitik)",
    shortLabel: "MacroGeo",
    icon: "🌍",
    color: "#f59e0b",
    underlyingEngine: "Llama-3.3-70B Sovereign (Quark-19 Ollama & Free Waterfall)",
    costLabel: "BEDAVA ($0.00)",
    latencyLabel: "140 ms",
    specialty: "Merkez bankaları, Hürmüz/Kızıldeniz tankerleri, BGP/Ransomware siber saldırıları ve CTBTO nükleer sensörleri.",
  },
  {
    id: "NUR-Council",
    name: "NUR-Council (4 Ajanlı Münazara Konseyi)",
    shortLabel: "4-AI Konsey",
    icon: "⚖️",
    color: "#ec4899",
    underlyingEngine: "Multi-Agent Adversarial Ensemble (4 Brains)",
    costLabel: "BEDAVA ($0.00)",
    latencyLabel: "320 ms",
    specialty: "Boğa, Ayı, Adli Muhasebeci ve Risk Yargıcı ajanlarını tartıştırıp Kelly oranlı nihai karar verir.",
  },
];

export interface ProactiveSuggestion {
  id: string;
  label: string;
  shortcutCode: string;
  targetView: PanelView;
  secondaryView?: PanelView;
  symbol?: string;
  category: "QUANT" | "RISK" | "MACRO" | "CYBER_GEO" | "AI_CODE";
  expectedAlphaNote: string;
}

export interface GenerativeWidgetColumn {
  key: string;
  label: string;
  formula: string;
  format: "currency" | "percent" | "number" | "badge";
}

export interface GenerativeWidgetRow {
  symbol: string;
  name: string;
  sector: string;
  values: Record<string, number | string>;
  highlighted: boolean;
}

export interface GenerativeWidgetDSL {
  widgetId: string;
  title: string;
  prompt: string;
  customCommandAlias: string;
  visualizationType: "FORMULA_TABLE" | "BUBBLE_3D" | "SPREAD_CHART" | "SHOCK_MATRIX" | "CUSTOM_SCREENER";
  universeSymbols: string[];
  columnsOrAxes: GenerativeWidgetColumn[];
  rows: GenerativeWidgetRow[];
  highlightRule: string;
  generatedPythonCode: string;
  generatedPineScriptCode: string;
  createdAt: string;
}

export interface WorkspaceChoreographyPlan {
  rawInput: string;
  resolvedBrain: NurAiBrainId;
  executionLatencyMs: number;
  activeSymbol: string;
  primaryView: PanelView;
  secondarySplitView?: PanelView | null;
  subTabHint?: string;
  summaryResponse: string;
  taughtShortcutCode: string;
  proactiveSuggestions: ProactiveSuggestion[];
  generatedWidget?: GenerativeWidgetDSL;
}

export interface CanonicalCommandSpec {
  code: string;
  bloombergCode?: string;
  reutersCode?: string;
  aliases: string[];
  category:
    | "EQUITY"
    | "DERIV"
    | "MACRO"
    | "FX_CMDTY"
    | "QUANT"
    | "TRADE"
    | "TR_ALPHA"
    | "GTCRA"
    | "NUR_AI";
  fKey?: string;
  title: string;
  classicOrigin: "Bloomberg" | "Reuters" | "Bloomberg & Reuters" | "NUR Sovereign";
  targetView: PanelView;
  secondaryView?: PanelView;
  subTabHint?: string;
  description: string;
}

export const CANONICAL_COMMANDS: CanonicalCommandSpec[] = [
  // 1. EQUITY (F8) — Full Bloomberg + Reuters/LSEG Eikon Dual Parity
  {
    code: "MTX",
    bloombergCode: "MATRIX",
    reutersCode: "GRID",
    aliases: ["MATRIX", "GRID", "VERIFY", "VERIFIER", "MEMO", "ICMEMO", "MCP", "LEDGER"],
    category: "NUR_AI",
    title: "Research Matrix — Parallel Peer Grid, Zero-Hallucination Verifier & IC Memo",
    classicOrigin: "NUR Sovereign",
    targetView: "research-matrix",
    description: "Hebbia Matrix tarzı paralel çoklu varlık araştırma tablosu + deterministik sıfır-halüsinasyon doğrulayıcı + tek tık IC Memo + canlı MCP JSON-RPC 2.0.",
  },
  {
    code: "DD",
    bloombergCode: "DD",
    reutersCode: "DOSSIER",
    aliases: ["DOSSIER", "PROVENANCE", "STRESS", "AUDIT", "TEARSHEET", "IC"],
    category: "NUR_AI",
    title: "Institutional DD Dossier — Click-to-Citation Provenance & Interactive Stress Lab",
    classicOrigin: "NUR Sovereign",
    targetView: "dd-dossier",
    description: "Her sayının tıkla-kaynağına git (OpenFIGI, SEC EDGAR, OHLCV, TGA, Polymarket) kanıt zinciri + canlı makro stres testi ve Half-Kelly boyutlama.",
  },
  {
    code: "ALPHA",
    bloombergCode: "FIGI",
    reutersCode: "POLY",
    aliases: ["POLY", "ODDS", "COT", "CFTC", "TGA", "FIGI", "EDGAR", "FUTURE", "SMARTMONEY", "PREDICT"],
    category: "NUR_AI",
    title: "Future Desk — Polymarket Odds, CFTC COT, TGA Liquidity, SEC EDGAR & OpenFIGI",
    classicOrigin: "NUR Sovereign",
    targetView: "alpha-pulse",
    description: "Bloomberg & Reuters ötesi: canlı tahmin piyasası olasılıkları, CFTC kurumsal pozisyonlar, ABD Hazine TGA likiditesi, resmi SEC EDGAR ve OpenFIGI çözümleyici.",
  },
  {
    code: "GP",
    bloombergCode: "GP",
    reutersCode: "CHART",
    aliases: ["G", "GPO", "GIP", "GY", "TECH", "CHART", "CH", "QCHART", "TACHART", "LINE", "TA"],
    category: "EQUITY",
    fKey: "F2",
    title: "Graph Price & Technical Chart (BBG: GP / LSEG: CHART)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "charts",
    description: "60 FPS mum grafiği, RSI/MACD/Ichimoku/VWAP ve AI otomatik destek-direnç seviyeleri.",
  },
  {
    code: "HP",
    bloombergCode: "HP",
    reutersCode: "HIST",
    aliases: ["HIST", "HISTORY", "PRICES", "TS", "TIMESERIES", "PHIST", "HVG", "GEÇMİŞ"],
    category: "EQUITY",
    fKey: "F8",
    title: "Historical Price & Time Series (BBG: HP / LSEG: HIST)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "charts",
    description: "Tarihsel fiyat, hacim, VWAP, günlük getiri ve oynaklık dökümü tablosu.",
  },
  {
    code: "DES",
    bloombergCode: "DES",
    reutersCode: "OV",
    aliases: ["OV", "OVW", "OVERVIEW", "PROFILE", "INFO", "COMPANY", "BQ", "Q", "QUOTE", "SNAP", "SUMMARY", "MVIEW", "TANIM"],
    category: "EQUITY",
    fKey: "F8",
    title: "Security Overview & Description (BBG: DES / LSEG: OV)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "fundamentals",
    description: "Şirket profili, yönetim kurulu, piyasa değeri, hisse sayısı, sektör ve genel bakış.",
  },
  {
    code: "DVD",
    bloombergCode: "DVD",
    reutersCode: "DIV",
    aliases: ["BDVD", "DIVIDEND", "DIV", "DIVS", "CA", "CORPACT", "CACS", "TEMETTU"],
    category: "EQUITY",
    fKey: "F8",
    title: "Dividend History & Corporate Actions (BBG: DVD / LSEG: DIV)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "fundamentals",
    description: "Tarihsel temettü ödemeleri, temettü verimi, dağıtma oranı ve hak kullanım tarihleri.",
  },
  {
    code: "BETA",
    bloombergCode: "BETA",
    reutersCode: "BETAS",
    aliases: ["BETAS", "CAPM", "REGRESSION", "COV", "RISKSTAT"],
    category: "EQUITY",
    fKey: "F8",
    title: "CAPM Beta & Regression (BBG: BETA / LSEG: BETAS)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "fundamentals",
    description: "Endekse göre 1y/2y/5y Beta, R-kare, Alpha ve sistematik piyasa riski katsayısı.",
  },
  {
    code: "WACC",
    bloombergCode: "WACC",
    reutersCode: "VAL",
    aliases: ["DCF", "DISCOUNT", "COSTOFCAPITAL", "VAL", "INTRINSIC", "STARMINEVAL", "SERMAYE"],
    category: "EQUITY",
    fKey: "F8",
    title: "WACC & Discounted Cash Flow Model (BBG: WACC / LSEG: VAL)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "dcf-calculator",
    description: "Özkaynak maliyeti, borçlanma maliyeti, ağırlıklı sermaye maliyeti ve dinamik DCF değerleme.",
  },
  {
    code: "FA",
    bloombergCode: "FA",
    reutersCode: "FIN",
    aliases: ["FIN", "FINS", "GF", "IS", "BS", "CF", "INC", "BAL", "CSH", "RATIO", "FUND", "MODL", "WSC", "XBRL", "BILANCO"],
    category: "EQUITY",
    fKey: "F3",
    title: "Financial Analysis & Statements (BBG: FA / LSEG: FIN)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "fundamentals",
    description: "SEC EDGAR 10-K/10-Q ve KAP XBRL bilançoları, F/K, FD/FAVÖK, ROE ve finansal oranlar.",
  },
  {
    code: "RV",
    bloombergCode: "RV",
    reutersCode: "PEERS",
    aliases: ["EQRV", "COMP", "COMPS", "PEERS", "RELVAL", "COMPSET", "TRBC", "AKRAN"],
    category: "EQUITY",
    fKey: "F8",
    title: "Relative Valuation & Peer Comps (BBG: RV / LSEG: PEERS)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "fundamentals",
    secondaryView: "charts",
    description: "Küresel sektör akranlarıyla çarpan (F/K, FD/FAVÖK, PEG) ve göreli güç karşılaştırması.",
  },
  {
    code: "SPLC",
    bloombergCode: "SPLC",
    reutersCode: "SUPP",
    aliases: ["SUPP", "SUPPLY", "VCHAIN", "SCMAP", "TEDARIK", "CHAIN"],
    category: "EQUITY",
    fKey: "F8",
    title: "Supply Chain Contagion Graph (BBG: SPLC / LSEG: SUPP)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "forensic-quant",
    subTabHint: "supply-chain",
    description: "4-derece tedarikçi/müşteri ağında deprem, savaş veya gümrük şokunun bilanço bulaşıcılık simülatörü.",
  },
  {
    code: "FORENSIC",
    bloombergCode: "FORENSIC",
    reutersCode: "EQ",
    aliases: ["MSCORE", "ZSCORE", "BENEISH", "EQ", "EARNQUAL", "HILE"],
    category: "EQUITY",
    fKey: "F8",
    title: "Forensic Accounting & Earnings Quality (NUR / LSEG: EQ)",
    classicOrigin: "NUR Sovereign",
    targetView: "forensic-quant",
    subTabHint: "forensic",
    description: "8 değişkenli Beneish M-Score (bilanço makyajı dedektörü), Altman Z-Score ve Piotroski F-Score.",
  },
  {
    code: "ANR",
    bloombergCode: "ANR",
    reutersCode: "EST",
    aliases: ["EE", "ERN", "EST", "IBES", "STAR", "STARMINE", "EARN", "EVTS", "EERN", "CONSENSUS"],
    category: "EQUITY",
    fKey: "F8",
    title: "Analyst Recommendations & I/B/E/S Estimates (BBG: ANR / LSEG: EST)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "earnings-calendar",
    description: "Analist hedef fiyatları, I/B/E/S konsensüs EPS tahminleri, bilanço takvimi ve sürprizler.",
  },
  {
    code: "OWN",
    bloombergCode: "OWN",
    reutersCode: "HOLD",
    aliases: ["HDS", "GPTR", "INS", "INSIDER", "OWNERSHIP", "HOLD", "SHOLD", "SI", "SHORT"],
    category: "EQUITY",
    fKey: "F8",
    title: "Ownership, 13F & Insider Transactions (BBG: OWN / LSEG: HOLD)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "insider-trading",
    description: "SEC Form 4 içeriden yönetici işlemleri, kurumsal 13F takas ve açığa satış verileri.",
  },
  {
    code: "CONGRESS",
    bloombergCode: "POL",
    reutersCode: "POLTRADE",
    aliases: ["POL", "POLTRADE", "STOCKACT", "SENATE"],
    category: "EQUITY",
    title: "STOCK Act Congressional Trading Tracker",
    classicOrigin: "NUR Sovereign",
    targetView: "congress-trading",
    description: "ABD Kongre ve Senato üyelerinin canlı hisse alım/satım bildirimleri.",
  },
  {
    code: "ESG",
    bloombergCode: "ESG",
    reutersCode: "TRESG",
    aliases: ["BESG", "ESGV", "TRESG", "SUST", "CARBON"],
    category: "EQUITY",
    title: "ESG & Sustainability Ratings (BBG: ESG / LSEG: TRESG)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "esg-score",
    description: "Çevresel, Sosyal ve Kurumsal Yönetişim (ESG) skorları ve karbon yoğunluğu analizi.",
  },
  {
    code: "TRNS",
    bloombergCode: "TRNS",
    reutersCode: "STREETS",
    aliases: ["BI", "TRANSCRIPT", "STREETS", "SEVT", "CALL", "EARNCALL"],
    category: "EQUITY",
    title: "Earnings Call Transcripts NLP (BBG: TRNS / LSEG: STREETS)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "earnings-transcript",
    description: "Şirket bilanço toplantısı metinleri ve yönetim kurulu ton/duygu NLP analizi.",
  },
  {
    code: "TOP",
    bloombergCode: "TOP",
    reutersCode: "NEWS",
    aliases: ["N", "CN", "NI", "BN", "FIRST", "NEWS", "TOPNEWS", "RTRS", "RNA", "WIRE", "HEAD", "REUTERS", "BLOOMBERG"],
    category: "MACRO",
    title: "Real-Time Institutional News Wire (BBG: TOP / LSEG: NEWS)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "news-feed",
    description: "Bloomberg TOP / Reuters Top News tarzı gerçek zamanlı kurumsal piyasa haber akışı.",
  },
  {
    code: "SENT",
    bloombergCode: "TREN",
    reutersCode: "TRMI",
    aliases: ["TREN", "TRMI", "MPULSE", "SENTIMENT", "BUZZ"],
    category: "QUANT",
    title: "MarketPsych & Social Sentiment NLP (BBG: TREN / LSEG: TRMI)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "social-sentiment",
    description: "Refinitiv MarketPsych (TRMI) ve sosyal medya gerçek zamanlı duygu/kalabalık akışı.",
  },

  // 2. DERIVATIVES & OPTIONS
  {
    code: "OVME",
    bloombergCode: "OVME",
    reutersCode: "OPTCHAIN",
    aliases: ["OMON", "OSA", "OVML", "OPT", "OPTCHAIN", "OPTMON", "GEX", "WHALE", "FLW", "GREEKS", "STRAT"],
    category: "DERIV",
    fKey: "F4",
    title: "Options Valuation, Chains & GEX (BBG: OVME / LSEG: OPTCHAIN)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "options",
    description: "Black-Scholes Yunanlılar (Delta, Gamma, Vega, Theta, Vanna, Charm), opsiyon zinciri ve GEX duvarları.",
  },
  {
    code: "OVDV",
    bloombergCode: "OVDV",
    reutersCode: "VOLSURF",
    aliases: ["VOLSURF", "IVOL", "SKEW", "VOL", "VOLS", "SMILE"],
    category: "DERIV",
    fKey: "F4",
    title: "3D Volatility Surface & Skew (BBG: OVDV / LSEG: VOLSURF)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "volatility-surface",
    description: "3D ima edilen volatilite yüzeyi (SVI), skew ve vade yapısı analizi.",
  },
  {
    code: "VIX",
    bloombergCode: "VIX",
    reutersCode: ".VIX",
    aliases: ["VOLIDX", "VOLATILITY", "FEAR", "KORKU"],
    category: "DERIV",
    fKey: "F10",
    title: "CBOE Volatility Index & Term Structure (BBG: VIX / LSEG: .VIX)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "macro-risk",
    description: "VIX vadeli eğrisi, contango/backwardation, put/call rasyosu ve piyasa stres barometresi.",
  },

  // 3. MACRO, CENTRAL BANKS & FIXED INCOME (F2, F3, F5, F6)
  {
    code: "ECO",
    bloombergCode: "ECO",
    reutersCode: "ECON",
    aliases: ["ECON", "ECAL", "ECST", "ECFC", "POLL", "RPOLL", "MACROEV", "FRED", "ECB", "NFP", "CPI"],
    category: "MACRO",
    fKey: "F6",
    title: "Economic Calendar & Macro Hub (BBG: ECO / LSEG: ECON)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "economic-data",
    description: "ABD Fed, ECB ve TCMB faiz, enflasyon, istihdam, Reuters Poll/FRED ve makro sürpriz Z-skoru.",
  },
  {
    code: "FED",
    bloombergCode: "WIRP",
    reutersCode: "CBANK",
    aliases: ["WIRP", "FOMC", "CBANK", "DFR", "RATES", "DOTPLOT", "FAIZ"],
    category: "MACRO",
    fKey: "F6",
    title: "Central Bank & Rate Probability Matrix (BBG: WIRP / LSEG: CBANK)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "economic-data",
    description: "Fed/ECB/BoJ/TCMB bilanço büyüklüğü, vadeli faiz olasılıkları ve nokta grafik projeksiyonları.",
  },
  {
    code: "YCRV",
    bloombergCode: "YCRV",
    reutersCode: "YC",
    aliases: ["YC", "YCURVE", "CRVF", "IYC", "GC", "FWCV", "GGR", "SWAPS", "YAS", "BOND", "FI"],
    category: "MACRO",
    fKey: "F2",
    title: "Sovereign Yield Curves & NSS Fitting (BBG: YCRV / LSEG: YC)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "yield-curve",
    description: "ABD/Almanya/Japonya/TR getiri eğrileri, Nelson-Siegel-Svensson eğri uydurma ve spread analizi.",
  },
  {
    code: "CURVE",
    bloombergCode: "WCDS",
    reutersCode: "CDS",
    aliases: ["GOVT", "GOV", "CDS", "WCDS", "CRVD", "LIQ", "WIRA", "CREDIT", "SPREAD", "MARS", "RISK"],
    category: "MACRO",
    fKey: "F2",
    title: "Sovereign Risk, Net Liquidity & Credit Spreads (BBG: WCDS / LSEG: CDS)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "macro-risk",
    description: "2s10s/3m10y getiri eğrileri, Küresel Net Likidite (Fed-TGA-RRP), CDS primleri ve 10-Faktör Risk Radarı.",
  },

  // 4. FX, COMMODITIES & MARITIME CHOKEPOINTS (F9, F11)
  {
    code: "CHOKE",
    bloombergCode: "BMAP",
    reutersCode: "EIKONMAP",
    aliases: ["BMAP", "EIKONMAP", "TANKER", "BOGAZ", "HORMUZ", "SUEZ"],
    category: "FX_CMDTY",
    fKey: "F9",
    title: "Live Maritime Chokepoint AIS & Tanker Radar",
    classicOrigin: "NUR Sovereign",
    targetView: "geopolitics",
    description: "Hürmüz, Kızıldeniz/Babülmendep, Süveyş, İstanbul/Çanakkale, Malakka ve Tayvan Boğazı canlı gemi akışı.",
  },
  {
    code: "AIS",
    bloombergCode: "AIS",
    reutersCode: "VESSEL",
    aliases: ["VESSEL", "VESSELS", "GEMI", "MARITIME"],
    category: "FX_CMDTY",
    fKey: "F9",
    title: "Live Maritime AIS Supertanker Tracker",
    classicOrigin: "NUR Sovereign",
    targetView: "geopolitics",
    description: "Küresel VLCC petrol tankerleri, LNG gemileri ve kritik deniz boğazlarında canlı AIS takibi.",
  },
  {
    code: "FXIP",
    bloombergCode: "FXIP",
    reutersCode: "FX",
    aliases: ["FX", "FXC", "FXCA", "FXFC", "FXD", "FXALL", "FXVIEW", "FXMATRIX", "FXX", "WCRS", "DXY", "GLCO", "CRB", "BCOM", "CMDTY", "COMM", "ENERGY", "METALS", "GOLD", "OIL", "BOIL", "NRG"],
    category: "FX_CMDTY",
    fKey: "F11",
    title: "FX Cross-Matrix & Global Commodities (BBG: FXIP / LSEG: FX)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "currency-matrix",
    secondaryView: "global-markets",
    description: "28 döviz çifti, DXY, Altın, Gümüş, Brent Petrol, Doğalgaz ve Carry Trade çapraz kur matrisi.",
  },

  // 5. GLOBAL INDICES, SCREENER & QUANT (F10, F12)
  {
    code: "WEI",
    bloombergCode: "WEI",
    reutersCode: "MKT",
    aliases: ["WEIT", "WEIF", "WB", "WBF", "MRKT", "MKT", "MKTS", "INDICES", "EQM", "EM", "MOST", "WORLD"],
    category: "QUANT",
    fKey: "F10",
    title: "World Equity Indices & Global Markets (BBG: WEI / LSEG: MKT)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "global-markets",
    description: "Amerika, Avrupa, Asya-Pasifik ve Borsa İstanbul canlı endeks performans ve hacim liderleri.",
  },
  {
    code: "IMAP",
    bloombergCode: "IMAP",
    reutersCode: "HEATMAP",
    aliases: ["GRR", "HEATMAP", "SECTOR", "MMAP", "TREEMAP"],
    category: "QUANT",
    fKey: "F10",
    title: "Interactive Sector Heatmap Treemap (BBG: IMAP / LSEG: HEATMAP)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "sector-heatmap",
    description: "Canlı sektör ve alt-endüstri piyasa değeri ısı haritası (treemap).",
  },
  {
    code: "EQS",
    bloombergCode: "EQS",
    reutersCode: "SCREEN",
    aliases: ["SRCH", "FSRC", "SCREEN", "SCREENER", "ESCR", "FIND", "TARAMA", "FILTER"],
    category: "QUANT",
    fKey: "F8",
    title: "Multi-Factor Stock Screener (BBG: EQS / LSEG: SCREEN)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "screener",
    description: "10,000+ hisseyi değerleme, momentum, RSI, yabancı takas ve temettü verimine göre filtreleme.",
  },
  {
    code: "PORT",
    bloombergCode: "PORT",
    reutersCode: "PAM",
    aliases: ["PRTU", "PAM", "EIKONPORT", "PANA", "KELLY", "HRP", "VAR", "PNL"],
    category: "QUANT",
    fKey: "F12",
    title: "Portfolio Manager, Kelly Sizer & GhostVault (BBG: PORT / LSEG: PAM)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "portfolio",
    description: "Çoklu varlık P&L, Kesirli Kelly kaldıraç koridoru, %99 CVaR ve GhostVault sıfır-iz kasa.",
  },
  {
    code: "PATT",
    bloombergCode: "PATT",
    reutersCode: "PATTR",
    aliases: ["PATTR", "ATTRIB", "BRINSON"],
    category: "QUANT",
    title: "Brinson-Fachler Portfolio Attribution (BBG: PATT / LSEG: PATTR)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "portfolio-attribution",
    description: "Sektör tahsis, hisse seçimi ve etkileşim alfa ayrıştırma analizi.",
  },
  {
    code: "BTST",
    bloombergCode: "BTST",
    reutersCode: "BACKTEST",
    aliases: ["BT", "BACKTEST", "MONTECARLO", "SIM", "STRATTEST"],
    category: "QUANT",
    fKey: "F12",
    title: "1990–2026 Vectorized Strategy Backtester (BBG: BTST / LSEG: BACKTEST)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "backtest",
    description: "Sharpe, Sortino, Calmar, Deflated Sharpe ve 10,000-yol Merton Jump-Diffusion Monte Carlo simülasyonu.",
  },
  {
    code: "CORR",
    bloombergCode: "CORR",
    reutersCode: "CORREL",
    aliases: ["XCOR", "CORREL", "CMAT", "MATRIX"],
    category: "QUANT",
    title: "Cross-Asset Correlation Matrix (BBG: CORR / LSEG: CORREL)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "correlation-matrix",
    description: "Hisse, tahvil, döviz, emtia ve kripto arası dinamik korelasyon ısı matrisi.",
  },
  {
    code: "PAIR",
    bloombergCode: "HRA",
    reutersCode: "STATARB",
    aliases: ["HRA", "STATARB", "TATAR", "EV", "QUANTLAB"],
    category: "QUANT",
    fKey: "F12",
    title: "Quant Lab, HRP, Pairs & Tatar Finans (+EV)",
    classicOrigin: "NUR Sovereign",
    targetView: "ai-tools",
    description: "Hierarchical Risk Parity (HRP), Black-Litterman, eşbütünleşme (Pairs) ve Tatar Finans +EV motoru.",
  },
  {
    code: "IDE",
    bloombergCode: "BQNT",
    reutersCode: "CODEBOOK",
    aliases: ["BQNT", "CODEBOOK", "CODE", "PYTHON", "PINESCRIPT", "EDITOR"],
    category: "QUANT",
    title: "Quant IDE — Python / PineScript (BBG: BQNT / LSEG: CODEBOOK)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "editor",
    description: "Bloomberg BQuant / Refinitiv CodeBook tarzı canlı veri bağlı Python & PineScript v6 IDE.",
  },

  // 6. ORDER PREPARATION SYSTEM (OPS) & EXECUTION (BBG: EMSX / LSEG: REDI & FXT)
  {
    code: "EMSX",
    bloombergCode: "EMSX",
    reutersCode: "REDI",
    aliases: ["REDI", "FXT", "TSOX", "DOM", "BOOK", "DEPTH", "L2", "QRM", "QR", "ALLQ", "EXEC", "TRADE", "BUY", "SELL", "TWAP", "VWAP", "ALGO", "BLOT", "ORDER"],
    category: "TRADE",
    fKey: "F6",
    title: "L2 DOM & Execution Management (BBG: EMSX / LSEG: REDI)",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "oms-ems",
    description: "L2 derinlik merdiveni, Almgren-Chriss TWAP/VWAP dilimleyici, NAV/ADV Risk Guard ve Paper Sandbox / FIX 4.4 (§32 KWG).",
  },

  // 7. GLOBAL SOVEREIGN DESKS, VERTICALS, CYBER DEFENSE & MEDIA
  {
    code: "VERT",
    bloombergCode: "VERT",
    reutersCode: "VERTICALS",
    aliases: ["VERTICALS", "STRAITS", "SATELLITE", "REGTECH", "SUBSURFACE", "INSURANCE"],
    category: "GTCRA",
    title: "10 Sovereign Verticals (ESG, RegTech, 6 Straits, Satellite & Subsurface)",
    classicOrigin: "NUR Sovereign",
    targetView: "sovereign-verticals",
    description: "10 kurumsal dikey: 6 kritik boğaz, uydu/SAR, RegTech, yeraltı jeofizik ve sigorta risk motorları.",
  },
  {
    code: "FCDS",
    bloombergCode: "FCDS",
    reutersCode: "DORA",
    aliases: ["DORA", "SWIFTIDS", "FIXIDS", "WALLETSHIELD", "DEFENSE"],
    category: "GTCRA",
    fKey: "F8",
    title: "NUR-FCDS Financial Cyber Defense Command (SWIFT/FIX IDS & EU DORA)",
    classicOrigin: "NUR Sovereign",
    targetView: "fcds-command",
    description: "SWIFT/FIX protokol anomali tespiti, EU DORA uyumluluğu, BGP/RPKI koruması ve cüzdan kalkanı.",
  },
  {
    code: "SOCIAL",
    bloombergCode: "MEDIA",
    reutersCode: "DIST",
    aliases: ["MEDIA", "DIST", "YOUTUBE", "STUDIO", "REELS", "TIKTOK"],
    category: "NUR_AI",
    title: "Omnichannel Media & 28-Channel Distribution Studio",
    classicOrigin: "NUR Sovereign",
    targetView: "social-distribution",
    description: "YouTube, TikTok, Instagram Reels, X, LinkedIn ve Telegram çok kanallı stüdyo dağıtım merkezi.",
  },
  {
    code: "PRICE",
    bloombergCode: "BILL",
    reutersCode: "LICENSE",
    aliases: ["BILL", "BILLING", "SUB", "LICENSE", "PLAN", "UPGRADE"],
    category: "NUR_AI",
    title: "7-Rail Global Billing & Sovereign License Tiers",
    classicOrigin: "NUR Sovereign",
    targetView: "pricing",
    description: "İş Bankası SWIFT/EFT, Paddle, Lemon Squeezy, PayPal, iyzico, KOMOJU ve Stripe abonelik yönetimi.",
  },
  {
    code: "DESK",
    bloombergCode: "DESK",
    reutersCode: "REGION",
    aliases: ["REGION", "SOVEREIGN", "BOLGE", "MASA", "GLOBAL"],
    category: "MACRO",
    fKey: "F11",
    title: "7 Global Multi-Region Sovereign Market Desks",
    classicOrigin: "NUR Sovereign",
    targetView: "sovereign-desk",
    description: "EN, DE, JA, ZH, AR, ES ve TR dillerinde dual-focus Merkez Bankası, tahvil, borsa ve yerel kurum masaları.",
  },
  {
    code: "BRIEFING",
    bloombergCode: "BRF",
    reutersCode: "BULLETIN",
    aliases: ["BRF", "BRIEF", "AUDIO", "SESLI", "PODCAST", "OZET", "BULLETIN"],
    category: "NUR_AI",
    fKey: "F12",
    title: "NUR Audio Briefing — 7-Region Neural Morning & Closing Desk",
    classicOrigin: "NUR Sovereign",
    targetView: "briefing",
    description: "7 egemen bölgede 14 nöral sesli piyasa brifingi ve word-boundary senkron altyazı.",
  },
  {
    code: "BIST",
    bloombergCode: "XU100",
    reutersCode: ".XU100",
    aliases: ["XU100", "KAP", "TAKAS", "MKK", "TCMB", "TEFAS", "VIOP", "EPDK", "TR"],
    category: "TR_ALPHA",
    fKey: "F11",
    title: "Borsa İstanbul, KAP, TCMB EVDS & TEFAS Alpha",
    classicOrigin: "NUR Sovereign",
    targetView: "fundamentals",
    secondaryView: "charts",
    description: "BIST 100 canlı veri, KAP özel durum açıklamaları, MKK yabancı takas akışı, TCMB EVDS ve TEFAS fonları.",
  },

  // 8. GLOBAL CATASTROPHIC, CYBER WARFARE & NUCLEAR TELEMETRY (F7 - EXCLUSIVE TO NUR)
  {
    code: "CYBER",
    bloombergCode: "CYBER",
    reutersCode: "THREAT",
    aliases: ["HACK", "BGP", "RANSOM", "DDOS", "ZERO", "CISA", "CABLE", "SIBER"],
    category: "GTCRA",
    fKey: "F8",
    title: "Global Cyber Warfare, BGP Hijacking & Ransomware Radar",
    classicOrigin: "NUR Sovereign",
    targetView: "cyber-radar",
    description: "Borsa/SWIFT BGP rota ele geçirme, Cloudflare/IODA DDoS, CISA 0-day zafiyet-ticker eşleşmesi ve Ransomware sızıntı radarı.",
  },
  {
    code: "NUKE",
    bloombergCode: "NUKE",
    reutersCode: "DEFCON",
    aliases: ["DEFCON", "NUKEMAP", "SOLAR", "GPSJAM", "RADIATION", "NUKLEER"],
    category: "GTCRA",
    fKey: "F9",
    title: "Nuclear Deterrence, Radiation & Space Weather Radar",
    classicOrigin: "NUR Sovereign",
    targetView: "nuclear-radar",
    description: "IAEA radyasyon sensörleri, NUKEMAP simülatörü, NOAA Kp güneş fırtınası ve GPSJAM.",
  },
  {
    code: "CTBTO",
    bloombergCode: "CTBTO",
    reutersCode: "SEISMIC",
    aliases: ["SEISMIC", "SISMIK", "IMS", "DEPREM"],
    category: "GTCRA",
    fKey: "F9",
    title: "CTBTO Global Seismic & Nuclear Verification",
    classicOrigin: "NUR Sovereign",
    targetView: "nuclear-radar",
    description: "Uluslararası İzleme Sistemi sismik sensörleri, yer altı patlama P/S dalgası analizi.",
  },
  {
    code: "GEO",
    bloombergCode: "GEO",
    reutersCode: "EARTH",
    aliases: ["EARTH", "GLOBE", "ACLED", "WAR"],
    category: "GTCRA",
    fKey: "F5",
    title: "3D Geopolitical Earth, ACLED Conflicts & Strategic Minerals",
    classicOrigin: "NUR Sovereign",
    targetView: "geopolitics",
    description: "Three.js 3D Dünya küresi üzerinde canlı silahlı çatışmalar, uranyum/nadir toprak rezervleri ve boğazlar.",
  },

  // 9. NEXT-GEN NUR AI SUPER-COMMANDS (EXCLUSIVE TO NUR)
  {
    code: "DEBATE",
    bloombergCode: "DEBATE",
    reutersCode: "COUNCIL",
    aliases: ["MUNAZARA", "MAHKEME", "COUNCIL", "BULLBEAR", "KONSEY"],
    category: "NUR_AI",
    fKey: "F7",
    title: "4-Agent Adversarial Investment Debate War Room",
    classicOrigin: "NUR Sovereign",
    targetView: "ai-debate",
    description: "Boğa, Ayı, Adli Muhasebeci (M-Score) ve Baş Risk Yargıcı ajanların canlı tartışıp Kelly oranlı karar verdiği mahkeme.",
  },
  {
    code: "GEN",
    bloombergCode: "GEN",
    reutersCode: "SYNTH",
    aliases: ["SYNTH", "GENERATE", "CUSTOM", "SENTEZ", "CREATE", "KODLA"],
    category: "NUR_AI",
    fKey: "F10",
    title: "On-The-Fly Generative UI Screen Synthesizer",
    classicOrigin: "NUR Sovereign",
    targetView: "gen-ui",
    description: "Tarif ettiğiniz özel tablo, 3D baloncuk grafiği, rasyo/spread veya şok matrisini 3 saniyede sıfırdan kodlayıp açar.",
  },
  {
    code: "REPLAY",
    bloombergCode: "REPLAY",
    reutersCode: "CRISIS",
    aliases: ["CRISIS", "KRIZ", "TIMEMACHINE", "2008", "1987", "2020"],
    category: "NUR_AI",
    targetView: "forensic-quant",
    subTabHint: "crisis-replay",
    title: "Historical Crisis Time-Machine & Counterfactual AI",
    classicOrigin: "NUR Sovereign",
    description: "Portföyünüzü 1987, 2001 TR, 2008 Lehman, 2020 COVID ve 2022 FTX çöküşlerinin canlı akışına sokup test eder.",
  },
  {
    code: "VOICE",
    bloombergCode: "VOICE",
    reutersCode: "TWIN",
    aliases: ["TWIN", "OVERNIGHT", "STRESS", "CEO", "DAVRANIS"],
    category: "NUR_AI",
    targetView: "forensic-quant",
    subTabHint: "voice-twin",
    title: "CEO Voice Stress Analyzer, Behavioral Twin & Overnight Alpha",
    classicOrigin: "NUR Sovereign",
    description: "Bilanço çağrılarında CEO ses titremesi/yalan analizi, kullanıcı zarar kalıbı ikizi ve uyurken çalışan gece alfa tarayıcısı.",
  },
  {
    code: "AI",
    bloombergCode: "AI",
    reutersCode: "COPILOT",
    aliases: ["COPILOT", "ASK", "UMAY"],
    category: "NUR_AI",
    title: "NUR AI Quant Copilot & Natural Language DMA",
    classicOrigin: "NUR Sovereign",
    targetView: "quant-copilot",
    description: "Doğal dille portföy analizi, rejim matrisi ve sesli/yazılı emir hazırlama.",
  },
  {
    code: "SWARM",
    bloombergCode: "SWARM",
    reutersCode: "AGENTS",
    aliases: ["AGENTS", "SUBAGENTS"],
    category: "NUR_AI",
    title: "Autonomous AI Swarm Telemetry & Task Queue",
    classicOrigin: "NUR Sovereign",
    targetView: "swarm",
    description: "4 otonom alt ajanın canlı görev kuyruğu, token maliyeti ve sağlık telemetrisi.",
  },
  {
    code: "GRAPHIFY",
    bloombergCode: "GRAPHIFY",
    reutersCode: "AST",
    aliases: ["GRAPH", "KNOWLEDGE", "AST", "ARCHITECTURE", "HARITA", "KODHARITASI"],
    category: "NUR_AI",
    fKey: "F11",
    title: "Graphify AST Codebase Knowledge Graph & Architecture Map",
    classicOrigin: "NUR Sovereign",
    targetView: "graphify",
    description: "385 dosya, 2,328 düğüm ve 4,281 ilişkiden oluşan Tree-Sitter AST kod mimarisi ve interaktif bilgi grafiği.",
  },
  {
    code: "MACRO",
    bloombergCode: "ECST",
    reutersCode: "MACRO",
    aliases: ["YIELD", "RECESSION"],
    category: "MACRO",
    fKey: "F6",
    title: "Global Macro Regime, US Treasury & Recession Radar",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "economic-data",
    secondaryView: "macro-risk",
    description: "ABD/AB makro takvimi, tahvil getiri eğrisi, resesyon olasılıkları ve merkez bankası likidite rejimi.",
  },
  {
    code: "SHIELD",
    bloombergCode: "SHIELD",
    reutersCode: "URL",
    aliases: ["URL", "PHISH", "PHISHING", "THREAT"],
    category: "GTCRA",
    fKey: "F8",
    title: "NUR Cyber Shield & URL Threat Scanner",
    classicOrigin: "NUR Sovereign",
    targetView: "cyber-radar",
    subTabHint: "url-shield",
    description: "Şüpheli finansal URL/alan adı kimlik avı, BGP kaçırma ve kurumsal siber tehdit doğrulama radarı.",
  },
  {
    code: "TAX",
    bloombergCode: "TAX",
    reutersCode: "STEUER",
    aliases: ["STEUER", "FIFO", "ABGELTUNG", "VERGI"],
    category: "TRADE",
    fKey: "F4",
    title: "Portfolio FIFO/LIFO Math Calculator (§2 StBerG Neutral Tool)",
    classicOrigin: "NUR Sovereign",
    targetView: "portfolio",
    subTabHint: "tax-calc",
    description: "§2 StBerG uyumlu salt matematiksel FIFO/LIFO ve stopaj hesaplayıcısı (/tools/tax-calculator — vergi danışmanlığı değildir).",
  },
  {
    code: "OSINT",
    bloombergCode: "OSINT",
    reutersCode: "ADSB",
    aliases: ["AIR", "ADSB", "FLIGHT", "MARITIME"],
    category: "GTCRA",
    fKey: "F7",
    title: "OSINT Air & Maritime Telemetry Radar (ADS-B / AIS)",
    classicOrigin: "NUR Sovereign",
    targetView: "geopolitics",
    subTabHint: "osint-air",
    description: "Canlı ADS-B hava trafiği, stratejik kargo uçuşları ve deniz boğazı AIS tanker yoğunluk radarı.",
  },
  {
    code: "CLI",
    bloombergCode: "CMD",
    reutersCode: "EIKON",
    aliases: ["CMD", "EIKON", "LSEG", "TERM", "CONSOLE", "CODES", "CHEAT"],
    category: "NUR_AI",
    title: "NUR Dual CLI Shell — Bloomberg & Reuters/LSEG Reference",
    classicOrigin: "Bloomberg & Reuters",
    targetView: "terminal",
    description: "Saf klavye odaklı Bloomberg + Reuters/LSEG Eikon çift uyumlu komut satırı kabuğu.",
  },
];

const KNOWN_TICKERS = new Set([
  "THYAO", "ASELS", "GARAN", "AKBNK", "TUPRS", "EREGL", "KCHOL", "SAHOL", "BIMAS", "SISE",
  "FROTO", "TOASO", "PGSUS", "TCELL", "TTKOM", "EKGYO", "PETKM", "KOZAL", "SASA", "ASTOR",
  "XU100", "XU030", "XBANK", "USDTRY", "EURTRY", "EURUSD", "GBPUSD", "USDJPY", "USDCHF", "AUDUSD", "USDCAD", "USDCNY",
  "NVDA", "AAPL", "MSFT", "AMZN", "GOOGL", "GOOG", "IBM", "INTC", "TSM", "ASML", "SAP", "SIE", "ALV", "VOW3", "AIR", "HSBA", "MC", "NESN",
  "META", "TSLA", "AMD", "AVGO", "NFLX", "CRWD", "PANW", "FTNT", "CSCO", "ORCL", "PLTR",
  "LMT", "RTX", "RHM", "BA", "JPM", "GS", "MS", "BAC", "BRK", "LLY", "UNH", "XOM", "CVX",
  "7203", "6758", "9984", "SONY", "TM",
  "SPX", "SPY", "QQQ", "NDX", "DJI", "DAX", "SX5E", "FTSE", "CAC", "N225", "HSI", "VIX", "DXY",
  "BTC", "BTCUSD", "ETH", "ETHUSD", "SOL",
  "XAUUSD", "XAGUSD", "GOLD", "BRENT", "OIL", "NATGAS", "US10Y", "US2Y", "BUND10Y", "GT10", "NUR",
]);

/** Direct Reuters RIC & Bloomberg shorthand -> canonical ticker symbol map */
const RIC_AND_BBG_SYMBOL_MAP: Record<string, string> = {
  ".SPX": "SPX",
  ".NDX": "NDX",
  ".DJI": "DJI",
  ".GDAXI": "DAX",
  ".STOXX50E": "SX5E",
  ".FTSE": "FTSE",
  ".FCHI": "CAC",
  ".N225": "N225",
  ".HSI": "HSI",
  ".XU100": "XU100",
  ".VIX": "VIX",
  ".DXY": "DXY",
  "EUR=": "EURUSD",
  "EURUSD=": "EURUSD",
  "GBP=": "GBPUSD",
  "JPY=": "USDJPY",
  "CHF=": "USDCHF",
  "TRY=": "USDTRY",
  "CNY=": "USDCNY",
  "AUD=": "AUDUSD",
  "CAD=": "USDCAD",
  "XAU=": "XAUUSD",
  "XAG=": "XAGUSD",
  "XAU": "XAUUSD",
  "CLC1": "OIL",
  "CL1": "OIL",
  "LCOC1": "BRENT",
  "CO1": "BRENT",
  "NGC1": "NATGAS",
  "US10YT=RR": "US10Y",
  "US2YT=RR": "US2Y",
  "DE10YT=RR": "BUND10Y",
  "GT10": "US10Y",
  "SAPG": "SAP",
  "SAPG.DE": "SAP",
  "SIEGN.DE": "SIE",
  "ALVG.DE": "ALV",
  "RHMG.DE": "RHM",
  "VOWG_P.DE": "VOW3",
};

const REUTERS_EXCHANGE_SUFFIX_RE = /\.(O|OQ|N|K|A|IS|DE|L|T|PA|SW|S|HK|TO|AS|MI|MC|F|AX|KS|TW|SS|SZ)$/i;

/**
 * Normalizes both Reuters/LSEG RICs (AAPL.O, THYAO.IS, SAPG.DE, EUR=, .SPX, US10YT=RR)
 * and Bloomberg tickers (AAPL, THYAO, GT10, CL1) into a unified canonical symbol.
 */
export function normalizeTerminalSymbol(rawToken: string): {
  symbol: string;
  isExplicitInstrument: boolean;
  dialect: "Reuters" | "Bloomberg" | "Neutral";
} {
  const up = rawToken.trim().toUpperCase().replace(/^0#/, "");
  if (!up) return { symbol: "", isExplicitInstrument: false, dialect: "Neutral" };

  if (RIC_AND_BBG_SYMBOL_MAP[up]) {
    const isRic = up.startsWith(".") || up.includes("=") || up.includes(".");
    return {
      symbol: RIC_AND_BBG_SYMBOL_MAP[up],
      isExplicitInstrument: true,
      dialect: isRic ? "Reuters" : "Bloomberg",
    };
  }

  if (REUTERS_EXCHANGE_SUFFIX_RE.test(up)) {
    const base = up.replace(REUTERS_EXCHANGE_SUFFIX_RE, "");
    const mapped = RIC_AND_BBG_SYMBOL_MAP[base] || base;
    return { symbol: mapped, isExplicitInstrument: true, dialect: "Reuters" };
  }

  if (KNOWN_TICKERS.has(up)) {
    return { symbol: up, isExplicitInstrument: true, dialect: "Neutral" };
  }

  return { symbol: up, isExplicitInstrument: false, dialect: "Neutral" };
}

export function getDualCommandReference(): Array<{
  bloomberg: string;
  reuters: string;
  title: string;
  category: string;
  targetView: PanelView;
}> {
  return CANONICAL_COMMANDS.map((c) => ({
    bloomberg: c.bloombergCode || c.code,
    reuters: c.reutersCode || c.aliases[0] || c.code,
    title: c.title,
    category: c.category,
    targetView: c.targetView,
  }));
}

/**
 * Generates contextual proactive AI suggestions and shortcut lessons for any symbol + view combination.
 */
export function buildProactiveSuggestions(
  symbol: string,
  primaryView: PanelView
): ProactiveSuggestion[] {
  const sym = (symbol || "NVDA").toUpperCase();
  const isBist = ["THYAO", "ASELS", "GARAN", "AKBNK", "TUPRS", "EREGL", "KCHOL", "BIMAS", "SISE", "XU100"].includes(sym);
  const isCyberTech = ["CRWD", "PANW", "FTNT", "MSFT", "CSCO", "ORCL", "AVGO", "PLTR"].includes(sym);

  const suggestions: ProactiveSuggestion[] = [];

  if (primaryView === "charts") {
    suggestions.push(
      {
        id: "sug-gp-fa",
        label: `${sym} Bilanço & Adli Muhasebe (Beneish M-Score) Yan Ekrana Aç`,
        shortcutCode: `${sym} GP + FA`,
        targetView: "charts",
        secondaryView: "fundamentals",
        symbol: sym,
        category: "QUANT",
        expectedAlphaNote: "Teknik kırılımı bilanço nakit akışı kalitesiyle doğrular.",
      },
      {
        id: "sug-gp-debate",
        label: `4 AI Ajanını (Boğa vs Ayı vs Muhasebeci vs Yargıç) ${sym} İçin Tartıştır`,
        shortcutCode: `DEBATE ${sym}`,
        targetView: "ai-debate",
        symbol: sym,
        category: "AI_CODE",
        expectedAlphaNote: "Tek taraflı yanlılığı önler, Half-Kelly pozisyon boyutu çıkarır.",
      },
      {
        id: "sug-gp-splc",
        label: isBist
          ? `${sym} 4-Derece Tedarik Zinciri & Boğaz/Enerji Şok Haritasını Aç`
          : isCyberTech
          ? `${sym} Canlı Siber Saldırı (CISA 0-Day & BGP) Etkisini Aç`
          : `${sym} Opsiyon Gamma Duvarı (GEX) & Volatilite Yüzeyini Aç`,
        shortcutCode: isBist ? `${sym} SPLC` : isCyberTech ? `CYBER ${sym}` : `${sym} OVME`,
        targetView: isBist ? "forensic-quant" : isCyberTech ? "cyber-radar" : "options",
        symbol: sym,
        category: "CYBER_GEO",
        expectedAlphaNote: "Gizli tedarik zinciri, siber zafiyet veya opsiyon piyasa yapıcı duvarlarını gösterir.",
      }
    );
  } else if (primaryView === "cyber-radar") {
    suggestions.push(
      {
        id: "sug-cyb-nuke",
        label: "Nükleer Caydırıcılık, CTBTO Sismik & Uzay Havası Radarı ile Birleştir",
        shortcutCode: "CYBER + NUKE",
        targetView: "cyber-radar",
        secondaryView: "nuclear-radar",
        symbol: sym,
        category: "CYBER_GEO",
        expectedAlphaNote: "Hibrit harp (siber + elektronik harp GPS karıştırma + sismik) korelasyonunu yakalar.",
      },
      {
        id: "sug-cyb-hedge",
        label: "Siber Saldırı Altındaki Şirketler İçin Koruma (Put / Short) Masası Aç",
        shortcutCode: "CRWD EMSX",
        targetView: "oms-ems",
        symbol: "CRWD",
        category: "RISK",
        expectedAlphaNote: "SEC 8-K bildirimi öncesi siber şok beta koruması sağlar.",
      },
      {
        id: "sug-cyb-gen",
        label: "Siber Güvenlik Hisseleri 0-Day Risk vs F/K Özel Tablosu Kodla",
        shortcutCode: "GEN Siber Guvenlik 0-Day Risk Matrisi",
        targetView: "gen-ui",
        symbol: sym,
        category: "AI_CODE",
        expectedAlphaNote: "Generative UI ile özel siber-finansal tarayıcı sentezler.",
      }
    );
  } else if (primaryView === "nuclear-radar") {
    suggestions.push(
      {
        id: "sug-nuke-choke",
        label: "3D Dünya Küresi & Hürmüz/Kızıldeniz Canlı AIS Tanker Trafiğini Yan Ekrana Aç",
        shortcutCode: "NUKE + CHOKE",
        targetView: "nuclear-radar",
        secondaryView: "geopolitics",
        symbol: "XAUUSD",
        category: "CYBER_GEO",
        expectedAlphaNote: "Nükleer/jeopolitik tırmanışın petrol ve altın rotalarına anlık etkisini gösterir.",
      },
      {
        id: "sug-nuke-replay",
        label: "Portföyü Küresel Kriz Zaman Makinesinde (2008 / 2020 / Jeopolitik Şok) Test Et",
        shortcutCode: "REPLAY 2008",
        targetView: "forensic-quant",
        symbol: sym,
        category: "RISK",
        expectedAlphaNote: "Kuyruk riski (Tail-Risk) altında portföy maksimum erimesini simüle eder.",
      },
      {
        id: "sug-nuke-gold",
        label: "Güvenli Liman (Altın, ABD 10Y, CHF) & Savunma Hisseleri Rotasyonu Aç",
        shortcutCode: "XAUUSD GP + MACRO",
        targetView: "charts",
        secondaryView: "macro-risk",
        symbol: "XAUUSD",
        category: "MACRO",
        expectedAlphaNote: "DEFCON gerilim artışlarında tarihsel güvenli liman akışını izler.",
      }
    );
  } else {
    suggestions.push(
      {
        id: "sug-gen-1",
        label: `${sym} İçin 4-Ajanlı Münazara Mahkemesini (Boğa vs Ayı vs Yargıç) Başlat`,
        shortcutCode: `DEBATE ${sym}`,
        targetView: "ai-debate",
        symbol: sym,
        category: "AI_CODE",
        expectedAlphaNote: "4 uzman AI modelinin kanıtlarla tartışıp ortak karar vermesini sağlar.",
      },
      {
        id: "sug-gen-2",
        label: `Canlı Siber Savaş, BGP Hijacking & Ransomware Radarına Geç`,
        shortcutCode: `CYBER`,
        targetView: "cyber-radar",
        symbol: sym,
        category: "CYBER_GEO",
        expectedAlphaNote: "Küresel finansal altyapı ve şirket hacklenmelerini anlık izler.",
      },
      {
        id: "sug-gen-3",
        label: `Terminalde Olmayan Özel Bir Analiz Ekranını Sıfırdan Kodlat (Generative UI)`,
        shortcutCode: `GEN ${sym} 3D Carpan ve Momentum Baloncuk Analizi`,
        targetView: "gen-ui",
        symbol: sym,
        category: "QUANT",
        expectedAlphaNote: "NUR-QuantCoder ile 3 saniyede kişiselleştirilmiş panel üretir.",
      }
    );
  }

  return suggestions;
}

/**
 * Synthesizes a safe, declarative Generative UI Widget (Table, 3D Bubble, Spread or Shock Matrix)
 * along with executable Python & TradingView PineScript v6 code.
 */
export function synthesizeGenerativeWidget(
  rawPrompt: string,
  activeSymbol = "THYAO"
): GenerativeWidgetDSL {
  const cleanPrompt = rawPrompt.replace(/^GEN\s+/i, "").trim() || "BIST 30 & Küresel Liderler Dolar Zirvesi Uzaklığı, Yabancı Takas ve RSI 3D Baloncuk Matrisi";
  const lower = cleanPrompt.toLowerCase();

  let visualizationType: GenerativeWidgetDSL["visualizationType"] = "BUBBLE_3D";
  if (lower.includes("şok") || lower.includes("shock") || lower.includes("stres") || lower.includes("matris")) {
    visualizationType = "SHOCK_MATRIX";
  } else if (lower.includes("spread") || lower.includes("rasyo") || lower.includes("oran") || lower.includes("kıyas")) {
    visualizationType = "SPREAD_CHART";
  } else if (lower.includes("tablo") || lower.includes("table") || lower.includes("tarama") || lower.includes("screen")) {
    visualizationType = "FORMULA_TABLE";
  }

  const isTrPrompt =
    lower.includes("bist") ||
    lower.includes("thyao") ||
    lower.includes("asels") ||
    lower.includes("türk") ||
    lower.includes("takas") ||
    lower.includes("dolar");

  const rows: GenerativeWidgetRow[] = isTrPrompt
    ? [
        { symbol: "THYAO.IS", name: "Türk Hava Yolları", sector: "Havacılık", values: { priceUsd: 9.42, dist52wHighPct: -14.2, foreignFlow5dPct: +3.8, rsi14: 34.2, forwardPe: 3.7, evEbitda: 4.1, alphaScore: 94 }, highlighted: true },
        { symbol: "ASELS.IS", name: "Aselsan Elektronik", sector: "Savunma", values: { priceUsd: 2.38, dist52wHighPct: -6.4, foreignFlow5dPct: +5.2, rsi14: 41.5, forwardPe: 11.4, evEbitda: 8.9, alphaScore: 96 }, highlighted: true },
        { symbol: "TUPRS.IS", name: "Tüpraş Rafineri", sector: "Enerji", values: { priceUsd: 4.85, dist52wHighPct: -19.8, foreignFlow5dPct: +2.1, rsi14: 31.8, forwardPe: 4.9, evEbitda: 3.4, alphaScore: 89 }, highlighted: true },
        { symbol: "GARAN.IS", name: "Garanti BBVA", sector: "Bankacılık", values: { priceUsd: 3.65, dist52wHighPct: -8.1, foreignFlow5dPct: +4.4, rsi14: 48.0, forwardPe: 3.2, evEbitda: 2.9, alphaScore: 87 }, highlighted: false },
        { symbol: "KCHOL.IS", name: "Koç Holding", sector: "Holding", values: { priceUsd: 5.90, dist52wHighPct: -22.5, foreignFlow5dPct: +1.9, rsi14: 29.4, forwardPe: 4.1, evEbitda: 3.8, alphaScore: 91 }, highlighted: true },
        { symbol: "BIMAS.IS", name: "BİM Birleşik Mağazalar", sector: "Perakende", values: { priceUsd: 15.80, dist52wHighPct: -5.2, foreignFlow5dPct: +2.7, rsi14: 54.1, forwardPe: 12.8, evEbitda: 8.2, alphaScore: 84 }, highlighted: false },
        { symbol: "EREGL.IS", name: "Erdemir Demir Çelik", sector: "Metal", values: { priceUsd: 1.52, dist52wHighPct: -28.4, foreignFlow5dPct: -0.8, rsi14: 36.5, forwardPe: 8.7, evEbitda: 6.1, alphaScore: 72 }, highlighted: false },
        { symbol: "SISE.IS", name: "Şişecam", sector: "Sanayi", values: { priceUsd: 1.24, dist52wHighPct: -34.0, foreignFlow5dPct: +1.2, rsi14: 27.9, forwardPe: 6.4, evEbitda: 5.2, alphaScore: 88 }, highlighted: true },
      ]
    : [
        { symbol: "NVDA", name: "NVIDIA Corp", sector: "AI Semiconductors", values: { priceUsd: 142.50, dist52wHighPct: -4.8, foreignFlow5dPct: +6.4, rsi14: 44.2, forwardPe: 31.5, evEbitda: 26.4, alphaScore: 97 }, highlighted: true },
        { symbol: "AVGO", name: "Broadcom Inc", sector: "AI Networking", values: { priceUsd: 184.20, dist52wHighPct: -7.2, foreignFlow5dPct: +4.1, rsi14: 38.9, forwardPe: 27.2, evEbitda: 22.1, alphaScore: 92 }, highlighted: true },
        { symbol: "PANW", name: "Palo Alto Networks", sector: "Cybersecurity", values: { priceUsd: 392.10, dist52wHighPct: -3.4, foreignFlow5dPct: +5.0, rsi14: 49.5, forwardPe: 44.0, evEbitda: 34.8, alphaScore: 90 }, highlighted: false },
        { symbol: "RHM.DE", name: "Rheinmetall AG", sector: "Defense EU", values: { priceUsd: 612.40, dist52wHighPct: -9.1, foreignFlow5dPct: +7.2, rsi14: 34.8, forwardPe: 21.4, evEbitda: 14.9, alphaScore: 95 }, highlighted: true },
        { symbol: "MSFT", name: "Microsoft Corp", sector: "Cloud & AI", values: { priceUsd: 428.90, dist52wHighPct: -11.5, foreignFlow5dPct: +2.8, rsi14: 33.6, forwardPe: 28.4, evEbitda: 20.3, alphaScore: 91 }, highlighted: true },
        { symbol: "CRWD", name: "CrowdStrike Holdings", sector: "Cybersecurity", values: { priceUsd: 348.60, dist52wHighPct: -14.9, foreignFlow5dPct: +1.5, rsi14: 42.1, forwardPe: 52.0, evEbitda: 39.5, alphaScore: 81 }, highlighted: false },
        { symbol: "LMT", name: "Lockheed Martin", sector: "Aerospace & Defense", values: { priceUsd: 564.00, dist52wHighPct: -8.3, foreignFlow5dPct: +3.9, rsi14: 35.2, forwardPe: 19.8, evEbitda: 14.2, alphaScore: 93 }, highlighted: true },
        { symbol: "ASML", name: "ASML Holding NV", sector: "Lithography", values: { priceUsd: 718.50, dist52wHighPct: -29.4, foreignFlow5dPct: +3.1, rsi14: 28.7, forwardPe: 24.6, evEbitda: 19.1, alphaScore: 94 }, highlighted: true },
      ];

  const aliasSlug = cleanPrompt
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 18) || `CUSTOM_${activeSymbol}`;

  return {
    widgetId: `gen-${Date.now()}`,
    title: cleanPrompt,
    prompt: cleanPrompt,
    customCommandAlias: `MY_${aliasSlug}`,
    visualizationType,
    universeSymbols: rows.map((r) => r.symbol),
    columnsOrAxes: [
      { key: "priceUsd", label: "Fiyat ($)", formula: "LAST_PRICE_USD", format: "currency" },
      { key: "dist52wHighPct", label: "52H Zirve Uzaklığı (%)", formula: "(PRICE / HIGH_52W - 1) * 100", format: "percent" },
      { key: "foreignFlow5dPct", label: "5G Kurumsal/Yabancı Takas (%)", formula: "DELTA_INSTITUTIONAL_5D", format: "percent" },
      { key: "rsi14", label: "RSI (14)", formula: "RSI(CLOSE, 14)", format: "number" },
      { key: "forwardPe", label: "İleri F/K", formula: "PRICE / NTM_EPS", format: "number" },
      { key: "evEbitda", label: "FD / FAVÖK", formula: "ENTERPRISE_VALUE / EBITDA", format: "number" },
      { key: "alphaScore", label: "NUR +EV Alfa Skoru", formula: "WEIGHTED_Z(VALUE, FLOW, MOM)", format: "badge" },
    ],
    rows,
    highlightRule: "RSI(14) < 42 && 5G_YABANCI_TAKAS > 0 && ILERI_FK < SEKTOR_MEDYANI",
    generatedPythonCode: `# NUR-QuantCoder Otomatik Üretilen Faktör & Baloncuk Tarayıcısı
# İstek: ${cleanPrompt}
import pandas as pd
import numpy as np

def run_nur_custom_screen(df: pd.DataFrame) -> pd.DataFrame:
    df["dist_52w_high"] = (df["close_usd"] / df["high_52w_usd"] - 1.0) * 100.0
    df["value_z"] = -(df["forward_pe"] - df["forward_pe"].mean()) / df["forward_pe"].std()
    df["flow_z"] = (df["foreign_flow_5d"] - df["foreign_flow_5d"].mean()) / df["foreign_flow_5d"].std()
    df["nur_alpha_score"] = np.clip(50 + 20 * (0.5 * df["value_z"] + 0.5 * df["flow_z"]), 0, 100)
    signals = df[(df["rsi_14"] < 42.0) & (df["foreign_flow_5d"] > 0.0)]
    return signals.sort_values("nur_alpha_score", ascending=False)
`,
    generatedPineScriptCode: `//@version=6
indicator("NUR Generative Alpha: ${cleanPrompt.slice(0, 38)}", overlay=true)
rsiLen = input.int(14, "RSI Periyodu")
rsiThreshold = input.float(42.0, "Aşırı Satım & Kurumsal Toplama Eşiği")
high52w = ta.highest(high, 252)
distFromHigh = (close / high52w - 1.0) * 100.0
rsiVal = ta.rsi(close, rsiLen)
volSpike = volume > ta.sma(volume, 20) * 1.25
nurBuySignal = rsiVal < rsiThreshold and distFromHigh < -8.0 and volSpike
plotshape(nurBuySignal, title="NUR +EV Alım Sinyali", style=shape.labelup, location=location.belowbar, color=color.new(#00d4aa, 0), textcolor=color.black, text="NUR +EV")
`,
    createdAt: new Date().toLocaleTimeString(),
  };
}

/**
 * AI-Enhanced Generative UI Widget Synthesizer.
 * Uses Quark-19 Local Ollama -> OpenRouter :free waterfall (with optional tier-gated
 * paid fallback) to synthesize Python & PineScript v6 quant code, with safe fallback.
 */
export async function synthesizeGenerativeWidgetWithAi(
  rawPrompt: string,
  activeSymbol = "THYAO",
  options: { allowPaidFallback?: boolean } = {}
): Promise<GenerativeWidgetDSL & { aiPowered: boolean; aiModel?: string; aiCostUsd?: number }> {
  const baseline = synthesizeGenerativeWidget(rawPrompt, activeSymbol);

  try {
    const {
      chatWithFallback,
      estimateChatCostUsd,
      hasConfiguredAiProvider,
    } = await import("../ai/openrouter");

    if (!hasConfiguredAiProvider()) {
      return { ...baseline, aiPowered: false, aiCostUsd: 0 };
    }

    const prompt = `You are NUR-QuantCoder inside NUR Finance Terminal.
Generate executable quant screening code and a highlight formula for: "${baseline.prompt}" (focus symbol: ${activeSymbol}).
Respond ONLY with valid JSON matching this schema:
{
  "title": "Concise title",
  "highlightRule": "Boolean screening rule e.g. RSI(14) < 40 && EV_EBITDA < 8",
  "generatedPythonCode": "Complete valid pandas/numpy screening function named run_nur_custom_screen(df)",
  "generatedPineScriptCode": "Complete valid //@version=6 PineScript indicator"
}`;

    const res = await chatWithFallback(
      [
        { role: "system", content: "You output strict valid JSON containing financial Python and PineScript v6 code." },
        { role: "user", content: prompt },
      ],
      {
        temperature: 0.2,
        maxTokens: 700,
        responseFormat: "json",
        allowPaidFallback: options.allowPaidFallback ?? false,
      }
    );

    if (!res?.content) return { ...baseline, aiPowered: false, aiCostUsd: 0 };

    const cleaned = res.content.replace(/```json\s*|\s*```/gi, "").trim();
    const parsed = JSON.parse(cleaned) as {
      title?: string;
      highlightRule?: string;
      generatedPythonCode?: string;
      generatedPineScriptCode?: string;
    };

    return {
      ...baseline,
      title: parsed.title || baseline.title,
      highlightRule: parsed.highlightRule || baseline.highlightRule,
      generatedPythonCode: parsed.generatedPythonCode || baseline.generatedPythonCode,
      generatedPineScriptCode: parsed.generatedPineScriptCode || baseline.generatedPineScriptCode,
      aiPowered: true,
      aiModel: res.model,
      aiCostUsd: res.estimatedCostUsd ?? estimateChatCostUsd(res.model, res.tokensIn, res.tokensOut),
    };
  } catch {
    return { ...baseline, aiPowered: false, aiCostUsd: 0 };
  }
}

const BLOOMBERG_QUALIFIERS = new Set([
  "EQUITY", "EQTY", "CORP", "GOVT", "CURNCY", "CMDTY", "COMDTY", "INDEX", "IDX", "ETF",
  "MUNI", "PFD", "MMKT", "MTGE",
  "US", "LN", "GR", "GY", "TR", "DE", "GB", "CH", "JP", "JT", "FR", "FP", "HK", "CN", "TI",
  "SW", "NA", "IM", "SM", "AU", "TT", "KS", "URL", "AIR",
]);

/**
 * Master Stage 1-4 Parser & Workspace Choreographer (Dual Bloomberg + Reuters/LSEG Eikon Native).
 * Handles:
 *  - Bloomberg syntax: "AAPL US Equity GP <GO>", "THYAO TI Equity FA", "NVDA OVME", "EMSX", "YCRV", "TOP"
 *  - Reuters / Refinitiv Eikon / LSEG syntax: "AAPL.O CHART", "THYAO.IS FIN", "SAPG.DE OV", "EUR= FX", ".GDAXI", "REDI NVDA", "NEWS", "ECON", "EST", "OPTCHAIN"
 *  - Multi-panel chains: "ASELS GP + FA", "AAPL.O CHART + FIN", "CYBER + NUKE"
 *  - Generative UI: "GEN BIST 30 dolar bazlı zirve ve RSI baloncuk grafiği"
 *  - Natural Language in TR/EN/DE
 */
export function parseAndChoreograph(
  rawInput: string,
  selectedBrain: NurAiBrainId = "NUR-Flash",
  currentSymbol = "NVDA",
  currentView: PanelView = "dashboard"
): WorkspaceChoreographyPlan {
  const startNs = typeof performance !== "undefined" ? performance.now() : Date.now();
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return {
      rawInput: "",
      resolvedBrain: selectedBrain,
      executionLatencyMs: 0.4,
      activeSymbol: currentSymbol,
      primaryView: currentView,
      secondarySplitView: null,
      summaryResponse: "Komut veya doğal dil isteği bekleniyor.",
      taughtShortcutCode: `${currentSymbol} GP`,
      proactiveSuggestions: buildProactiveSuggestions(currentSymbol, currentView),
    };
  }

  // 1. Check if it's a Generative UI request ("GEN ..." or natural language asking to build/code a custom screen)
  const lower = trimmed.toLowerCase();
  if (
    /^gen(\s+|$)/i.test(trimmed) ||
    lower.includes("ekranı yarat") ||
    lower.includes("ekran yarat") ||
    lower.includes("baloncuk") ||
    lower.includes("bubble") ||
    lower.includes("özel tablo") ||
    lower.includes("sıfırdan kodla")
  ) {
    const widget = synthesizeGenerativeWidget(trimmed, currentSymbol);
    const elapsed = Math.max(0.8, Number(((typeof performance !== "undefined" ? performance.now() : Date.now()) - startNs).toFixed(2)));
    return {
      rawInput: trimmed,
      resolvedBrain: "NUR-QuantCoder",
      executionLatencyMs: elapsed,
      activeSymbol: currentSymbol,
      primaryView: "gen-ui",
      secondarySplitView: null,
      summaryResponse: `NUR-QuantCoder istediğiniz özel analizi ("${widget.title}") sıfırdan sentezledi, canlı veriyle doldurdu ve Python + PineScript v6 kodunu üretti.`,
      taughtShortcutCode: `GEN ${widget.title.slice(0, 28)}`,
      proactiveSuggestions: buildProactiveSuggestions(currentSymbol, "gen-ui"),
      generatedWidget: widget,
    };
  }

  // 2. Check for Multi-Panel Chain syntax: e.g., "ASELS GP + FA" or "AAPL.O CHART + FIN" or "CYBER + NUKE"
  if (trimmed.includes("+")) {
    const parts = trimmed.split("+").map((p) => p.trim()).filter(Boolean);
    const firstPlan = parseAndChoreograph(parts[0], selectedBrain, currentSymbol, currentView);
    const secondPlan = parts[1]
      ? parseAndChoreograph(parts[1], selectedBrain, firstPlan.activeSymbol, firstPlan.primaryView)
      : null;

    const secondaryView =
      secondPlan && secondPlan.primaryView !== firstPlan.primaryView
        ? secondPlan.primaryView
        : firstPlan.secondarySplitView || "fundamentals";

    return {
      ...firstPlan,
      rawInput: trimmed,
      secondarySplitView: secondaryView,
      summaryResponse: `Çoklu-Ekran Koreografisi: Sol ekranda [${firstPlan.primaryView.toUpperCase()}] ve sağ ekranda [${secondaryView.toUpperCase()}] panelleri ${firstPlan.activeSymbol} sembolüne senkronize edilerek yan yana açıldı.`,
      taughtShortcutCode: `${firstPlan.activeSymbol} ${parts[0].split(/\s+/).pop()?.toUpperCase() || "GP"} + ${parts[1]?.split(/\s+/).pop()?.toUpperCase() || "FA"}`,
    };
  }

  // 3. Tokenize preserving Reuters RIC characters (., =, #) & stripping Bloomberg <GO> / GO
  const tokens = trimmed
    .toUpperCase()
    .replace(/<GO>/gi, "")
    .replace(/[^A-Z0-9.\-_=+#/ ]/g, " ")
    .split(/\s+/)
    .filter((t) => t && t !== "GO");

  let detectedSymbol = currentSymbol;
  let hasExplicitTicker = false;
  let matchedCommand: CanonicalCommandSpec | null = null;
  let matchedToken = "";
  let allTokensStructured = tokens.length > 0;
  const hasBloombergQualifier = tokens.some((t) => BLOOMBERG_QUALIFIERS.has(t));

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const norm = normalizeTerminalSymbol(tok);
    const cmd = CANONICAL_COMMANDS.find(
      (c) =>
        c.code === tok ||
        c.bloombergCode === tok ||
        c.reutersCode === tok ||
        c.aliases.includes(tok)
    );

    if (norm.isExplicitInstrument) {
      detectedSymbol = norm.symbol;
      hasExplicitTicker = true;
    }

    if (!matchedCommand && cmd) {
      matchedCommand = cmd;
      matchedToken = tok;
    }

    const isQualifier = BLOOMBERG_QUALIFIERS.has(tok);
    // Support arbitrary ticker before Bloomberg exchange/asset qualifier (e.g. "BMW GR Equity GP")
    const isArbitraryQualifiedTicker =
      !norm.isExplicitInstrument &&
      !cmd &&
      !isQualifier &&
      hasBloombergQualifier &&
      /^[A-Z0-9]{2,8}$/.test(tok) &&
      i === 0;

    if (isArbitraryQualifiedTicker) {
      detectedSymbol = tok;
      hasExplicitTicker = true;
    } else if (!norm.isExplicitInstrument && !cmd && !isQualifier) {
      allTokensStructured = false;
    }
  }

  const isShieldWithArg = matchedCommand?.code === "SHIELD" && tokens.length >= 1 && tokens.length <= 4;
  if (matchedCommand && (tokens.length <= 3 || (tokens.length <= 6 && allTokensStructured) || isShieldWithArg)) {
    const elapsed = Math.max(0.5, Number(((typeof performance !== "undefined" ? performance.now() : Date.now()) - startNs).toFixed(2)));
    const isGlobalMacroCmd =
      matchedCommand.category === "GTCRA" ||
      matchedCommand.category === "MACRO";
    const dualTag =
      matchedCommand.bloombergCode && matchedCommand.reutersCode && matchedCommand.bloombergCode !== matchedCommand.reutersCode
        ? `BBG: ${matchedCommand.bloombergCode} ⟺ LSEG: ${matchedCommand.reutersCode}`
        : `${matchedCommand.classicOrigin}: ${matchedCommand.code}`;
    return {
      rawInput: trimmed,
      resolvedBrain: selectedBrain,
      executionLatencyMs: elapsed,
      activeSymbol: detectedSymbol,
      primaryView: matchedCommand.targetView,
      secondarySplitView: matchedCommand.secondaryView || null,
      subTabHint: matchedCommand.subTabHint,
      summaryResponse: `[${dualTag} | Giriş: ${matchedToken}] → ${detectedSymbol} için "${matchedCommand.title}" ekranı açıldı. ${matchedCommand.description}`,
      taughtShortcutCode: isGlobalMacroCmd && tokens.length === 1 ? matchedCommand.code : `${detectedSymbol} ${matchedCommand.code}`,
      proactiveSuggestions: buildProactiveSuggestions(detectedSymbol, matchedCommand.targetView),
    };
  }

  // 4. If only a ticker / RIC / Bloomberg security was typed (e.g. "THYAO", "AAPL.O", "EUR=", ".GDAXI", "AAPL US Equity"), open Charts (GP / CHART)!
  if (hasExplicitTicker && allTokensStructured && tokens.length <= 4) {
    return {
      rawInput: trimmed,
      resolvedBrain: selectedBrain,
      executionLatencyMs: 0.7,
      activeSymbol: detectedSymbol,
      primaryView: "charts",
      secondarySplitView: null,
      summaryResponse: `${detectedSymbol} sembolü aktif edildi ve 60 FPS Kurumsal Grafik (BBG: GP / LSEG: CHART) açıldı. Yan ekrana bilanço eklemek için "${detectedSymbol} GP + FA" veya "${detectedSymbol} CHART + FIN" yazabilirsiniz.`,
      taughtShortcutCode: `${detectedSymbol} GP + FA`,
      proactiveSuggestions: buildProactiveSuggestions(detectedSymbol, "charts"),
    };
  }

  // 5. Natural Language Intent Classifier (Turkish, English, German)
  let nlPrimaryView: PanelView = "quant-copilot";
  let nlSecondaryView: PanelView | null = null;
  let nlSubTab: string | undefined;
  let nlShortcut = `${detectedSymbol} AI`;
  let nlExplanation = "";
  let nlBrain: NurAiBrainId = selectedBrain;

  if (
    lower.includes("siber") ||
    lower.includes("hack") ||
    lower.includes("ddos") ||
    lower.includes("bgp") ||
    lower.includes("ransom") ||
    lower.includes("fidye") ||
    lower.includes("cyber")
  ) {
    nlPrimaryView = "cyber-radar";
    nlShortcut = "CYBER";
    nlBrain = "NUR-MacroGeo";
    nlExplanation = "Küresel Siber Savaş, Finansal BGP Rota Ele Geçirme, CISA 0-Day ve Kurumsal Ransomware Sızıntı Radarı açıldı.";
  } else if (
    lower.includes("nükleer") ||
    lower.includes("nukleer") ||
    lower.includes("nuclear") ||
    lower.includes("defcon") ||
    lower.includes("sismik") ||
    lower.includes("deprem") ||
    lower.includes("radyasyon") ||
    lower.includes("güneş fırtına") ||
    lower.includes("gps")
  ) {
    nlPrimaryView = "nuclear-radar";
    nlShortcut = "NUKE";
    nlBrain = "NUR-MacroGeo";
    nlExplanation = "CTBTO Nükleer Deneme Sismik Sensörleri, IAEA Radyasyon, NUKEMAP Finans Merkezi Simülatörü ve NOAA Uzay Havası Radarı açıldı.";
  } else if (
    lower.includes("tartış") ||
    lower.includes("münazara") ||
    lower.includes("munazara") ||
    lower.includes("boğa") ||
    lower.includes("ayı") ||
    lower.includes("konsey") ||
    lower.includes("mahkeme") ||
    lower.includes("debate") ||
    lower.includes("alayım mı") ||
    lower.includes("ne olur")
  ) {
    nlPrimaryView = "ai-debate";
    nlShortcut = `DEBATE ${detectedSymbol}`;
    nlBrain = "NUR-Council";
    nlExplanation = `${detectedSymbol} için 4-Ajanlı Münazara Mahkemesi (Boğa vs Ayı vs Adli Muhasebeci vs Baş Risk Yargıcı) başlatıldı.`;
  } else if (
    lower.includes("kıyas") ||
    lower.includes("karşılaştır") ||
    lower.includes("çarpan") ||
    lower.includes("bilanço") ||
    lower.includes("f/k") ||
    lower.includes("temel")
  ) {
    nlPrimaryView = "fundamentals";
    nlSecondaryView = "charts";
    nlShortcut = `${detectedSymbol} FA + GP`;
    nlBrain = "NUR-DeepReason";
    nlExplanation = `${detectedSymbol} için XBRL Bilanço & Çarpan Kıyaslama Masası (sol) ve 60 FPS Teknik Grafik (sağ) yan yana dizildi.`;
  } else if (
    lower.includes("tedarik") ||
    lower.includes("supply") ||
    lower.includes("hile") ||
    lower.includes("makyaj") ||
    lower.includes("beneish") ||
    lower.includes("kriz") ||
    lower.includes("2008") ||
    lower.includes("ses")
  ) {
    nlPrimaryView = "forensic-quant";
    nlSubTab = lower.includes("tedarik")
      ? "supply-chain"
      : lower.includes("kriz") || lower.includes("2008")
      ? "crisis-replay"
      : lower.includes("ses")
      ? "voice-twin"
      : "forensic";
    nlShortcut = `${detectedSymbol} FORENSIC`;
    nlBrain = "NUR-DeepReason";
    nlExplanation = `${detectedSymbol} için Adli Muhasebe (Beneish M-Score), 4-Derece Tedarik Zinciri Bulaşıcılık ve Tarihsel Kriz Zaman Makinesi açıldı.`;
  } else if (
    lower.includes("opsiyon") ||
    lower.includes("gamma") ||
    lower.includes("gex") ||
    lower.includes("volatilite") ||
    lower.includes("put") ||
    lower.includes("call")
  ) {
    nlPrimaryView = "options";
    nlShortcut = `${detectedSymbol} OVME`;
    nlBrain = "NUR-DeepReason";
    nlExplanation = `${detectedSymbol} için Black-Scholes Yunanlıları, SVI 3D Volatilite Yüzeyi ve Piyasa Yapıcı Gamma Duvarı (GEX) açıldı.`;
  } else if (
    lower.includes("boğaz") ||
    lower.includes("hürmüz") ||
    lower.includes("kızıldeniz") ||
    lower.includes("tanker") ||
    lower.includes("savaş") ||
    lower.includes("jeopolitik")
  ) {
    nlPrimaryView = "geopolitics";
    nlShortcut = "CHOKE";
    nlBrain = "NUR-MacroGeo";
    nlExplanation = "3D Dünya Küresi üzerinde Hürmüz, Kızıldeniz ve Boğazlar canlı AIS tanker trafiği ve ACLED çatışma radarı açıldı.";
  } else if (
    lower.includes("al ") ||
    lower.includes("sat ") ||
    lower.includes("buy ") ||
    lower.includes("sell ") ||
    lower.includes("emir") ||
    lower.includes("derinlik")
  ) {
    nlPrimaryView = "oms-ems";
    nlShortcut = `${detectedSymbol} EMSX`;
    nlExplanation = `${detectedSymbol} için L2 Emir Defteri Derinliği (DOM) ve Çoklu-Broker Smart Order Router ($100k Pre-Trade Risk Guard) hazırlandı.`;
  } else if (
    lower.includes("grafik") ||
    lower.includes("mum") ||
    lower.includes("destek") ||
    lower.includes("direnç") ||
    lower.includes("rsi")
  ) {
    nlPrimaryView = "charts";
    nlShortcut = `${detectedSymbol} GP`;
    nlExplanation = `${detectedSymbol} için 60 FPS Kurumsal Grafik ve teknik indikatör masası açıldı.`;
  } else {
    nlPrimaryView = "ai-debate";
    nlSecondaryView = "charts";
    nlShortcut = `DEBATE ${detectedSymbol} + GP`;
    nlBrain = "NUR-Council";
    nlExplanation = `"${trimmed}" isteğiniz için ${detectedSymbol} üzerinde 4-Ajanlı NUR AI Konseyi ve Canlı Grafik ekranları yan yana açıldı.`;
  }

  const elapsed = Math.max(1.2, Number(((typeof performance !== "undefined" ? performance.now() : Date.now()) - startNs).toFixed(2)));

  return {
    rawInput: trimmed,
    resolvedBrain: nlBrain,
    executionLatencyMs: elapsed,
    activeSymbol: detectedSymbol,
    primaryView: nlPrimaryView,
    secondarySplitView: nlSecondaryView,
    subTabHint: nlSubTab,
    summaryResponse: nlExplanation,
    taughtShortcutCode: nlShortcut,
    proactiveSuggestions: buildProactiveSuggestions(detectedSymbol, nlPrimaryView),
  };
}

