"use client";

import { useState, useEffect, useCallback } from "react";
import { Locale, LOCALE_NAMES, COUNTRY_TO_LOCALE, RTL_LOCALES, t as translate } from "./translations";

const STORAGE_KEY = "nur-finance-locale";

function detectBrowserLocale(): Locale {
  if (typeof navigator === "undefined") return "en";
  const lang = navigator.language?.split("-")[0]?.toLowerCase();
  const supported: Locale[] = ["en", "tr", "de", "fr", "es", "pt", "it", "nl", "ar", "zh", "ja", "ko", "ru", "hi", "id", "ms", "th", "vi", "pl", "sv", "no", "da", "fi", "el", "he", "cs", "ro", "hu", "uk", "bg", "hr", "sk", "sl", "sr", "lt", "lv", "et", "sw", "bn", "ur", "fa", "fil", "ta", "te", "ml", "kn", "mr", "gu"];
  return (supported.find((l) => l === lang) as Locale) || "en";
}

async function detectGeoLocale(): Promise<{ locale: Locale; country: string } | null> {
  try {
    const res = await fetch("/api/geo", { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return null;
    const data = await res.json();
    const code = data.country as string;
    const locale = COUNTRY_TO_LOCALE[code];
    return locale ? { locale, country: code } : null;
  } catch {
    return null;
  }
}

export function useLocale() {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [loading, setLoading] = useState(false);
  const [country, setCountry] = useState<string | null>(null);

  useEffect(() => {
    // 1. Check URL search param (?lang=de or ?locale=de)
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlLang = (params.get("lang") || params.get("locale"))?.toLowerCase() as Locale | null;
      if (urlLang && LOCALE_NAMES[urlLang]) {
        setLocaleState(urlLang);
        localStorage.setItem(STORAGE_KEY, urlLang);
        document.documentElement.dir = RTL_LOCALES.includes(urlLang) ? "rtl" : "ltr";
        document.documentElement.lang = urlLang;
        return;
      }
    }

    // 2. Check local storage
    const stored = localStorage.getItem(STORAGE_KEY) as Locale | null;
    if (stored && LOCALE_NAMES[stored]) {
      setLocaleState(stored);
      document.documentElement.dir = RTL_LOCALES.includes(stored) ? "rtl" : "ltr";
      document.documentElement.lang = stored;
    } else {
      // NUR Finance primary native language is English. Default to 'en' strictly.
      setLocaleState("en");
      localStorage.setItem(STORAGE_KEY, "en");
      document.documentElement.lang = "en";
    }
  }, []);

  useEffect(() => {
    const handleLocaleChange = (e: Event) => {
      const customEvt = e as CustomEvent<{ locale?: Locale }>;
      const next = customEvt?.detail?.locale;
      if (next && LOCALE_NAMES[next]) {
        setLocaleState(next);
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
      document.documentElement.dir = RTL_LOCALES.includes(newLocale) ? "rtl" : "ltr";
      document.documentElement.lang = newLocale;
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
