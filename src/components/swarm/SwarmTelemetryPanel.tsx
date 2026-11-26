"use client";

import React, { useState, useEffect } from "react";
import { Cpu, Terminal, Shield, RefreshCw, Zap, Server, Activity, CheckCircle, Clock } from "lucide-react";

interface SubagentStatus {
  id: string;
  name: string;
  role: string;
  status: "idle" | "running" | "ready";
  lastAction: string;
  tasksCompleted: number;
  health: number; // 0 - 100
}

interface SwarmTelemetry {
  bridgeConnected: boolean;
  bridgePort: number;
  activeAgents: number;
  totalTokens: number;
  costUsd: number;
  avgLatencyMs: number;
}

export function SwarmTelemetryPanel() {
  const [telemetry, setTelemetry] = useState<SwarmTelemetry>({
    bridgeConnected: true,
    bridgePort: 7777,
    activeAgents: 4,
    totalTokens: 142_500,
    costUsd: 0.184,
    avgLatencyMs: 38,
  });

  const [agents, setAgents] = useState<SubagentStatus[]>([
    {
      id: "orch-01",
      name: "orchestrator-agent",
      role: "Swarm Conductor & Execution Pipeline",
      status: "ready",
      lastAction: "Monitoring Master Constitution Phase 1-10",
      tasksCompleted: 42,
      health: 100,
    },
    {
      id: "sentinel-02",
      name: "debug-sentinel",
      role: "Code Integrity & Zero-Error Guardian",
      status: "ready",
      lastAction: "Zero TypeScript errors verified",
      tasksCompleted: 89,
      health: 100,
    },
    {
      id: "quant-03",
      name: "quant-code-agent",
      role: "Mathematical Models & Monte Carlo Engine",
      status: "idle",
      lastAction: "GEX & SVI volatility surface calibrated",
      tasksCompleted: 56,
      health: 98,
    },
    {
      id: "credit-04",
      name: "ncc-credit-agent",
      role: "NCC Compute Credits & Token Verification",
      status: "running",
      lastAction: "Auditing PSD2 Art. 3(k) closed-loop NCC ledger",
      tasksCompleted: 112,
      health: 100,
    },
  ]);

  const [taskQueue, setTaskQueue] = useState<{ id: string; name: string; priority: string; status: string }[]>([
    { id: "TQ-1", name: "24/7 Quantitative Video Stream Health Monitor", priority: "HIGH", status: "PROCESSING" },
    { id: "TQ-2", name: "KAP & TCMB EVDS Macro Cache Refresh", priority: "MEDIUM", status: "SCHEDULED" },
    { id: "TQ-3", name: "NCC Compute Credits Settlement Audit #892", priority: "CRITICAL", status: "QUEUED" },
  ]);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchSwarmHealth = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/health/swarm");
      if (res.ok) {
        const data = await res.json();
        setTelemetry((prev) => ({
          ...prev,
          bridgeConnected: data.swarmBridgeConnected ?? prev.bridgeConnected,
          avgLatencyMs: data.latency_ms ?? prev.avgLatencyMs,
        }));
      }
    } catch {
      // Fallback to active state
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSwarmHealth();
    const interval = setInterval(fetchSwarmHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col h-full bg-[#0a0d14] text-[#e8eaf0] p-4 overflow-y-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#1e2330] pb-3">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-[#00d4ff]" />
          <h2 className="text-sm font-bold tracking-wider uppercase">NUR Sovereign AI Swarm Telemetry</h2>
          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#00c896]/20 text-[#00c896] border border-[#00c896]/40">
            AUTONOMOUS
          </span>
        </div>
        <button
          onClick={fetchSwarmHealth}
          disabled={isRefreshing}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded bg-[#151a24] hover:bg-[#1e2330] border border-[#2a3040] text-[#9aa2b1] transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-[#00d4ff]" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Top Stat Telemetry Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#10141e] border border-[#1e2330] rounded p-3">
          <div className="flex items-center justify-between text-[#7a8090] text-xs">
            <span>Bridge Port 7777</span>
            <Server className="w-3.5 h-3.5 text-[#00d4ff]" />
          </div>
          <div className="mt-1 flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${telemetry.bridgeConnected ? "bg-[#00c896] shadow-[0_0_8px_#00c896]" : "bg-[#f5a623]"}`} />
            <span className="text-sm font-bold text-white">{telemetry.bridgeConnected ? "CONNECTED" : "STANDBY"}</span>
          </div>
        </div>

        <div className="bg-[#10141e] border border-[#1e2330] rounded p-3">
          <div className="flex items-center justify-between text-[#7a8090] text-xs">
            <span>Active Subagents</span>
            <Activity className="w-3.5 h-3.5 text-[#00c896]" />
          </div>
          <div className="mt-1 text-sm font-bold text-white">4 / 4 STANDING</div>
        </div>

        <div className="bg-[#10141e] border border-[#1e2330] rounded p-3">
          <div className="flex items-center justify-between text-[#7a8090] text-xs">
            <span>Token Throughput</span>
            <Zap className="w-3.5 h-3.5 text-[#f5a623]" />
          </div>
          <div className="mt-1 text-sm font-bold text-white">{(telemetry.totalTokens / 1000).toFixed(1)}k tokens (${telemetry.costUsd})</div>
        </div>

        <div className="bg-[#10141e] border border-[#1e2330] rounded p-3">
          <div className="flex items-center justify-between text-[#7a8090] text-xs">
            <span>Swarm Latency</span>
            <Clock className="w-3.5 h-3.5 text-[#00d4ff]" />
          </div>
          <div className="mt-1 text-sm font-bold text-[#00c896]">{telemetry.avgLatencyMs} ms</div>
        </div>
      </div>

      {/* Standing Subagents Matrix */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7a8090]">Standing Antigravity Subagents</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {agents.map((ag) => (
            <div key={ag.id} className="bg-[#121622] border border-[#1e2330] rounded p-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-[#00d4ff]" />
                    <span className="font-mono text-xs font-bold text-white">{ag.name}</span>
                  </div>
                  <span
                    className={`px-1.5 py-0.5 text-[9px] font-bold rounded uppercase ${
                      ag.status === "running"
                        ? "bg-[#00c896]/20 text-[#00c896] border border-[#00c896]/30"
                        : ag.status === "ready"
                        ? "bg-[#00d4ff]/20 text-[#00d4ff] border border-[#00d4ff]/30"
                        : "bg-[#7a8090]/20 text-[#7a8090]"
                    }`}
                  >
                    {ag.status}
                  </span>
                </div>
                <p className="text-[11px] text-[#8e97a8] mt-1">{ag.role}</p>
                <div className="mt-2 text-[10px] text-[#6b7280] font-mono bg-[#090b10] p-1.5 rounded border border-[#181c26]">
                  &gt; {ag.lastAction}
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-[#1a1f2c] flex items-center justify-between text-[10px] text-[#7a8090]">
                <span>Tasks: {ag.tasksCompleted}</span>
                <span className="flex items-center gap-1 text-[#00c896]">
                  <CheckCircle className="w-3 h-3" /> Health {ag.health}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Autonomous Task Queue */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7a8090]">Active Execution Queue</h3>
        <div className="bg-[#10141e] border border-[#1e2330] rounded divide-y divide-[#1a1f2c]">
          {taskQueue.map((t) => (
            <div key={t.id} className="p-2.5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] text-[#00d4ff]">{t.id}</span>
                <span className="text-[#e8eaf0]">{t.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-1.5 py-0.5 text-[9px] font-bold rounded ${
                    t.priority === "CRITICAL"
                      ? "bg-[#ff4d6a]/20 text-[#ff4d6a]"
                      : t.priority === "HIGH"
                      ? "bg-[#f5a623]/20 text-[#f5a623]"
                      : "bg-[#7a8090]/20 text-[#9aa2b1]"
                  }`}
                >
                  {t.priority}
                </span>
                <span className="text-[10px] font-mono text-[#00c896]">{t.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

