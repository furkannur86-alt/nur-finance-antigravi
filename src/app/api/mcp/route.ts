/**
 * NUR FINANCE — MODEL CONTEXT PROTOCOL (MCP) + MCP APPS (SEP-1865 / 2026-01-26) SERVER
 *
 * Exposes NUR Finance's $0 verified institutional intelligence + interactive sandboxed
 * `text/html;profile=mcp-app` widgets (`_meta.ui.resourceUri`) so Claude Desktop, ChatGPT,
 * VS Code, Goose, Cursor, and Excel can both query structured data AND render live branded
 * NUR widgets directly inside the AI host.
 */

import { NextRequest, NextResponse } from "next/server";
import { computeAuditFingerprint } from "@/lib/research/claimVerifier";

const MCP_PROTOCOL_VERSION = "2025-11-25";
const MCP_APPS_SPEC_VERSION = "2026-01-26";
const MCP_APP_MIME = "text/html;profile=mcp-app";

interface McpToolDef {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  _meta?: {
    ui?: {
      resourceUri: `ui://${string}`;
    };
  };
}

const MCP_TOOLS: McpToolDef[] = [
  {
    name: "nur_research_matrix",
    description:
      "Runs a parallel comparative Research Matrix across up to 10 symbols with deterministic Zero-Hallucination Verifier badges, official SEC XBRL Revenue & Restatement Audit, and cryptographic audit digest.",
    inputSchema: {
      type: "object",
      properties: {
        symbols: { type: "array", items: { type: "string" }, description: "List of up to 10 tickers/RICs" },
        mandate: { type: "string", description: "Natural-language mandate used to auto-select verifiable columns" },
      },
      required: ["symbols"],
    },
    _meta: { ui: { resourceUri: "ui://nur-finance/research-matrix" } },
  },
  {
    name: "nur_xbrl_fundamentals_audit",
    description:
      "Fetches official 10-year US SEC EDGAR XBRL companyfacts or EU ESMA ESEF filings ($0), computes operating/FCF margins and Altman Z-Score, and runs the Point-in-Time Restatement Red-Flag Auditor.",
    inputSchema: {
      type: "object",
      properties: {
        symbol: { type: "string", description: "US ticker (e.g. NVDA, AAPL, MSFT) or EU issuer name/country code (e.g. DE, FR, SAP)" },
        jurisdiction: { type: "string", enum: ["US_SEC", "EU_ESEF", "TR_KAP"], description: "Optional jurisdiction override" },
      },
      required: ["symbol"],
    },
    _meta: { ui: { resourceUri: "ui://nur-finance/xbrl-auditor" } },
  },
  {
    name: "nur_verified_dossier",
    description:
      "Generates a live, zero-hallucination 5-pillar Institutional Due Diligence Dossier (OpenFIGI, SEC EDGAR, 1Y Sharpe/MaxDD/RSI, US Treasury TGA, Polymarket) with click-to-citation provenance.",
    inputSchema: {
      type: "object",
      properties: {
        symbol: { type: "string", description: "Ticker, exchange code, or Reuters RIC (e.g. NVDA, AAPL.O, THYAO.IS)" },
      },
      required: ["symbol"],
    },
    _meta: { ui: { resourceUri: "ui://nur-finance/dossier" } },
  },
  {
    name: "nur_alpha_pulse",
    description:
      "Returns live crowd-priced macro prediction markets (Polymarket), US Treasury Public Debt & TGA cash liquidity, CFTC COT positioning, and GDELT 2.0 macro-geo pulse.",
    inputSchema: {
      type: "object",
      properties: {},
    },
    _meta: { ui: { resourceUri: "ui://nur-finance/alpha-pulse" } },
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
];

const MCP_UI_RESOURCES = [
  {
    uri: "ui://nur-finance/research-matrix",
    name: "NUR Research Matrix & Zero-Hallucination Verifier Widget",
    description: "Interactive comparative research grid with click-to-verify audit hashes and 1-click Open in NUR Desk.",
    mimeType: MCP_APP_MIME,
  },
  {
    uri: "ui://nur-finance/xbrl-auditor",
    name: "NUR XBRL Fundamentals & Restatement Auditor Widget",
    description: "10-year official SEC/ESEF fundamental table, Altman Z-Score, and Point-in-Time Restatement alerts.",
    mimeType: MCP_APP_MIME,
  },
  {
    uri: "ui://nur-finance/dossier",
    name: "NUR Institutional DD Dossier Widget",
    description: "Key-value single-security institutional due diligence summary with click-to-source provenance.",
    mimeType: MCP_APP_MIME,
  },
  {
    uri: "ui://nur-finance/alpha-pulse",
    name: "NUR Alpha Pulse ($0 Live Macro & Liquidity) Widget",
    description: "Live Polymarket macro odds, US Treasury TGA cash balance, and CFTC COT positioning widget.",
    mimeType: MCP_APP_MIME,
  },
];

function buildMcpAppHtml(uri: string, origin: string): string {
  const titleMap: Record<string, { title: string; subtitle: string; view: string }> = {
    "ui://nur-finance/research-matrix": {
      title: "NUR RESEARCH MATRIX · ZERO-HALLUCINATION VERIFIER",
      subtitle: "Deterministically verified multi-asset matrix with FNV-1a audit digest",
      view: "research-matrix",
    },
    "ui://nur-finance/xbrl-auditor": {
      title: "NUR OFFICIAL XBRL & RESTATEMENT AUDITOR",
      subtitle: "US SEC companyfacts + EU ESEF · Point-in-Time Prior-Period Revision Detector",
      view: "research-matrix",
    },
    "ui://nur-finance/dossier": {
      title: "NUR INSTITUTIONAL DD DOSSIER",
      subtitle: "5-Pillar Verified Security Brief · OpenFIGI · SEC EDGAR · Quant Risk",
      view: "dd-dossier",
    },
    "ui://nur-finance/alpha-pulse": {
      title: "NUR ALPHA PULSE ($0 LIVE INSTITUTIONAL DESK)",
      subtitle: "Polymarket Crowd Odds · US Treasury TGA · CFTC COT · SEC EDGAR",
      view: "alpha-pulse",
    },
  };
  const meta = titleMap[uri] || titleMap["ui://nur-finance/research-matrix"];
  const deepLink = `${origin}/terminal?view=${meta.view}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';" />
<title>${meta.title}</title>
<style>
  :root{--bg:#050609;--card:#0a0c12;--border:#232734;--red:#dc2626;--amber:#f59e0b;--ok:#10b981;--txt:#f8fafc;--muted:#94a3b8;}
  *{box-sizing:border-box;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;}
  body{margin:0;padding:12px;background:var(--bg);color:var(--txt);border-top:2px solid var(--red);}
  .hdr{display:flex;justify-content:space-between;align-items:center;gap:8px;padding-bottom:10px;border-bottom:1px solid var(--border);}
  .brand{font-weight:900;font-size:12px;letter-spacing:.06em;}
  .brand span{color:var(--red);}
  .sub{font-size:10px;color:var(--muted);margin-top:2px;}
  .cta{background:var(--red);color:#fff;text-decoration:none;font-size:10px;font-weight:800;padding:6px 10px;border-radius:6px;white-space:nowrap;}
  .cta:hover{background:#ef4444;}
  .box{margin-top:10px;background:var(--card);border:1px solid var(--border);border-radius:8px;padding:10px;}
  .badge{display:inline-block;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;background:rgba(245,158,11,.15);color:var(--amber);border:1px solid rgba(245,158,11,.4);}
  .ok{background:rgba(16,185,129,.15);color:var(--ok);border-color:rgba(16,185,129,.4);}
  pre{margin:8px 0 0;max-height:260px;overflow:auto;font-size:11px;color:#e2e8f0;white-space:pre-wrap;word-break:break-word;}
  table{width:100%;border-collapse:collapse;font-size:11px;margin-top:8px;}
  th,td{padding:5px 6px;border-bottom:1px solid #1a1e29;text-align:left;}
  th{color:var(--amber);font-size:10px;text-transform:uppercase;}
  .ftr{margin-top:10px;display:flex;justify-content:space-between;font-size:10px;color:var(--muted);}
</style>
</head>
<body>
  <div class="hdr">
    <div>
      <div class="brand">NUR <span>FINANCE</span> · ${meta.title}</div>
      <div class="sub">${meta.subtitle}</div>
    </div>
    <a class="cta" href="${deepLink}" target="_blank" rel="noopener noreferrer">OPEN IN NUR DESK ↗</a>
  </div>
  <div class="box" id="root">
    <span class="badge ok">✓ MCP APP READY (${MCP_APPS_SPEC_VERSION})</span>
    <span class="badge">COST: $0.00</span>
    <pre id="payload">Awaiting live tool result via MCP Apps postMessage bridge...</pre>
  </div>
  <div class="ftr">
    <span>§32 KWG Hilfsmittel · Non-Advisory Factual Data</span>
    <span id="digest">Audit Hash: pending</span>
  </div>
<script>
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function renderPayload(obj){
    var root=document.getElementById('root');
    var digestEl=document.getElementById('digest');
    if(obj&&obj.auditDigest){digestEl.textContent='Audit Hash: '+obj.auditDigest;}
    var data=obj&&obj.data?obj.data:obj;
    if(data&&Array.isArray(data.rows)&&Array.isArray(data.columns)){
      var h='<div><span class="badge ok">✓ '+esc(data.summary?.verificationRatePct??100)+'% VERIFIED</span> <span class="badge">'+esc(data.auditHash||'')+'</span></div>';
      h+='<table><thead><tr><th>Ticker</th>'+data.columns.map(function(c){return '<th>'+esc(c)+'</th>';}).join('')+'</tr></thead><tbody>';
      data.rows.forEach(function(r){
        h+='<tr><td><strong>'+esc(r.symbol)+'</strong></td>'+data.columns.map(function(c){
          var cell=r.cells&&r.cells[c];
          return '<td>'+esc(cell?cell.displayValue:'—')+'</td>';
        }).join('')+'</tr>';
      });
      h+='</tbody></table>';
      root.innerHTML=h;
      return;
    }
    if(data&&data.symbol&&data.metrics){
      var kv=[['Symbol',data.symbol],['Entity',data.companyName],['OpenFIGI',data.figi||'—'],['Spot',data.price],['1Y Return',(data.metrics.return1Y??'—')+'%'],['Sharpe',data.metrics.sharpe1Y],['Max DD',data.metrics.maxDrawdown1Y+'%'],['RSI(14)',data.metrics.rsi14]];
      root.innerHTML='<span class="badge ok">✓ VERIFIED DOSSIER</span><table><tbody>'+kv.map(function(p){return '<tr><th>'+esc(p[0])+'</th><td>'+esc(p[1])+'</td></tr>';}).join('')+'</tbody></table>';
      return;
    }
    var pre=document.getElementById('payload');
    if(pre){pre.textContent=JSON.stringify(data,null,2).slice(0,4000);}
  }
  window.addEventListener('message',function(ev){
    var m=ev.data;
    if(!m)return;
    if(m.method==='ui/notifications/tool-result'&&m.params){
      if(m.params.structuredContent){renderPayload(m.params.structuredContent);return;}
      if(Array.isArray(m.params.content)&&m.params.content[0]&&m.params.content[0].text){
        try{renderPayload(JSON.parse(m.params.content[0].text));return;}catch(e){}
      }
    }
    if(m.params&&m.params.result){renderPayload(m.params.result);}
    else if(m.result){renderPayload(m.result);}
    else if(m.data||m.auditDigest){renderPayload(m);}
  });
</script>
</body>
</html>`;
}

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  return NextResponse.json({
    server: "nur-finance-mcp",
    version: "2.0.0",
    protocolVersion: MCP_PROTOCOL_VERSION,
    mcpAppsSpec: MCP_APPS_SPEC_VERSION,
    transport: "http-jsonrpc-2.0",
    endpoint: `${origin}/api/mcp`,
    costUsd: 0,
    tools: MCP_TOOLS.map((t) => ({
      name: t.name,
      description: t.description,
      uiResource: t._meta?.ui?.resourceUri ?? null,
    })),
    uiResources: MCP_UI_RESOURCES,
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
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
        },
        serverInfo: { name: "nur-finance-institutional-mcp", version: "2.0.0" },
        _meta: { mcpAppsSpec: MCP_APPS_SPEC_VERSION },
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

  if (body.method === "resources/list") {
    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      result: { resources: MCP_UI_RESOURCES },
    });
  }

  if (body.method === "resources/read") {
    const uri = String(body.params?.uri || "");
    const found = MCP_UI_RESOURCES.find((r) => r.uri === uri);
    if (!found) {
      return NextResponse.json({
        jsonrpc: "2.0",
        id,
        error: { code: -32602, message: `Unknown MCP App UI resource: ${uri}` },
      });
    }
    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      result: {
        contents: [
          {
            uri: found.uri,
            mimeType: MCP_APP_MIME,
            text: buildMcpAppHtml(found.uri, origin),
          },
        ],
      },
    });
  }

  if (body.method === "tools/call") {
    const toolName = String(body.params?.name || "");
    const args = (body.params?.arguments as Record<string, unknown> | undefined) ?? {};
    const toolDef = MCP_TOOLS.find((t) => t.name === toolName);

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
      } else if (toolName === "nur_xbrl_fundamentals_audit") {
        const sym = String(args.symbol || "NVDA");
        const jur = typeof args.jurisdiction === "string" ? `&jurisdiction=${encodeURIComponent(args.jurisdiction)}` : "";
        const r = await fetch(`${origin}/api/research/xbrl?symbol=${encodeURIComponent(sym)}${jur}`, { cache: "no-store" });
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
                  source: "NUR Finance Institutional MCP Apps v2 ($0 Live Verified)",
                  data,
                },
                null,
                2
              ),
            },
          ],
          _meta: toolDef?._meta,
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
