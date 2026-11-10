/**
 * NUR FINANCE — SOVEREIGN MARKET BRIEFING ENGINE UNIT TESTS
 *
 * Validates Phase 7 Audio Briefing generator (Perplexity / NotebookLM Model):
 * Checks all 7 sovereign linguistic desks for Morning & Closing script generation,
 * localization compliance, and language code accuracy.
 */

import { describe, it, expect } from "vitest";
import { generateBriefingScript } from "./briefing-generator";
import { RegionId } from "@/lib/market/regional-desks";

describe("Phase 7: Lean Audio-First Sovereign Briefing Engine", () => {
  const ALL_REGIONS: RegionId[] = ["en", "de", "ja", "zh", "ar", "es", "tr"];

  it.each(ALL_REGIONS)("generates complete Morning briefing for region %s", (regionId) => {
    const script = generateBriefingScript(regionId, "MORNING");
    expect(script.region).toBe(regionId);
    expect(script.headline).toBeTruthy();
    expect(script.transcript).toBeTruthy();
    expect(script.transcript.length).toBeGreaterThan(100);
    expect(script.targetLanguageCode).toBeTruthy();
    expect(script.suggestedDurationSeconds).toBeGreaterThan(20);
  });

  it.each(ALL_REGIONS)("generates complete Closing briefing for region %s", (regionId) => {
    const script = generateBriefingScript(regionId, "CLOSING");
    expect(script.region).toBe(regionId);
    expect(script.headline).toBeTruthy();
    expect(script.transcript).toBeTruthy();
    expect(script.transcript.length).toBeGreaterThan(100);
  });

  it("verifies accurate linguistic and institutional anchoring per jurisdiction", () => {
    // Turkish
    const tr = generateBriefingScript("tr");
    expect(tr.targetLanguageCode).toBe("tr-TR");
    expect(tr.transcript).toContain("Borsa İstanbul");
    expect(tr.transcript).toContain("Merkez Bankası");

    // German
    const de = generateBriefingScript("de");
    expect(de.targetLanguageCode).toBe("de-DE");
    expect(de.transcript).toContain("Zentralbank");
    expect(de.transcript).toContain("Bundesanleihe");

    // Japanese
    const ja = generateBriefingScript("ja");
    expect(ja.targetLanguageCode).toBe("ja-JP");
    expect(ja.transcript).toContain("日本銀行");
    expect(ja.transcript).toContain("国債");

    // Chinese
    const zh = generateBriefingScript("zh");
    expect(zh.targetLanguageCode).toBe("zh-CN");
    expect(zh.transcript).toContain("中国人民银行");
    expect(zh.transcript).toContain("国债");

    // Arabic
    const ar = generateBriefingScript("ar");
    expect(ar.targetLanguageCode).toBe("ar-SA");
    expect(ar.transcript).toContain("البنك المركزي");
    expect(ar.transcript).toContain("السندات");

    // Spanish
    const es = generateBriefingScript("es");
    expect(es.targetLanguageCode).toBe("es-ES");
    expect(es.transcript).toContain("bono soberano");
    expect(es.transcript).toContain("NUR Finance");

    // English
    const en = generateBriefingScript("en");
    expect(en.targetLanguageCode).toBe("en-US");
    expect(en.transcript).toContain("Federal Reserve");
    expect(en.transcript).toContain("Treasury yield");
  });
});

