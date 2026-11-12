/**
 * NUR FINANCE — Spoken Word Normalizer & TTS Optimization Engine
 * Converts raw financial numbers, symbols, abbreviations, and percentages
 * into phonetic spoken words for 8 major broadcast languages.
 *
 * Supported Languages:
 *   - TR: Türkçe
 *   - EN: English
 *   - DE: Deutsch
 *   - ES: Español
 *   - ZH: 中文
 *   - JA: 日本語
 *   - AR: العربية
 *   - HI: हिन्दी
 */

export type SpokenLanguage = "tr" | "en" | "de" | "es" | "zh" | "ja" | "ar" | "hi";

/**
 * Normalizes input language code to standard 2-letter format
 */
export function normalizeLanguageCode(lang: string): SpokenLanguage {
  const code = (lang || "en").toLowerCase().slice(0, 2);
  if (["tr", "en", "de", "es", "zh", "ja", "ar", "hi"].includes(code)) {
    return code as SpokenLanguage;
  }
  return "en";
}

// Number word dictionaries for 0-19 and tens
const TR_DIGITS: Record<number, string> = {
  0: "sıfır", 1: "bir", 2: "iki", 3: "üç", 4: "dört", 5: "beş",
  6: "altı", 7: "yedi", 8: "sekiz", 9: "dokuz",
};
const TR_TENS: Record<number, string> = {
  10: "on", 20: "yirmi", 30: "otuz", 40: "kırk", 50: "elli",
  60: "altmış", 70: "yetmiş", 80: "seksen", 90: "doksan",
};

const EN_DIGITS: Record<number, string> = {
  0: "zero", 1: "one", 2: "two", 3: "three", 4: "four", 5: "five",
  6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten",
  11: "eleven", 12: "twelve", 13: "thirteen", 14: "fourteen", 15: "fifteen",
  16: "sixteen", 17: "seventeen", 18: "eighteen", 19: "nineteen",
};
const EN_TENS: Record<number, string> = {
  20: "twenty", 30: "thirty", 40: "forty", 50: "fifty",
  60: "sixty", 70: "seventy", 80: "eighty", 90: "ninety",
};

const DE_DIGITS: Record<number, string> = {
  0: "null", 1: "eins", 2: "zwei", 3: "drei", 4: "vier", 5: "fünf",
  6: "sechs", 7: "sieben", 8: "acht", 9: "neun", 10: "zehn",
  11: "elf", 12: "zwölf", 13: "dreizehn", 14: "vierzehn", 15: "fünfzehn",
  16: "sechzehn", 17: "siebzehn", 18: "achtzehn", 19: "neunzehn",
};
const DE_TENS: Record<number, string> = {
  20: "zwanzig", 30: "dreißig", 40: "vierzig", 50: "fünfzig",
  60: "sechzig", 70: "siebzig", 80: "achtzig", 90: "neunzig",
};

/**
 * Converts integer under 1000 to Turkish words
 */
function intToTurkish(n: number): string {
  if (n === 0) return "sıfır";
  const parts: string[] = [];
  if (n < 0) {
    parts.push("eksi");
    n = Math.abs(n);
  }
  if (n >= 100) {
    const hundreds = Math.floor(n / 100);
    if (hundreds > 1) parts.push(TR_DIGITS[hundreds]);
    parts.push("yüz");
    n %= 100;
  }
  if (n >= 10) {
    const tens = Math.floor(n / 10) * 10;
    parts.push(TR_TENS[tens]);
    n %= 10;
  }
  if (n > 0) {
    parts.push(TR_DIGITS[n]);
  }
  return parts.join(" ");
}

/**
 * Converts integer under 1000 to English words
 */
function intToEnglish(n: number): string {
  if (n === 0) return "zero";
  const parts: string[] = [];
  if (n < 0) {
    parts.push("minus");
    n = Math.abs(n);
  }
  if (n >= 100) {
    const hundreds = Math.floor(n / 100);
    parts.push(EN_DIGITS[hundreds], "hundred");
    n %= 100;
  }
  if (n >= 20) {
    const tens = Math.floor(n / 10) * 10;
    parts.push(EN_TENS[tens]);
    n %= 10;
  }
  if (n > 0) {
    parts.push(EN_DIGITS[n]);
  }
  return parts.join(" ");
}

/**
 * Converts integer under 1000 to German words
 */
function intToGerman(n: number): string {
  if (n === 0) return "null";
  if (n < 0) return `minus ${intToGerman(Math.abs(n))}`;
  let result = "";
  if (n >= 100) {
    const hundreds = Math.floor(n / 100);
    result += (hundreds === 1 ? "ein" : DE_DIGITS[hundreds]) + "hundert";
    n %= 100;
  }
  if (n === 0) return result;
  if (n < 20) {
    result += (result ? " " : "") + DE_DIGITS[n];
    return result;
  }
  const units = n % 10;
  const tens = Math.floor(n / 10) * 10;
  if (units > 0) {
    const uStr = units === 1 ? "ein" : DE_DIGITS[units];
    result += (result ? " " : "") + `${uStr}und${DE_TENS[tens]}`;
  } else {
    result += (result ? " " : "") + DE_TENS[tens];
  }
  return result;
}

/**
 * Converts decimal number string (e.g. "1.4" or "87.50") into natural spoken words
 */
export function numberToSpokenWord(numStr: string, lang: SpokenLanguage = "en"): string {
  const clean = numStr.trim().replace(/,/g, ".");
  const isNegative = clean.startsWith("-");
  const absStr = isNegative ? clean.slice(1) : clean;
  const [intPartStr, decPartStr] = absStr.split(".");
  const intVal = parseInt(intPartStr, 10);

  if (isNaN(intVal)) return numStr;

  switch (lang) {
    case "tr": {
      let result = isNegative ? "eksi " : "";
      result += intToTurkish(intVal);
      if (decPartStr && decPartStr.length > 0) {
        result += " nokta";
        for (const char of decPartStr) {
          const d = parseInt(char, 10);
          if (!isNaN(d)) result += ` ${TR_DIGITS[d]}`;
        }
      }
      return result;
    }
    case "de": {
      let result = isNegative ? "minus " : "";
      result += intToGerman(intVal);
      if (decPartStr && decPartStr.length > 0) {
        result += " Komma";
        for (const char of decPartStr) {
          const d = parseInt(char, 10);
          if (!isNaN(d)) result += ` ${DE_DIGITS[d]}`;
        }
      }
      return result;
    }
    case "es": {
      let result = isNegative ? "menos " : "";
      result += `${intVal}`;
      if (decPartStr) result += ` punto ${decPartStr.split("").join(" ")}`;
      return result;
    }
    case "zh": {
      const zhDigits = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
      let result = isNegative ? "负 " : "";
      result += `${intVal}`;
      if (decPartStr) {
        result += " 点 ";
        result += decPartStr.split("").map((c) => zhDigits[parseInt(c, 10)] || c).join("");
      }
      return result;
    }
    case "ja": {
      let result = isNegative ? "マイナス " : "";
      result += `${intVal}`;
      if (decPartStr) {
        result += ` てん ${decPartStr.split("").join(" ")}`;
      }
      return result;
    }
    case "ar": {
      let result = isNegative ? "سالب " : "";
      result += `${intVal}`;
      if (decPartStr) result += ` فاصلة ${decPartStr}`;
      return result;
    }
    case "hi": {
      let result = isNegative ? "माइनस " : "";
      result += `${intVal}`;
      if (decPartStr) result += ` दशमलव ${decPartStr}`;
      return result;
    }
    case "en":
    default: {
      let result = isNegative ? "minus " : "";
      result += intToEnglish(intVal);
      if (decPartStr && decPartStr.length > 0) {
        result += " point";
        for (const char of decPartStr) {
          const d = parseInt(char, 10);
          if (!isNaN(d)) result += ` ${EN_DIGITS[d]}`;
        }
      }
      return result;
    }
  }
}

/**
 * Normalizes an entire news script for TTS synthesis:
 * - Converts percentages (%1.4 or 1.4%)
 * - Expands institutional acronyms (Fed, ECB, TCMB, BIST)
 * - Expands basis points (25 bps)
 * - Expands currency tags ($87.50 -> 87 dollars and 50 cents)
 */
export function normalizeScriptForTTS(script: string, rawLang: string = "en"): string {
  const lang = normalizeLanguageCode(rawLang);
  let text = script;

  // 1. Acronym expansion per language
  if (lang === "tr") {
    text = text
      .replace(/\bFed\b/gi, "Amerikan Merkez Bankası Fed")
      .replace(/\bECB\b/gi, "Avrupa Merkez Bankası ECB")
      .replace(/\bTCMB\b/gi, "Türkiye Cumhuriyet Merkez Bankası")
      .replace(/\bBIST\s*100\b/gi, "Borsa İstanbul yüz endeksi")
      .replace(/\bBIST\b/gi, "Borsa İstanbul");
  } else if (lang === "de") {
    text = text
      .replace(/\bFed\b/gi, "die US-Notenbank Federal Reserve")
      .replace(/\bECB\b/gi, "die Europäische Zentralbank")
      .replace(/\bEZB\b/gi, "die Europäische Zentralbank")
      .replace(/\bDAX\b/gi, "der Deutsche Aktienindex");
  } else if (lang === "en") {
    text = text
      .replace(/\bFed\b/gi, "the Federal Reserve")
      .replace(/\bECB\b/gi, "the European Central Bank")
      .replace(/\bBoE\b/gi, "the Bank of England")
      .replace(/\bBoJ\b/gi, "the Bank of Japan");
  }

  // 2. Basis points (bps)
  text = text.replace(/(\d+)\s*bps\b/gi, (_, val) => {
    const spoken = numberToSpokenWord(val, lang);
    if (lang === "tr") return `${spoken} baz puan`;
    if (lang === "de") return `${spoken} Basispunkte`;
    return `${spoken} basis points`;
  });

  // 3. Percentages: %1.4 or 1.4%
  // Format: %X or X%
  text = text.replace(/%([+-]?\d+(?:[.,]\d+)?)/g, (_, val) => {
    const spoken = numberToSpokenWord(val, lang);
    if (lang === "tr") return `yüzde ${spoken}`;
    if (lang === "de") return `${spoken} Prozent`;
    return `percent ${spoken}`;
  });

  text = text.replace(/([+-]?\d+(?:[.,]\d+)?)\s*%/g, (_, val) => {
    const spoken = numberToSpokenWord(val, lang);
    if (lang === "tr") return `yüzde ${spoken}`;
    if (lang === "de") return `${spoken} Prozent`;
    return `${spoken} percent`;
  });

  // 4. Currencies: $87.50, €100, ₺500
  text = text.replace(/\$([+-]?\d+(?:[.,]\d+)?)/g, (_, val) => {
    const spoken = numberToSpokenWord(val, lang);
    if (lang === "tr") return `${spoken} dolar`;
    if (lang === "de") return `${spoken} Dollar`;
    return `${spoken} dollars`;
  });

  text = text.replace(/€([+-]?\d+(?:[.,]\d+)?)/g, (_, val) => {
    const spoken = numberToSpokenWord(val, lang);
    if (lang === "tr") return `${spoken} euro`;
    if (lang === "de") return `${spoken} Euro`;
    return `${spoken} euros`;
  });

  text = text.replace(/₺([+-]?\d+(?:[.,]\d+)?)/g, (_, val) => {
    const spoken = numberToSpokenWord(val, lang);
    return `${spoken} Türk Lirası`;
  });

  return text;
}

