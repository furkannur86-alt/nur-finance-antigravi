import { describe, it, expect } from "vitest";
import {
  TIER_CATALOG,
  PRICING_ZONES,
  PRICING_EXPERIMENT_FLAGS,
  resolveTierId,
  getSelfServeCheckoutAmount,
  getRequiredTierForPanel,
  isPanelUnlockedForTier,
  type TierId,
  type PricingZoneId,
} from "./tierCatalog";
import { INDIA_DESK_ALIGNMENT, resolvePricingZone } from "@/lib/market/regional-desks";

describe("config/tierCatalog (SSOT v8.1)", () => {
  describe("legacy alias resolution (resolveTierId)", () => {
    it("resolves legacy aliases 'free' -> 'observer' and 'professional' -> 'quant_pro'", () => {
      expect(resolveTierId("free")).toBe("observer");
      expect(resolveTierId("FREE")).toBe("observer");
      expect(resolveTierId("  free  ")).toBe("observer");

      expect(resolveTierId("professional")).toBe("quant_pro");
      expect(resolveTierId("PROFESSIONAL")).toBe("quant_pro");
      expect(resolveTierId("  professional ")).toBe("quant_pro");
    });

    it("resolves all canonical TierIds directly", () => {
      const canonical: TierId[] = [
        "observer",
        "pro",
        "quant_pro",
        "institutional",
        "enterprise_team",
        "sovereign",
      ];
      for (const id of canonical) {
        expect(resolveTierId(id)).toBe(id);
        expect(resolveTierId(id.toUpperCase())).toBe(id);
      }
    });

    it("returns null for unknown, empty, or nullish tier inputs", () => {
      expect(resolveTierId(undefined)).toBeNull();
      expect(resolveTierId(null)).toBeNull();
      expect(resolveTierId("")).toBeNull();
      expect(resolveTierId("   ")).toBeNull();
      expect(resolveTierId("vip_platinum")).toBeNull();
    });
  });

  describe("EU Geo-Blocking Reg. (EU) 2018/302 uniform EEA EUR schedule", () => {
    it("marks zone2_eea_eur as uniform EUR without local card-BIN gating", () => {
      const eea = PRICING_ZONES.zone2_eea_eur;
      expect(eea.currency).toBe("EUR");
      expect(eea.euGeoBlockingUniformEur).toBe(true);
      expect(eea.requiresLocalCardBin).toBe(false);

      const nonEeaZones: PricingZoneId[] = [
        "zone1_sovereign_usd",
        "zone3_non_eu_premium",
        "zone4_emerging_tier1",
        "zone5_mass_ppp",
      ];
      for (const z of nonEeaZones) {
        expect(PRICING_ZONES[z].euGeoBlockingUniformEur).toBe(false);
      }

      expect(PRICING_ZONES.zone4_emerging_tier1.requiresLocalCardBin).toBe(true);
      expect(PRICING_ZONES.zone5_mass_ppp.requiresLocalCardBin).toBe(true);
    });

    it("enforces identical EEA EUR checkout across EU/EEA states while splitting non-EU regions", () => {
      const eeaInputs = ["de", "at", "de-DE", "de-AT", "es-eu", "es-ES", "fr", "nl", "en-IE"];
      for (const input of eeaInputs) {
        const zone = resolvePricingZone(input);
        expect(zone).toBe("zone2_eea_eur");
        expect(getSelfServeCheckoutAmount("quant_pro", "year", zone)).toEqual({
          currency: "eur",
          unitAmountCents: 118800,
          mode: "subscription",
        });
      }

      // Switzerland splits from DE/AT into Zone 3 CHF
      expect(resolvePricingZone("ch")).toBe("zone3_non_eu_premium");
      expect(resolvePricingZone("de-CH")).toBe("zone3_non_eu_premium");
      expect(resolvePricingZone("fr-CH")).toBe("zone3_non_eu_premium");

      // LatAm splits from Spain (es-eu) into Zone 4 Emerging Tier 1
      for (const latam of ["latam", "mx", "br", "co", "ar", "es-MX", "es-CO", "es-AR", "pt-BR"]) {
        expect(resolvePricingZone(latam)).toBe("zone4_emerging_tier1");
      }

      // Gulf GCC vs non-GCC MENA split
      for (const gcc of ["ae", "sa", "qa", "kw", "gcc", "ar-AE", "ar-SA", "ar-QA", "ar-KW"]) {
        expect(resolvePricingZone(gcc)).toBe("zone1_sovereign_usd");
      }
      for (const mena of ["eg", "ma", "mena", "ar-EG", "ar-MA"]) {
        expect(resolvePricingZone(mena)).toBe("zone5_mass_ppp");
      }

      // India (IN / Hindi) aligns with omnichannelCatalog and routes to Zone 5
      expect(INDIA_DESK_ALIGNMENT.omnichannelRegion).toBe("IN");
      expect(INDIA_DESK_ALIGNMENT.languageCode).toBe("HI");
      expect(INDIA_DESK_ALIGNMENT.pricingZone).toBe("zone5_mass_ppp");
      for (const india of ["in", "hi", "hi-IN", "en-IN"]) {
        expect(resolvePricingZone(india)).toBe("zone5_mass_ppp");
      }
    });
  });

  describe("annual default savings & Hero Quant Pro anchor", () => {
    it("defaults experiment interval to annual and anchors quant_pro at €99/mo (€1,188/yr)", () => {
      expect(PRICING_EXPERIMENT_FLAGS.defaultInterval).toBe("year");

      const quant = TIER_CATALOG.quant_pro;
      expect(quant.monthlyEur).toBe(149);
      expect(quant.annualEurPerYear).toBe(1188);
      expect(quant.foundingMonthlyEur).toBe(99);
      expect(quant.annualEurPerYear! / 12).toBe(99);
      expect(quant.monthlyEur! * 12 - quant.annualEurPerYear!).toBe(600);
      expect(PRICING_ZONES.zone2_eea_eur.quantAnnualStripeCents).toBe(118800);

      const pro = TIER_CATALOG.pro;
      expect(pro.monthlyEur).toBe(49);
      expect(pro.annualEurPerYear).toBe(468);
      expect(pro.annualEurPerYear! / 12).toBe(39);
      expect(pro.foundingMonthlyEur).toBe(39);
    });
  });

  describe("strict observer & pro AI caps", () => {
    it("enforces 0 Sonnet/Gemini premium cap on observer and pro", () => {
      expect(TIER_CATALOG.observer.aiQuota).toEqual({
        dailyQueries: 5,
        allowDeepSeekPaidFallback: false,
        dailyPremiumSonnetGeminiCap: 0,
        allowByokVault: false,
      });

      expect(TIER_CATALOG.pro.aiQuota).toEqual({
        dailyQueries: 100,
        allowDeepSeekPaidFallback: true,
        dailyPremiumSonnetGeminiCap: 0,
        allowByokVault: true,
      });

      expect(TIER_CATALOG.quant_pro.aiQuota.dailyQueries).toBe(500);
      expect(TIER_CATALOG.quant_pro.aiQuota.dailyPremiumSonnetGeminiCap).toBe(30);
    });
  });

  describe("getSelfServeCheckoutAmount", () => {
    it("returns null for non-self-serve tiers (observer & sovereign)", () => {
      expect(getSelfServeCheckoutAmount("observer", "month")).toBeNull();
      expect(getSelfServeCheckoutAmount("observer", "year")).toBeNull();
      expect(getSelfServeCheckoutAmount("sovereign", "month")).toBeNull();
      expect(getSelfServeCheckoutAmount("sovereign", "year")).toBeNull();
    });

    it("computes accurate EEA EUR amounts for founding vs standard monthly and annual", () => {
      expect(getSelfServeCheckoutAmount("pro", "year", "zone2_eea_eur")).toEqual({
        currency: "eur",
        unitAmountCents: 46800,
        mode: "subscription",
      });
      expect(getSelfServeCheckoutAmount("pro", "month", "zone2_eea_eur", true)).toEqual({
        currency: "eur",
        unitAmountCents: 3900,
        mode: "subscription",
      });
      expect(getSelfServeCheckoutAmount("pro", "month", "zone2_eea_eur", false)).toEqual({
        currency: "eur",
        unitAmountCents: 4900,
        mode: "subscription",
      });

      expect(getSelfServeCheckoutAmount("quant_pro", "year", "zone2_eea_eur")).toEqual({
        currency: "eur",
        unitAmountCents: 118800,
        mode: "subscription",
      });
      expect(getSelfServeCheckoutAmount("quant_pro", "month", "zone2_eea_eur", true)).toEqual({
        currency: "eur",
        unitAmountCents: 9900,
        mode: "subscription",
      });
      expect(getSelfServeCheckoutAmount("quant_pro", "month", "zone2_eea_eur", false)).toEqual({
        currency: "eur",
        unitAmountCents: 14900,
        mode: "subscription",
      });
    });

    it("computes localized currencies/PPP for non-EU zones and enforces zero PPP arbitrage on B2B/RIA tiers", () => {
      expect(getSelfServeCheckoutAmount("quant_pro", "year", "zone1_sovereign_usd")).toEqual({
        currency: "usd",
        unitAmountCents: 129600,
        mode: "subscription",
      });
      expect(getSelfServeCheckoutAmount("pro", "month", "zone3_non_eu_premium")).toEqual({
        currency: "chf",
        unitAmountCents: 5900,
        mode: "subscription",
      });
      expect(getSelfServeCheckoutAmount("pro", "month", "zone4_emerging_tier1")).toEqual({
        currency: "usd",
        unitAmountCents: 1900,
        mode: "subscription",
      });
      expect(getSelfServeCheckoutAmount("pro", "month", "zone5_mass_ppp")).toEqual({
        currency: "usd",
        unitAmountCents: 1200,
        mode: "subscription",
      });

      // Zero PPP arbitrage on Institutional and Enterprise Team
      expect(getSelfServeCheckoutAmount("institutional", "year", "zone5_mass_ppp")).toEqual({
        currency: "eur",
        unitAmountCents: 429000,
        mode: "subscription",
      });
      expect(getSelfServeCheckoutAmount("institutional", "month", "zone5_mass_ppp", true)).toEqual({
        currency: "eur",
        unitAmountCents: 39900,
        mode: "subscription",
      });
      expect(getSelfServeCheckoutAmount("institutional", "month", "zone2_eea_eur", false)).toEqual({
        currency: "eur",
        unitAmountCents: 44900,
        mode: "subscription",
      });
      expect(getSelfServeCheckoutAmount("enterprise_team", "year", "zone4_emerging_tier1")).toEqual({
        currency: "eur",
        unitAmountCents: 958800,
        mode: "subscription",
      });
      expect(getSelfServeCheckoutAmount("enterprise_team", "month", "zone1_sovereign_usd", false)).toEqual({
        currency: "eur",
        unitAmountCents: 99900,
        mode: "subscription",
      });
    });
  });

  describe("panel entitlement gates (§4.1)", () => {
    it("allows observer to view core panels while locking pro and quant_pro panels", () => {
      expect(isPanelUnlockedForTier("geopolitics", "observer")).toBe(true);
      expect(isPanelUnlockedForTier("charts", "observer")).toBe(true);
      expect(isPanelUnlockedForTier("pricing", "observer")).toBe(true);

      expect(isPanelUnlockedForTier("backtest", "observer")).toBe(false);
      expect(isPanelUnlockedForTier("portfolio", "observer")).toBe(false);
      expect(isPanelUnlockedForTier("forensic-quant", "observer")).toBe(false);

      expect(getRequiredTierForPanel("backtest")).toBe("pro");
      expect(getRequiredTierForPanel("forensic-quant")).toBe("quant_pro");
    });

    it("unlocks pro panels for pro tier and all panels for quant_pro and above", () => {
      expect(isPanelUnlockedForTier("backtest", "pro")).toBe(true);
      expect(isPanelUnlockedForTier("options", "pro")).toBe(true);
      expect(isPanelUnlockedForTier("oms-ems", "pro")).toBe(false);

      expect(isPanelUnlockedForTier("oms-ems", "quant_pro")).toBe(true);
      expect(isPanelUnlockedForTier("forensic-quant", "quant_pro")).toBe(true);
      expect(isPanelUnlockedForTier("sovereign-v6", "institutional")).toBe(true);
      expect(isPanelUnlockedForTier("cyber-radar", "sovereign")).toBe(true);
    });
  });
});
