#!/usr/bin/env node
/**
 * NUR Finance — Env & Service Health Validator
 *
 * Usage:
 *   node scripts/env-validate.mjs           # key presence check only (fast, no network)
 *   node scripts/env-validate.mjs --live    # + live connectivity test per service
 *   node scripts/env-validate.mjs --json    # machine-readable output
 *
 * Exit codes:
 *   0 — all required keys present (or all live tests passed with --live)
 *   1 — one or more REQUIRED keys missing / live check failed
 *   2 — only OPTIONAL keys missing (non-blocking)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ENV_PATH = path.join(ROOT, ".env.local");

const ARGS = new Set(process.argv.slice(2));
const LIVE = ARGS.has("--live");
const JSON_OUT = ARGS.has("--json");

// ─── Load .env.local ──────────────────────────────────────────────────────────
function loadEnv() {
  if (!fs.existsSync(ENV_PATH)) return {};
  const raw = fs.readFileSync(ENV_PATH, "utf8");
  const out = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 0) continue;
    const k = trimmed.slice(0, eq).trim();
    let v = trimmed.slice(eq + 1);
    // Strip inline comment (dotenv-compatible: `#` preceded by whitespace, outside quotes)
    const quoted = /^\s*["']/.test(v);
    if (!quoted) {
      const hashIdx = v.search(/\s#/);
      if (hashIdx >= 0) v = v.slice(0, hashIdx);
    }
    v = v.trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    out[k] = v;
  }
  return out;
}

const env = loadEnv();
const val = (k) => (env[k] ?? "").trim();
const hasKey = (k) => val(k).length > 0 && !/xxxx|placeholder|your[-_]/i.test(val(k));

// ─── Service catalog ──────────────────────────────────────────────────────────
// Each entry declares required env vars + an optional live probe fn.
const CATALOG = [
  // ── CORE / CRITICAL ──
  {
    id: "supabase",
    label: "Supabase",
    tier: "critical",
    phase: 0,
    required: ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"],
    optional: ["SUPABASE_SERVICE_ROLE_KEY"],
    probe: async () => {
      const url = val("NEXT_PUBLIC_SUPABASE_URL");
      const key = val("NEXT_PUBLIC_SUPABASE_ANON_KEY");
      if (!url || !key) return { ok: false, msg: "missing url/anon key" };
      const r = await fetch(`${url}/rest/v1/`, { headers: { apikey: key } });
      return { ok: r.status < 500, msg: `HTTP ${r.status}` };
    },
  },

  // ── FREE DATA SOURCES (Phase 1) ──
  {
    id: "fred",
    label: "FRED (Federal Reserve)",
    tier: "free-recommended",
    phase: 1,
    required: ["FRED_API_KEY"],
    probe: async () => {
      const k = val("FRED_API_KEY");
      if (!k) return { ok: false, msg: "no key" };
      const r = await fetch(`https://api.stlouisfed.org/fred/series?series_id=GDP&api_key=${k}&file_type=json`);
      return { ok: r.ok, msg: `HTTP ${r.status}` };
    },
  },
  {
    id: "alpha-vantage",
    label: "Alpha Vantage",
    tier: "free-recommended",
    phase: 1,
    required: ["ALPHA_VANTAGE_API_KEY"],
    probe: async () => {
      const k = val("ALPHA_VANTAGE_API_KEY");
      if (!k) return { ok: false, msg: "no key" };
      const r = await fetch(`https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=IBM&apikey=${k}`);
      const j = await r.json().catch(() => ({}));
      const limited = JSON.stringify(j).includes("Note") || JSON.stringify(j).includes("Information");
      return { ok: r.ok && !limited, msg: limited ? "rate-limited" : `HTTP ${r.status}` };
    },
  },
  {
    id: "finnhub",
    label: "Finnhub",
    tier: "free-recommended",
    phase: 1,
    required: ["FINNHUB_API_KEY"],
    probe: async () => {
      const k = val("FINNHUB_API_KEY");
      if (!k) return { ok: false, msg: "no key" };
      const r = await fetch(`https://finnhub.io/api/v1/quote?symbol=AAPL&token=${k}`);
      return { ok: r.ok, msg: `HTTP ${r.status}` };
    },
  },
  {
    id: "marketaux",
    label: "MarketAux (News+Sentiment)",
    tier: "free-recommended",
    phase: 1,
    required: ["MARKETAUX_API_KEY"],
    probe: async () => {
      const k = val("MARKETAUX_API_KEY");
      if (!k) return { ok: false, msg: "no key" };
      const r = await fetch(`https://api.marketaux.com/v1/news/all?api_token=${k}&limit=1`);
      return { ok: r.ok, msg: `HTTP ${r.status}` };
    },
  },
  {
    id: "coingecko",
    label: "CoinGecko",
    tier: "free-recommended",
    phase: 1,
    required: [],
    optional: ["COINGECKO_API_KEY"],
    probe: async () => {
      const k = val("COINGECKO_API_KEY");
      const url = k
        ? `https://pro-api.coingecko.com/api/v3/ping`
        : `https://api.coingecko.com/api/v3/ping`;
      const r = await fetch(url, { headers: k ? { "x-cg-pro-api-key": k } : {} });
      return { ok: r.ok, msg: `HTTP ${r.status}${k ? "" : " (free tier)"}` };
    },
  },
  {
    id: "tcmb-evds",
    label: "TCMB EVDS (TR Central Bank)",
    tier: "free-recommended",
    phase: 1,
    required: ["TCMB_EVDS_API_KEY"],
    probe: async () => {
      const k = val("TCMB_EVDS_API_KEY");
      if (!k) return { ok: false, msg: "no key" };
      // EVDS requires 'key' header
      const r = await fetch("https://evds2.tcmb.gov.tr/service/evds/categories/key=" + k + "/type=json");
      return { ok: r.ok, msg: `HTTP ${r.status}` };
    },
  },
  {
    id: "openrouter",
    label: "OpenRouter (LLM gateway)",
    tier: "free-recommended",
    phase: 1,
    required: ["OPENROUTER_API_KEY"],
    probe: async () => {
      const k = val("OPENROUTER_API_KEY");
      if (!k) return { ok: false, msg: "no key" };
      const r = await fetch("https://openrouter.ai/api/v1/auth/key", {
        headers: { Authorization: `Bearer ${k}` },
      });
      return { ok: r.ok, msg: `HTTP ${r.status}` };
    },
  },

  // ── PAID / EXTENDED ──
  {
    id: "eodhd",
    label: "EODHD",
    tier: "paid",
    phase: 1,
    required: ["EODHD_API_TOKEN"],
    probe: async () => {
      const k = val("EODHD_API_TOKEN") || val("EODHD_API_KEY");
      if (!k) return { ok: false, msg: "no token" };
      const r = await fetch(`https://eodhd.com/api/real-time/AAPL.US?api_token=${k}&fmt=json`);
      return { ok: r.ok, msg: `HTTP ${r.status}` };
    },
  },
  {
    id: "polygon",
    label: "Polygon.io",
    tier: "paid",
    phase: 1,
    required: ["POLYGON_API_KEY"],
    probe: async () => {
      const k = val("POLYGON_API_KEY");
      if (!k) return { ok: false, msg: "no key" };
      const r = await fetch(`https://api.polygon.io/v3/reference/tickers?limit=1&apiKey=${k}`);
      return { ok: r.ok, msg: `HTTP ${r.status}` };
    },
  },
  {
    id: "quiver",
    label: "Quiver Quant",
    tier: "paid",
    phase: 1,
    required: ["QUIVER_QUANT_API_KEY"],
    probe: async () => ({ ok: !!val("QUIVER_QUANT_API_KEY"), msg: "key present (no cheap probe)" }),
  },

  // ── AI ──
  {
    id: "ollama",
    label: "Ollama (local AI)",
    tier: "free-recommended",
    phase: 2,
    required: ["OLLAMA_BASE_URL"],
    probe: async () => {
      const url = val("OLLAMA_BASE_URL") || "http://localhost:11434";
      try {
        const r = await fetch(`${url}/api/tags`, { signal: AbortSignal.timeout(2000) });
        return { ok: r.ok, msg: r.ok ? "running" : `HTTP ${r.status}` };
      } catch (e) {
        return { ok: false, msg: "not running" };
      }
    },
  },
  {
    id: "openai",
    label: "OpenAI",
    tier: "paid",
    phase: 2,
    required: ["OPENAI_API_KEY"],
    probe: async () => {
      const k = val("OPENAI_API_KEY");
      if (!k) return { ok: false, msg: "no key" };
      const r = await fetch("https://api.openai.com/v1/models", { headers: { Authorization: `Bearer ${k}` } });
      return { ok: r.ok, msg: `HTTP ${r.status}` };
    },
  },
  {
    id: "elevenlabs",
    label: "ElevenLabs (TTS)",
    tier: "paid",
    phase: 2,
    required: ["ELEVENLABS_API_KEY"],
    probe: async () => {
      const k = val("ELEVENLABS_API_KEY");
      if (!k) return { ok: false, msg: "no key" };
      const r = await fetch("https://api.elevenlabs.io/v1/user", { headers: { "xi-api-key": k } });
      return { ok: r.ok, msg: `HTTP ${r.status}` };
    },
  },
  {
    id: "deepgram",
    label: "Deepgram (STT)",
    tier: "paid",
    phase: 2,
    required: ["DEEPGRAM_API_KEY"],
    probe: async () => ({ ok: !!val("DEEPGRAM_API_KEY"), msg: "key present" }),
  },
  {
    id: "heygen",
    label: "HeyGen (avatar video)",
    tier: "paid",
    phase: 2,
    required: ["HEYGEN_API_KEY"],
    probe: async () => ({ ok: !!val("HEYGEN_API_KEY"), msg: "key present" }),
  },

  // ── BROADCAST ──
  {
    id: "mux",
    label: "Mux Streaming",
    tier: "paid",
    phase: 2,
    required: ["MUX_TOKEN_ID", "MUX_TOKEN_SECRET"],
    probe: async () => {
      const id = val("MUX_TOKEN_ID"), s = val("MUX_TOKEN_SECRET");
      if (!id || !s) return { ok: false, msg: "missing id/secret" };
      const auth = Buffer.from(`${id}:${s}`).toString("base64");
      const r = await fetch("https://api.mux.com/video/v1/live-streams?limit=1", { headers: { Authorization: `Basic ${auth}` } });
      return { ok: r.ok, msg: `HTTP ${r.status}` };
    },
  },
  {
    id: "cloudflare-stream",
    label: "Cloudflare Stream",
    tier: "paid",
    phase: 2,
    required: ["CLOUDFLARE_STREAM_TOKEN"],
    probe: async () => ({ ok: !!val("CLOUDFLARE_STREAM_TOKEN"), msg: "token present" }),
  },
  {
    id: "restream",
    label: "Restream.io",
    tier: "paid",
    phase: 2,
    required: ["RESTREAM_API_KEY"],
    probe: async () => ({ ok: !!val("RESTREAM_API_KEY"), msg: "key present" }),
  },
  {
    id: "youtube-rtmp",
    label: "YouTube Live (RTMP)",
    tier: "free-recommended",
    phase: 2,
    required: [],
    optional: ["YOUTUBE_STREAM_KEY", "YOUTUBE_RTMP_URL"],
    probe: async () => ({ ok: !!val("YOUTUBE_STREAM_KEY"), msg: val("YOUTUBE_STREAM_KEY") ? "stream key set" : "stream key NOT set" }),
  },

  // ── CRYPTO/CHAIN ──
  {
    id: "alchemy",
    label: "Alchemy (Ethereum)",
    tier: "free-recommended",
    phase: 3,
    required: ["ALCHEMY_API_KEY"],
    probe: async () => {
      const k = val("ALCHEMY_API_KEY");
      if (!k) return { ok: false, msg: "no key" };
      const r = await fetch(`https://eth-mainnet.g.alchemy.com/v2/${k}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", method: "eth_blockNumber", id: 1 }),
      });
      return { ok: r.ok, msg: `HTTP ${r.status}` };
    },
  },

  // ── GEOPOLITICS ──
  {
    id: "acled",
    label: "ACLED (conflict data)",
    tier: "free-recommended",
    phase: 1,
    required: ["ACLED_API_KEY"],
    optional: ["ACLED_EMAIL"],
    probe: async () => ({ ok: !!val("ACLED_API_KEY"), msg: "key present (ACLED needs email+key pair)" }),
  },

  // ── DEV ──
  {
    id: "github-pat",
    label: "GitHub PAT (MCP)",
    tier: "optional",
    phase: 1,
    required: [],
    optional: ["GITHUB_PERSONAL_ACCESS_TOKEN"],
    probe: async () => {
      const k = val("GITHUB_PERSONAL_ACCESS_TOKEN");
      if (!k) return { ok: false, msg: "not set" };
      const r = await fetch("https://api.github.com/user", { headers: { Authorization: `Bearer ${k}`, "User-Agent": "nur-finance" } });
      return { ok: r.ok, msg: `HTTP ${r.status}` };
    },
  },

  // ── ENTERPRISE DATA (expensive — presence check only) ──
  { id: "databento", label: "Databento",   tier: "paid", phase: 3, required: ["DATABENTO_API_KEY"],  probe: async () => ({ ok: !!val("DATABENTO_API_KEY"),  msg: "key present" }) },
  { id: "benzinga",  label: "Benzinga",    tier: "paid", phase: 3, required: ["BENZINGA_API_KEY"],   probe: async () => ({ ok: !!val("BENZINGA_API_KEY"),   msg: "key present" }) },
  { id: "dataminr",  label: "Dataminr",    tier: "paid", phase: 3, required: ["DATAMINR_API_KEY"],   probe: async () => ({ ok: !!val("DATAMINR_API_KEY"),   msg: "key present" }) },
  { id: "liquid-ai", label: "Liquid AI",   tier: "paid", phase: 2, required: ["LIQUID_AI_API_KEY"],  probe: async () => ({ ok: !!val("LIQUID_AI_API_KEY"),  msg: "key present" }) },
];

// ─── Run ──────────────────────────────────────────────────────────────────────
const results = [];
for (const svc of CATALOG) {
  const requiredPresent = (svc.required ?? []).every(hasKey);
  const optionalPresent = (svc.optional ?? []).map((k) => ({ k, present: hasKey(k) }));
  const missing = (svc.required ?? []).filter((k) => !hasKey(k));
  const row = {
    id: svc.id,
    label: svc.label,
    tier: svc.tier,
    phase: svc.phase,
    requiredPresent,
    missing,
    optional: optionalPresent,
    live: null,
  };
  if (LIVE && requiredPresent) {
    try {
      row.live = await svc.probe();
    } catch (e) {
      row.live = { ok: false, msg: `probe error: ${e.message || e}` };
    }
  }
  results.push(row);
}

// ─── Report ───────────────────────────────────────────────────────────────────
if (JSON_OUT) {
  console.log(JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2));
  process.exit(exitCode(results));
}

const bold = (s) => `\x1b[1m${s}\x1b[0m`;
const green = (s) => `\x1b[32m${s}\x1b[0m`;
const red = (s) => `\x1b[31m${s}\x1b[0m`;
const yellow = (s) => `\x1b[33m${s}\x1b[0m`;
const gray = (s) => `\x1b[90m${s}\x1b[0m`;

const groups = { critical: [], "free-recommended": [], paid: [], optional: [] };
for (const r of results) (groups[r.tier] ?? groups.optional).push(r);

console.log(bold("\n═══ NUR Finance — Service Health ═══"));
for (const [tier, rows] of Object.entries(groups)) {
  if (!rows.length) continue;
  console.log(bold(`\n[${tier.toUpperCase()}]`));
  for (const r of rows) {
    const presence = r.requiredPresent ? green("✓ keys") : (r.missing.length ? red(`✗ missing: ${r.missing.join(",")}`) : yellow("— no key required"));
    let liveStr = "";
    if (LIVE) {
      if (!r.live) liveStr = gray("    (skipped)");
      else liveStr = r.live.ok ? green(`    live: OK (${r.live.msg})`) : red(`    live: FAIL (${r.live.msg})`);
    }
    const optStr = r.optional.length
      ? gray(`    opt: ${r.optional.map((o) => `${o.k}${o.present ? "✓" : "✗"}`).join(" ")}`)
      : "";
    console.log(`  ${r.label.padEnd(28)} ${presence}${optStr}${liveStr}`);
  }
}

const summary = {
  totalServices: results.length,
  criticalReady: results.filter((r) => r.tier === "critical" && r.requiredPresent).length,
  criticalTotal: results.filter((r) => r.tier === "critical").length,
  freeReady: results.filter((r) => r.tier === "free-recommended" && r.requiredPresent).length,
  freeTotal: results.filter((r) => r.tier === "free-recommended").length,
  paidReady: results.filter((r) => r.tier === "paid" && r.requiredPresent).length,
  paidTotal: results.filter((r) => r.tier === "paid").length,
};

console.log(bold("\n═══ Summary ═══"));
console.log(`  Critical    : ${summary.criticalReady}/${summary.criticalTotal}`);
console.log(`  Free-tier   : ${summary.freeReady}/${summary.freeTotal}`);
console.log(`  Paid        : ${summary.paidReady}/${summary.paidTotal}`);
if (LIVE) {
  const liveOk = results.filter((r) => r.live?.ok).length;
  const liveFail = results.filter((r) => r.live && !r.live.ok).length;
  console.log(`  Live probes : ${green(liveOk + " OK")}, ${red(liveFail + " FAIL")}`);
}
console.log("");

process.exit(exitCode(results));

function exitCode(rows) {
  const criticalMissing = rows.some((r) => r.tier === "critical" && !r.requiredPresent);
  if (criticalMissing) return 1;
  if (LIVE && rows.some((r) => r.tier === "critical" && r.live && !r.live.ok)) return 1;
  const optionalMissing = rows.some((r) => r.tier !== "critical" && !r.requiredPresent);
  return optionalMissing ? 2 : 0;
}
