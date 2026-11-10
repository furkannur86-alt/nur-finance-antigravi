import { describe, it, expect } from "vitest";
import { fetchKAPDisclosures } from "./kap";
import { fetchTEFASFunds } from "./tefas";
import { fetchSeries, fetchUsdTryLatest, fetchEurTryLatest, EVDS_FALLBACK_RATES } from "./tcmb-evds";

describe("Phase 9: Türkiye Derin Veri Masası (TCMB, KAP, TEFAS)", () => {
  describe("KAP Regulatory Disclosures Parser", () => {
    it("fetches default KAP disclosures feed", async () => {
      const items = await fetchKAPDisclosures();
      expect(items.length).toBeGreaterThan(0);
      expect(items[0]).toHaveProperty("id");
      expect(items[0]).toHaveProperty("companyCode");
      expect(items[0]).toHaveProperty("disclosureType");
      expect(items[0]).toHaveProperty("title");
    });

    it("filters KAP disclosures by company code", async () => {
      const thyaoItems = await fetchKAPDisclosures("THYAO");
      expect(thyaoItems.length).toBeGreaterThan(0);
      expect(thyaoItems.some((d) => d.companyCode === "THYAO")).toBe(true);
    });

    it("identifies important disclosures correctly", async () => {
      const items = await fetchKAPDisclosures();
      const important = items.filter((d) => d.isImportant);
      expect(important.length).toBeGreaterThan(0);
      expect(important[0].isImportant).toBe(true);
    });
  });

  describe("TEFAS Mutual & Pension Funds Analytics", () => {
    it("fetches benchmark TEFAS funds", async () => {
      const funds = await fetchTEFASFunds();
      expect(funds.length).toBeGreaterThan(0);
      expect(funds.some((f) => f.code === "AFT")).toBe(true);
      expect(funds.some((f) => f.code === "KZL")).toBe(true);
    });

    it("filters funds by fund type", async () => {
      const equityFunds = await fetchTEFASFunds("EQUITY");
      expect(equityFunds.length).toBeGreaterThan(0);
      expect(equityFunds.every((f) => f.fundType === "EQUITY")).toBe(true);

      const goldFunds = await fetchTEFASFunds("GOLD");
      expect(goldFunds.length).toBeGreaterThan(0);
      expect(goldFunds.every((f) => f.fundType === "GOLD")).toBe(true);
    });

    it("verifies fund metadata integrity", async () => {
      const funds = await fetchTEFASFunds();
      const aft = funds.find((f) => f.code === "AFT");
      expect(aft).toBeDefined();
      expect(aft?.yearlyReturnPct).toBeGreaterThan(0);
      expect(aft?.investorCount).toBeGreaterThan(1000);
      expect(aft?.totalValueMillionTry).toBeGreaterThan(1000);
    });
  });

  describe("TCMB EVDS Central Bank Client", () => {
    it("returns institutional fallback observations when key is absent", async () => {
      const res = await fetchSeries(["TP.DK.USD.A", "TP.DK.EUR.A"], "01-01-2026", "01-02-2026");
      expect(res.length).toBe(2);
      expect(res[0].seriesCode).toBe("TP.DK.USD.A");
      expect(res[0].observations[0].value).toBe(EVDS_FALLBACK_RATES["TP.DK.USD.A"]);
    });

    it("fetches latest USD/TRY and EUR/TRY rates", async () => {
      const usd = await fetchUsdTryLatest();
      expect(usd).toBeDefined();
      expect(usd?.value).toBeGreaterThan(20);

      const eur = await fetchEurTryLatest();
      expect(eur).toBeDefined();
      expect(eur?.value).toBeGreaterThan(25);
    });
  });
});

