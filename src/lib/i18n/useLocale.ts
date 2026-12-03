"use client";

import { useState, useEffect, useCallback } from "react";
import { Locale, LOCALE_NAMES, RTL_LOCALES, t as translate } from "./translations";
import {
  GEO_COUNTRY_COOKIE,
  MANUAL_LOCALE_COOKIE,
  detectInitialClientLocale,
  readBrowserCookie,
} from "./geoLocale";

const STORAGE_KEY = "nur-finance-locale";
const MANUAL_KEY = "nur-finance-locale-manual";

function applyDocumentLocale(next: Locale) {
  if (typeof document === "undefined") return;
  document.documentElement.dir = RTL_LOCALES.includes(next) ? "rtl" : "ltr";
  document.documentElement.lang = next;
}

export function useLocale() {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [loading] = useState(false);
  const [country, setCountry] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const detectedCountry = readBrowserCookie(GEO_COUNTRY_COOKIE);
    if (detectedCountry) {
      setCountry(detectedCountry);
    }

    // 1. Explicit URL override (?lang=de or ?locale=ja) always wins
    const params = new URLSearchParams(window.location.search);
    const urlLang = (params.get("lang") || params.get("locale"))?.toLowerCase() as Locale | null;
    if (urlLang && LOCALE_NAMES[urlLang]) {
      setLocaleState(urlLang);
      localStorage.setItem(STORAGE_KEY, urlLang);
      localStorage.setItem(MANUAL_KEY, "1");
      document.cookie = `${MANUAL_LOCALE_COOKIE}=1; path=/; max-age=31536000; samesite=lax`;
      applyDocumentLocale(urlLang);
      return;
    }

    // 2. Manual user selection > 3. Vercel Edge Geo-IP cookie (DE->de, JP->ja, TR->tr, else en) > 4. Browser language > 'en'
    const initial = detectInitialClientLocale();
    setLocaleState(initial);
    localStorage.setItem(STORAGE_KEY, initial);
    applyDocumentLocale(initial);
  }, []);

  useEffect(() => {
    const handleLocaleChange = (e: Event) => {
      const customEvt = e as CustomEvent<{ locale?: Locale }>;
      const next = customEvt?.detail?.locale;
      if (next && LOCALE_NAMES[next]) {
        setLocaleState(next);
        applyDocumentLocale(next);
      }
    };
    if (typeof window !== "undefined") {
      window.addEventListener("nur-locale-change", handleLocaleChange);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("nur-locale-change", handleLocaleChange);
      }
    };
  }, []);

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, newLocale);
      localStorage.setItem(MANUAL_KEY, "1");
      document.cookie = `${MANUAL_LOCALE_COOKIE}=1; path=/; max-age=31536000; samesite=lax`;
      applyDocumentLocale(newLocale);
      window.dispatchEvent(new CustomEvent("nur-locale-change", { detail: { locale: newLocale } }));
    }
  }, []);

  const switchToEnglish = useCallback(() => setLocale("en"), [setLocale]);

  const t = useCallback(
    (path: string) => translate(locale, path),
    [locale]
  );

  const isRTL = RTL_LOCALES.includes(locale);

  return { locale, setLocale, switchToEnglish, t, isRTL, loading, country };
}
