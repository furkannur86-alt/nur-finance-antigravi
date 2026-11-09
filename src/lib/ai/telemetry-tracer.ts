/**
 * NUR Finance AI Swarm & LLM Telemetry Tracer
 * 
 * Provides OpenTelemetry & Langfuse-compatible tracing:
 * - Latency tracking per LLM / Swarm call
 * - Token count estimation (prompt tokens, completion tokens)
 * - Model cost calculation ($USD per 1k tokens)
 * - Tool execution latency and failure rate telemetry
 */

export interface SpanRecord {
  traceId: string;
  spanId: string;
  name: string;
  model?: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  costUsd: number;
  latencyMs: number;
  status: "success" | "error";
  metadata?: Record<string, unknown>;
  timestamp: string;
}

// Model pricing per 1M tokens ($USD)
const MODEL_PRICING: Record<string, { prompt: number; completion: number }> = {
  "claude-3-5-sonnet": { prompt: 3.0, completion: 15.0 },
  "gpt-4o": { prompt: 2.5, completion: 10.0 },
  "llama-3.3-70b": { prompt: 0.15, completion: 0.6 },
  "deepseek-r1": { prompt: 0.55, completion: 2.19 },
  "local-ollama": { prompt: 0.0, completion: 0.0 },
};

const traceLog: SpanRecord[] = [];

export function startTrace(traceName: string): { traceId: string; startTime: number } {
  return {
    traceId: `trc_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 7)}`,
    startTime: Date.now(),
  };
}

export function recordAiSpan(params: {
  traceId: string;
  name: string;
  model: string;
  promptText?: string;
  completionText?: string;
  promptTokens?: number;
  completionTokens?: number;
  startTime: number;
  status?: "success" | "error";
  metadata?: Record<string, unknown>;
}): SpanRecord {
  const endTime = Date.now();
  const latencyMs = endTime - params.startTime;

  // Rough estimation: 1 token ~ 4 chars if not explicitly given
  const pTokens = params.promptTokens ?? Math.ceil((params.promptText?.length ?? 0) / 4);
  const cTokens = params.completionTokens ?? Math.ceil((params.completionText?.length ?? 0) / 4);
  const totalTokens = pTokens + cTokens;

  const pricing = MODEL_PRICING[params.model] ?? { prompt: 1.0, completion: 2.0 };
  const costUsd = (pTokens / 1_000_000) * pricing.prompt + (cTokens / 1_000_000) * pricing.completion;

  const record: SpanRecord = {
    traceId: params.traceId,
    spanId: `spn_${Math.random().toString(36).substring(2, 9)}`,
    name: params.name,
    model: params.model,
    promptTokens: pTokens,
    completionTokens: cTokens,
    totalTokens,
    costUsd: Number(costUsd.toFixed(6)),
    latencyMs,
    status: params.status ?? "success",
    metadata: params.metadata,
    timestamp: new Date().toISOString(),
  };

  traceLog.push(record);
  if (traceLog.length > 500) {
    traceLog.shift(); // keep rolling 500 traces
  }

  return record;
}

export function getTelemetrySummary() {
  const totalSpans = traceLog.length;
  const totalTokens = traceLog.reduce((acc, s) => acc + s.totalTokens, 0);
  const totalCost = traceLog.reduce((acc, s) => acc + s.costUsd, 0);
  const avgLatency = totalSpans > 0 ? traceLog.reduce((acc, s) => acc + s.latencyMs, 0) / totalSpans : 0;

  return {
    totalSpans,
    totalTokens,
    totalCostUsd: Number(totalCost.toFixed(4)),
    averageLatencyMs: Math.round(avgLatency),
    recentSpans: traceLog.slice(-20),
  };
}

