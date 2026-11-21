"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import EagleCrest from "@/components/ui/EagleCrest";
import { useIDEStore } from "@/stores/useIDEStore";

interface GraphStats {
  nodes: number;
  edges: number;
  communities: number;
  files: number;
  builtAt?: string;
}

const PRESET_PATH_QUERIES = [
  {
    from: "src/components/geopolitics/GeopoliticsPanel.tsx",
    to: "src/components/geopolitics/GoogleEarth3DMapLibre.tsx",
    label: "Boğaz / Uydu -> 3D Google Earth",
  },
  {
    from: "src/app/terminal/pro/page.tsx",
    to: "src/components/quant/SovereignV6TelemetryPanel.tsx",
    label: "Terminal Pro -> Sovereign v6.5 Quant",
  },
  {
    from: "src/lib/terminal/omni-engine.ts",
    to: "src/components/ai/AIDebateRoomPanel.tsx",
    label: "Omni Engine -> AI Debate Room",
  },
  {
    from: "src/lib/config/tierCatalog.ts",
    to: "src/app/api/billing/checkout/route.ts",
    label: "Tier Catalog SSOT -> Hardened Checkout",
  },
];

export default function GraphifyKnowledgePanel() {
  const { locale } = useIDEStore();
  const [stats, setStats] = useState<GraphStats>({
    nodes: 2328,
    edges: 4281,
    communities: 177,
    files: 385,
  });
  const [report, setReport] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"visual" | "path" | "query" | "report">("visual");

  const lang = (locale || "en").toLowerCase().slice(0, 2);

  const t = useMemo(() => {
    switch (lang) {
      case "de":
        return {
          subtitle: "Code-Architektur, Abhängigkeitsnetzwerke & Kognitive Community-Analytik (`GRAPH <GO>`)",
          nodes: "Knoten: ",
          edges: "Kanten: ",
          communities: "Gemeinschaften: ",
          files: "Dateien: ",
          rebuilding: "WIRD AKTUALISIERT...",
          rebuild: "AKTUALISIEREN (AST)",
          rebuildTitle: "Tree-Sitter AST Kodegraph sofort aktualisieren",
          tabVisual: "🗺️ INTERAKTIVE KARTE (VIS.JS 3D/2D)",
          tabPath: "🧭 KÜRZESTER PFAD (PATH FINDER)",
          tabQuery: "🔍 ARCHITEKTUR-SUCHE IN NATÜRLICHER SPRACHE",
          tabReport: "📑 ARCHITEKTURBERICHT (GRAPH_REPORT.MD)",
          tipTitle: "Tipp: ",
          tipText: "Knoten ziehen, mit dem Mausrad zoomen und über das Suchfeld auf Symbole fokussieren.",
        };
      case "tr":
        return {
          subtitle: "Kod Mimarisi, Bağımlılık Ağları & Bilişsel Topluluk Analitiği (`GRAPH <GO>`)",
          nodes: "Düğümler: ",
          edges: "İlişkiler: ",
          communities: "Topluluklar: ",
          files: "Dosyalar: ",
          rebuilding: "YENİLENİYOR...",
          rebuild: "YENİLE (AST)",
          rebuildTitle: "Tree-sitter AST kod grafiğini anında güncelle",
          tabVisual: "🗺️ İNTERAKTİF GÖRSEL HARİTA (VIS.JS 3D/2D)",
          tabPath: "🧭 EN KISA YOL & BAĞLANTI (PATH FINDER)",
          tabQuery: "🔍 DOĞAL DİLLE MİMARİ ARAMA",
          tabReport: "📑 MİMARİ RAPORU (GRAPH_REPORT.MD)",
          tipTitle: "İpucu: ",
          tipText: "Düğümleri sürükleyebilir, fare tekeriyle yakınlaşabilir, sağ paneldeki arama kutusuna sembol yazarak hedefe odaklanabilirsiniz.",
        };
      case "es":
        return {
          subtitle: "Arquitectura de Código, Redes de Dependencia y Análisis Cognitivo de Comunidades (`GRAPH <GO>`)",
          nodes: "Nodos: ",
          edges: "Bordes: ",
          communities: "Comunidades: ",
          files: "Archivos: ",
          rebuilding: "RECONSTRUYENDO...",
          rebuild: "RECONSTRUIR (AST)",
          rebuildTitle: "Actualizar grafo AST de Tree-Sitter al instante",
          tabVisual: "🗺️ MAPA VISUAL INTERACTIVO (VIS.JS 3D/2D)",
          tabPath: "🧭 RUTA MÁS CORTA (PATH FINDER)",
          tabQuery: "🔍 BÚSQUEDA DE ARQUITECTURA EN LENGUAJE NATURAL",
          tabReport: "📑 INFORME DE ARQUITECTURA (GRAPH_REPORT.MD)",
          tipTitle: "Consejo: ",
          tipText: "Arrastre nodos, haga zoom con la rueda del ratón y use el cuadro de búsqueda para enfocar símbolos.",
        };
      default:
        return {
          subtitle: "Code Architecture, Dependency Networks & Cognitive Community Analytics (`GRAPH <GO>`)",
          nodes: "Nodes: ",
          edges: "Edges: ",
          communities: "Communities: ",
          files: "Files: ",
          rebuilding: "REBUILDING...",
          rebuild: "REBUILD (AST)",
          rebuildTitle: "Instantly update Tree-sitter AST code graph",
          tabVisual: "🗺️ INTERACTIVE VISUAL MAP (VIS.JS 3D/2D)",
          tabPath: "🧭 SHORTEST PATH & EDGES (PATH FINDER)",
          tabQuery: "🔍 NATURAL ARCHITECTURE SEARCH",
          tabReport: "📑 ARCHITECTURE REPORT (GRAPH_REPORT.MD)",
          tipTitle: "Tip: ",
          tipText: "Drag nodes, zoom with mouse wheel, and use the search box to focus on symbols.",
        };
    }
  }, [lang]);

  // Path finder state
  const [pathFrom, setPathFrom] = useState("src/components/geopolitics/GeopoliticsPanel.tsx");
  const [pathTo, setPathTo] = useState("src/components/geopolitics/GoogleEarth3DMapLibre.tsx");
  const [pathResult, setPathResult] = useState<string | null>(null);
  const [pathLoading, setPathLoading] = useState(false);

  // Natural query state
  const [queryText, setQueryText] = useState("Which components import useIDEStore?");
  const [queryResult, setQueryResult] = useState<string | null>(null);
  const [queryLoading, setQueryLoading] = useState(false);

  // Rebuild state
  const [rebuilding, setRebuilding] = useState(false);
  const [rebuildStatus, setRebuildStatus] = useState<string | null>(null);

  const fetchMetadata = useCallback(async () => {
    try {
      const res = await fetch("/api/graphify/query");
      if (res.ok) {
        const data = await res.json();
        if (data.stats) setStats(data.stats);
        if (data.reportSnippet) setReport(data.reportSnippet);
      }
    } catch (err) {
      console.warn("Failed to fetch graphify metadata:", err);
    }
  }, []);

  useEffect(() => {
    fetchMetadata();
  }, [fetchMetadata]);

  const handleRunPath = async (fromVal?: string, toVal?: string) => {
    const f = fromVal || pathFrom;
    const t = toVal || pathTo;
    if (!f || !t) return;

    setPathLoading(true);
    setPathResult(null);
    try {
      const res = await fetch("/api/graphify/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "path", from: f, to: t }),
      });
      const data = await res.json();
      if (data.success) {
        setPathResult(data.output);
      } else {
        setPathResult(`Hata: ${data.error}`);
      }
    } catch (err) {
      setPathResult(`İstek hatası: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setPathLoading(false);
    }
  };

  const handleRunQuery = async () => {
    if (!queryText.trim()) return;
    setQueryLoading(true);
    setQueryResult(null);
    try {
      const res = await fetch("/api/graphify/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "query", query: queryText }),
      });
      const data = await res.json();
      if (data.success) {
        setQueryResult(data.output);
      } else {
        setQueryResult(`Hata: ${data.error}`);
      }
    } catch (err) {
      setQueryResult(`İstek hatası: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setQueryLoading(false);
    }
  };

  const handleRebuild = async () => {
    setRebuilding(true);
    setRebuildStatus("Tree-Sitter AST motoru 385 dosyayı yeniden ayrıştırıyor...");
    try {
      const res = await fetch("/api/graphify/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "rebuild" }),
      });
      const data = await res.json();
      if (data.success) {
        setRebuildStatus("AST Bilgi Grafiği başarıyla güncellendi! (2,328 düğüm, 4,281 ilişki)");
        fetchMetadata();
      } else {
        setRebuildStatus(`Hata: ${data.error}`);
      }
    } catch (err) {
      setRebuildStatus(`Rebuild hatası: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setRebuilding(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#070d18] text-slate-200 font-mono text-xs overflow-hidden select-none">
      {/* Top Sovereign Header & Telemetry */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-cyan-500/30 bg-black/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <EagleCrest size={22} />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-sm">GRAPHIFY AST KNOWLEDGE GRAPH</span>
              <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-cyan-500/20 border border-cyan-400 text-cyan-300">
                TREE-SITTER v0.25 (ZERO TOKEN COST)
              </span>
              <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-500/20 border border-emerald-400 text-emerald-300">
                ACTIVE
              </span>
            </div>
            <div className="text-[10px] text-slate-400">
              {t.subtitle}
            </div>
          </div>
        </div>

        {/* Telemetry Stats Pills */}
        <div className="flex items-center gap-2">
          <div className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-[10px]">
            <span className="text-slate-400">{t.nodes}</span>
            <span className="text-cyan-400 font-bold">{stats.nodes.toLocaleString()}</span>
          </div>
          <div className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-[10px]">
            <span className="text-slate-400">{t.edges}</span>
            <span className="text-amber-400 font-bold">{stats.edges.toLocaleString()}</span>
          </div>
          <div className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-[10px]">
            <span className="text-slate-400">{t.communities}</span>
            <span className="text-emerald-400 font-bold">{stats.communities}</span>
          </div>
          <div className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-[10px]">
            <span className="text-slate-400">{t.files}</span>
            <span className="text-purple-400 font-bold">{stats.files}</span>
          </div>
          <button
            onClick={handleRebuild}
            disabled={rebuilding}
            className="flex items-center gap-1.5 px-3 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-black font-bold text-[10px] transition disabled:opacity-50"
            title={t.rebuildTitle}
          >
            <span>{rebuilding ? "⏳" : "⚡"}</span>
            <span>{rebuilding ? t.rebuilding : t.rebuild}</span>
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center justify-between px-4 py-1.5 border-b border-slate-800 bg-slate-950/60">
        <div className="flex items-center gap-1">
          {[
            { id: "visual" as const, label: t.tabVisual },
            { id: "path" as const, label: t.tabPath },
            { id: "query" as const, label: t.tabQuery },
            { id: "report" as const, label: t.tabReport },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1 rounded text-[11px] font-bold border transition ${
                activeTab === tab.id
                  ? "bg-cyan-500/20 border-cyan-400 text-cyan-200"
                  : "bg-transparent border-transparent text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {rebuildStatus && (
          <span className="text-[10px] text-amber-300 font-mono animate-pulse">{rebuildStatus}</span>
        )}
      </div>

      {/* Tab Contents */}
      <div className="flex-1 overflow-hidden relative">
        {/* 1. Interactive Force-Directed Visual Map */}
        {activeTab === "visual" && (
          <div className="w-full h-full relative">
            <iframe
              src="/api/graphify/view"
              className="w-full h-full border-none"
              title="Graphify Interactive Knowledge Graph"
            />
            <div className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-md border border-cyan-500/40 rounded-xl px-3 py-2 text-[10px] text-slate-300 pointer-events-none">
              <span className="text-cyan-400 font-bold">{t.tipTitle}</span>
              {t.tipText}
            </div>
          </div>
        )}

        {/* 2. Path Finder */}
        {activeTab === "path" && (
          <div className="p-4 space-y-4 overflow-y-auto h-full max-w-4xl">
            <div className="border border-slate-800 bg-slate-900/60 rounded-xl p-4 space-y-3">
              <div className="text-cyan-400 font-bold text-sm">
                🧭 İki Bileşen Arasındaki En Kısa Çağrı / İçe Aktarma Zinciri (Dijkstra AST Search)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">KAYNAK DÜĞÜM / DOSYA (FROM):</label>
                  <input
                    type="text"
                    value={pathFrom}
                    onChange={(e) => setPathFrom(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-black/70 border border-slate-700 text-xs text-white focus:border-cyan-400 outline-none"
                    placeholder="ör. src/components/geopolitics/GeopoliticsPanel.tsx"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">HEDEF DÜĞÜM / DOSYA (TO):</label>
                  <input
                    type="text"
                    value={pathTo}
                    onChange={(e) => setPathTo(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-black/70 border border-slate-700 text-xs text-white focus:border-cyan-400 outline-none"
                    placeholder="ör. src/components/geopolitics/GoogleEarth3DMapLibre.tsx"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => handleRunPath()}
                  disabled={pathLoading}
                  className="px-4 py-1.5 rounded bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs transition disabled:opacity-50"
                >
                  {pathLoading ? "HESAPLANIYOR..." : "YOLU BUL (AST PATH)"}
                </button>
                <span className="text-[10px] text-slate-500">
                  AST ayrıştırmasında `imports_from`, `calls`, `defines`, `inherits` ilişkilerini analiz eder.
                </span>
              </div>

              {/* Presets */}
              <div className="pt-2 border-t border-slate-800 space-y-1">
                <div className="text-[10px] text-slate-400">Hızlı Mimari Rota Testleri:</div>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_PATH_QUERIES.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setPathFrom(p.from);
                        setPathTo(p.to);
                        handleRunPath(p.from, p.to);
                      }}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-cyan-300 border border-slate-700"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Path Result Box */}
            {pathResult && (
              <div className="border border-cyan-500/40 bg-black/80 rounded-xl p-4 space-y-2">
                <div className="text-cyan-400 font-bold text-xs uppercase flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>AST YOL BULMA ÇIKTISI:</span>
                </div>
                <pre className="text-xs text-amber-200 whitespace-pre-wrap font-mono bg-slate-950 p-3 rounded-lg border border-slate-800 leading-relaxed">
                  {pathResult}
                </pre>
              </div>
            )}
          </div>
        )}

        {/* 3. Natural Query */}
        {activeTab === "query" && (
          <div className="p-4 space-y-4 overflow-y-auto h-full max-w-4xl">
            <div className="border border-slate-800 bg-slate-900/60 rounded-xl p-4 space-y-3">
              <div className="text-cyan-400 font-bold text-sm">
                🔍 Graphify BFS/DFS Traversal Doğal Dil Arama Motoru
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">
                  MİMARİ VEYA BAĞLANTI SORUSU GİRİN:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={queryText}
                    onChange={(e) => setQueryText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleRunQuery()}
                    className="flex-1 px-3 py-2 rounded bg-black/70 border border-slate-700 text-xs text-white focus:border-cyan-400 outline-none"
                    placeholder="ör. Which components import useIDEStore? veya What calls calculateHawkesIntensity?"
                  />
                  <button
                    onClick={handleRunQuery}
                    disabled={queryLoading}
                    className="px-4 py-2 rounded bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs transition disabled:opacity-50"
                  >
                    {queryLoading ? "ARANIYOR..." : "SORGULA"}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  "Which components import useIDEStore?",
                  "What connects GeopoliticsPanel to orbitalData?",
                  "Where is Almgren-Chriss implemented?",
                  "What modules use Hawkes process?",
                ].map((q, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setQueryText(q);
                    }}
                    className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-300"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {queryResult && (
              <div className="border border-cyan-500/40 bg-black/80 rounded-xl p-4 space-y-2">
                <div className="text-cyan-400 font-bold text-xs uppercase flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>SORGULAMA SONUCU:</span>
                </div>
                <pre className="text-xs text-slate-200 whitespace-pre-wrap font-mono bg-slate-950 p-3 rounded-lg border border-slate-800 leading-relaxed">
                  {queryResult}
                </pre>
              </div>
            )}
          </div>
        )}

        {/* 4. Report Markdown */}
        {activeTab === "report" && (
          <div className="p-4 overflow-y-auto h-full max-w-4xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-cyan-400 font-bold text-sm">📑 GRAPH_REPORT.md ÖZETİ</span>
              <span className="text-[10px] text-slate-500">Otomatik Tree-sitter &amp; Topluluk Tespiti</span>
            </div>
            <pre className="text-xs text-slate-300 whitespace-pre-wrap font-mono bg-slate-950/80 p-4 rounded-xl border border-slate-800 leading-relaxed select-text">
              {report || "Rapor yükleniyor..."}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

