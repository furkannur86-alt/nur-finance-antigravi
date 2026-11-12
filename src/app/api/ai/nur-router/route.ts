import { NextRequest, NextResponse } from "next/server";
import {
  NurAiBrainId,
  NUR_AI_BRAINS,
  parseAndChoreograph,
  synthesizeGenerativeWidgetWithAi,
} from "@/lib/terminal/omni-engine";
import {
  ZERO_COST_MESH_LAYERS,
  runFourAgentDebateWithAi,
} from "@/lib/ai/nur-ai-mesh";
import {
  AiQuotaPolicy,
  TIER_CATALOG,
  TierId,
  resolveTierId,
} from "@/lib/config/tierCatalog";
import { PanelView } from "@/types";

const MAX_CACHE_ENTRIES = 200;
const semanticCache = new Map<string, { timestamp: number; payload: unknown }>();
const CACHE_TTL_MS = 5 * 60 * 1000;

/**
 * Bounded per-subject daily AI quota tracker.
 * Production hook: back with Redis `INCR` + `EXPIRE 86400` or Supabase `ai_usage_ledger`.
 */
const MAX_QUOTA_BUCKETS = 1000;
const dailyQuotaUsage = new Map<string, { queriesToday: number; estimatedCostUsd: number }>();

function setBoundedCache(key: string, payload: unknown): void {
  if (semanticCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = semanticCache.keys().next().value;
    if (oldest) semanticCache.delete(oldest);
  }
  semanticCache.set(key, { timestamp: Date.now(), payload });
}

function getClientSubject(req: NextRequest): string {
  return (
    req.headers.get("x-nur-user-id") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "anonymous"
  );
}

function checkAndIncrementTierQuota(
  req: NextRequest,
  tier: TierId
): { allowed: true; quota: AiQuotaPolicy; usedToday: number } | { allowed: false; quota: AiQuotaPolicy; usedToday: number } {
  const quota = TIER_CATALOG[tier].aiQuota;
  const utcDay = new Date().toISOString().slice(0, 10);
  const bucketKey = `${getClientSubject(req)}:${tier}:${utcDay}`;
  const current = dailyQuotaUsage.get(bucketKey) ?? { queriesToday: 0, estimatedCostUsd: 0 };

  if (current.queriesToday >= quota.dailyQueries) {
    return { allowed: false, quota, usedToday: current.queriesToday };
  }

  if (dailyQuotaUsage.size >= MAX_QUOTA_BUCKETS && !dailyQuotaUsage.has(bucketKey)) {
    const oldest = dailyQuotaUsage.keys().next().value;
    if (oldest) dailyQuotaUsage.delete(oldest);
  }

  const nextCount = current.queriesToday + 1;
  dailyQuotaUsage.set(bucketKey, {
    queriesToday: nextCount,
    estimatedCostUsd: current.estimatedCostUsd,
  });

  return { allowed: true, quota, usedToday: nextCount };
}

function recordBucketCost(req: NextRequest, tier: TierId, costUsd: number): void {
  if (costUsd <= 0) return;
  const utcDay = new Date().toISOString().slice(0, 10);
  const bucketKey = `${getClientSubject(req)}:${tier}:${utcDay}`;
  const current = dailyQuotaUsage.get(bucketKey);
  if (current) {
    current.estimatedCostUsd = Number((current.estimatedCostUsd + costUsd).toFixed(6));
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get("symbol") || "THYAO";
  const mode = searchParams.get("mode") || "status";
  const locale = searchParams.get("locale") || "tr";
  const tier = resolveTierId(req.headers.get("x-nur-tier") || searchParams.get("tier")) ?? "observer";
  const quota = TIER_CATALOG[tier].aiQuota;

  if (mode === "debate") {
    const cacheKey = `debate:${symbol.toUpperCase()}:${locale}`;
    const cached = semanticCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return NextResponse.json({
        ...(cached.payload as Record<string, unknown>),
        cacheHit: true,
        costUsd: 0,
      });
    }

    const quotaGate = checkAndIncrementTierQuota(req, tier);
    if (!quotaGate.allowed) {
      return NextResponse.json(
        {
          status: "RATE_LIMITED",
          tierId: tier,
          dailyQuota: quotaGate.quota.dailyQueries,
          usedToday: quotaGate.usedToday,
          message: `Daily AI query quota (${quotaGate.quota.dailyQueries}/day) exceeded for tier '${tier}'.`,
        },
        { status: 429 }
      );
    }

    const debate = await runFourAgentDebateWithAi(symbol, locale, {
      allowPaidFallback: quotaGate.quota.allowDeepSeekPaidFallback,
    });
    const costUsd = debate.aiCostUsd ?? 0;
    recordBucketCost(req, tier, costUsd);

    const payload = {
      status: "OK",
      tierId: tier,
      quotaRemaining: Math.max(0, quotaGate.quota.dailyQueries - quotaGate.usedToday),
      costUsd,
      providerLayer: debate.aiPowered
        ? `Katman 3/5 — Quark-19 & OpenRouter Waterfall (${debate.aiModel || "free"}) + Katman 4 Cache`
        : "Katman 1/4 — Deterministik Kurumsal Kantitatif Motor + Semantik Cache",
      debate,
    };
    setBoundedCache(cacheKey, payload);
    return NextResponse.json(payload);
  }

  return NextResponse.json({
    status: "OK",
    service: "NUR AI 6-Layer Margin-Protected Multi-Model Mesh",
    tierId: tier,
    tierQuotaPolicy: quota,
    costToUserUsd: 0,
    brains: NUR_AI_BRAINS,
    meshLayers: ZERO_COST_MESH_LAYERS,
    cacheEntries: semanticCache.size,
    timestamp: new Date().toISOString(),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const query = String(body.query || body.prompt || "").trim();
    const brain = (body.brain as NurAiBrainId) || "NUR-Flash";
    const symbol = String(body.symbol || "NVDA").toUpperCase();
    const locale = String(body.locale || "tr");
    const currentView = (body.currentView as PanelView) || "dashboard";
    const action = String(body.action || "choreograph");
    const tier =
      resolveTierId(req.headers.get("x-nur-tier") || (body.tierId as string | undefined)) ?? "observer";

    const cacheKey = `${action}:${brain}:${symbol}:${locale}:${query.toLowerCase()}`;
    const cached = semanticCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return NextResponse.json({
        ...(cached.payload as Record<string, unknown>),
        cacheHit: true,
        costUsd: 0,
        routedLayer: "Katman 4 — Semantik Ortak Hafıza (<2.4ms, $0.00)",
      });
    }

    const quotaGate = checkAndIncrementTierQuota(req, tier);
    if (!quotaGate.allowed) {
      return NextResponse.json(
        {
          status: "RATE_LIMITED",
          tierId: tier,
          dailyQuota: quotaGate.quota.dailyQueries,
          usedToday: quotaGate.usedToday,
          message: `Daily AI query quota (${quotaGate.quota.dailyQueries}/day) exceeded for tier '${tier}'.`,
        },
        { status: 429 }
      );
    }

    if (action === "debate") {
      const debate = await runFourAgentDebateWithAi(symbol, locale, {
        allowPaidFallback: quotaGate.quota.allowDeepSeekPaidFallback,
      });
      const costUsd = debate.aiCostUsd ?? 0;
      recordBucketCost(req, tier, costUsd);

      const payload = {
        status: "OK",
        tierId: tier,
        quotaRemaining: Math.max(0, quotaGate.quota.dailyQueries - quotaGate.usedToday),
        costUsd,
        routedLayer: debate.aiPowered
          ? `Katman 3/5 — Quark-19 & OpenRouter Waterfall (${debate.aiModel || "free"})`
          : "Katman 1/4 — Deterministik 4-Ajan Kantitatif Konsey ($0.00)",
        debate,
      };
      setBoundedCache(cacheKey, payload);
      return NextResponse.json(payload);
    }

    if (action === "generate-ui") {
      const widget = await synthesizeGenerativeWidgetWithAi(query, symbol, {
        allowPaidFallback: quotaGate.quota.allowDeepSeekPaidFallback,
      });
      const costUsd = widget.aiCostUsd ?? 0;
      recordBucketCost(req, tier, costUsd);

      const payload = {
        status: "OK",
        tierId: tier,
        quotaRemaining: Math.max(0, quotaGate.quota.dailyQueries - quotaGate.usedToday),
        costUsd,
        routedLayer: widget.aiPowered
          ? `Katman 3/5 — Quark-19 & OpenRouter QuantCoder (${widget.aiModel || "free"})`
          : "Katman 1/2 — NUR-QuantCoder Sandbox Synthesizer ($0.00)",
        widget,
      };
      setBoundedCache(cacheKey, payload);
      return NextResponse.json(payload);
    }

    const choreography = parseAndChoreograph(query, brain, symbol, currentView);
    const payload = {
      status: "OK",
      tierId: tier,
      quotaRemaining: Math.max(0, quotaGate.quota.dailyQueries - quotaGate.usedToday),
      costUsd: 0,
      cacheHit: false,
      routedLayer:
        choreography.executionLatencyMs <= 1.0
          ? "Katman 1 — Deterministik Omni-Lexer + WebGPU ($0.00)"
          : "Katman 3/5 — Quark-19 Local Ollama & OmniRoute Free Waterfall ($0.00)",
      choreography,
    };

    setBoundedCache(cacheKey, payload);
    return NextResponse.json(payload);
  } catch (err) {
    return NextResponse.json(
      {
        status: "ERROR",
        message: err instanceof Error ? err.message : "NUR AI Router error",
      },
      { status: 400 }
    );
  }
}
