/**
 * NUR Finance — Bloomberg SPLC-like Supply Chain Analysis Module
 * Company-level supply chain graph with BFS shock propagation,
 * risk scoring, concentration metrics, and seed data for major global companies.
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export type SupplyRelationType = "SUPPLIER" | "CUSTOMER" | "BOTH";
export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface SupplyChainNode {
  ticker: string;
  name: string;
  sector: string;
  country: string;
  marketCapBn: number;
  revenueSharePct?: number;
}

export interface SupplyChainEdge {
  source: string; // ticker
  target: string; // ticker
  relation: SupplyRelationType;
  revenueDependencyPct: number; // 0-100
  commodity: string;
  isExclusive: boolean;
  chokepointExposure?: string[];
}

export interface ConcentrationMetrics {
  herfindahlIndex: number; // 0-10000
  topSupplierShare: number; // 0-100
  topCustomerShare: number; // 0-100
  singleSourceInputs: number;
  geographicConcentration: number; // 0-100
}

export interface SupplyChainRisk {
  ticker: string;
  name: string;
  riskLevel: RiskLevel;
  riskScore: number; // 0-100
  concentrationMetrics: ConcentrationMetrics;
  vulnerabilities: string[];
}

export interface ShockSimulationResult {
  targetTicker: string;
  shockPct: number;
  affectedNodes: Array<{
    ticker: string;
    name: string;
    impactPct: number;
    hopDepth: number;
    pathway: string;
  }>;
  totalSupplyChainImpact: number;
}

// ─── Supply Chain Graph ─────────────────────────────────────────────────────

export class SupplyChainGraph {
  private nodes = new Map<string, SupplyChainNode>();
  private edges: SupplyChainEdge[] = [];
  private adjacency = new Map<string, SupplyChainEdge[]>();

  addNode(node: SupplyChainNode): void {
    this.nodes.set(node.ticker, node);
  }

  addEdge(edge: SupplyChainEdge): void {
    this.edges.push(edge);
    const sourceEdges = this.adjacency.get(edge.source) ?? [];
    sourceEdges.push(edge);
    this.adjacency.set(edge.source, sourceEdges);

    const targetEdges = this.adjacency.get(edge.target) ?? [];
    targetEdges.push(edge);
    this.adjacency.set(edge.target, targetEdges);
  }

  getNode(ticker: string): SupplyChainNode | undefined {
    return this.nodes.get(ticker.toUpperCase());
  }

  getAllNodes(): SupplyChainNode[] {
    return [...this.nodes.values()];
  }

  getEdgeCount(): number {
    return this.edges.length;
  }

  getSuppliers(ticker: string): Array<SupplyChainNode & { dependencyPct: number; commodity: string }> {
    const edges = this.adjacency.get(ticker) ?? [];
    return edges
      .filter((e) => e.target === ticker && (e.relation === "SUPPLIER" || e.relation === "BOTH"))
      .map((e) => {
        const node = this.nodes.get(e.source);
        if (!node) return null;
        return { ...node, dependencyPct: e.revenueDependencyPct, commodity: e.commodity };
      })
      .filter(Boolean) as Array<SupplyChainNode & { dependencyPct: number; commodity: string }>;
  }

  getCustomers(ticker: string): Array<SupplyChainNode & { dependencyPct: number; commodity: string }> {
    const edges = this.adjacency.get(ticker) ?? [];
    return edges
      .filter((e) => e.source === ticker && (e.relation === "SUPPLIER" || e.relation === "BOTH"))
      .map((e) => {
        const node = this.nodes.get(e.target);
        if (!node) return null;
        return { ...node, dependencyPct: e.revenueDependencyPct, commodity: e.commodity };
      })
      .filter(Boolean) as Array<SupplyChainNode & { dependencyPct: number; commodity: string }>;
  }

  calculateConcentration(ticker: string): ConcentrationMetrics {
    const suppliers = this.getSuppliers(ticker);
    const customers = this.getCustomers(ticker);

    const supplierShares = suppliers.map((s) => s.dependencyPct);
    const customerShares = customers.map((c) => c.dependencyPct);

    const hhi = supplierShares.reduce((sum, s) => sum + s * s, 0);

    const topSupplier = supplierShares.length > 0 ? Math.max(...supplierShares) : 0;
    const topCustomer = customerShares.length > 0 ? Math.max(...customerShares) : 0;

    const edges = this.adjacency.get(ticker) ?? [];
    const singleSource = edges.filter(
      (e) => e.target === ticker && e.isExclusive,
    ).length;

    const countries = new Set(suppliers.map((s) => s.country));
    const geoConc = countries.size > 0 ? Math.round((1 / countries.size) * 100) : 0;

    return {
      herfindahlIndex: Math.round(hhi),
      topSupplierShare: topSupplier,
      topCustomerShare: topCustomer,
      singleSourceInputs: singleSource,
      geographicConcentration: geoConc,
    };
  }

  assessRisk(ticker: string): SupplyChainRisk {
    const node = this.nodes.get(ticker);
    if (!node) {
      return {
        ticker,
        name: "Unknown",
        riskLevel: "LOW",
        riskScore: 0,
        concentrationMetrics: { herfindahlIndex: 0, topSupplierShare: 0, topCustomerShare: 0, singleSourceInputs: 0, geographicConcentration: 0 },
        vulnerabilities: [],
      };
    }

    const conc = this.calculateConcentration(ticker);
    const vulnerabilities: string[] = [];
    let score = 0;

    if (conc.herfindahlIndex > 2500) {
      score += 25;
      vulnerabilities.push("High supplier concentration (HHI > 2500)");
    }
    if (conc.topSupplierShare > 40) {
      score += 20;
      vulnerabilities.push(`Top supplier dependency: ${conc.topSupplierShare}%`);
    }
    if (conc.singleSourceInputs > 0) {
      score += 15 * conc.singleSourceInputs;
      vulnerabilities.push(`${conc.singleSourceInputs} single-source input(s)`);
    }
    if (conc.geographicConcentration > 50) {
      score += 15;
      vulnerabilities.push(`Geographic concentration: ${conc.geographicConcentration}%`);
    }
    if (conc.topCustomerShare > 30) {
      score += 10;
      vulnerabilities.push(`Revenue concentration: top customer ${conc.topCustomerShare}%`);
    }

    const edges = this.adjacency.get(ticker) ?? [];
    const chokeExposed = edges.filter((e) => (e.chokepointExposure?.length ?? 0) > 0);
    if (chokeExposed.length > 0) {
      score += 10;
      const chokes = new Set(chokeExposed.flatMap((e) => e.chokepointExposure ?? []));
      vulnerabilities.push(`Chokepoint exposure: ${[...chokes].join(", ")}`);
    }

    score = Math.min(100, score);

    let riskLevel: RiskLevel = "LOW";
    if (score >= 70) riskLevel = "CRITICAL";
    else if (score >= 50) riskLevel = "HIGH";
    else if (score >= 25) riskLevel = "MEDIUM";

    return {
      ticker,
      name: node.name,
      riskLevel,
      riskScore: score,
      concentrationMetrics: conc,
      vulnerabilities,
    };
  }

  propagateShock(
    ticker: string,
    shockPct: number,
    maxDepth: number = 3,
  ): ShockSimulationResult {
    const affected: ShockSimulationResult["affectedNodes"] = [];
    const visited = new Set<string>();
    const queue: Array<{ t: string; depth: number; impact: number; path: string }> = [
      { t: ticker, depth: 0, impact: shockPct, path: ticker },
    ];

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (visited.has(current.t) || current.depth > maxDepth) continue;
      visited.add(current.t);

      if (current.depth > 0) {
        const node = this.nodes.get(current.t);
        affected.push({
          ticker: current.t,
          name: node?.name ?? current.t,
          impactPct: Number(current.impact.toFixed(2)),
          hopDepth: current.depth,
          pathway: current.path,
        });
      }

      const edges = this.adjacency.get(current.t) ?? [];
      for (const edge of edges) {
        const neighbor = edge.source === current.t ? edge.target : edge.source;
        if (visited.has(neighbor)) continue;

        const attenuation = current.depth === 0 ? 0.7 : current.depth === 1 ? 0.5 : 0.3;
        const propagated = current.impact * (edge.revenueDependencyPct / 100) * attenuation;

        if (Math.abs(propagated) >= 0.01) {
          queue.push({
            t: neighbor,
            depth: current.depth + 1,
            impact: propagated,
            path: `${current.path} → ${neighbor}`,
          });
        }
      }
    }

    affected.sort((a, b) => Math.abs(b.impactPct) - Math.abs(a.impactPct));

    const totalImpact = affected.reduce((sum, a) => sum + Math.abs(a.impactPct), 0);

    return {
      targetTicker: ticker,
      shockPct,
      affectedNodes: affected,
      totalSupplyChainImpact: Number(totalImpact.toFixed(2)),
    };
  }

  searchNodes(query: string): SupplyChainNode[] {
    const q = query.toLowerCase();
    return [...this.nodes.values()].filter(
      (n) =>
        n.ticker.toLowerCase().includes(q) ||
        n.name.toLowerCase().includes(q) ||
        n.sector.toLowerCase().includes(q),
    );
  }
}

// ─── Seed Data ──────────────────────────────────────────────────────────────

export function createGlobalSupplyChainGraph(): SupplyChainGraph {
  const graph = new SupplyChainGraph();

  // ── Major Technology Companies ──
  graph.addNode({ ticker: "AAPL", name: "Apple Inc.", sector: "Technology", country: "US", marketCapBn: 3400 });
  graph.addNode({ ticker: "TSM", name: "TSMC", sector: "Semiconductors", country: "TW", marketCapBn: 850 });
  graph.addNode({ ticker: "NVDA", name: "NVIDIA Corp.", sector: "Semiconductors", country: "US", marketCapBn: 3200 });
  graph.addNode({ ticker: "MSFT", name: "Microsoft Corp.", sector: "Technology", country: "US", marketCapBn: 3100 });
  graph.addNode({ ticker: "GOOGL", name: "Alphabet Inc.", sector: "Technology", country: "US", marketCapBn: 2100 });
  graph.addNode({ ticker: "AMZN", name: "Amazon.com Inc.", sector: "Technology", country: "US", marketCapBn: 2000 });
  graph.addNode({ ticker: "META", name: "Meta Platforms", sector: "Technology", country: "US", marketCapBn: 1500 });
  graph.addNode({ ticker: "ASML", name: "ASML Holding", sector: "Semiconductors", country: "NL", marketCapBn: 380 });
  graph.addNode({ ticker: "INTC", name: "Intel Corp.", sector: "Semiconductors", country: "US", marketCapBn: 120 });
  graph.addNode({ ticker: "QCOM", name: "Qualcomm Inc.", sector: "Semiconductors", country: "US", marketCapBn: 190 });
  graph.addNode({ ticker: "005930.KS", name: "Samsung Electronics", sector: "Semiconductors", country: "KR", marketCapBn: 350 });
  graph.addNode({ ticker: "MU", name: "Micron Technology", sector: "Semiconductors", country: "US", marketCapBn: 130 });

  // ── Automotive ──
  graph.addNode({ ticker: "TSLA", name: "Tesla Inc.", sector: "Automotive", country: "US", marketCapBn: 800 });
  graph.addNode({ ticker: "TM", name: "Toyota Motor", sector: "Automotive", country: "JP", marketCapBn: 280 });
  graph.addNode({ ticker: "VOW3.DE", name: "Volkswagen AG", sector: "Automotive", country: "DE", marketCapBn: 65 });
  graph.addNode({ ticker: "BMW.DE", name: "BMW AG", sector: "Automotive", country: "DE", marketCapBn: 55 });

  // ── Energy & Commodities ──
  graph.addNode({ ticker: "XOM", name: "Exxon Mobil", sector: "Energy", country: "US", marketCapBn: 480 });
  graph.addNode({ ticker: "CVX", name: "Chevron Corp.", sector: "Energy", country: "US", marketCapBn: 280 });
  graph.addNode({ ticker: "SHEL", name: "Shell PLC", sector: "Energy", country: "GB", marketCapBn: 220 });
  graph.addNode({ ticker: "2222.SR", name: "Saudi Aramco", sector: "Energy", country: "SA", marketCapBn: 1800 });
  graph.addNode({ ticker: "RIO", name: "Rio Tinto", sector: "Mining", country: "AU", marketCapBn: 110 });
  graph.addNode({ ticker: "BHP", name: "BHP Group", sector: "Mining", country: "AU", marketCapBn: 160 });
  graph.addNode({ ticker: "ALB", name: "Albemarle Corp.", sector: "Mining", country: "US", marketCapBn: 12 });

  // ── Financials ──
  graph.addNode({ ticker: "JPM", name: "JPMorgan Chase", sector: "Financials", country: "US", marketCapBn: 620 });
  graph.addNode({ ticker: "GS", name: "Goldman Sachs", sector: "Financials", country: "US", marketCapBn: 180 });

  // ── Turkish Companies ──
  graph.addNode({ ticker: "THYAO.IS", name: "Türk Hava Yolları", sector: "Airlines", country: "TR", marketCapBn: 14 });
  graph.addNode({ ticker: "TUPRS.IS", name: "Tüpraş", sector: "Energy", country: "TR", marketCapBn: 8 });
  graph.addNode({ ticker: "ASELS.IS", name: "ASELSAN", sector: "Defense", country: "TR", marketCapBn: 7 });
  graph.addNode({ ticker: "BIMAS.IS", name: "BİM Mağazalar", sector: "Retail", country: "TR", marketCapBn: 9 });
  graph.addNode({ ticker: "GARAN.IS", name: "Garanti BBVA", sector: "Financials", country: "TR", marketCapBn: 12 });
  graph.addNode({ ticker: "KCHOL.IS", name: "Koç Holding", sector: "Conglomerate", country: "TR", marketCapBn: 15 });

  // ── Foxconn / Hon Hai ──
  graph.addNode({ ticker: "2317.TW", name: "Hon Hai (Foxconn)", sector: "Manufacturing", country: "TW", marketCapBn: 60 });

  // ── Supply Chain Edges ──

  // Apple supply chain
  graph.addEdge({ source: "TSM", target: "AAPL", relation: "SUPPLIER", revenueDependencyPct: 26, commodity: "A-series / M-series chips", isExclusive: true, chokepointExposure: ["Taiwan Strait"] });
  graph.addEdge({ source: "2317.TW", target: "AAPL", relation: "SUPPLIER", revenueDependencyPct: 22, commodity: "iPhone/Mac assembly", isExclusive: false, chokepointExposure: ["South China Sea"] });
  graph.addEdge({ source: "005930.KS", target: "AAPL", relation: "SUPPLIER", revenueDependencyPct: 8, commodity: "OLED displays, NAND flash", isExclusive: false });
  graph.addEdge({ source: "QCOM", target: "AAPL", relation: "SUPPLIER", revenueDependencyPct: 5, commodity: "5G modem chips", isExclusive: false });
  graph.addEdge({ source: "MU", target: "AAPL", relation: "SUPPLIER", revenueDependencyPct: 6, commodity: "DRAM memory", isExclusive: false });

  // NVIDIA supply chain
  graph.addEdge({ source: "TSM", target: "NVDA", relation: "SUPPLIER", revenueDependencyPct: 42, commodity: "GPU wafer fabrication (4nm/5nm)", isExclusive: true, chokepointExposure: ["Taiwan Strait"] });
  graph.addEdge({ source: "ASML", target: "TSM", relation: "SUPPLIER", revenueDependencyPct: 35, commodity: "EUV lithography machines", isExclusive: true });
  graph.addEdge({ source: "005930.KS", target: "NVDA", relation: "SUPPLIER", revenueDependencyPct: 8, commodity: "HBM3e memory", isExclusive: false });
  graph.addEdge({ source: "MU", target: "NVDA", relation: "SUPPLIER", revenueDependencyPct: 7, commodity: "HBM3e memory", isExclusive: false });

  // NVIDIA customers
  graph.addEdge({ source: "NVDA", target: "MSFT", relation: "SUPPLIER", revenueDependencyPct: 15, commodity: "H100/B200 GPUs for Azure AI", isExclusive: false });
  graph.addEdge({ source: "NVDA", target: "GOOGL", relation: "SUPPLIER", revenueDependencyPct: 10, commodity: "GPUs for Google Cloud TPU clusters", isExclusive: false });
  graph.addEdge({ source: "NVDA", target: "META", relation: "SUPPLIER", revenueDependencyPct: 12, commodity: "GPUs for Llama training infra", isExclusive: false });
  graph.addEdge({ source: "NVDA", target: "AMZN", relation: "SUPPLIER", revenueDependencyPct: 8, commodity: "GPUs for AWS AI services", isExclusive: false });
  graph.addEdge({ source: "NVDA", target: "TSLA", relation: "SUPPLIER", revenueDependencyPct: 4, commodity: "Dojo alternative / FSD training GPUs", isExclusive: false });

  // Tesla supply chain
  graph.addEdge({ source: "ALB", target: "TSLA", relation: "SUPPLIER", revenueDependencyPct: 12, commodity: "Battery-grade lithium", isExclusive: false });
  graph.addEdge({ source: "BHP", target: "TSLA", relation: "SUPPLIER", revenueDependencyPct: 5, commodity: "Nickel for battery cathodes", isExclusive: false, chokepointExposure: ["Strait of Malacca"] });
  graph.addEdge({ source: "TSM", target: "TSLA", relation: "SUPPLIER", revenueDependencyPct: 8, commodity: "FSD chip fabrication", isExclusive: true, chokepointExposure: ["Taiwan Strait"] });

  // Toyota supply chain
  graph.addEdge({ source: "005930.KS", target: "TM", relation: "SUPPLIER", revenueDependencyPct: 4, commodity: "Automotive semiconductors", isExclusive: false });
  graph.addEdge({ source: "RIO", target: "TM", relation: "SUPPLIER", revenueDependencyPct: 3, commodity: "Aluminum & steel raw materials", isExclusive: false });
  graph.addEdge({ source: "2222.SR", target: "TM", relation: "SUPPLIER", revenueDependencyPct: 6, commodity: "Petroleum products", isExclusive: false, chokepointExposure: ["Strait of Hormuz", "Strait of Malacca"] });

  // German auto supply chains
  graph.addEdge({ source: "2222.SR", target: "VOW3.DE", relation: "SUPPLIER", revenueDependencyPct: 5, commodity: "Petroleum & plastics", isExclusive: false, chokepointExposure: ["Strait of Hormuz", "Suez Canal"] });
  graph.addEdge({ source: "005930.KS", target: "VOW3.DE", relation: "SUPPLIER", revenueDependencyPct: 6, commodity: "Automotive chips & displays", isExclusive: false });
  graph.addEdge({ source: "005930.KS", target: "BMW.DE", relation: "SUPPLIER", revenueDependencyPct: 5, commodity: "Infotainment chips", isExclusive: false });
  graph.addEdge({ source: "ALB", target: "BMW.DE", relation: "SUPPLIER", revenueDependencyPct: 4, commodity: "Lithium for iX EV batteries", isExclusive: false });

  // Energy supply chain
  graph.addEdge({ source: "2222.SR", target: "XOM", relation: "SUPPLIER", revenueDependencyPct: 8, commodity: "Crude oil (upstream JV)", isExclusive: false, chokepointExposure: ["Strait of Hormuz"] });
  graph.addEdge({ source: "2222.SR", target: "SHEL", relation: "SUPPLIER", revenueDependencyPct: 7, commodity: "Crude oil & LNG", isExclusive: false, chokepointExposure: ["Strait of Hormuz", "Suez Canal"] });
  graph.addEdge({ source: "2222.SR", target: "TUPRS.IS", relation: "SUPPLIER", revenueDependencyPct: 45, commodity: "Crude oil for refining", isExclusive: false, chokepointExposure: ["Strait of Hormuz", "Bosphorus"] });

  // Turkish supply chains
  graph.addEdge({ source: "XOM", target: "THYAO.IS", relation: "SUPPLIER", revenueDependencyPct: 35, commodity: "Jet fuel", isExclusive: false });
  graph.addEdge({ source: "ASELS.IS", target: "KCHOL.IS", relation: "SUPPLIER", revenueDependencyPct: 8, commodity: "Defense electronics", isExclusive: false });

  // Cloud/Tech interconnections
  graph.addEdge({ source: "INTC", target: "MSFT", relation: "SUPPLIER", revenueDependencyPct: 6, commodity: "Xeon server CPUs", isExclusive: false });
  graph.addEdge({ source: "INTC", target: "AMZN", relation: "SUPPLIER", revenueDependencyPct: 5, commodity: "Custom Xeon for AWS", isExclusive: false });

  return graph;
}
