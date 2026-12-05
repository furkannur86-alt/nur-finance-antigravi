import { describe, it, expect } from "vitest";
import {
  NUR_AI_BRAINS,
  CANONICAL_COMMANDS,
  parseAndChoreograph,
  synthesizeGenerativeWidget,
  buildProactiveSuggestions,
  normalizeTerminalSymbol,
  getDualCommandReference,
} from "./omni-engine";
import {
  ZERO_COST_MESH_LAYERS,
  runFourAgentDebate,
  computeForensicScorecard,
} from "../ai/nur-ai-mesh";

describe("Doctoral v5.0 Omni-Command, Free NUR AI Mesh & Generative UI Engine", () => {
  it("exposes all 5 free NUR AI brains and 6 zero-cost mesh layers at $0.00 cost", () => {
    expect(NUR_AI_BRAINS).toHaveLength(5);
    expect(NUR_AI_BRAINS.map((b) => b.id)).toEqual([
      "NUR-Flash",
      "NUR-DeepReason",
      "NUR-QuantCoder",
      "NUR-MacroGeo",
      "NUR-Council",
    ]);
    expect(ZERO_COST_MESH_LAYERS).toHaveLength(6);
    for (const layer of ZERO_COST_MESH_LAYERS) {
      expect(layer.costPerMillionTokensUsd).toBe(0);
    }
  });

  it("resolves classic Bloomberg/Reuters & NUR sovereign codes with proactive shortcut lessons", () => {
    expect(CANONICAL_COMMANDS.length).toBeGreaterThanOrEqual(20);

    const gpPlan = parseAndChoreograph("THYAO GP", "NUR-Flash", "NVDA", "dashboard");
    expect(gpPlan.activeSymbol).toBe("THYAO");
    expect(gpPlan.primaryView).toBe("charts");
    expect(gpPlan.taughtShortcutCode).toBe("THYAO GP");
    expect(gpPlan.proactiveSuggestions.length).toBeGreaterThanOrEqual(3);

    const cyberPlan = parseAndChoreograph("CYBER", "NUR-MacroGeo", "CRWD", "dashboard");
    expect(cyberPlan.primaryView).toBe("cyber-radar");

    const nukePlan = parseAndChoreograph("NUKE", "NUR-MacroGeo", "XAUUSD", "dashboard");
    expect(nukePlan.primaryView).toBe("nuclear-radar");
  });

  it("choreographs multi-panel split workspaces when '+' chain syntax is used", () => {
    const chainPlan = parseAndChoreograph("ASELS GP + FA", "NUR-Flash", "NVDA", "dashboard");
    expect(chainPlan.activeSymbol).toBe("ASELS");
    expect(chainPlan.primaryView).toBe("charts");
    expect(chainPlan.secondarySplitView).toBe("fundamentals");
  });

  it("choreographs Turkish natural language requests into multi-panel workspaces and teaches shortcut codes", () => {
    const cyberNl = parseAndChoreograph(
      "Küresel siber saldırıları ve hacklenen şirketleri göster",
      "NUR-Flash",
      "PANW",
      "dashboard"
    );
    expect(cyberNl.primaryView).toBe("cyber-radar");
    expect(cyberNl.taughtShortcutCode).toBe("CYBER");

    const debateNl = parseAndChoreograph(
      "THYAO alayım mı 4 ajan münazara etsin",
      "NUR-Flash",
      "THYAO",
      "dashboard"
    );
    expect(debateNl.primaryView).toBe("ai-debate");
    expect(debateNl.resolvedBrain).toBe("NUR-Council");
  });

  it("synthesizes on-the-fly Generative UI widgets with executable Python and PineScript v6 code", () => {
    const genPlan = parseAndChoreograph(
      "GEN BIST 30 Dolar Zirvesi Uzaklığı ve RSI 3D Baloncuk Matrisi",
      "NUR-QuantCoder",
      "THYAO",
      "dashboard"
    );
    expect(genPlan.primaryView).toBe("gen-ui");
    expect(genPlan.generatedWidget).toBeDefined();
    expect(genPlan.generatedWidget?.rows.length).toBeGreaterThanOrEqual(6);
    expect(genPlan.generatedWidget?.generatedPythonCode).toContain("def run_nur_custom_screen");
    expect(genPlan.generatedWidget?.generatedPineScriptCode).toContain("//@version=6");

    const directWidget = synthesizeGenerativeWidget("Küresel AI Şok Matrisi", "NVDA");
    expect(directWidget.visualizationType).toBe("SHOCK_MATRIX");
  });

  it("runs the 4-Agent Adversarial Investment Debate War Room & Beneish M-Score forensic audit", () => {
    const forensic = computeForensicScorecard("THYAO");
    expect(forensic.beneishMScore).toBeLessThan(-1.78);
    expect(forensic.beneishStatus).toBe("CLEAN");
    expect(forensic.altmanStatus).toBe("SAFE_ZONE");

    const debate = runFourAgentDebate("ASELS");
    expect(debate.symbol).toBe("ASELS");
    expect(debate.agents).toHaveLength(4);
    expect(debate.agents.map((a) => a.agentId)).toEqual(["BULL", "BEAR", "FORENSIC", "JUDGE"]);
    expect(debate.judgeVerdict.halfKellyAllocationPct).toBeGreaterThan(0);
    expect(buildProactiveSuggestions("ASELS", "charts").length).toBe(3);
  });

  it("resolves Tier-1 Bloomberg codes with <GO> terminator syntax", () => {
    const hpPlan = parseAndChoreograph("NVDA HP <GO>", "NUR-Flash", "AAPL", "dashboard");
    expect(hpPlan.activeSymbol).toBe("NVDA");
    expect(hpPlan.primaryView).toBe("charts");

    const dvdPlan = parseAndChoreograph("THYAO DVD <GO>", "NUR-Flash", "AAPL", "dashboard");
    expect(dvdPlan.activeSymbol).toBe("THYAO");
    expect(dvdPlan.primaryView).toBe("fundamentals");

    const vixPlan = parseAndChoreograph("VIX <GO>", "NUR-Flash", "AAPL", "dashboard");
    expect(vixPlan.primaryView).toBe("macro-risk");

    const aisPlan = parseAndChoreograph("AIS <GO>", "NUR-Flash", "AAPL", "dashboard");
    expect(aisPlan.primaryView).toBe("geopolitics");

    const ctbtoPlan = parseAndChoreograph("CTBTO <GO>", "NUR-Flash", "AAPL", "dashboard");
    expect(ctbtoPlan.primaryView).toBe("nuclear-radar");
  });

  it("provides full Dual Bloomberg <-> Reuters/LSEG Eikon command parity and RIC normalization", () => {
    // RIC & Bloomberg ticker normalization
    expect(normalizeTerminalSymbol("AAPL.O").symbol).toBe("AAPL");
    expect(normalizeTerminalSymbol("MSFT.OQ").symbol).toBe("MSFT");
    expect(normalizeTerminalSymbol("THYAO.IS").symbol).toBe("THYAO");
    expect(normalizeTerminalSymbol("SAPG.DE").symbol).toBe("SAP");
    expect(normalizeTerminalSymbol("7203.T").symbol).toBe("7203");
    expect(normalizeTerminalSymbol("EUR=").symbol).toBe("EURUSD");
    expect(normalizeTerminalSymbol("XAU=").symbol).toBe("XAUUSD");
    expect(normalizeTerminalSymbol(".GDAXI").symbol).toBe("DAX");
    expect(normalizeTerminalSymbol("US10YT=RR").symbol).toBe("US10Y");

    // Equivalent Bloomberg vs Reuters/LSEG command pairs MUST open the exact same terminal view
    const equivalentPairs: Array<[string, string, string, string]> = [
      ["AAPL US Equity GP <GO>", "AAPL.O CHART", "AAPL", "charts"],
      ["THYAO TI Equity DES", "THYAO.IS OV", "THYAO", "fundamentals"],
      ["SAP GR Equity FA", "SAPG.DE FIN", "SAP", "fundamentals"],
      ["NVDA US Equity EMSX", "NVDA.O REDI", "NVDA", "oms-ems"],
      ["NVDA OVME", "NVDA.O OPTCHAIN", "NVDA", "options"],
      ["NVDA OVDV", "NVDA.O VOLSURF", "NVDA", "volatility-surface"],
      ["TOP <GO>", "TOPNEWS", "AAPL", "news-feed"],
      ["ECO <GO>", "ECON", "AAPL", "economic-data"],
      ["WIRP", "CBANK", "AAPL", "economic-data"],
      ["YCRV <GO>", "US10YT=RR YC", "US10Y", "yield-curve"],
      ["EURUSD Curncy FXIP", "EUR= FX", "EURUSD", "currency-matrix"],
      ["WEI <GO>", ".GDAXI MKT", "DAX", "global-markets"],
      ["IMAP", "HEATMAP", "AAPL", "sector-heatmap"],
      ["EQS", "SCREEN", "AAPL", "screener"],
      ["PORT", "PAM", "AAPL", "portfolio"],
      ["AAPL ANR", "AAPL.O EST", "AAPL", "earnings-calendar"],
      ["NVDA OWN", "NVDA.O HOLD", "NVDA", "insider-trading"],
      ["MSFT ESG", "MSFT.OQ TRESG", "MSFT", "esg-score"],
      ["BQNT", "CODEBOOK", "AAPL", "editor"],
      ["TRNS AAPL", "STREETS AAPL.O", "AAPL", "earnings-transcript"],
      ["TREN NVDA", "TRMI NVDA.O", "NVDA", "social-sentiment"],
    ];

    for (const [bbgCmd, lsegCmd, expectedSym, expectedView] of equivalentPairs) {
      const bbg = parseAndChoreograph(bbgCmd, "NUR-Flash", "AAPL", "dashboard");
      const lseg = parseAndChoreograph(lsegCmd, "NUR-Flash", "AAPL", "dashboard");
      expect(bbg.primaryView, `BBG "${bbgCmd}"`).toBe(expectedView);
      expect(lseg.primaryView, `LSEG "${lsegCmd}"`).toBe(expectedView);
      expect(lseg.activeSymbol, `LSEG symbol for "${lsegCmd}"`).toBe(expectedSym);
    }

    // Multi-panel Reuters chain & arbitrary qualified Bloomberg ticker
    const lsegChain = parseAndChoreograph("AAPL.O CHART + FIN", "NUR-Flash", "NVDA", "dashboard");
    expect(lsegChain.activeSymbol).toBe("AAPL");
    expect(lsegChain.primaryView).toBe("charts");
    expect(lsegChain.secondarySplitView).toBe("fundamentals");

    const arbitraryBbg = parseAndChoreograph("BMW GR Equity GP <GO>", "NUR-Flash", "NVDA", "dashboard");
    expect(arbitraryBbg.activeSymbol).toBe("BMW");
    expect(arbitraryBbg.primaryView).toBe("charts");

    // Standalone Reuters RIC opens chart immediately
    const ricOnly = parseAndChoreograph("EUR=", "NUR-Flash", "NVDA", "dashboard");
    expect(ricOnly.activeSymbol).toBe("EURUSD");
    expect(ricOnly.primaryView).toBe("charts");

    // Flagship Sovereign terminals & Dual reference table
    expect(parseAndChoreograph("VERT").primaryView).toBe("sovereign-verticals");
    expect(parseAndChoreograph("FCDS").primaryView).toBe("fcds-command");
    expect(parseAndChoreograph("DORA").primaryView).toBe("fcds-command");
    expect(parseAndChoreograph("SOCIAL").primaryView).toBe("social-distribution");
    expect(parseAndChoreograph("PRICE").primaryView).toBe("pricing");
    expect(getDualCommandReference().length).toBeGreaterThanOrEqual(35);
  });
});
