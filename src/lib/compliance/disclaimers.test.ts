//               disabled to keep `tsc --noEmit` green until it is wired up.
import { describe, it, expect } from "vitest";
import {
  MANDATORY_DISCLAIMER_DE,
  MANDATORY_DISCLAIMER_EN,
  MANDATORY_DISCLAIMER_TR,
  enforceDisclaimer,
  wrapAiOutput,
} from "./disclaimers";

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
    enforceDisclaimer(resp, "de");
    expect(resp).toEqual(snapshot);
    expect("disclaimer" in resp).toBe(false);
  });
});
