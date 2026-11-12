import { describe, it, expect } from "vitest";
import {
  CUSTOMER_VIDEO_GALLERY,
  REGIONAL_DISTRIBUTION_MATRIX,
  filterCustomerVideos,
} from "./omnichannelCatalog";
import {
  buildDailyReportPdfBytes,
  generateDailyReport,
} from "./dailyReportGenerator";

describe("Omnichannel Media Catalog & Daily PDF Lead-Magnet Engine", () => {
  it("covers all 8 target regional markets including China, India, Japan, MENA, LatAm", () => {
    const regions = REGIONAL_DISTRIBUTION_MATRIX.map((r) => r.region);
    expect(regions).toEqual(expect.arrayContaining(["US", "TR", "DE", "CN", "IN", "JP", "MENA", "LATAM"]));
    expect(filterCustomerVideos(CUSTOMER_VIDEO_GALLERY, "TR", "ALL").length).toBeGreaterThanOrEqual(1);
    expect(filterCustomerVideos(CUSTOMER_VIDEO_GALLERY, "ALL", "QUANT_ANALYSIS").length).toBeGreaterThanOrEqual(1);
  });

  it("generates daily report JSON with disclaimer and valid %PDF-1.4 downloadable binary", () => {
    const report = generateDailyReport("TR", "2026-11-11");
    expect(report.region).toBe("TR");
    expect(report.assetHighlights.length).toBeGreaterThanOrEqual(3);
    expect(report.disclaimer.toLowerCase()).toContain("yatirim tavsiyesi");

    const pdfBytes = buildDailyReportPdfBytes(report);
    const pdfString = Buffer.from(pdfBytes).toString("utf8");
    expect(pdfString.startsWith("%PDF-1.4")).toBe(true);
    expect(pdfString.trimEnd().endsWith("%%EOF")).toBe(true);
    expect(pdfString).toContain("THYAO");
  });

  it("aligns LatAm/CN/IN assets and emits readable ASCII institutional PDFs for non-Latin editions", () => {
    const latamSpec = REGIONAL_DISTRIBUTION_MATRIX.find((r) => r.region === "LATAM");
    expect(latamSpec?.voiceProfileInternal).toBe("es-MX-JorgeNeural");
    expect(latamSpec?.localAssets).not.toContain("IBEX 35");

    const cnVideo = CUSTOMER_VIDEO_GALLERY.find((v) => v.region === "CN");
    expect(cnVideo?.primaryTicker).toBe("COPPER");

    const cnReport = generateDailyReport("CN", "2026-11-11");
    expect(cnReport.disclaimer).toContain("AI合成");
    expect(cnReport.disclaimer).not.toContain("yatirim tavsiyesi");
    expect(cnReport.quantSignals.spxGoldCorrelation).not.toBe(
      generateDailyReport("DE", "2026-11-11").quantSignals.spxGoldCorrelation
    );

    const cnPdf = Buffer.from(buildDailyReportPdfBytes(cnReport)).toString("utf8");
    expect(cnPdf).toContain("China Industrial Grid");

    const menaPdf = Buffer.from(buildDailyReportPdfBytes(generateDailyReport("MENA", "2026-11-11"))).toString("utf8");
    expect(menaPdf).toContain("AAOIFI");
  });
});

