import { describe, it, expect } from "vitest";
import {
  hasConfiguredGemini,
  generateGeminiContent,
  streamGeminiContent,
  generatePortfolioCommentary,
  getGeminiApiKey,
} from "./gemini";

describe("Google Generative AI (Gemini) Client", () => {
  it("detects whether an API key is set", () => {
    const configured = hasConfiguredGemini();
    expect(typeof configured).toBe("boolean");
    expect(typeof getGeminiApiKey()).toBe("string");
  });

  it("generates deterministic fallback response in test environment", async () => {
    const res = await generateGeminiContent("Explain the macroeconomic impact of 10Y yields");
    expect(res).toBeDefined();
    expect(res.isMock).toBe(true);
    expect(res.model).toBe("gemini-2.0-flash");
    expect(res.text.length).toBeGreaterThan(20);
    expect(res.finishReason).toBe("STOP");
  });

  it("handles streaming content via callback in test environment", async () => {
    const chunks: string[] = [];
    const res = await streamGeminiContent(
      "Test streaming output",
      (chunk) => chunks.push(chunk),
      { model: "gemini-1.5-flash" }
    );

    expect(res.isMock).toBe(true);
    expect(res.model).toBe("gemini-1.5-flash");
    expect(chunks.length).toBeGreaterThan(0);
    expect(res.text).toBe(chunks.join(""));
  });

  it("generates structured Bloomberg PORT AI Portfolio Commentary", async () => {
    const commentary = await generatePortfolioCommentary({
      benchmark: "SPX",
      totalReturnPct: 0.142,
      benchmarkReturnPct: 0.118,
      activeReturnPct: 0.024,
      allocationEffectPct: 0.006,
      selectionEffectPct: 0.016,
      interactionEffectPct: 0.002,
    });

    expect(typeof commentary).toBe("string");
    expect(commentary).toContain("Executive Summary");
    expect(commentary).toContain("Attribution");
  });
});
