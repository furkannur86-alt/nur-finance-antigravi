import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export async function GET() {
  const cdnUrl = process.env.OPEN_QUANT_SIGNALS_CDN_URL?.trim();
  if (cdnUrl) {
    try {
      const res = await fetch(cdnUrl, { signal: AbortSignal.timeout(3000), cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        return NextResponse.json({ status: "OK", source: "cloudflare-r2-cdn", signals: data });
      }
    } catch {
      // Fall through to bundled local snapshot
    }
  }

  try {
    const filePath = path.join(process.cwd(), "public", "quant-signals", "latest.json");
    const raw = await fs.readFile(filePath, "utf-8");
    const signals = JSON.parse(raw);
    return NextResponse.json({ status: "OK", source: "mathematica-batch-snapshot", signals });
  } catch {
    return NextResponse.json({
      status: "FALLBACK",
      source: "default-reference",
      signals: {
        updatedAtUtc: new Date().toISOString(),
        engine: "Wolfram Mathematica 13.2",
        spxSpot: 7520.9,
        spxAnnualizedDriftPct: 8.2,
        spxAnnualizedVolPct: 14.4,
        iasamRegime: "LOW_VOL_EXPANSION",
        monteCarlo30d: { horizonDays: 30, paths: 160, p5: 6810, p50: 7425, p95: 8040 },
        correlationMatrix: { labels: ["S&P 500", "DAX 40", "BTC", "Gold", "US 20Y"], spxGoldCorr: 0.4 },
        nelsonSiegel: { tenors: [0.25, 1, 2, 5, 10, 20, 30], fittedYields: [4.35, 4.25, 4.18, 4.12, 4.28, 4.45, 4.52], curveSlope10yMinus3mBps: -7 },
      },
    });
  }
}

