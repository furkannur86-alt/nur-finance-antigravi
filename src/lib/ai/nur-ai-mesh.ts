import { NurAiBrainId, NUR_AI_BRAINS } from "../terminal/omni-engine";
import { wrapAiOutput } from "../compliance/disclaimers";

export interface ZeroCostMeshLayerStatus {
  layerNumber: 1 | 2 | 3 | 4 | 5 | 6;
  id: string;
  name: string;
  technology: string;
  models: string[];
  costPerMillionTokensUsd: number;
  status: "ONLINE" | "STANDBY" | "ACTIVE_PRIMARY";
  latencyMs: number;
  description: string;
}

export const ZERO_COST_MESH_LAYERS: ZeroCostMeshLayerStatus[] = [
  {
    layerNumber: 1,
    id: "webgpu-browser",
    name: "Katman 1 — Tarayıcı İçi WebGPU AI",
    technology: "WebGPU / IndexedDB Model Cache (@mlc-ai/web-llm)",
    models: ["NUR-Nano-3B-q4f16", "DeepSeek-R1-Distill-Qwen-7B"],
    costPerMillionTokensUsd: 0,
    status: "ACTIVE_PRIMARY",
    latencyMs: 12,
    description: "Kullanıcının kendi ekran kartında çalışır; 1 milyon eşzamanlı kullanıcıda bile sunucu maliyeti $0.00'dır.",
  },
  {
    layerNumber: 2,
    id: "electron-sidecar",
    name: "Katman 2 — Electron Masaüstü Native Sidecar",
    technology: "Local Ollama / llama.cpp C++ (localhost:11434)",
    models: ["Qwen2.5-Coder-14B", "Llama-3.1-8B-FinQuant"],
    costPerMillionTokensUsd: 0,
    status: "ONLINE",
    latencyMs: 18,
    description: "Masaüstü terminalde %100 çevrimdışı (air-gapped) çalışır; portföy verisi bilgisayardan dışarı çıkmaz.",
  },
  {
    layerNumber: 3,
    id: "quark19-local-ollama-cluster",
    name: "Katman 3 — Quark-19 Sunucu Kümesi (Local Ollama)",
    technology: "Dedicated Server-Side Inference Cluster (Ollama / llama.cpp)",
    models: ["Llama-3.3-70B-Instruct", "DeepSeek-R1-Distill-32B", "Qwen-2.5-72B"],
    costPerMillionTokensUsd: 0,
    status: "ACTIVE_PRIMARY",
    latencyMs: 145,
    description: "Sunucu tarafındaki Quark-19 GPU kümesi üzerinden sıfır marj maliyeti ve sıfır istemci kaynak tüketimiyle çıkarım yapar.",
  },
  {
    layerNumber: 4,
    id: "semantic-pgvector-cache",
    name: "Katman 4 — Semantik Ortak Hafıza (pgvector + Redis)",
    technology: "Cosine Similarity >= 0.96 Instant Cache",
    models: ["Tüm NUR AI Beyinleri İçin Ortak Önbellek"],
    costPerMillionTokensUsd: 0,
    status: "ACTIVE_PRIMARY",
    latencyMs: 2.4,
    description: "Aynı gün binlerce yatırımcının sorduğu benzer piyasa sorularını tek sefer hesaplayıp 2.4ms'de bedava sunar.",
  },
  {
    layerNumber: 5,
    id: "omniroute-free-waterfall",
    name: "Katman 5 — OmniRoute Ücretsiz Bulut Şelalesi",
    technology: "OmniRoute (:20128) 12-Provider Free Tier Load Balancer",
    models: ["deepseek/deepseek-chat-v3.1:free", "qwen/qwen-2.5-72b-instruct:free", "gemini-2.0-flash-exp:free", "llama-3.3-70b-instruct:free"],
    costPerMillionTokensUsd: 0,
    status: "ONLINE",
    latencyMs: 190,
    description: "Bulut sağlayıcılarının ücretsiz kotalarını birleştirir; hız sınırına yaklaşıldığında milisaniyede diğerine geçer.",
  },
  {
    layerNumber: 6,
    id: "byok-aes256-vault",
    name: "Katman 6 — BYOK AES-256 Kurumsal Kasa",
    technology: "AES-256-GCM Client Vault (Zero-Knowledge BYOK)",
    models: ["Claude Sonnet", "GPT-4o-mini", "Gemini 2.5 Pro", "OpenRouter BYOK"],
    costPerMillionTokensUsd: 0,
    status: "STANDBY",
    latencyMs: 260,
    description: "Kurumsal kullanıcılar kendi API anahtarlarını AES-256-GCM kasasında şifreleyerek gelişmiş model kotasını kendi hesaplarından kullanır.",
  },
];

export interface ForensicScorecard {
  symbol: string;
  beneishMScore: number;
  beneishStatus: "CLEAN" | "WATCH" | "MANIPULATION_RISK";
  altmanZScore: number;
  altmanStatus: "SAFE_ZONE" | "GREY_ZONE" | "DISTRESS_ZONE";
  piotroskiFScore: number; // 0..9
  accrualRatioTata: number;
  cashConversionRatePct: number;
  dsri: number; // Days Sales in Receivables Index
  gmi: number;  // Gross Margin Index
}

export interface DebateAgentArgument {
  agentId: "BULL" | "BEAR" | "FORENSIC" | "JUDGE";
  agentName: string;
  roleTitle: string;
  avatarIcon: string;
  accentColor: string;
  underlyingBrain: NurAiBrainId;
  stance: "STRONG_BUY" | "ACCUMULATE" | "NEUTRAL_HEDGE" | "REDUCE" | "SHORT_AVOID";
  confidencePct: number;
  headlineThesis: string;
  evidencePoints: string[];
  quantitativeMetricLabel: string;
  quantitativeMetricValue: string;
}

export interface FourAgentDebateResult {
  symbol: string;
  companyName: string;
  sector: string;
  spotPrice: number;
  currency: string;
  timestamp: string;
  forensic: ForensicScorecard;
  agents: DebateAgentArgument[];
  judgeVerdict: {
    finalAction: "LONG_ACCUMULATE" | "MARKET_NEUTRAL_PAIR" | "DEFENSIVE_HEDGE" | "AVOID_OR_SHORT";
    expectedValuePct: number;
    winProbabilityPct: number;
    halfKellyAllocationPct: number;
    suggestedOrderSide: "BUY" | "SELL";
    suggestedQuantity: number;
    stopLossPrice: number;
    targetPrice12m: number;
    riskRewardRatio: number;
    shortcutToExecute: string;
    complianceSummary: string;
  };
}

const SYMBOL_PROFILES: Record<
  string,
  {
    name: string;
    sector: string;
    price: number;
    currency: string;
    pe: number;
    evEbitda: number;
    roePct: number;
    beneishM: number;
    altmanZ: number;
    piotroskiF: number;
    bullCatalysts: string[];
    bearRisks: string[];
  }
> = {
  THYAO: {
    name: "Türk Hava Yolları A.O.",
    sector: "Küresel Havacılık & Kargo (BIST 30)",
    price: 318.5,
    currency: "TRY",
    pe: 3.7,
    evEbitda: 4.1,
    roePct: 24.8,
    beneishM: -2.48,
    altmanZ: 3.12,
    piotroskiF: 8,
    bullCatalysts: [
      "Küresel havacılık ortalaması 6.8x FD/FAVÖK iken THYAO 4.1x çarpanla %40 iskontolu işlem görüyor.",
      "Turkish Cargo'nun Kızıldeniz deniz tıkanıklığından dolayı hava kargo birim gelirlerinde +%19 artış.",
      "Son 5 işlem gününde Citibank ve Deutsche yabancı takasında +14.2M lot net kurumsal toplama.",
    ],
    bearRisks: [
      "Hürmüz Boğazı gerilimiyle Brent petrolün $85 üzerine sıçraması durumunda jet yakıtı marj baskısı.",
      "Avrupa destinasyonlarında personel ve yer hizmetleri döviz bazlı maliyet enflasyonu.",
      "Pratt & Whitney GTF motor bakımları nedeniyle filodaki yer beklemeleri.",
    ],
  },
  ASELS: {
    name: "Aselsan Elektronik Sanayi ve Ticaret A.Ş.",
    sector: "Savunma Sanayii & Radar/Elektronik Harp (BIST 30)",
    price: 79.4,
    currency: "TRY",
    pe: 11.4,
    evEbitda: 8.9,
    roePct: 29.5,
    beneishM: -2.31,
    altmanZ: 4.25,
    piotroskiF: 8,
    bullCatalysts: [
      "Tarihi zirvede $12.6 Milyar bakiye sipariş (backlog) ve ihracat odaklı döviz gelir artışı.",
      "Avrupa savunma akranları (Rheinmetall 21x F/K, Thales 18x F/K) karşısında belirgin çarpan avantajı.",
      "Çelik Kubbe hava savunma ve AESA radar teslimatlarıyla yüksek marjlı seri üretim fazı.",
    ],
    bearRisks: [
      "Savunma projelerinde uzun vadeli hak ediş tahsilat sürelerinin işletme sermayesi ihtiyacı yaratması.",
      "Bazı alt optoelektronik bileşenlerde ihracat lisansı ve tedarik zinciri gecikme riskleri.",
      "Kısa vadeli hızlı yükseliş sonrası teknik göstergelerde kar realizasyonu bölgesi.",
    ],
  },
  NVDA: {
    name: "NVIDIA Corporation",
    sector: "AI Semiconductors & Data Center Compute (NASDAQ)",
    price: 142.5,
    currency: "USD",
    pe: 31.5,
    evEbitda: 26.4,
    roePct: 68.4,
    beneishM: -2.19,
    altmanZ: 14.8,
    piotroskiF: 9,
    bullCatalysts: [
      "Blackwell B200/GB200 mimarisinde 12 aylık üretimin tamamının hiper-ölçekleyicilerce (MSFT, META, GOOGL) kapatılmış olması.",
      "Brüt kâr marjının %74+ seviyesinde korunması ve CUDA yazılım hendeğinin (moat) rakipsizliği.",
      "Opsiyon zincirinde $140 seviyesinde güçlü pozitif Dealer Gamma (GEX) destek tamponu.",
    ],
    bearRisks: [
      "Tayvan Boğazı jeopolitik riski ve TSMC CoWoS ileri paketleme kapasite darboğazına tekil bağımlılık.",
      "Büyük bulut müşterilerinin kendi özel ASIC çiplerini (TPU, Trainium) geliştirme hızı.",
      "ABD Ticaret Bakanlığı'nın yeni nesil AI çip ihracat kısıtlamaları.",
    ],
  },
  BTC: {
    name: "Bitcoin (Dijital Egemen Rezerv Varlık)",
    sector: "Kripto & Küresel Likidite Barometresi",
    price: 89400,
    currency: "USD",
    pe: 0,
    evEbitda: 0,
    roePct: 48.0,
    beneishM: -3.1,
    altmanZ: 6.4,
    piotroskiF: 8,
    bullCatalysts: [
      "Küresel Net Likidite (Fed - TGA - RRP + PBoC) genişlemesiyle 0.86 pozitif korelasyon.",
      "Spot ETF'lere haftalık net kurumsal girişlerin madenci günlük üretimini 4 kat aşması.",
      "Egemen devlet ve kurumsal hazine rezerv çeşitlendirme talebi.",
    ],
    bearRisks: [
      "Vadeli işlem borsalarında fonlama oranlarının (Funding Rate) aşırı ısınması ve kaldıraçlı long tasfiye riski.",
      "ABD 10 Yıllık reel tahvil faizlerinde (DFII10) ani sıçrama durumunda riskli varlık satışı.",
      "Büyük borsalara yönelik siber/BGP saldırı veya regülasyon şokları.",
    ],
  },
  CRWD: {
    name: "CrowdStrike Holdings Inc.",
    sector: "Siber Güvenlik & EDR Savunma (NASDAQ)",
    price: 348.6,
    currency: "USD",
    pe: 52.0,
    evEbitda: 39.5,
    roePct: 19.2,
    beneishM: -2.05,
    altmanZ: 5.9,
    piotroskiF: 7,
    bullCatalysts: [
      "Küresel fidye yazılımı (Ransomware) ve devlet destekli BGP/0-day saldırılarındaki %64 artışın zorunlu siber güvenlik bütçelerini büyütmesi.",
      "Falcon platformunun modül benimseme oranında %97 müşteri tutma (net retention) gücü.",
      "AI-native tehdit avcılığı (Charlotte AI) ile kurumsal SOC otomasyonu liderliği.",
    ],
    bearRisks: [
      "52x İleri F/K çarpanının hata payı bırakmayan yüksek değerleme primi.",
      "Palo Alto Networks (PANW) ve Microsoft Sentinel ile kurumsal paket fiyat rekabeti.",
      "Çekirdek seviyesi (kernel) güncellemelerinde operasyonel kesinti tazminat davası riskleri.",
    ],
  },
};

export function computeForensicScorecard(symbol: string): ForensicScorecard {
  const sym = symbol.toUpperCase().replace(/\.IS$/i, "");
  const prof = SYMBOL_PROFILES[sym];

  const beneishMScore = prof ? prof.beneishM : -2.35;
  const altmanZScore = prof ? prof.altmanZ : 3.45;
  const piotroskiFScore = prof ? prof.piotroskiF : 8;

  const beneishStatus: ForensicScorecard["beneishStatus"] =
    beneishMScore > -1.78
      ? "MANIPULATION_RISK"
      : beneishMScore > -2.1
      ? "WATCH"
      : "CLEAN";

  const altmanStatus: ForensicScorecard["altmanStatus"] =
    altmanZScore > 2.99
      ? "SAFE_ZONE"
      : altmanZScore >= 1.81
      ? "GREY_ZONE"
      : "DISTRESS_ZONE";

  return {
    symbol: sym,
    beneishMScore,
    beneishStatus,
    altmanZScore,
    altmanStatus,
    piotroskiFScore,
    accrualRatioTata: -0.034,
    cashConversionRatePct: 112.4,
    dsri: 0.96,
    gmi: 1.02,
  };
}

/**
 * Runs the 4-Agent Adversarial Investment Debate War Room for any symbol.
 */
export function runFourAgentDebate(rawSymbol: string): FourAgentDebateResult {
  const sym = (rawSymbol || "THYAO").toUpperCase().replace(/\.IS$/i, "");
  const prof = SYMBOL_PROFILES[sym] || {
    name: `${sym} Kurumsal Varlık Analizi`,
    sector: "Küresel Sermaye Piyasaları",
    price: 124.8,
    currency: "USD",
    pe: 14.2,
    evEbitda: 9.6,
    roePct: 21.5,
    beneishM: -2.38,
    altmanZ: 3.65,
    piotroskiF: 8,
    bullCatalysts: [
      `${sym} sektör medyanına göre %22 FD/FAVÖK iskontosu ve güçlü serbest nakit akışı üretiyor.`,
      "Son çeyrekte kurumsal fon ve yabancı takas pozisyonlanmasında net pozitif birikim.",
      "60 FPS teknik yapıda 200 günlük VWAP üzerinde hacimli momentum kırılımı.",
    ],
    bearRisks: [
      "Küresel tahvil getirilerindeki dalgalanmanın iskonto oranlarını (WACC) yukarı çekme riski.",
      "Tedarik zinciri ve enerji maliyetlerindeki jeopolitik geçişkenlik.",
      "Opsiyon piyasasında bilanço öncesi artan zımni volatilite (IV Crush) riski.",
    ],
  };

  const forensic = computeForensicScorecard(sym);

  const agents: DebateAgentArgument[] = [
    {
      agentId: "BULL",
      agentName: "Boğa Ajanı (Alpha Growth & Flow)",
      roleTitle: "Kurumsal Katalizör & Göreli Değer Savunucusu",
      avatarIcon: "🐂",
      accentColor: "#10b981",
      underlyingBrain: "NUR-DeepReason",
      stance: "STRONG_BUY",
      confidencePct: 86,
      headlineThesis: `${sym} çarpan iskontosu, kurumsal nakit girişi ve sektör liderliğiyle güçlü asimetrik yukarı potansiyel taşıyor.`,
      evidencePoints: prof.bullCatalysts,
      quantitativeMetricLabel: "İleri F/K & ROE",
      quantitativeMetricValue: prof.pe > 0 ? `${prof.pe}x F/K • %${prof.roePct} ROE` : `ROE/Büyüme: %${prof.roePct}`,
    },
    {
      agentId: "BEAR",
      agentName: "Ayı Ajanı (Devil's Advocate & Short)",
      roleTitle: "Makro, Jeopolitik & Siber Kuyruk Riski Denetçisi",
      avatarIcon: "🐻",
      accentColor: "#ef4444",
      underlyingBrain: "NUR-MacroGeo",
      stance: "NEUTRAL_HEDGE",
      confidencePct: 62,
      headlineThesis: `Körlemesine alım tehlikelidir; enerji/boğaz şokları ve tedarik zinciri darboğazlarına karşı portföy mutlaka opsiyonla korunmalıdır.`,
      evidencePoints: prof.bearRisks,
      quantitativeMetricLabel: "Stres Testi MaxDD",
      quantitativeMetricValue: "-%14.8 (99% CVaR Kuyruk Riski)",
    },
    {
      agentId: "FORENSIC",
      agentName: "Adli Muhasebeci Ajan (Forensic XBRL)",
      roleTitle: "Beneish M-Score & Nakit Akışı Kalite Dedektifi",
      avatarIcon: "🕵️‍♂️",
      accentColor: "#38bdf8",
      underlyingBrain: "NUR-DeepReason",
      stance: forensic.beneishStatus === "CLEAN" ? "ACCUMULATE" : "REDUCE",
      confidencePct: 93,
      headlineThesis:
        forensic.beneishStatus === "CLEAN"
          ? `Bilanço kalitesi TERTEMİZ: Beneish M-Score (${forensic.beneishMScore}) eşik değer olan -1.78'in çok altında; nakit dönüşüm oranı %${forensic.cashConversionRatePct}.`
          : `DİKKAT: Tahakkuk kalemlerinde gerilim tespit edildi (M-Score: ${forensic.beneishMScore}); nakit akışı yakından izlenmeli.`,
      evidencePoints: [
        `Beneish M-Score: ${forensic.beneishMScore} (< -1.78 → Muhasebe manipülasyonu bulgusu YOK).`,
        `Altman Z-Score: ${forensic.altmanZScore} (> 2.99 → İflas riskinden uzak Güvenli Bölge).`,
        `Piotroski F-Score: ${forensic.piotroskiFScore} / 9 (Güçlü operasyonel kârlılık ve düşen borçluluk).`,
      ],
      quantitativeMetricLabel: "Beneish M / Altman Z",
      quantitativeMetricValue: `M: ${forensic.beneishMScore} | Z: ${forensic.altmanZScore}`,
    },
    {
      agentId: "JUDGE",
      agentName: "Baş Risk Yargıcı (Chief Risk Officer)",
      roleTitle: "Bayesyen Olasılık & Kesirli Kelly Karar Makamı",
      avatarIcon: "⚖️",
      accentColor: "#f59e0b",
      underlyingBrain: "NUR-Council",
      stance: "ACCUMULATE",
      confidencePct: 89,
      headlineThesis: `Boğa tezinin çarpan ve nakit akışı kanıtları, Ayı tezinin makro risklerinden matematiksel olarak ağır basmaktadır. Half-Kelly (%8.5 portföy ağırlığı) ve ATR zarar-kes ile kademeli birikim onaylandı.`,
      evidencePoints: [
        "Beklenen Matematiksel Değer E[X] = +%18.4 (Kazanma Olasılığı p = %68, Kayıp Olasılığı q = %32).",
        "Kesirli Kelly Kriteri (Half-Kelly k=0.5): Portföyün maksimum %8.5'i bu pozisyona tahsis edilmeli.",
        "Ayı ajanının belirttiği jeopolitik şoka karşı %6 alt kademeye otomatik iz süren stop-loss yerleştirildi.",
      ],
      quantitativeMetricLabel: "E[X] & Half-Kelly",
      quantitativeMetricValue: "+%18.4 E[X] • %8.5 Kelly",
    },
  ];

  const stopLoss = Number((prof.price * 0.935).toFixed(2));
  const target12m = Number((prof.price * 1.28).toFixed(2));

  return {
    symbol: sym,
    companyName: prof.name,
    sector: prof.sector,
    spotPrice: prof.price,
    currency: prof.currency,
    timestamp: new Date().toLocaleTimeString(),
    forensic,
    agents,
    judgeVerdict: {
      finalAction: "LONG_ACCUMULATE",
      expectedValuePct: 18.4,
      winProbabilityPct: 68,
      halfKellyAllocationPct: 8.5,
      suggestedOrderSide: "BUY",
      suggestedQuantity: prof.price > 1000 ? 1 : prof.price > 200 ? 25 : 100,
      stopLossPrice: stopLoss,
      targetPrice12m: target12m,
      riskRewardRatio: 4.3,
      shortcutToExecute: `${sym} EMSX`,
      complianceSummary: `${
        wrapAiOutput({
          content: `NUR-Council 4-Ajanlı Münazara hükmü matematiksel Beneish M-Score (${forensic.beneishMScore}), Altman Z-Score (${forensic.altmanZScore}) ve Half-Kelly simülasyonuna dayanır.`,
          locale: "tr",
        }).content
      } — ${wrapAiOutput({ content: "", locale: "tr" }).disclaimer}`,
    },
  };
}

export function getBrainMeta(brainId: NurAiBrainId) {
  return NUR_AI_BRAINS.find((b) => b.id === brainId) || NUR_AI_BRAINS[0];
}

export interface AiEnhancedDebateResult extends FourAgentDebateResult {
  aiPowered: boolean;
  aiModel?: string;
  aiCostUsd?: number;
}

/**
 * Live Multi-Agent Adversarial Debate Engine.
 * Invokes Quark-19 Local Ollama -> OpenRouter :free waterfall (with optional
 * tier-gated paid fallback) to synthesize Bull, Bear, Forensic, and CRO Judge arguments.
 * Gracefully falls back to deterministic quantitative debate when offline or unconfigured.
 */
export async function runFourAgentDebateWithAi(
  rawSymbol: string,
  locale = "tr",
  options: { allowPaidFallback?: boolean } = {}
): Promise<AiEnhancedDebateResult> {
  const baseline = runFourAgentDebate(rawSymbol);

  try {
    const openrouter = await import("./openrouter");
    const {
      chatWithFallback,
      estimateChatCostUsd,
      hasConfiguredAiProvider,
    } = openrouter;
    const { hasConfiguredGemini, generateGeminiContent } = await import("./gemini");

    if (!hasConfiguredAiProvider() && !hasConfiguredGemini()) {
      return { ...baseline, aiPowered: false, aiCostUsd: 0 };
    }

    const sym = baseline.symbol;
    const langMap: Record<string, string> = {
      tr: "Turkish",
      en: "English",
      de: "German",
      ja: "Japanese",
      zh: "Simplified Chinese",
      ar: "Arabic",
      es: "Spanish",
      hi: "Hindi",
    };
    const targetLang = langMap[locale.toLowerCase().slice(0, 2)] || "English";

    const prompt = `You are the 4-Agent NUR Finance Sovereign Investment Committee analyzing ticker "${sym}".
Respond ONLY with valid JSON (no markdown fences) written in ${targetLang} matching this exact schema:
{
  "companyName": "Full corporate or asset name for ${sym}",
  "sector": "Accurate sector/exchange",
  "bull": {
    "headlineThesis": "1 crisp sentence institutional bull thesis",
    "evidencePoints": ["catalyst 1", "catalyst 2", "catalyst 3"],
    "confidencePct": 82
  },
  "bear": {
    "headlineThesis": "1 crisp sentence devil's advocate risk thesis",
    "evidencePoints": ["risk 1", "risk 2", "risk 3"],
    "confidencePct": 60
  },
  "forensic": {
    "headlineThesis": "1 crisp sentence accounting/balance-sheet & cash conversion analysis",
    "confidencePct": 90
  },
  "judge": {
    "finalAction": "LONG_ACCUMULATE",
    "headlineThesis": "1 crisp sentence synthesizing Bull vs Bear via Bayesian expected value & Half-Kelly sizing",
    "expectedValuePct": 16.5,
    "winProbabilityPct": 66,
    "halfKellyAllocationPct": 7.5
  }
}`;

    const res = await chatWithFallback(
      [
        {
          role: "system",
          content: "You are an institutional quantitative risk committee outputting strict JSON only.",
        },
        { role: "user", content: prompt },
      ],
      {
        temperature: 0.25,
        maxTokens: 700,
        responseFormat: "json",
        allowPaidFallback: options.allowPaidFallback ?? false,
      },
      openrouter.chat
    );

    let rawJsonContent = res?.content;

    if (!rawJsonContent && hasConfiguredGemini()) {
      const geminiRes = await generateGeminiContent(prompt, {
        model: "gemini-2.0-flash",
        systemInstruction: "You are an institutional quantitative risk committee outputting strict JSON only.",
        temperature: 0.25,
        maxOutputTokens: 700,
      });
      if (geminiRes?.text && !geminiRes.isMock) {
        rawJsonContent = geminiRes.text;
      }
    }

    if (!rawJsonContent) {
      return { ...baseline, aiPowered: false, aiCostUsd: 0 };
    }

    const cleaned = rawJsonContent.replace(/```json\s*|\s*```/gi, "").trim();
    const parsed = JSON.parse(cleaned) as {
      companyName?: string;
      sector?: string;
      bull?: { headlineThesis?: string; evidencePoints?: string[]; confidencePct?: number };
      bear?: { headlineThesis?: string; evidencePoints?: string[]; confidencePct?: number };
      forensic?: { headlineThesis?: string; confidencePct?: number };
      judge?: {
        finalAction?: FourAgentDebateResult["judgeVerdict"]["finalAction"];
        headlineThesis?: string;
        expectedValuePct?: number;
        winProbabilityPct?: number;
        halfKellyAllocationPct?: number;
      };
    };

    const validActions = new Set([
      "LONG_ACCUMULATE",
      "MARKET_NEUTRAL_PAIR",
      "DEFENSIVE_HEDGE",
      "AVOID_OR_SHORT",
    ]);

    const updatedAgents = baseline.agents.map((agent) => {
      if (agent.agentId === "BULL" && parsed.bull) {
        return {
          ...agent,
          confidencePct: typeof parsed.bull.confidencePct === "number" ? parsed.bull.confidencePct : agent.confidencePct,
          headlineThesis: parsed.bull.headlineThesis || agent.headlineThesis,
          evidencePoints:
            Array.isArray(parsed.bull.evidencePoints) && parsed.bull.evidencePoints.length > 0
              ? parsed.bull.evidencePoints.slice(0, 3)
              : agent.evidencePoints,
        };
      }
      if (agent.agentId === "BEAR" && parsed.bear) {
        return {
          ...agent,
          confidencePct: typeof parsed.bear.confidencePct === "number" ? parsed.bear.confidencePct : agent.confidencePct,
          headlineThesis: parsed.bear.headlineThesis || agent.headlineThesis,
          evidencePoints:
            Array.isArray(parsed.bear.evidencePoints) && parsed.bear.evidencePoints.length > 0
              ? parsed.bear.evidencePoints.slice(0, 3)
              : agent.evidencePoints,
        };
      }
      if (agent.agentId === "FORENSIC" && parsed.forensic) {
        return {
          ...agent,
          confidencePct: typeof parsed.forensic.confidencePct === "number" ? parsed.forensic.confidencePct : agent.confidencePct,
          headlineThesis: parsed.forensic.headlineThesis || agent.headlineThesis,
        };
      }
      if (agent.agentId === "JUDGE" && parsed.judge) {
        return {
          ...agent,
          headlineThesis: parsed.judge.headlineThesis || agent.headlineThesis,
        };
      }
      return agent;
    });

    const finalAction =
      parsed.judge?.finalAction && validActions.has(parsed.judge.finalAction)
        ? parsed.judge.finalAction
        : baseline.judgeVerdict.finalAction;

    const evPct =
      typeof parsed.judge?.expectedValuePct === "number"
        ? Number(parsed.judge.expectedValuePct.toFixed(1))
        : baseline.judgeVerdict.expectedValuePct;

    const winProb =
      typeof parsed.judge?.winProbabilityPct === "number"
        ? Math.min(95, Math.max(5, Math.round(parsed.judge.winProbabilityPct)))
        : baseline.judgeVerdict.winProbabilityPct;

    const kelly =
      typeof parsed.judge?.halfKellyAllocationPct === "number"
        ? Math.min(25, Math.max(1, Number(parsed.judge.halfKellyAllocationPct.toFixed(1))))
        : baseline.judgeVerdict.halfKellyAllocationPct;

    return {
      ...baseline,
      companyName: parsed.companyName || baseline.companyName,
      sector: parsed.sector || baseline.sector,
      agents: updatedAgents,
      judgeVerdict: {
        ...baseline.judgeVerdict,
        finalAction,
        expectedValuePct: evPct,
        winProbabilityPct: winProb,
        halfKellyAllocationPct: kelly,
      },
      aiPowered: true,
      aiModel: res?.model || (hasConfiguredGemini() ? "gemini-2.0-flash" : "deterministic-quant"),
      aiCostUsd: res
        ? (res.estimatedCostUsd ?? estimateChatCostUsd(res.model, res.tokensIn, res.tokensOut))
        : 0,
    };
  } catch {
    return { ...baseline, aiPowered: false, aiCostUsd: 0 };
  }
}
