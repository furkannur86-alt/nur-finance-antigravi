import { describe, it, expect } from "vitest";
import {
  SupplyChainGraph,
  createGlobalSupplyChainGraph,
} from "../supplyChainGraph";

describe("SupplyChainGraph", () => {
  it("should create a graph with nodes and edges", () => {
    const graph = new SupplyChainGraph();
    graph.addNode({ ticker: "AAPL", name: "Apple", sector: "Tech", country: "US", marketCapBn: 3400 });
    graph.addNode({ ticker: "TSM", name: "TSMC", sector: "Semi", country: "TW", marketCapBn: 850 });
    graph.addEdge({
      source: "TSM",
      target: "AAPL",
      relation: "SUPPLIER",
      revenueDependencyPct: 26,
      commodity: "Chips",
      isExclusive: true,
    });

    expect(graph.getNode("AAPL")).toBeDefined();
    expect(graph.getEdgeCount()).toBe(1);
  });

  it("should return suppliers for a given company", () => {
    const graph = new SupplyChainGraph();
    graph.addNode({ ticker: "AAPL", name: "Apple", sector: "Tech", country: "US", marketCapBn: 3400 });
    graph.addNode({ ticker: "TSM", name: "TSMC", sector: "Semi", country: "TW", marketCapBn: 850 });
    graph.addEdge({
      source: "TSM",
      target: "AAPL",
      relation: "SUPPLIER",
      revenueDependencyPct: 26,
      commodity: "Chips",
      isExclusive: true,
    });

    const suppliers = graph.getSuppliers("AAPL");
    expect(suppliers).toHaveLength(1);
    expect(suppliers[0].ticker).toBe("TSM");
    expect(suppliers[0].dependencyPct).toBe(26);
  });

  it("should return customers for a given company", () => {
    const graph = new SupplyChainGraph();
    graph.addNode({ ticker: "NVDA", name: "NVIDIA", sector: "Semi", country: "US", marketCapBn: 3200 });
    graph.addNode({ ticker: "MSFT", name: "Microsoft", sector: "Tech", country: "US", marketCapBn: 3100 });
    graph.addEdge({
      source: "NVDA",
      target: "MSFT",
      relation: "SUPPLIER",
      revenueDependencyPct: 15,
      commodity: "GPUs",
      isExclusive: false,
    });

    const customers = graph.getCustomers("NVDA");
    expect(customers).toHaveLength(1);
    expect(customers[0].ticker).toBe("MSFT");
  });

  it("should calculate concentration metrics", () => {
    const graph = new SupplyChainGraph();
    graph.addNode({ ticker: "AAPL", name: "Apple", sector: "Tech", country: "US", marketCapBn: 3400 });
    graph.addNode({ ticker: "TSM", name: "TSMC", sector: "Semi", country: "TW", marketCapBn: 850 });
    graph.addNode({ ticker: "FOX", name: "Foxconn", sector: "Mfg", country: "TW", marketCapBn: 60 });
    graph.addEdge({ source: "TSM", target: "AAPL", relation: "SUPPLIER", revenueDependencyPct: 26, commodity: "Chips", isExclusive: true });
    graph.addEdge({ source: "FOX", target: "AAPL", relation: "SUPPLIER", revenueDependencyPct: 22, commodity: "Assembly", isExclusive: false });

    const conc = graph.calculateConcentration("AAPL");
    expect(conc.herfindahlIndex).toBeGreaterThan(0);
    expect(conc.topSupplierShare).toBe(26);
    expect(conc.singleSourceInputs).toBe(1);
  });

  it("should assess risk for a company", () => {
    const graph = createGlobalSupplyChainGraph();
    const risk = graph.assessRisk("AAPL");

    expect(risk.ticker).toBe("AAPL");
    expect(risk.riskScore).toBeGreaterThan(0);
    expect(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).toContain(risk.riskLevel);
    expect(risk.vulnerabilities.length).toBeGreaterThan(0);
  });

  it("should propagate shock through supply chain", () => {
    const graph = createGlobalSupplyChainGraph();
    const result = graph.propagateShock("TSM", -30);

    expect(result.targetTicker).toBe("TSM");
    expect(result.shockPct).toBe(-30);
    expect(result.affectedNodes.length).toBeGreaterThan(0);
    expect(result.totalSupplyChainImpact).toBeGreaterThan(0);

    const apple = result.affectedNodes.find((n) => n.ticker === "AAPL");
    expect(apple).toBeDefined();
    expect(apple!.impactPct).toBeLessThan(0);
  });

  it("should search nodes by ticker and name", () => {
    const graph = createGlobalSupplyChainGraph();

    expect(graph.searchNodes("NVDA")).toHaveLength(1);
    expect(graph.searchNodes("nvidia")[0].ticker).toBe("NVDA");
    expect(graph.searchNodes("Tesla")[0].ticker).toBe("TSLA");
  });

  it("should handle unknown ticker gracefully in risk assessment", () => {
    const graph = new SupplyChainGraph();
    const risk = graph.assessRisk("UNKNOWN");

    expect(risk.riskScore).toBe(0);
    expect(risk.riskLevel).toBe("LOW");
  });

  it("seed graph should have Turkish companies", () => {
    const graph = createGlobalSupplyChainGraph();

    expect(graph.getNode("THYAO.IS")).toBeDefined();
    expect(graph.getNode("TUPRS.IS")).toBeDefined();
    expect(graph.getNode("ASELS.IS")).toBeDefined();
    expect(graph.getNode("GARAN.IS")).toBeDefined();
  });

  it("should propagate multi-hop shocks with attenuation", () => {
    const graph = createGlobalSupplyChainGraph();
    const result = graph.propagateShock("ASML", -50);

    const tsm = result.affectedNodes.find((n) => n.ticker === "TSM");
    const nvda = result.affectedNodes.find((n) => n.ticker === "NVDA");

    expect(tsm).toBeDefined();
    if (nvda) {
      expect(Math.abs(nvda.impactPct)).toBeLessThan(Math.abs(tsm!.impactPct));
    }
  });

  it("should include chokepoint exposure in risk", () => {
    const graph = createGlobalSupplyChainGraph();
    const risk = graph.assessRisk("AAPL");

    const chokeVuln = risk.vulnerabilities.find((v) => v.includes("Chokepoint"));
    expect(chokeVuln).toBeDefined();
  });
});
