/**
 * NUR FINANCE — GLOBAL MULTI-REGION SOVEREIGN DESKS UNIT TESTS
 *
 * Validates Phase 9 multi-region dual-focus market architecture:
 * 7 Sovereign Desks (EN, DE, JA, ZH, AR, ES, TR),
 * automatic locale detection, central bank metrics, and disclosure feeds.
 */

import { describe, it, expect } from "vitest";
import {
  RegionId,
  REGIONAL_DESKS,
  getRegionalDesk,
  listAvailableRegionalDesks,
  detectUserRegion,
} from "./regional-desks";

describe("Phase 9: Global Multi-Region Sovereign Desks", () => {
  const ALL_REGIONS: RegionId[] = ["en", "de", "ja", "zh", "ar", "es", "tr"];

  it("should contain all 7 core linguistic sovereign desks", () => {
    const keys = Object.keys(REGIONAL_DESKS);
    expect(keys).toEqual(expect.arrayContaining(ALL_REGIONS));
    expect(keys.length).toBe(7);
  });

  describe("getRegionalDesk()", () => {
    it.each(ALL_REGIONS)("should return complete config for %s desk", (regionId) => {
      const desk = getRegionalDesk(regionId);
      expect(desk).toBeDefined();
      expect(desk.id).toBe(regionId);
      expect(desk.name).toBeTruthy();
      expect(desk.language).toBeTruthy();
      expect(desk.flag).toBeTruthy();
      expect(desk.jurisdiction).toBeTruthy();

      // Central Bank check
      expect(desk.centralBank.name).toBeTruthy();
      expect(desk.centralBank.acronym).toBeTruthy();
      expect(typeof desk.centralBank.policyRatePct).toBe("number");
      expect(typeof desk.centralBank.inflationRatePct).toBe("number");
      expect(["HAWKISH", "NEUTRAL", "DOVISH"]).toContain(desk.centralBank.policyStance);

      // Sovereign Yield check
      expect(typeof desk.sovereign10YYieldPct).toBe("number");
      expect(desk.sovereign10YYieldPct).toBeGreaterThan(0);

      // Currency Pair check
      expect(desk.currencyPair.symbol).toBeTruthy();
      expect(typeof desk.currencyPair.rateAgainstUsd).toBe("number");
      expect(desk.currencyPair.rateAgainstUsd).toBeGreaterThan(0);

      // Benchmark Indices check (at least 3 indices per region)
      expect(desk.benchmarkIndices.length).toBeGreaterThanOrEqual(3);
      desk.benchmarkIndices.forEach((idx) => {
        expect(idx.symbol).toBeTruthy();
        expect(idx.name).toBeTruthy();
        expect(idx.value).toBeGreaterThan(0);
        expect(typeof idx.change24hPct).toBe("number");
      });

      // Regulatory Body & Disclosures check
      expect(desk.regulatoryBody.name).toBeTruthy();
      expect(desk.regulatoryBody.disclosureFeedName).toBeTruthy();
      expect(desk.regulatoryBody.portalUrl).toMatch(/^https?:\/\//);
      expect(desk.recentDisclosures.length).toBeGreaterThanOrEqual(2);
      desk.recentDisclosures.forEach((disc) => {
        expect(disc.id).toBeTruthy();
        expect(disc.companyCode).toBeTruthy();
        expect(disc.title).toBeTruthy();
        expect(disc.summary).toBeTruthy();
        expect(["MATERIAL_EVENT", "FINANCIAL_REPORT", "REGULATORY_FILING", "DIVIDEND"]).toContain(
          disc.disclosureType
        );
      });

      // Top Sovereign Assets check (at least 3 liquid assets)
      expect(desk.topSovereignAssets.length).toBeGreaterThanOrEqual(3);
      desk.topSovereignAssets.forEach((asset) => {
        expect(asset.symbol).toBeTruthy();
        expect(asset.name).toBeTruthy();
        expect(asset.sector).toBeTruthy();
        expect(asset.price).toBeGreaterThan(0);
        expect(asset.currency).toBeTruthy();
      });
    });

    it("should fallback gracefully to Global/EN desk when unknown region requested", () => {
      // @ts-expect-error testing invalid region fallback
      const fallbackDesk = getRegionalDesk("xx");
      expect(fallbackDesk.id).toBe("en");
      expect(fallbackDesk.language).toBe("English");
    });
  });

  describe("listAvailableRegionalDesks()", () => {
    it("should list 7 available sovereign desks with preview metadata", () => {
      const list = listAvailableRegionalDesks();
      expect(list.length).toBe(7);
      const ids = list.map((d) => d.id);
      expect(ids).toEqual(["en", "de", "ja", "zh", "ar", "es", "tr"]);

      list.forEach((desk) => {
        expect(desk.id).toBeTruthy();
        expect(desk.name).toBeTruthy();
        expect(desk.nativeName).toBeTruthy();
        expect(desk.flag).toBeTruthy();
        expect(desk.language).toBeTruthy();
      });
    });
  });

  describe("detectUserRegion()", () => {
    it("should correctly route German / DACH locales to 'de'", () => {
      expect(detectUserRegion("de-DE,de;q=0.9")).toBe("de");
      expect(detectUserRegion("de-AT")).toBe("de");
      expect(detectUserRegion("de-CH")).toBe("de");
      expect(detectUserRegion("DE")).toBe("de");
    });

    it("should correctly route Japanese locales to 'ja'", () => {
      expect(detectUserRegion("ja-JP,ja;q=0.9")).toBe("ja");
      expect(detectUserRegion("ja")).toBe("ja");
    });

    it("should correctly route Chinese locales to 'zh'", () => {
      expect(detectUserRegion("zh-CN,zh;q=0.9")).toBe("zh");
      expect(detectUserRegion("zh-TW")).toBe("zh");
      expect(detectUserRegion("zh-HK")).toBe("zh");
      expect(detectUserRegion("ZH")).toBe("zh");
    });

    it("should correctly route Arabic / GCC locales to 'ar'", () => {
      expect(detectUserRegion("ar-AE,ar;q=0.9")).toBe("ar");
      expect(detectUserRegion("ar-SA")).toBe("ar");
      expect(detectUserRegion("ar-QA")).toBe("ar");
      expect(detectUserRegion("ar")).toBe("ar");
    });

    it("should correctly route Spanish / Latin America locales to 'es'", () => {
      expect(detectUserRegion("es-ES,es;q=0.9")).toBe("es");
      expect(detectUserRegion("es-MX")).toBe("es");
      expect(detectUserRegion("es-AR")).toBe("es");
      expect(detectUserRegion("es-CO")).toBe("es");
      expect(detectUserRegion("es")).toBe("es");
    });

    it("should correctly route Turkish locales to 'tr'", () => {
      expect(detectUserRegion("tr-TR,tr;q=0.9,en-US;q=0.8")).toBe("tr");
      expect(detectUserRegion("tr")).toBe("tr");
      expect(detectUserRegion("TR")).toBe("tr");
    });

    it("should route English, unknown, and empty locales to 'en' (Global Core)", () => {
      expect(detectUserRegion("en-US,en;q=0.9")).toBe("en");
      expect(detectUserRegion("en-GB")).toBe("en");
      expect(detectUserRegion("fr-FR")).toBe("en");
      expect(detectUserRegion("")).toBe("en");
      expect(detectUserRegion(undefined)).toBe("en");
    });
  });
});
