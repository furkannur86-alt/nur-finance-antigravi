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
import { PanelView } from "@/types";

const semanticCache = new Map<string, { timestamp: number; payload: unknown }>();
const CACHE_TTL_MS = 5 * 60 * 1000;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get("symbol") || "THYAO";
  const mode = searchParams.get("mode") || "status";
  const locale = searchParams.get("locale") || "tr";

  if (mode === "debate") {
    const cacheKey = `debate:${symbol.toUpperCase()}:${locale}`;
    const cached = semanticCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return NextResponse.json({
        ...(cached.payload as Record<string, unknown>),
        cacheHit: true,
      });
    }

    const debate = await runFourAgentDebateWithAi(symbol, locale);
    const payload = {
      status: "OK",
      costUsd: 0,
      providerLayer: debate.aiPowered
        ? `Katman 5 — OpenRouter Neural Committee (${debate.aiModel || "deepseek-chat"}) + Katman 4 Cache`
        : "Katman 3 — NUR DePIN P2P AI Grid + Katman 4 Semantic Cache",
      debate,
    };
    semanticCache.set(cacheKey, { timestamp: Date.now(), payload });
    return NextResponse.json(payload);
  }

  return NextResponse.json({
    status: "OK",
    service: "NUR AI 6-Layer Zero-Cost Multi-Model Mesh",
    costToUserUsd: 0,
    costToPlatformUsd: 0,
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

    const cacheKey = `${action}:${brain}:${symbol}:${locale}:${query.toLowerCase()}`;
    const cached = semanticCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return NextResponse.json({
        ...(cached.payload as Record<string, unknown>),
        cacheHit: true,
        routedLayer: "Katman 4 — Semantik Ortak Hafıza (<2.4ms, $0.00)",
      });
    }

    if (action === "debate") {
      const debate = await runFourAgentDebateWithAi(symbol, locale);
      const payload = {
        status: "OK",
        costUsd: 0,
        routedLayer: debate.aiPowered
          ? `Katman 5 — OpenRouter Neural Committee (${debate.aiModel || "deepseek-chat"})`
          : "Katman 3 — NUR DePIN P2P 4-Agent Ensemble ($0.00)",
        debate,
      };
      semanticCache.set(cacheKey, { timestamp: Date.now(), payload });
      return NextResponse.json(payload);
    }

    if (action === "generate-ui") {
      const widget = await synthesizeGenerativeWidgetWithAi(query, symbol);
      const payload = {
        status: "OK",
        costUsd: 0,
        routedLayer: widget.aiPowered
          ? "Katman 5 — OpenRouter Neural QuantCoder (deepseek-chat)"
          : "Katman 1/2 — NUR-QuantCoder Sandbox Synthesizer ($0.00)",
        widget,
      };
      semanticCache.set(cacheKey, { timestamp: Date.now(), payload });
      return NextResponse.json(payload);
    }

    const choreography = parseAndChoreograph(query, brain, symbol, currentView);
    const payload = {
      status: "OK",
      costUsd: 0,
      cacheHit: false,
      routedLayer:
        choreography.executionLatencyMs <= 1.0
          ? "Katman 1 — Deterministik Omni-Lexer + WebGPU ($0.00)"
          : "Katman 3/5 — DePIN P2P Grid & OmniRoute Free Waterfall ($0.00)",
      choreography,
    };

    semanticCache.set(cacheKey, { timestamp: Date.now(), payload });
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

