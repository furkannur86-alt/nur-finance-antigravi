/**
 * NUR FINANCE — MODEL CONTEXT PROTOCOL (MCP) JSON-RPC 2.0 SERVER ENDPOINT
 *
 * Exposes NUR Finance's verified institutional intelligence as open infrastructure
 * so Claude Desktop, ChatGPT, Antigravity, Cursor, and Excel agents can query live
 * $0 verified financial data directly via standard MCP (`initialize`, `tools/list`, `tools/call`).
 */

import { NextRequest, NextResponse } from "next/server";
import { computeAuditFingerprint } from "@/lib/research/claimVerifier";

const MCP_PROTOCOL_VERSION = "2024-11-05";

const MCP_TOOLS = [
  {
    name: "nur_verified_dossier",
    description:
      "Generates a live, zero-hallucination 5-pillar Institutional Due Diligence Dossier (OpenFIGI, SEC EDGAR, 1Y Sharpe/MaxDD/RSI, US Treasury TGA, Polymarket) with click-to-citation provenance.",
    inputSchema: {
      type: "object",
      properties: {
        symbol: { type: "string", description: "Ticker, Bloomberg Yellow-Key, or Reuters RIC (e.g. NVDA, AAPL.O, THYAO TI Equity)" },
      },
      required: ["symbol"],
    },
  },
  {
    name: "nur_research_matrix",
    description:
      "Runs a parallel Hebbia-style comparative Research Matrix across up to 10 symbols with deterministic Zero-Hallucination Verifier badges and cryptographic audit digest.",
    inputSchema: {
      type: "object",
      properties: {
        symbols: { type: "array", items: { type: "string" }, description: "List of up to 10 tickers/RICs" },
        mandate: { type: "string", description: "Natural-language investment mandate used to auto-select columns" },
      },
      required: ["symbols"],
    },
  },
  {
    name: "nur_openfigi_resolve",
    description: "Resolves any Ticker, ISIN, or CUSIP via Bloomberg OpenFIGI v3 ($0 keyless).",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Ticker, ISIN (e.g. US0378331005), or CUSIP" },
      },
      required: ["query"],
    },
  },
  {
    name: "nur_sec_filings",
    description: "Fetches official 10-K, 10-Q, 8-K, and Form 4 filings directly from US SEC EDGAR (data.sec.gov).",
    inputSchema: {
      type: "object",
      properties: {
        symbol: { type: "string", description: "US stock ticker (e.g. AAPL, NVDA, MSFT)" },
        limit: { type: "number", description: "Number of filings to return (5-25)" },
      },
      required: ["symbol"],
    },
  },
  {
    name: "nur_alpha_pulse",
    description:
      "Returns live crowd-priced macro prediction markets (Polymarket), US Treasury Public Debt & TGA cash liquidity, CFTC COT smart money positioning, and GDELT 2.0 macro-geo pulse.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
];

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  return NextResponse.json({
    server: "nur-finance-mcp",
    version: "1.0.0",
    protocolVersion: MCP_PROTOCOL_VERSION,
    transport: "http-jsonrpc-2.0",
    endpoint: `${origin}/api/mcp`,
    costUsd: 0,
    tools: MCP_TOOLS.map((t) => ({ name: t.name, description: t.description })),
    clientConfigSnippet: {
      mcpServers: {
        "nur-finance": {
          url: `${origin}/api/mcp`,
          transport: "http",
        },
      },
    },
  });
}

export async function POST(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const body = (await req.json().catch(() => null)) as {
    jsonrpc?: string;
    id?: string | number | null;
    method?: string;
    params?: Record<string, unknown>;
  } | null;

  if (!body || body.jsonrpc !== "2.0" || !body.method) {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: body?.id ?? null,
        error: { code: -32600, message: "Invalid Request: expected JSON-RPC 2.0 with method" },
      },
      { status: 400 }
    );
  }

  const id = body.id ?? null;

  if (body.method === "initialize") {
    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: MCP_PROTOCOL_VERSION,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "nur-finance-institutional-mcp", version: "1.0.0" },
      },
    });
  }

  if (body.method === "tools/list") {
    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      result: { tools: MCP_TOOLS },
    });
  }

  if (body.method === "tools/call") {
    const toolName = String(body.params?.name || "");
    const args = (body.params?.arguments as Record<string, unknown> | undefined) ?? {};

    try {
      let data: unknown;

      if (toolName === "nur_verified_dossier") {
        const sym = String(args.symbol || "NVDA");
        const r = await fetch(`${origin}/api/research/dossier?symbol=${encodeURIComponent(sym)}`, { cache: "no-store" });
        data = await r.json();
      } else if (toolName === "nur_research_matrix") {
        const r = await fetch(`${origin}/api/research/matrix`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            symbols: Array.isArray(args.symbols) ? args.symbols : ["NVDA", "AAPL", "MSFT"],
            mandate: typeof args.mandate === "string" ? args.mandate : undefined,
          }),
          cache: "no-store",
        });
        data = await r.json();
      } else if (toolName === "nur_openfigi_resolve") {
        const q = String(args.query || "AAPL");
        const r = await fetch(`${origin}/api/symbology/openfigi?q=${encodeURIComponent(q)}`, { cache: "no-store" });
        data = await r.json();
      } else if (toolName === "nur_sec_filings") {
        const sym = String(args.symbol || "AAPL");
        const lim = Number(args.limit || 10);
        const r = await fetch(`${origin}/api/sec/edgar?symbol=${encodeURIComponent(sym)}&limit=${lim}`, { cache: "no-store" });
        data = await r.json();
      } else if (toolName === "nur_alpha_pulse") {
        const r = await fetch(`${origin}/api/intelligence/alpha-pulse`, { cache: "no-store" });
        data = await r.json();
      } else {
        return NextResponse.json({
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Unknown MCP tool: ${toolName}` },
        });
      }

      const auditedAt = new Date().toISOString();
      const auditDigest = computeAuditFingerprint(`${toolName}|${JSON.stringify(args)}|${auditedAt}`);

      return NextResponse.json({
        jsonrpc: "2.0",
        id,
        result: {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  auditDigest,
                  auditedAt,
                  tool: toolName,
                  source: "NUR Finance Institutional MCP ($0 Live Verified)",
                  data,
                },
                null,
                2
              ),
            },
          ],
          isError: false,
        },
      });
    } catch (err) {
      return NextResponse.json({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: err instanceof Error ? err.message : "MCP tool call failed" }],
          isError: true,
        },
      });
    }
  }

  return NextResponse.json({
    jsonrpc: "2.0",
    id,
    error: { code: -32601, message: `Unsupported MCP method: ${body.method}` },
  });
}
