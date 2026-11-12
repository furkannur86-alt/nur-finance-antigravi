/**
 * Briefing Generator
 * Sprint 0 - Sabah/aksam piyasa brifingleri olusturma motoru
 *
 * LLM Sizinti Politikasi:
 *   - Tum model referanslari :free suffix selalesi kullanir
 *   - Ucretli model ASLA dogrudan cagirilmaz
 *   - Oncelik: Ollama local -> OpenRouter free -> OpenRouter free fallback zinciri
 */

import {
  chat,
  chatWithFallback,
  type ChatMessage,
  type ChatResponse,
  FREE_MODELS,
} from "@/lib/ai/openrouter";

/* ---------- Tip tanimlari ---------- */

export type BriefingType = "morning" | "midday" | "evening" | "flash";

export interface BriefingInput {
  type: BriefingType;
  /** Piyasa verileri ozeti */
  marketSummary: string;
  /** Onemli haberler */
  headlines: string[];
  /** Ilgili ticker'lar */
  tickers: string[];
  /** Bolge (orn: "TR", "US", "EU") */
  region: string;
  /** Opsiyonel ek baglem */
  context?: string;
}

export interface BriefingOutput {
  id: string;
  type: BriefingType;
  title: string;
  summary: string;
  sections: BriefingSection[];
  generatedAt: string;
  model: string;
  tokensUsed: { input: number; output: number };
}

export interface BriefingSection {
  heading: string;
  content: string;
  tickers?: string[];
  sentiment?: "bullish" | "bearish" | "neutral";
}

/* ---------- Model selale konfigurasyonu ---------- */

/**
 * LLM Sizinti Korumasi: Sadece :free suffix'li modeller kullanilir.
 * Ucretli model (deepseek/deepseek-chat, anthropic/claude-*, openai/gpt-4o vb.)
 * ASLA bu listede yer almaz.
 */
const BRIEFING_MODEL_WATERFALL: readonly string[] = [
  // Birincil: DeepSeek free
  "deepseek/deepseek-chat-v3.1:free",
  // Ikincil: Llama free
  "meta-llama/llama-3.3-70b-instruct:free",
  // Ucuncul: Qwen free
  "qwen/qwen-2.5-72b-instruct:free",
  // Dorduncul: Gemini free
  "google/gemini-2.0-flash-exp:free",
] as const;

/* ---------- Prompt sablonlari ---------- */

function buildSystemPrompt(type: BriefingType, region: string): string {
  const regionName =
    region === "TR" ? "Turkiye" : region === "US" ? "ABD" : region === "EU" ? "Avrupa" : region;

  const typeLabel: Record<BriefingType, string> = {
    morning: "Sabah Brifing",
    midday: "Ogle Guncelleme",
    evening: "Aksam Ozet",
    flash: "Acil Flas Brifing",
  };

  return `Sen NUR Finance Terminal icin profesyonel bir piyasa analisti asistanisin.
Gorev: ${regionName} piyasalari icin ${typeLabel[type]} olustur.
Kurallar:
- Kisa, net ve aksiyona donuk yaz
- Sayi ve istatistikleri dogrudan kaynak veriden al, ASLA kendin uretme
- Her bolumu ilgili ticker'larla iliskilendir
- Sentiment belirt (bullish/bearish/neutral)
- JSON formatinda yanit ver
Format:
{
  "title": "baslık",
  "summary": "2-3 cumle ozet",
  "sections": [
    {
      "heading": "bolum basligi",
      "content": "icerik",
      "tickers": ["TICKER1"],
      "sentiment": "neutral"
    }
  ]
}`;
}

function buildUserPrompt(input: BriefingInput): string {
  const headlines = input.headlines.map((h, i) => `${i + 1}. ${h}`).join("\n");
  return `Piyasa Verileri:
${input.marketSummary}

Onemli Haberler:
${headlines}

Ilgili Semboller: ${input.tickers.join(", ")}
${input.context ? `\nEk Baglem: ${input.context}` : ""}`;
}

/* ---------- Ana fonksiyonlar ---------- */

/**
 * Selale mantigi ile LLM'den brifing olusturur.
 * Her model basarisiz olursa siradaki :free modeli dener.
 * ASLA ucretli modele dusmez.
 */
async function generateWithWaterfall(
  messages: ChatMessage[]
): Promise<ChatResponse | null> {
  // Oncelik 1: Ollama local (ucretsiz)
  const localResult = await chatWithFallback(messages, {
    temperature: 0.3,
    maxTokens: 2048,
    responseFormat: "json",
  });
  if (localResult) return localResult;

  // Oncelik 2-N: OpenRouter free modelleri sirayla dene
  for (const model of BRIEFING_MODEL_WATERFALL) {
    const result = await chat(messages, {
      model,
      temperature: 0.3,
      maxTokens: 2048,
      responseFormat: "json",
    });
    if (result) return result;
  }

  return null;
}

/**
 * Piyasa brifing'i olusturur.
 *
 * @param input - Brifing girdileri
 * @returns BriefingOutput veya null (tum modeller basarisiz)
 */
export async function generateBriefing(
  input: BriefingInput
): Promise<BriefingOutput | null> {
  const messages: ChatMessage[] = [
    { role: "system", content: buildSystemPrompt(input.type, input.region) },
    { role: "user", content: buildUserPrompt(input) },
  ];

  const response = await generateWithWaterfall(messages);
  if (!response) return null;

  try {
    const parsed = JSON.parse(response.content) as {
      title?: string;
      summary?: string;
      sections?: BriefingSection[];
    };

    return {
      id: `briefing_${input.type}_${Date.now()}`,
      type: input.type,
      title: parsed.title || `${input.type} briefing`,
      summary: parsed.summary || "",
      sections: parsed.sections || [],
      generatedAt: new Date().toISOString(),
      model: response.model,
      tokensUsed: {
        input: response.tokensIn,
        output: response.tokensOut,
      },
    };
  } catch {
    // JSON parse hatasi - ham yaniti ozet olarak kullan
    return {
      id: `briefing_${input.type}_${Date.now()}`,
      type: input.type,
      title: `${input.region} ${input.type} briefing`,
      summary: response.content.slice(0, 500),
      sections: [],
      generatedAt: new Date().toISOString(),
      model: response.model,
      tokensUsed: {
        input: response.tokensIn,
        output: response.tokensOut,
      },
    };
  }
}

/**
 * Flas brifing olusturur - acil piyasa olaylari icin
 */
export async function generateFlashBriefing(
  headline: string,
  tickers: string[],
  region: string
): Promise<BriefingOutput | null> {
  return generateBriefing({
    type: "flash",
    marketSummary: headline,
    headlines: [headline],
    tickers,
    region,
    context: "Bu bir acil piyasa olayi. Kisa ve net ol.",
  });
}
