import { describe, it, expect } from "vitest";
import {
  numberToSpokenWord,
  normalizeScriptForTTS,
  normalizeLanguageCode,
} from "./numberToSpokenWord";

describe("numberToSpokenWord Engine", () => {
  it("normalizes language codes reliably", () => {
    expect(normalizeLanguageCode("tr-TR")).toBe("tr");
    expect(normalizeLanguageCode("en-US")).toBe("en");
    expect(normalizeLanguageCode("de-DE")).toBe("de");
    expect(normalizeLanguageCode("unknown")).toBe("en");
  });

  it("converts decimals into spoken words in Turkish", () => {
    expect(numberToSpokenWord("1.4", "tr")).toBe("bir nokta dört");
    expect(numberToSpokenWord("25", "tr")).toBe("yirmi beş");
    expect(numberToSpokenWord("-2.5", "tr")).toBe("eksi iki nokta beş");
    expect(numberToSpokenWord("87.50", "tr")).toBe("seksen yedi nokta beş sıfır");
  });

  it("converts decimals into spoken words in English", () => {
    expect(numberToSpokenWord("1.4", "en")).toBe("one point four");
    expect(numberToSpokenWord("25", "en")).toBe("twenty five");
    expect(numberToSpokenWord("-5.2", "en")).toBe("minus five point two");
  });

  it("converts decimals into spoken words in German", () => {
    expect(numberToSpokenWord("1.4", "de")).toBe("eins Komma vier");
    expect(numberToSpokenWord("25", "de")).toBe("fünfundzwanzig");
  });

  it("normalizes financial script sentences in Turkish", () => {
    const raw = "Fed 25 bps artırdı, BIST %1.4 düştü ve Brent $87 oldu.";
    const processed = normalizeScriptForTTS(raw, "tr");

    expect(processed).toContain("Amerikan Merkez Bankası Fed");
    expect(processed).toContain("yirmi beş baz puan");
    expect(processed).toContain("Borsa İstanbul");
    expect(processed).toContain("yüzde bir nokta dört");
    expect(processed).toContain("seksen yedi dolar");
  });

  it("normalizes financial script sentences in English", () => {
    const raw = "Fed raised rates by 25 bps, S&P fell 1.4% and oil reached $87.";
    const processed = normalizeScriptForTTS(raw, "en");

    expect(processed).toContain("the Federal Reserve");
    expect(processed).toContain("twenty five basis points");
    expect(processed).toContain("one point four percent");
    expect(processed).toContain("eighty seven dollars");
  });
});

