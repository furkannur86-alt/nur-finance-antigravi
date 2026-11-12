//               disabled to keep `tsc --noEmit` green until it is wired up.
import { describe, it, expect } from "vitest";
import {
  MANDATORY_DISCLAIMER_AR,
  MANDATORY_DISCLAIMER_DE,
  MANDATORY_DISCLAIMER_EN,
  MANDATORY_DISCLAIMER_ES,
  MANDATORY_DISCLAIMER_HI,
  MANDATORY_DISCLAIMER_JA,
  MANDATORY_DISCLAIMER_TR,
  MANDATORY_DISCLAIMER_UK,
  MANDATORY_DISCLAIMER_ZH,
  REGIONAL_GEO_FENCE_RULES,
  type RegionalComplianceLocale,
  enforceDisclaimer,
  getRegionalComplianceNotice,
  wrapAiOutput,
} from "./disclaimers";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

describe("compliance/disclaimers", () => {
  it("every exported disclaimer is a non-empty string ≤ 400 chars", () => {
    for (const d of [MANDATORY_DISCLAIMER_EN, MANDATORY_DISCLAIMER_DE, MANDATORY_DISCLAIMER_TR]) {
      expect(typeof d).toBe("string");
      expect(d.length).toBeGreaterThan(0);
      expect(d.length).toBeLessThanOrEqual(400);
    }
  });

  it("wrapAiOutput always attaches a disclaimer (defaults to English)", () => {
    const out = wrapAiOutput({ content: "hello" });
    expect(out.content).toBe("hello");
    expect(out.disclaimer).toBe(MANDATORY_DISCLAIMER_EN);
  });

  it("wrapAiOutput selects the correct locale", () => {
    expect(wrapAiOutput({ content: "x", locale: "de" }).disclaimer).toBe(MANDATORY_DISCLAIMER_DE);
    expect(wrapAiOutput({ content: "x", locale: "tr" }).disclaimer).toBe(MANDATORY_DISCLAIMER_TR);
    expect(wrapAiOutput({ content: "x", locale: "en" }).disclaimer).toBe(MANDATORY_DISCLAIMER_EN);
  });

  it("wrapAiOutput does not mutate its input payload", () => {
    const input = { content: "immutable", locale: "de" as const };
    const snapshot = { ...input };
    wrapAiOutput(input);
    expect(input).toEqual(snapshot);
    // and shape-wise: returned object is a different reference
    expect(wrapAiOutput(input)).not.toBe(input);
  });

  it("enforceDisclaimer preserves arbitrary extra fields on the response", () => {
    const resp = { content: "msg", meta: { ts: 123 }, tokens: 42 };
    const wrapped = enforceDisclaimer(resp, "tr");
    expect(wrapped.content).toBe("msg");
    expect(wrapped.meta).toEqual({ ts: 123 });
    expect(wrapped.tokens).toBe(42);
    expect(wrapped.disclaimer).toBe(MANDATORY_DISCLAIMER_TR);
  });

  it("enforceDisclaimer defaults to English when locale omitted or unknown", () => {
    expect(enforceDisclaimer({ content: "msg" }).disclaimer).toBe(MANDATORY_DISCLAIMER_EN);
    // @ts-expect-error — pass an unsupported locale on purpose
    expect(enforceDisclaimer({ content: "msg" }, "fr").disclaimer).toBe(MANDATORY_DISCLAIMER_EN);
  });

  it("enforceDisclaimer does not mutate the original response object", () => {
    const resp = { content: "immutable" };
    const snapshot = { ...resp };
    expect(enforceDisclaimer(resp, "de")).not.toBe(resp);
    expect(resp).toEqual(snapshot);
    expect("disclaimer" in resp).toBe(false);
  });

  it("provides 9-jurisdiction regional disclaimers & geo-fence rules", () => {
    for (const d of [
      MANDATORY_DISCLAIMER_ZH,
      MANDATORY_DISCLAIMER_HI,
      MANDATORY_DISCLAIMER_JA,
      MANDATORY_DISCLAIMER_AR,
      MANDATORY_DISCLAIMER_ES,
      MANDATORY_DISCLAIMER_UK,
    ]) {
      expect(d.length).toBeGreaterThan(20);
      expect(d.length).toBeLessThanOrEqual(400);
    }

    expect(getRegionalComplianceNotice("uk")).toContain("FSMA");
    expect(REGIONAL_GEO_FENCE_RULES.zh.restrictRetailCryptoCtas).toBe(true);
    expect(REGIONAL_GEO_FENCE_RULES.uk.restrictRetailCryptoCtas).toBe(true);
    expect(REGIONAL_GEO_FENCE_RULES.de.requireSyntheticAiDisclosure).toBe(true);
  });

  it("supports all 9 compliance locales across wrapAiOutput, enforceDisclaimer, and getRegionalComplianceNotice with LEGAL_ENTITY attribution", () => {
    const ALL_LOCALES: RegionalComplianceLocale[] = ["en", "de", "tr", "zh", "hi", "ja", "ar", "es", "uk"];
    const expectedMap: Record<RegionalComplianceLocale, string> = {
      en: MANDATORY_DISCLAIMER_EN,
      de: MANDATORY_DISCLAIMER_DE,
      tr: MANDATORY_DISCLAIMER_TR,
      zh: MANDATORY_DISCLAIMER_ZH,
      hi: MANDATORY_DISCLAIMER_HI,
      ja: MANDATORY_DISCLAIMER_JA,
      ar: MANDATORY_DISCLAIMER_AR,
      es: MANDATORY_DISCLAIMER_ES,
      uk: MANDATORY_DISCLAIMER_UK,
    };

    for (const locale of ALL_LOCALES) {
      expect(wrapAiOutput({ content: "signal", locale }).disclaimer).toBe(expectedMap[locale]);
      expect(enforceDisclaimer({ content: "signal" }, locale).disclaimer).toBe(expectedMap[locale]);

      const notice = getRegionalComplianceNotice(locale);
      expect(notice).toContain(expectedMap[locale]);
      expect(notice).toContain(LEGAL_ENTITY.brandName);
      expect(notice).toContain(LEGAL_ENTITY.city);
      expect(notice).toContain(LEGAL_ENTITY.legalRoutes.disclaimer);
      expect(notice).toContain(REGIONAL_GEO_FENCE_RULES[locale].regulatorTag);
    }

    // Unknown runtime locale falls back cleanly to English + LEGAL_ENTITY
    // @ts-expect-error — verify runtime fallback for unsupported locale
    const fallbackNotice = getRegionalComplianceNotice("fr");
    expect(fallbackNotice).toContain(MANDATORY_DISCLAIMER_EN);
    expect(fallbackNotice).toContain(LEGAL_ENTITY.brandName);
  });
});
