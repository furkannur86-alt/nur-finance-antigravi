/**
 * NUR FINANCE — 4-AGENT INVESTMENT COMMITTEE & FORENSIC MESH UNIT TESTS
 *
 * Validates:
 * - Beneish M-Score, Altman Z-Score, and Piotroski F-Score computation
 * - Synchronous deterministic 4-Agent Adversarial Debate generation
 * - Asynchronous OpenRouter AI-enhanced 4-Agent Debate + safe fallback
 */

import { describe, it, expect, vi, afterEach } from "vitest";
import {
  computeForensicScorecard,
  runFourAgentDebate,
  runFourAgentDebateWithAi,
} from "./nur-ai-mesh";
import * as openrouter from "./openrouter";
import * as gemini from "./gemini";

describe("NUR AI Mesh — 4-Agent Committee & Forensics", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("computes forensic scorecards accurately for known and custom tickers", () => {
    const nvda = computeForensicScorecard("NVDA");
    expect(nvda.symbol).toBe("NVDA");
    expect(nvda.beneishStatus).toBe("CLEAN");
    expect(nvda.altmanStatus).toBe("SAFE_ZONE");
    expect(nvda.piotroskiFScore).toBe(9);

    const custom = computeForensicScorecard("sap.is");
    expect(custom.symbol).toBe("SAP");
    expect(custom.beneishMScore).toBeLessThan(-1.78);
  });

  it("generates a full 4-Agent Adversarial Debate deterministically", () => {
    const debate = runFourAgentDebate("THYAO");
    expect(debate.symbol).toBe("THYAO");
    expect(debate.agents).toHaveLength(4);
    expect(debate.agents.map((a) => a.agentId)).toEqual(["BULL", "BEAR", "FORENSIC", "JUDGE"]);
    expect(debate.judgeVerdict.halfKellyAllocationPct).toBeGreaterThan(0);
    expect(debate.judgeVerdict.complianceSummary).toContain("NUR-Council");
  });

  it("merges OpenRouter AI outputs cleanly when API key and valid JSON response are present", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "sk-test-123");
    vi.spyOn(openrouter, "chat").mockResolvedValueOnce({
      content: JSON.stringify({
        companyName: "SAP SE",
        sector: "Enterprise Cloud ERP (XETRA)",
        bull: {
          headlineThesis: "SAP S/4HANA cloud backlog continues accelerating above 25% YoY.",
          evidencePoints: ["Cloud ERP Suite growth +33%", "High net retention", "Strong FCF margin expansion"],
          confidencePct: 88,
        },
        bear: {
          headlineThesis: "Elevated valuation multiple limits near-term multiple expansion.",
          evidencePoints: ["FX headwinds in USD", "Enterprise IT budget scrutiny", "Rising cloud infra capex"],
          confidencePct: 55,
        },
        forensic: {
          headlineThesis: "Clean accruals and over 100% free cash flow conversion.",
          confidencePct: 92,
        },
        judge: {
          finalAction: "LONG_ACCUMULATE",
          headlineThesis: "Cloud backlog momentum justifies Half-Kelly accumulation.",
          expectedValuePct: 19.2,
          winProbabilityPct: 71,
          halfKellyAllocationPct: 9.0,
        },
      }),
      model: "deepseek/deepseek-chat",
      tokensIn: 120,
      tokensOut: 180,
      finishReason: "stop",
    });

    const result = await runFourAgentDebateWithAi("SAP", "en");
    expect(result.aiPowered).toBe(true);
    expect(result.aiModel).toBe("deepseek/deepseek-chat");
    expect(result.companyName).toBe("SAP SE");
    expect(result.agents.find((a) => a.agentId === "BULL")?.confidencePct).toBe(88);
    expect(result.judgeVerdict.expectedValuePct).toBe(19.2);
    expect(result.judgeVerdict.winProbabilityPct).toBe(71);
  });

  it("falls back safely to baseline deterministic debate when OpenRouter fails", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "sk-test-123");
    vi.spyOn(openrouter, "chat").mockResolvedValueOnce(null);
    vi.spyOn(gemini, "hasConfiguredGemini").mockReturnValue(false);

    const result = await runFourAgentDebateWithAi("ASELS", "tr");
    expect(result.aiPowered).toBe(false);
    expect(result.symbol).toBe("ASELS");
    expect(result.agents).toHaveLength(4);
  });
});

