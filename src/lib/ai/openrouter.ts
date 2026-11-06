/**
 * OpenRouter LLM gateway client.
 * Access to 300+ models (OpenAI, Anthropic, DeepSeek, Qwen, Llama, …) through
 * one API, with free tiers for several open-weight models.
 *
 * Policy for the NUR Finance stack:
 *   1. Local Ollama first (NUR_PREFER_LOCAL_AI=true, free)
 *   2. OpenRouter free models (fallback for overflow)
 *   3. OpenRouter paid models (specific premium analyses only)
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
  model?: string;                 // default: free-ish model
  temperature?: number;
  maxTokens?: number;
  stream?: false;                 // streaming not supported in this helper
  responseFormat?: "json" | "text";
}

export interface ChatResponse {
  content: string;
  model: string;
  tokensIn: number;
  tokensOut: number;
  finishReason: string;
}

/** Recommended free / cheap models at the time of writing. */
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
} as const;

export async function chat(messages: ChatMessage[], opts: ChatOptions = {}): Promise<ChatResponse | null> {
  const k = key();
  if (!k) return null;

  const body: Record<string, unknown> = {
    model: opts.model ?? FREE_MODELS[0],
    messages,
    temperature: opts.temperature ?? 0.3,
    max_tokens: opts.maxTokens ?? 1024,
  };
  if (opts.responseFormat === "json") {
    body.response_format = { type: "json_object" };
  }

  try {
    const r = await fetch(`${BASE}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${k}`,
        "HTTP-Referer": "https://nur.finance",
        "X-Title": "NUR Finance Terminal",
      },
      body: JSON.stringify(body),
    });
    if (!r.ok) return null;
    const data = await r.json() as {
      choices?: Array<{ message?: { content?: string }; finish_reason?: string }>;
      model?: string;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    const choice = data.choices?.[0];
    const content = choice?.message?.content ?? "";
    if (!content) return null;
    return {
      content,
      model: data.model ?? body.model as string,
      tokensIn: data.usage?.prompt_tokens ?? 0,
      tokensOut: data.usage?.completion_tokens ?? 0,
      finishReason: choice?.finish_reason ?? "stop",
    };
  } catch {
    return null;
  }
}

/** Try local Ollama first; on failure, fall back to OpenRouter free model. */
export async function chatWithFallback(messages: ChatMessage[], opts: ChatOptions = {}): Promise<ChatResponse | null> {
  if (process.env.NUR_PREFER_LOCAL_AI !== "false") {
    const local = await chatOllama(messages, opts);
    if (local) return local;
  }
  return chat(messages, opts);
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
    const data = await r.json() as {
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
    };
  } catch {
    return null;
  }
}
