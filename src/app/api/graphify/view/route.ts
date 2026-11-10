import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const htmlPath = path.join(process.cwd(), "graphify-out", "graph.html");
    if (!fs.existsSync(htmlPath)) {
      return new NextResponse(
        "<html><body style='background:#0f0f1a;color:#fff;font-family:sans-serif;padding:24px;text-align:center;'><h2>Graphify grafiği henüz oluşturulmadı.</h2><p>Lütfen terminalden <code>python -m graphify update .</code> çalıştırın.</p></body></html>",
        {
          status: 404,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        }
      );
    }

    const htmlContent = fs.readFileSync(htmlPath, "utf-8");
    return new NextResponse(htmlContent, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  } catch (error) {
    return new NextResponse(
      `<html><body style='background:#0f0f1a;color:#ff5555;padding:24px;'>Error reading graph.html: ${
        error instanceof Error ? error.message : String(error)
      }</body></html>`,
      { status: 500, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }
}

