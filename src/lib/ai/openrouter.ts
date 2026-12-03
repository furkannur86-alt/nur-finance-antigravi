/**
 * OpenRouter LLM gateway client.
 * Access to 300+ models (OpenAI, Anthropic, DeepSeek, Qwen, Llama, …) through
 * one API, with free tiers for several open-weight models.
 *
 * Policy for the NUR Finance stack (Margin Protection v8.1):
 *   1. Local Ollama / Quark-19 cluster first (NUR_PREFER_LOCAL_AI !== "false", $0)
 *   2. OpenRouter :free model waterfall ($0)
 *   3. Paid fallback ONLY when caller opts in (allowPaidFallback: true per tier quota)
 */

const BASE = "https://openrouter.ai/api/v1";

function key(): string {
  return process.env.OPENROUTER_API_KEY || "";
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatOptions {
  model?: string;                 // default: FREE_MODELS waterfall
  temperature?: number;
  maxTokens?: number;
  stream?: false;                 // streaming not supported in this helper
  responseFormat?: "json" | "text";
  allowPaidFallback?: boolean;    // gated by TIER_CATALOG[tier].aiQuota
  paidFallbackModel?: string;     // optional paid fallback model when free waterfall is exhausted
}

export interface ChatResponse {
  content: string;
  model: string;
  tokensIn: number;
  tokensOut: number;
  finishReason: string;
  estimatedCostUsd?: number;
}

/** Recommended free models tried in order by chatWithFallback(). */
export const FREE_MODELS = [
  "deepseek/deepseek-chat-v3.1:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "qwen/qwen-2.5-72b-instruct:free",
  "google/gemini-2.0-flash-exp:free",
] as const;

export const PREMIUM_MODELS = {
  reasoning: "anthropic/claude-sonnet-4.5",
  cheap: "openai/gpt-4o-mini",
  longContext: "google/gemini-2.5-pro",
  paidFallback: "deepseek/deepseek-chat",
} as const;

const MODEL_PRICING_PER_M_USD: Record<string, { in: number; out: number }> = {
  "deepseek/deepseek-chat": { in: 0.27, out: 1.1 },
  "deepseek/deepseek-r1": { in: 0.55, out: 2.19 },
  "openai/gpt-4o-mini": { in: 0.15, out: 0.6 },
  "anthropic/claude-sonnet-4.5": { in: 3.0, out: 15.0 },
  "google/gemini-2.5-pro": { in: 1.25, out: 10.0 },
};

export function isZeroCostModel(model: string | undefined): boolean {
  if (!model) return true;
  return model.startsWith("ollama:") || model.endsWith(":free");
}

export function estimateChatCostUsd(model: string, tokensIn: number, tokensOut: number): number {
  if (isZeroCostModel(model)) return 0;
  const rate = MODEL_PRICING_PER_M_USD[model] ?? { in: 0.5, out: 1.5 };
  if (tokensIn === 0 && tokensOut === 0) {
    // Conservative minimum when upstream omits usage metadata on a paid call
    return 0.0005;
  }
  return Number(((tokensIn * rate.in + tokensOut * rate.out) / 1_000_000).toFixed(6));
}

export function hasConfiguredAiProvider(): boolean {
  const localConfigured =
    process.env.NUR_PREFER_LOCAL_AI !== "false" &&
    Boolean(process.env.OLLAMA_BASE_URL && process.env.OLLAMA_MODEL);
  return localConfigured || Boolean(key());
}

export async function chat(messages: ChatMessage[], opts: ChatOptions = {}): Promise<ChatResponse | null> {
  const k = key();
  if (!k) return null;

  const targetModel = opts.model ?? FREE_MODELS[0];
  const body: Record<string, unknown> = {
    model: targetModel,
    messages,
    temperature: opts.temperature ?? 0.3,
    max_tokens: opts.maxTokens ?? 1024,
  };
  if (opts.responseFormat === "json") {
    body.response_format = { type: "json_object" };
  }

  const runRequest = async (useJsonFormat: boolean): Promise<Response> => {
    const payload = { ...body };
    if (!useJsonFormat) {
      delete payload.response_format;
    }
    return fetch(`${BASE}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${k}`,
        "HTTP-Referer": "https://nurfinance.com",
        "X-Title": "NUR Finance Terminal",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(25000),
    });
  };

  try {
    let r = await runRequest(opts.responseFormat === "json");
    // Some OpenRouter :free providers reject `response_format: { type: "json_object" }` with 400/422;
    // retry cleanly without `response_format` so JSON fallback callers still receive structured text.
    if (!r.ok && opts.responseFormat === "json" && (r.status === 400 || r.status === 422)) {
      r = await runRequest(false);
    }
    if (!r.ok) return null;
    const data = (await r.json()) as {
      choices?: Array<{ message?: { content?: string }; finish_reason?: string }>;
      model?: string;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    const choice = data.choices?.[0];
    let content = choice?.message?.content ?? "";
    if (!content) return null;

    if (opts.responseFormat === "json") {
      content = normalizeJsonContent(content);
    }

    const resolvedModel = data.model ?? targetModel;
    const tokensIn = data.usage?.prompt_tokens ?? 0;
    const tokensOut = data.usage?.completion_tokens ?? 0;
    return {
      content,
      model: resolvedModel,
      tokensIn,
      tokensOut,
      finishReason: choice?.finish_reason ?? "stop",
      estimatedCostUsd: estimateChatCostUsd(resolvedModel, tokensIn, tokensOut),
    };
  } catch {
    return null;
  }
}

/**
 * Strips markdown code fences and extracts valid JSON object/array when a fallback model wraps JSON.
 */
function normalizeJsonContent(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  try {
    JSON.parse(fenced);
    return fenced;
  } catch {
    const startIdx = fenced.indexOf("{");
    const endIdx = fenced.lastIndexOf("}");
    if (startIdx >= 0 && endIdx > startIdx) {
      const candidate = fenced.slice(startIdx, endIdx + 1);
      try {
        JSON.parse(candidate);
        return candidate;
      } catch {
        return raw;
      }
    }
    return raw;
  }
}

/**
 * Margin-protected waterfall:
 * 1. Local Ollama / Quark-19 cluster ($0)
 * 2. OpenRouter :free model waterfall ($0)
 * 3. Optional paid fallback ONLY when `opts.allowPaidFallback === true`
 */
export async function chatWithFallback(
  messages: ChatMessage[],
  opts: ChatOptions = {},
  chatFn: typeof chat = chat
): Promise<ChatResponse | null> {
  if (process.env.NUR_PREFER_LOCAL_AI !== "false") {
    const local = await chatOllama(messages, opts);
    if (local) return local;
  }

  // If caller explicitly passed a zero-cost model, try it first
  if (opts.model && isZeroCostModel(opts.model)) {
    const explicitFree = await chatFn(messages, opts);
    if (explicitFree) return explicitFree;
  }

  // Waterfall across OpenRouter :free models
  for (const freeModel of FREE_MODELS) {
    if (opts.model === freeModel) continue;
    const res = await chatFn(messages, { ...opts, model: freeModel });
    if (res) return res;
  }

  // Paid fallback is strictly gated behind tier quota approval
  if (opts.allowPaidFallback) {
    const paidModel =
      opts.paidFallbackModel ??
      (opts.model && !isZeroCostModel(opts.model) ? opts.model : PREMIUM_MODELS.paidFallback);
    return chatFn(messages, { ...opts, model: paidModel });
  }

  return null;
}

async function chatOllama(messages: ChatMessage[], opts: ChatOptions): Promise<ChatResponse | null> {
  const baseUrl = process.env.OLLAMA_BASE_URL;
  const model = process.env.OLLAMA_MODEL;
  if (!baseUrl || !model) return null;
  try {
    const r = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages,
        stream: false,
        options: {
          temperature: opts.temperature ?? 0.3,
          num_predict: opts.maxTokens ?? 1024,
        },
      }),
      signal: AbortSignal.timeout(60000),
    });
    if (!r.ok) return null;
    const data = (await r.json()) as {
      message?: { content?: string };
      prompt_eval_count?: number;
      eval_count?: number;
      done_reason?: string;
    };
    const content = data.message?.content ?? "";
    if (!content) return null;
    return {
      content,
      model: `ollama:${model}`,
      tokensIn: data.prompt_eval_count ?? 0,
      tokensOut: data.eval_count ?? 0,
      finishReason: data.done_reason ?? "stop",
      estimatedCostUsd: 0,
    };
  } catch {
    return null;
  }
}
