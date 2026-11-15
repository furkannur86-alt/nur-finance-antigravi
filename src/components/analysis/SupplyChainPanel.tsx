"use client";

import { useState, useMemo, useCallback } from "react";
import {
  createGlobalSupplyChainGraph,
  type SupplyChainNode,
  type SupplyChainRisk,
  type ShockSimulationResult,
} from "@/lib/analysis/supplyChainGraph";

const graph = createGlobalSupplyChainGraph();

type TabId = "overview" | "suppliers" | "customers" | "risk" | "shock";

function RiskBadge({ level }: { level: string }) {
  const color =
    level === "CRITICAL"
      ? "bg-red-600"
      : level === "HIGH"
        ? "bg-orange-500"
        : level === "MEDIUM"
          ? "bg-yellow-500"
          : "bg-green-600";
  return (
    <span className={`${color} text-white text-xs px-2 py-0.5 rounded font-mono`}>
      {level}
    </span>
  );
}

function RiskGauge({ score }: { score: number }) {
  const pct = Math.min(100, Math.max(0, score));
  const color =
    pct >= 70 ? "#dc2626" : pct >= 50 ? "#f97316" : pct >= 25 ? "#eab308" : "#16a34a";
  return (
    <div className="flex items-center gap-2">
      <div className="w-32 h-3 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <span className="text-xs font-mono" style={{ color }}>
        {score}/100
      </span>
    </div>
  );
}

export default function SupplyChainPanel() {
  const [search, setSearch] = useState("");
  const [selectedTicker, setSelectedTicker] = useState("AAPL");
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [shockPct, setShockPct] = useState(-20);
  const [shockResult, setShockResult] = useState<ShockSimulationResult | null>(null);

  const searchResults = useMemo(() => {
    if (!search.trim()) return [];
    return graph.searchNodes(search).slice(0, 10);
  }, [search]);

  const selectedNode = useMemo(() => graph.getNode(selectedTicker), [selectedTicker]);
  const suppliers = useMemo(() => graph.getSuppliers(selectedTicker), [selectedTicker]);
  const customers = useMemo(() => graph.getCustomers(selectedTicker), [selectedTicker]);
  const risk = useMemo(() => graph.assessRisk(selectedTicker), [selectedTicker]);

  const handleSelect = useCallback((ticker: string) => {
    setSelectedTicker(ticker);
    setSearch("");
    setShockResult(null);
    setActiveTab("overview");
  }, []);

  const runShock = useCallback(() => {
    const result = graph.propagateShock(selectedTicker, shockPct);
    setShockResult(result);
  }, [selectedTicker, shockPct]);

  const tabs: Array<{ id: TabId; label: string }> = [
    { id: "overview", label: "Overview" },
    { id: "suppliers", label: `Suppliers (${suppliers.length})` },
    { id: "customers", label: `Customers (${customers.length})` },
    { id: "risk", label: "Risk" },
    { id: "shock", label: "Shock Sim" },
  ];

  return (
    <div className="h-full flex flex-col bg-zinc-950 text-zinc-100 text-sm font-mono overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-zinc-800 bg-zinc-900/50">
        <span className="text-blue-400 font-bold text-xs tracking-wider">SPLC</span>
        <span className="text-zinc-500 text-xs">Supply Chain Analysis</span>
        <div className="ml-auto relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company..."
            className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-xs w-48 focus:outline-none focus:border-blue-500"
          />
          {searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-zinc-800 border border-zinc-700 rounded shadow-lg z-50 max-h-48 overflow-y-auto">
              {searchResults.map((n) => (
                <button
                  key={n.ticker}
                  onClick={() => handleSelect(n.ticker)}
                  className="w-full text-left px-2 py-1 text-xs hover:bg-zinc-700 flex justify-between"
                >
                  <span className="text-blue-400">{n.ticker}</span>
                  <span className="text-zinc-400 truncate ml-2">{n.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Company Bar */}
      {selectedNode && (
        <div className="flex items-center gap-3 px-3 py-2 border-b border-zinc-800">
          <span className="text-blue-400 font-bold">{selectedNode.ticker}</span>
          <span className="text-zinc-300">{selectedNode.name}</span>
          <span className="text-zinc-500 text-xs">{selectedNode.sector}</span>
          <span className="text-zinc-600 text-xs">{selectedNode.country}</span>
          <span className="ml-auto text-zinc-400 text-xs">
            MCap: ${selectedNode.marketCapBn}B
          </span>
          <RiskBadge level={risk.riskLevel} />
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-zinc-800">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 text-xs border-b-2 transition-colors ${
              activeTab === tab.id
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3">
        {activeTab === "overview" && selectedNode && (
          <OverviewTab node={selectedNode} risk={risk} suppliers={suppliers} customers={customers} onSelect={handleSelect} />
        )}
        {activeTab === "suppliers" && (
          <RelationTable items={suppliers} type="supplier" onSelect={handleSelect} />
        )}
        {activeTab === "customers" && (
          <RelationTable items={customers} type="customer" onSelect={handleSelect} />
        )}
        {activeTab === "risk" && <RiskTab risk={risk} />}
        {activeTab === "shock" && (
          <ShockTab
            ticker={selectedTicker}
            shockPct={shockPct}
            onShockChange={setShockPct}
            onRun={runShock}
            result={shockResult}
            onSelect={handleSelect}
          />
        )}
      </div>
    </div>
  );
}

// ── Sub-components ──

function OverviewTab({
  node,
  risk,
  suppliers,
  customers,
  onSelect,
}: {
  node: SupplyChainNode;
  risk: SupplyChainRisk;
  suppliers: Array<SupplyChainNode & { dependencyPct: number }>;
  customers: Array<SupplyChainNode & { dependencyPct: number }>;
  onSelect: (t: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-zinc-900 rounded p-3 border border-zinc-800">
          <div className="text-zinc-500 text-xs mb-2">SUPPLY CHAIN RISK</div>
          <RiskGauge score={risk.riskScore} />
          {risk.vulnerabilities.length > 0 && (
            <ul className="mt-2 space-y-1">
              {risk.vulnerabilities.slice(0, 3).map((v, i) => (
                <li key={i} className="text-xs text-yellow-400/80">
                  {v}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="bg-zinc-900 rounded p-3 border border-zinc-800">
          <div className="text-zinc-500 text-xs mb-2">CONCENTRATION</div>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-zinc-400">HHI</span>
              <span>{risk.concentrationMetrics.herfindahlIndex}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Top Supplier</span>
              <span>{risk.concentrationMetrics.topSupplierShare}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Single Source</span>
              <span>{risk.concentrationMetrics.singleSourceInputs}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="text-zinc-500 text-xs mb-2">TOP SUPPLIERS</div>
          {suppliers.slice(0, 5).map((s) => (
            <button
              key={s.ticker}
              onClick={() => onSelect(s.ticker)}
              className="w-full flex justify-between items-center py-1 px-2 text-xs hover:bg-zinc-800 rounded"
            >
              <span className="text-blue-400">{s.ticker}</span>
              <span className="text-zinc-400">{s.dependencyPct}%</span>
            </button>
          ))}
        </div>
        <div>
          <div className="text-zinc-500 text-xs mb-2">TOP CUSTOMERS</div>
          {customers.slice(0, 5).map((c) => (
            <button
              key={c.ticker}
              onClick={() => onSelect(c.ticker)}
              className="w-full flex justify-between items-center py-1 px-2 text-xs hover:bg-zinc-800 rounded"
            >
              <span className="text-blue-400">{c.ticker}</span>
              <span className="text-zinc-400">{c.dependencyPct}%</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function RelationTable({
  items,
  type,
  onSelect,
}: {
  items: Array<SupplyChainNode & { dependencyPct: number; commodity: string }>;
  type: "supplier" | "customer";
  onSelect: (t: string) => void;
}) {
  if (items.length === 0) {
    return <div className="text-zinc-500 text-xs text-center py-8">No {type}s found</div>;
  }
  return (
    <table className="w-full text-xs">
      <thead>
        <tr className="text-zinc-500 border-b border-zinc-800">
          <th className="text-left py-1 px-2">Ticker</th>
          <th className="text-left py-1 px-2">Company</th>
          <th className="text-left py-1 px-2">Sector</th>
          <th className="text-left py-1 px-2">Country</th>
          <th className="text-right py-1 px-2">Dep. %</th>
          <th className="text-left py-1 px-2">Input</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr
            key={item.ticker}
            onClick={() => onSelect(item.ticker)}
            className="hover:bg-zinc-800/50 cursor-pointer border-b border-zinc-800/30"
          >
            <td className="py-1.5 px-2 text-blue-400">{item.ticker}</td>
            <td className="py-1.5 px-2 text-zinc-300">{item.name}</td>
            <td className="py-1.5 px-2 text-zinc-400">{item.sector}</td>
            <td className="py-1.5 px-2 text-zinc-500">{item.country}</td>
            <td className="py-1.5 px-2 text-right text-yellow-400">{item.dependencyPct}%</td>
            <td className="py-1.5 px-2 text-zinc-400 truncate max-w-[160px]">{item.commodity}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function RiskTab({ risk }: { risk: SupplyChainRisk }) {
  return (
    <div className="space-y-4">
      <div className="bg-zinc-900 rounded p-4 border border-zinc-800">
        <div className="flex items-center justify-between mb-3">
          <span className="text-zinc-300 font-bold">{risk.name}</span>
          <RiskBadge level={risk.riskLevel} />
        </div>
        <RiskGauge score={risk.riskScore} />
      </div>

      <div className="bg-zinc-900 rounded p-4 border border-zinc-800">
        <div className="text-zinc-500 text-xs mb-3">CONCENTRATION METRICS</div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <MetricRow label="Herfindahl Index" value={String(risk.concentrationMetrics.herfindahlIndex)} />
          <MetricRow label="Top Supplier Share" value={`${risk.concentrationMetrics.topSupplierShare}%`} />
          <MetricRow label="Top Customer Share" value={`${risk.concentrationMetrics.topCustomerShare}%`} />
          <MetricRow label="Single Source Inputs" value={String(risk.concentrationMetrics.singleSourceInputs)} />
          <MetricRow label="Geo Concentration" value={`${risk.concentrationMetrics.geographicConcentration}%`} />
        </div>
      </div>

      {risk.vulnerabilities.length > 0 && (
        <div className="bg-zinc-900 rounded p-4 border border-zinc-800">
          <div className="text-zinc-500 text-xs mb-3">VULNERABILITIES</div>
          <ul className="space-y-2">
            {risk.vulnerabilities.map((v, i) => (
              <li key={i} className="flex items-start gap-2 text-xs">
                <span className="text-red-400 mt-0.5">!</span>
                <span className="text-zinc-300">{v}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-zinc-400">{label}</span>
      <span className="text-zinc-200">{value}</span>
    </div>
  );
}

function ShockTab({
  ticker,
  shockPct,
  onShockChange,
  onRun,
  result,
  onSelect,
}: {
  ticker: string;
  shockPct: number;
  onShockChange: (v: number) => void;
  onRun: () => void;
  result: ShockSimulationResult | null;
  onSelect: (t: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="bg-zinc-900 rounded p-4 border border-zinc-800">
        <div className="text-zinc-500 text-xs mb-3">SHOCK SIMULATION</div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-zinc-400">Target:</span>
          <span className="text-blue-400 text-xs font-bold">{ticker}</span>
          <span className="text-xs text-zinc-400 ml-4">Shock %:</span>
          <input
            type="number"
            value={shockPct}
            onChange={(e) => onShockChange(Number(e.target.value))}
            className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-xs w-20 focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={onRun}
            className="bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded text-xs font-bold transition-colors"
          >
            PROPAGATE
          </button>
        </div>
      </div>

      {result && (
        <>
          <div className="bg-zinc-900 rounded p-3 border border-zinc-800">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-400">Total Chain Impact</span>
              <span className="text-red-400 font-bold">
                {result.totalSupplyChainImpact.toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between text-xs mt-1">
              <span className="text-zinc-400">Affected Companies</span>
              <span className="text-zinc-200">{result.affectedNodes.length}</span>
            </div>
          </div>

          <table className="w-full text-xs">
            <thead>
              <tr className="text-zinc-500 border-b border-zinc-800">
                <th className="text-left py-1 px-2">Ticker</th>
                <th className="text-left py-1 px-2">Company</th>
                <th className="text-right py-1 px-2">Impact %</th>
                <th className="text-center py-1 px-2">Hop</th>
                <th className="text-left py-1 px-2">Pathway</th>
              </tr>
            </thead>
            <tbody>
              {result.affectedNodes.map((n) => (
                <tr
                  key={n.ticker}
                  onClick={() => onSelect(n.ticker)}
                  className="hover:bg-zinc-800/50 cursor-pointer border-b border-zinc-800/30"
                >
                  <td className="py-1.5 px-2 text-blue-400">{n.ticker}</td>
                  <td className="py-1.5 px-2 text-zinc-300">{n.name}</td>
                  <td className={`py-1.5 px-2 text-right ${n.impactPct < 0 ? "text-red-400" : "text-green-400"}`}>
                    {n.impactPct > 0 ? "+" : ""}
                    {n.impactPct.toFixed(2)}%
                  </td>
                  <td className="py-1.5 px-2 text-center text-zinc-500">{n.hopDepth}</td>
                  <td className="py-1.5 px-2 text-zinc-500 truncate max-w-[200px]">{n.pathway}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
