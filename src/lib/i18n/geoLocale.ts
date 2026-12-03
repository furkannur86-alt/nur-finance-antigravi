/**
 * NUR Finance — Zero-Cost Vercel Edge Geolocation -> Auto-Language Resolver
 *
 * Uses Vercel's built-in `x-vercel-ip-country` header (and Cloudflare `cf-ipcountry` fallback)
 * to automatically serve the visitor's native language when supported by our full UI copy
 * (en, de, tr, ja, zh, ar, es), falling back cleanly to English (`en`) for all other regions.
 */

import type { Locale } from "./translations";

export const SUPPORTED_SITE_LOCALES = ["en", "de", "tr", "ja", "zh", "ar", "es"] as const;
export type SiteLocale = (typeof SUPPORTED_SITE_LOCALES)[number];

export const GEO_LOCALE_COOKIE = "nur-geo-locale";
export const GEO_COUNTRY_COOKIE = "nur-geo-country";
export const MANUAL_LOCALE_COOKIE = "nur-locale-manual";

export const GEO_COUNTRY_TO_SITE_LOCALE: Record<string, SiteLocale> = {
  // German (DACH + LI/LU)
  DE: "de",
  AT: "de",
  CH: "de",
  LI: "de",
  LU: "de",

  // Japanese
  JP: "ja",

  // Turkish
  TR: "tr",
  CY: "tr",

  // Chinese
  CN: "zh",
  TW: "zh",
  HK: "zh",
  MO: "zh",

  // Arabic (MENA / GCC)
  SA: "ar",
  AE: "ar",
  QA: "ar",
  KW: "ar",
  BH: "ar",
  OM: "ar",
  EG: "ar",
  JO: "ar",
  LB: "ar",
  IQ: "ar",
  MA: "ar",
  TN: "ar",
  DZ: "ar",
  LY: "ar",
  YE: "ar",
  SD: "ar",
  PS: "ar",

  // Spanish (Spain + LatAm)
  ES: "es",
  MX: "es",
  AR: "es",
  CO: "es",
  CL: "es",
  PE: "es",
  EC: "es",
  UY: "es",
  PY: "es",
  BO: "es",
  VE: "es",
  CR: "es",
  PA: "es",
  DO: "es",
  GT: "es",
  HN: "es",
  SV: "es",
  NI: "es",
  CU: "es",
  PR: "es",

  // Explicit English core regions
  US: "en",
  GB: "en",
  CA: "en",
  AU: "en",
  NZ: "en",
  IE: "en",
  SG: "en",
};

export function isSupportedSiteLocale(value: string | null | undefined): value is SiteLocale {
  if (!value) return false;
  return (SUPPORTED_SITE_LOCALES as readonly string[]).includes(value.toLowerCase());
}

function parseAcceptLanguage(header: string | null | undefined): SiteLocale | null {
  if (!header) return null;
  const parts = header.split(",");
  for (const part of parts) {
    const tag = part.split(";")[0]?.trim().toLowerCase();
    if (!tag) continue;
    const base = tag.split("-")[0];
    if (isSupportedSiteLocale(base)) {
      return base;
    }
  }
  return null;
}

export function resolveGeoLocale(params: {
  countryHeader?: string | null;
  acceptLanguageHeader?: string | null;
}): {
  locale: SiteLocale;
  country: string | null;
  source: "geo" | "accept-language" | "default";
} {
  const country = (params.countryHeader || "").trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(country)) {
    const mapped = GEO_COUNTRY_TO_SITE_LOCALE[country];
    // Strict rule: if country is known -> map to our supported language OR fall back to English ('en')!
    return {
      locale: mapped ?? "en",
      country,
      source: mapped ? "geo" : "default",
    };
  }

  // Only when no geo-IP country header is present (e.g. local development), check Accept-Language
  const fromAccept = parseAcceptLanguage(params.acceptLanguageHeader);
  if (fromAccept) {
    return { locale: fromAccept, country: null, source: "accept-language" };
  }

  return { locale: "en", country: null, source: "default" };
}

/** Reads a cookie value safely in browser context */
export function readBrowserCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${name}=`;
  for (const raw of document.cookie.split(";")) {
    const trimmed = raw.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return null;
}

export function detectInitialClientLocale(): Locale {
  if (typeof window === "undefined") return "en";

  const manualFlag =
    localStorage.getItem("nur-finance-locale-manual") === "1" ||
    readBrowserCookie(MANUAL_LOCALE_COOKIE) === "1";
  const stored = localStorage.getItem("nur-finance-locale");
  if (manualFlag && stored && isSupportedSiteLocale(stored)) {
    return stored;
  }

  const geoCookie = readBrowserCookie(GEO_LOCALE_COOKIE);
  if (geoCookie && isSupportedSiteLocale(geoCookie)) {
    return geoCookie;
  }

  const navLang = typeof navigator !== "undefined" ? navigator.language?.split("-")[0]?.toLowerCase() : null;
  if (navLang && isSupportedSiteLocale(navLang)) {
    return navLang;
  }

  return "en";
}
