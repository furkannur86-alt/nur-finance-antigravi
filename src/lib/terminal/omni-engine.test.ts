import { describe, it, expect } from "vitest";
import {
  NUR_AI_BRAINS,
  CANONICAL_COMMANDS,
  parseAndChoreograph,
  synthesizeGenerativeWidget,
  buildProactiveSuggestions,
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
});
