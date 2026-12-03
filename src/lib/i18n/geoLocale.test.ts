import { describe, it, expect } from "vitest";
import { resolveGeoLocale, isSupportedSiteLocale } from "./geoLocale";

describe("geoLocale — Country-to-Language Auto-Detection", () => {
  it("maps Germany/Austria/Switzerland to German and Japan to Japanese", () => {
    expect(resolveGeoLocale({ countryHeader: "DE" })).toEqual({
      locale: "de",
      country: "DE",
      source: "geo",
    });
    expect(resolveGeoLocale({ countryHeader: "AT" }).locale).toBe("de");
    expect(resolveGeoLocale({ countryHeader: "CH" }).locale).toBe("de");
    expect(resolveGeoLocale({ countryHeader: "JP" })).toEqual({
      locale: "ja",
      country: "JP",
      source: "geo",
    });
  });

  it("maps Turkey, MENA Arabic, China/Taiwan, and Spanish countries to our supported languages", () => {
    expect(resolveGeoLocale({ countryHeader: "TR" }).locale).toBe("tr");
    expect(resolveGeoLocale({ countryHeader: "SA" }).locale).toBe("ar");
    expect(resolveGeoLocale({ countryHeader: "AE" }).locale).toBe("ar");
    expect(resolveGeoLocale({ countryHeader: "CN" }).locale).toBe("zh");
    expect(resolveGeoLocale({ countryHeader: "TW" }).locale).toBe("zh");
    expect(resolveGeoLocale({ countryHeader: "ES" }).locale).toBe("es");
    expect(resolveGeoLocale({ countryHeader: "MX" }).locale).toBe("es");
  });

  it("falls back strictly to English ('en') for unsupported countries", () => {
    expect(resolveGeoLocale({ countryHeader: "FR" })).toEqual({
      locale: "en",
      country: "FR",
      source: "default",
    });
    expect(resolveGeoLocale({ countryHeader: "KR" }).locale).toBe("en");
    expect(resolveGeoLocale({ countryHeader: "BR" }).locale).toBe("en");
    expect(resolveGeoLocale({ countryHeader: "IT" }).locale).toBe("en");
    expect(resolveGeoLocale({ countryHeader: "US" }).locale).toBe("en");
  });

  it("uses Accept-Language only when no geo-IP country header exists, else defaults to English", () => {
    expect(resolveGeoLocale({ acceptLanguageHeader: "ja-JP,ja;q=0.9,en;q=0.8" })).toEqual({
      locale: "ja",
      country: null,
      source: "accept-language",
    });
    expect(resolveGeoLocale({ acceptLanguageHeader: "fr-FR,fr;q=0.9" })).toEqual({
      locale: "en",
      country: null,
      source: "default",
    });
    expect(resolveGeoLocale({})).toEqual({
      locale: "en",
      country: null,
      source: "default",
    });
    expect(isSupportedSiteLocale("de")).toBe(true);
    expect(isSupportedSiteLocale("fr")).toBe(false);
  });
});
