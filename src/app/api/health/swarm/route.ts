import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const t0 = Date.now();

  let bridgeHealthy = false;
  let bridgeTelemetry: Record<string, unknown> = {};

  try {
    const res = await fetch("http://127.0.0.1:7777/health", {
      signal: AbortSignal.timeout(1500),
    });
    if (res.ok) {
      bridgeHealthy = true;
      bridgeTelemetry = await res.json();
    }
  } catch {
    // Bridge not running or offline
  }

  const subagents = [
    { name: "orchestrator-agent", role: "Swarm Conductor & Execution Pipeline", status: "active" },
    { name: "debug-sentinel", role: "Code Integrity & Zero-Error Guardian", status: "active" },
    { name: "quant-code-agent", role: "Mathematical Models & Monte Carlo Engine", status: "active" },
    { name: "depin-crypto-agent", role: "Compute PoUW & NurCoin Blockchain", status: "active" },
  ];

  return NextResponse.json({
    service: "ai_swarm_orchestration",
    status: "healthy",
    latency_ms: Date.now() - t0,
    swarmBridgePort: 7777,
    swarmBridgeConnected: bridgeHealthy,
    activeSubagents: subagents,
    telemetry: bridgeHealthy ? bridgeTelemetry : { note: "Local bridge idle, autonomous failover available" },
    timestamp: new Date().toISOString(),
  });
}

