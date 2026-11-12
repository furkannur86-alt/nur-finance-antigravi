import { NextRequest, NextResponse } from "next/server";
import {
  buildDailyReportPdfBytes,
  generateDailyReport,
  THEMATIC_REPORT_ARCHIVE,
} from "@/lib/media/dailyReportGenerator";
import type { MarketRegionCode } from "@/lib/media/omnichannelCatalog";

const VALID_REGIONS = new Set<MarketRegionCode>(["US", "TR", "DE", "CN", "IN", "JP", "MENA", "LATAM"]);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const marketParam = (searchParams.get("market") || "US").toUpperCase() as MarketRegionCode;
  const format = (searchParams.get("format") || "json").toLowerCase();

  const region: MarketRegionCode = VALID_REGIONS.has(marketParam) ? marketParam : "US";
  const report = generateDailyReport(region);

  if (format === "pdf") {
    const pdfBytes = buildDailyReportPdfBytes(report);
    const body = Buffer.from(pdfBytes);
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="NUR-Finance-Daily-Report-${region}-${report.date}.pdf"`,
        "Cache-Control": "public, max-age=300",
      },
    });
  }

  return NextResponse.json({
    success: true,
    report,
    thematicArchive: THEMATIC_REPORT_ARCHIVE,
    pdfDownloadUrl: `/api/reports/daily?market=${region}&format=pdf`,
  });
}

