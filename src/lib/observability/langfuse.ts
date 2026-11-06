/**
 * Langfuse LLM observability — lightweight direct-HTTP wrapper.
 * No SDK dependency; we only need `/trace` + `/generation` + `/score`.
 *
 * Env:
 *   LANGFUSE_HOST         (default https://cloud.langfuse.com)
 *   LANGFUSE_PUBLIC_KEY   pk-lf-...
 *   LANGFUSE_SECRET_KEY   sk-lf-...
 *
 * Returns silently (no throw) when keys are missing, so routes keep serving.
 */

function host(): string {
  return process.env.LANGFUSE_HOST || "https://cloud.langfuse.com";
}

function auth(): string | null {
  const pk = process.env.LANGFUSE_PUBLIC_KEY;
  const sk = process.env.LANGFUSE_SECRET_KEY;
  if (!pk || !sk) return null;
  return "Basic " + Buffer.from(`${pk}:${sk}`).toString("base64");
}

export interface TraceInput {
  id?: string;                // if omitted, Langfuse generates one
  name: string;
  userId?: string;
  sessionId?: string;
  input?: unknown;
  output?: unknown;
  metadata?: Record<string, unknown>;
  tags?: string[];
  release?: string;
}

export interface GenerationInput {
  traceId: string;
  name: string;
  model: string;
  modelParameters?: Record<string, unknown>;
  input?: unknown;
  output?: unknown;
  usage?: { promptTokens?: number; completionTokens?: number; totalTokens?: number };
  startTime?: string;
  endTime?: string;
  statusMessage?: string;
  level?: "DEBUG" | "DEFAULT" | "WARNING" | "ERROR";
}

async function ingest(items: Array<Record<string, unknown>>): Promise<void> {
  const a = auth();
  if (!a) return;
  try {
    await fetch(`${host()}/api/public/ingestion`, {
      method: "POST",
      headers: { Authorization: a, "Content-Type": "application/json" },
      body: JSON.stringify({ batch: items }),
      // fire-and-forget; don't delay the request chain
    });
  } catch {
    // never block the caller
  }
}

export async function trace(t: TraceInput): Promise<string | null> {
  const a = auth();
  if (!a) return null;
  const id = t.id ?? crypto.randomUUID();
  await ingest([
    {
      id: crypto.randomUUID(),
      type: "trace-create",
      timestamp: new Date().toISOString(),
      body: { ...t, id },
    },
  ]);
  return id;
}

export async function generation(g: GenerationInput): Promise<void> {
  await ingest([
    {
      id: crypto.randomUUID(),
      type: "generation-create",
      timestamp: new Date().toISOString(),
      body: { ...g, id: crypto.randomUUID() },
    },
  ]);
}

export async function score(traceId: string, name: string, value: number, comment?: string): Promise<void> {
  await ingest([
    {
      id: crypto.randomUUID(),
      type: "score-create",
      timestamp: new Date().toISOString(),
      body: { id: crypto.randomUUID(), traceId, name, value, comment },
    },
  ]);
}

/**
 * Convenience wrapper: trace an LLM call end-to-end.
 *   const out = await withTrace("fetch-earnings", async (trace) => {
 *     const t0 = Date.now();
 *     const r = await openai.chat(...);
 *     await generation({ traceId: trace, name: "earnings-prompt", model: "gpt-4o-mini", ... });
 *     return r;
 *   });
 */
export async function withTrace<T>(
  name: string,
  fn: (traceId: string) => Promise<T>,
  extra: Partial<TraceInput> = {}
): Promise<T> {
  const traceId = (await trace({ name, ...extra })) ?? crypto.randomUUID();
  return fn(traceId);
}
