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

import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

export type DisclaimerLocale = "en" | "de" | "tr";
export type RegionalComplianceLocale =
  | DisclaimerLocale
  | "zh"
  | "hi"
  | "ja"
  | "ar"
  | "es"
  | "uk";

/** English — reference text. Keep ≤ 400 chars. */
export const MANDATORY_DISCLAIMER_EN =
  "This content is for informational purposes only. No investment advice. NUR Finance does not place orders (§32 KWG); it connects users' own broker accounts. Past performance does not guarantee future results. All AI outputs may be inaccurate — verify before acting.";

/** German translation — BaFin preferred locale. */
export const MANDATORY_DISCLAIMER_DE =
  "Dieser Inhalt dient ausschließlich Informationszwecken. Keine Anlageberatung. NUR Finance platziert keine Orders (§32 KWG); es verbindet die eigenen Broker-Konten der Nutzer. Wertentwicklungen der Vergangenheit garantieren keine künftigen Ergebnisse. KI-Ausgaben können fehlerhaft sein — bitte vor dem Handeln prüfen.";

/** Turkish translation — TR SPK Teblig V-101.1 / BIST market locale. */
export const MANDATORY_DISCLAIMER_TR =
  "Bu içerik yalnızca bilgilendirme amaçlıdır. Yatırım tavsiyesi değildir (SPK). NUR Finance emir iletmez (§32 KWG); kullanıcıların kendi aracı kurum hesaplarını bağlar. Geçmiş performans gelecekteki sonuçları garanti etmez. Yapay zekâ çıktıları hatalı olabilir — işlem yapmadan önce doğrulayın.";

/** Simplified Chinese — CAC Deep Synthesis & CSRC non-advisory compliance. */
export const MANDATORY_DISCLAIMER_ZH =
  "本内容及AI合成视听摘要仅供参考与量化研究，不构成任何证券、期货或数字资产投资建议（非持牌投顾）。历史数据不代表未来表现，请核实原始行情后独立决策。";

/** Hindi / India — SEBI research boundary. */
export const MANDATORY_DISCLAIMER_HI =
  "यह सामग्री केवल शैक्षिक और सूचनात्मक उद्देश्य के लिए है, SEBI पंजीकृत निवेश सलाह नहीं है। NUR Finance ऑर्डर निष्पादित नहीं करता। पिछला प्रदर्शन भविष्य के परिणामों की गारंटी नहीं है।";

/** Japanese — FSA non-advisory & Seijaku disclosures. */
export const MANDATORY_DISCLAIMER_JA =
  "本資料およびAI要約は情報提供・研究目的であり、金融商品取引法上の投資助言ではありません。過去の数値は将来の成果を保証するものではありません。";

/** Arabic / MENA — Non-custodial & Sharia/AAOIFI informational research note. */
export const MANDATORY_DISCLAIMER_AR =
  "هذا المحتوى والملخص الآلي لأغراض المعلومات والبحث الكمي فقط ولا يمثل استشارة استثمارية أو وساطة مالية. الأداء السابق لا يضمن النتائج المستقبلية.";

/** Spanish / LatAm — CNBV / CVM educational market intelligence notice. */
export const MANDATORY_DISCLAIMER_ES =
  "Este contenido generado con apoyo de IA es exclusivamente informativo y cuantitativo; no constituye asesoría financiera ni ejecución de órdenes. Rendimientos pasados no garantizan resultados futuros.";

/** UK — FCA FSMA Section 21 financial promotion boundary. */
export const MANDATORY_DISCLAIMER_UK =
  "Informational quantitative analytics only — not an FCA-approved financial promotion under FSMA s.21 and not regulated investment advice. Capital is at risk.";

const DISCLAIMERS: Record<DisclaimerLocale, string> = {
  en: MANDATORY_DISCLAIMER_EN,
  de: MANDATORY_DISCLAIMER_DE,
  tr: MANDATORY_DISCLAIMER_TR,
};

const REGIONAL_DISCLAIMERS: Record<RegionalComplianceLocale, string> = {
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

export interface GeoFenceRule {
  locale: RegionalComplianceLocale;
  regulatorTag: string;
  restrictRetailCryptoCtas: boolean;
  restrictLeveragedCfdCtas: boolean;
  requireSyntheticAiDisclosure: boolean;
}

export const REGIONAL_GEO_FENCE_RULES: Record<RegionalComplianceLocale, GeoFenceRule> = {
  en: { locale: "en", regulatorTag: "SEC Rule 206(4)-1 / Informative", restrictRetailCryptoCtas: false, restrictLeveragedCfdCtas: true, requireSyntheticAiDisclosure: true },
  de: { locale: "de", regulatorTag: "BaFin §32 KWG / EU AI Act Art. 50", restrictRetailCryptoCtas: false, restrictLeveragedCfdCtas: true, requireSyntheticAiDisclosure: true },
  tr: { locale: "tr", regulatorTag: "SPK Tebliğ V-101.1 / Non-Custodial", restrictRetailCryptoCtas: true, restrictLeveragedCfdCtas: true, requireSyntheticAiDisclosure: true },
  zh: { locale: "zh", regulatorTag: "CAC Deep Synthesis / CSRC Boundary", restrictRetailCryptoCtas: true, restrictLeveragedCfdCtas: true, requireSyntheticAiDisclosure: true },
  hi: { locale: "hi", regulatorTag: "SEBI Non-Advisory Research Boundary", restrictRetailCryptoCtas: true, restrictLeveragedCfdCtas: true, requireSyntheticAiDisclosure: true },
  ja: { locale: "ja", regulatorTag: "FSA Informational Analytics Only", restrictRetailCryptoCtas: false, restrictLeveragedCfdCtas: true, requireSyntheticAiDisclosure: true },
  ar: { locale: "ar", regulatorTag: "GCC Non-Custodial / AAOIFI Informational", restrictRetailCryptoCtas: false, restrictLeveragedCfdCtas: true, requireSyntheticAiDisclosure: true },
  es: { locale: "es", regulatorTag: "LatAm Non-Advisory Research Notice", restrictRetailCryptoCtas: false, restrictLeveragedCfdCtas: true, requireSyntheticAiDisclosure: true },
  uk: { locale: "uk", regulatorTag: "FCA FSMA s.21 Geo-Fence", restrictRetailCryptoCtas: true, restrictLeveragedCfdCtas: true, requireSyntheticAiDisclosure: true },
};

export function getRegionalComplianceNotice(locale: RegionalComplianceLocale = "en"): string {
  const base = pickDisclaimer(locale);
  const rule =
    locale && Object.prototype.hasOwnProperty.call(REGIONAL_GEO_FENCE_RULES, locale)
      ? REGIONAL_GEO_FENCE_RULES[locale]
      : REGIONAL_GEO_FENCE_RULES.en;
  return `${base} [${LEGAL_ENTITY.brandName} · ${LEGAL_ENTITY.city} · ${rule.regulatorTag} · ${LEGAL_ENTITY.canonicalOrigin}${LEGAL_ENTITY.legalRoutes.disclaimer}]`;
}

function pickDisclaimer(locale?: RegionalComplianceLocale): string {
  if (locale && Object.prototype.hasOwnProperty.call(REGIONAL_DISCLAIMERS, locale)) {
    return REGIONAL_DISCLAIMERS[locale];
  }
  if (locale && Object.prototype.hasOwnProperty.call(DISCLAIMERS, locale)) {
    return DISCLAIMERS[locale as DisclaimerLocale];
  }
  return MANDATORY_DISCLAIMER_EN;
}

/**
 * Wraps an AI payload with the locale-appropriate mandatory disclaimer (all 9 compliance locales).
 * Does not mutate the input; returns a new object.
 */
export function wrapAiOutput(payload: {
  content: string;
  locale?: RegionalComplianceLocale;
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
  locale?: RegionalComplianceLocale,
): T & { disclaimer: string } {
  return {
    ...response,
    disclaimer: pickDisclaimer(locale),
  };
}
