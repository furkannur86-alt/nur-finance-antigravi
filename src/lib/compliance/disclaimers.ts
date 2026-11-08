/**
 * NUR FINANCE — MANDATORY COMPLIANCE DISCLAIMERS
 *
 * BaFin / MiFID II boilerplate for every user-visible AI output. NUR Finance
 * is NOT a licensed investment adviser (§32 KWG) — it routes orders to users'
 * own regulated broker accounts. Every AI-generated answer, strategy card,
 * screener result or morning note MUST carry one of these disclaimers.
 *
 * Usage:
 *   import { enforceDisclaimer } from "@/lib/compliance/disclaimers";
 *   return enforceDisclaimer({ content: answer }, locale);
 */

export type DisclaimerLocale = "en" | "de" | "tr";

/** English — reference text. Keep ≤ 400 chars. */
export const MANDATORY_DISCLAIMER_EN =
  "This content is for informational purposes only. No investment advice. NUR Finance does not place orders (§32 KWG); it connects users' own broker accounts. Past performance does not guarantee future results. All AI outputs may be inaccurate — verify before acting.";

/** German translation — BaFin preferred locale. */
export const MANDATORY_DISCLAIMER_DE =
  "Dieser Inhalt dient ausschließlich Informationszwecken. Keine Anlageberatung. NUR Finance platziert keine Orders (§32 KWG); es verbindet die eigenen Broker-Konten der Nutzer. Wertentwicklungen der Vergangenheit garantieren keine künftigen Ergebnisse. KI-Ausgaben können fehlerhaft sein — bitte vor dem Handeln prüfen.";

/** Turkish translation — TR market expansion locale. */
export const MANDATORY_DISCLAIMER_TR =
  "Bu içerik yalnızca bilgilendirme amaçlıdır. Yatırım tavsiyesi değildir. NUR Finance emir iletmez (§32 KWG); kullanıcıların kendi aracı kurum hesaplarını bağlar. Geçmiş performans gelecekteki sonuçları garanti etmez. Yapay zekâ çıktıları hatalı olabilir — işlem yapmadan önce doğrulayın.";

const DISCLAIMERS: Record<DisclaimerLocale, string> = {
  en: MANDATORY_DISCLAIMER_EN,
  de: MANDATORY_DISCLAIMER_DE,
  tr: MANDATORY_DISCLAIMER_TR,
};

function pickDisclaimer(locale?: DisclaimerLocale): string {
  if (locale && locale in DISCLAIMERS) return DISCLAIMERS[locale];
  return MANDATORY_DISCLAIMER_EN;
}

/**
 * Wraps an AI payload with the locale-appropriate mandatory disclaimer.
 * Does not mutate the input; returns a new object.
 */
export function wrapAiOutput(payload: {
  content: string;
  locale?: DisclaimerLocale;
}): { content: string; disclaimer: string } {
  return {
    content: payload.content,
    disclaimer: pickDisclaimer(payload.locale),
  };
}

/**
 * Generic middleware helper. Attaches the mandatory disclaimer to any object
 * that has a `content: string` field — leaving all other fields untouched.
 * Safe to use in API route handlers: `return enforceDisclaimer(json, "de")`.
 */
export function enforceDisclaimer<T extends { content: string }>(
  response: T,
  locale?: DisclaimerLocale,
): T & { disclaimer: string } {
  return {
    ...response,
    disclaimer: pickDisclaimer(locale),
  };
}
