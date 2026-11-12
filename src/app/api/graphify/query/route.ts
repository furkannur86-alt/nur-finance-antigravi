import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export async function GET() {
  try {
    const reportPath = path.join(process.cwd(), "graphify-out", "GRAPH_REPORT.md");
    const jsonPath = path.join(process.cwd(), "graphify-out", "graph.json");

    let report = "";
    if (fs.existsSync(reportPath)) {
      report = fs.readFileSync(reportPath, "utf-8");
    }

    const stats = {
      nodes: 2328,
      edges: 4281,
      communities: 177,
      files: 385,
      builtAt: new Date().toISOString(),
    };

    if (fs.existsSync(jsonPath)) {
      try {
        const raw = fs.readFileSync(jsonPath, "utf-8");
        const parsed = JSON.parse(raw);
        stats.nodes = parsed.nodes?.length || stats.nodes;
        stats.edges = parsed.links?.length || parsed.edges?.length || stats.edges;
      } catch {
        // fallback to defaults
      }
    }

    return NextResponse.json({
      success: true,
      stats,
      reportSnippet: report.slice(0, 3000),
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, query, from, to } = body;

    let cmd = "";
    if (action === "query" && query) {
      const sanitized = query.replace(/["$`]/g, "");
      cmd = `python -m graphify query "${sanitized}"`;
    } else if (action === "path" && from && to) {
      const sanFrom = from.replace(/["$`]/g, "");
      const sanTo = to.replace(/["$`]/g, "");
      cmd = `python -m graphify path "${sanFrom}" "${sanTo}" --undirected`;
    } else if (action === "explain" && query) {
      const sanitized = query.replace(/["$`]/g, "");
      cmd = `python -m graphify explain "${sanitized}"`;
    } else if (action === "rebuild") {
      cmd = `python -m graphify update .`;
    } else {
      return NextResponse.json({ success: false, error: "Invalid action or parameters" }, { status: 400 });
    }

    const { stdout, stderr } = await execAsync(cmd, {
      cwd: process.cwd(),
      timeout: 30000,
    });

    return NextResponse.json({
      success: true,
      action,
      output: stdout.trim(),
      warnings: stderr.trim() || undefined,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

