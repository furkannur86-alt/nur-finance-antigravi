#!/usr/bin/env node
/**
 * NUR Finance — Daily Token / API Cost Projection
 *
 * Reads .env.local to see which services are active, applies default usage
 * assumptions, and prints a 24h and 30d cost projection with cache-savings
 * recommendations.
 *
 * Usage: node scripts/token-budget.mjs [--json]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ENV = path.join(ROOT, ".env.local");

function loadEnv() {
  if (!fs.existsSync(ENV)) return {};
  const out = {};
  for (const line of fs.readFileSync(ENV, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#") || !t.includes("=")) continue;
    const i = t.indexOf("=");
    out[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, "");
  }
  return out;
}

const env = loadEnv();
const has = (k) => (env[k] ?? "").length > 0;

// Default 24/7 operation profile (edit via env):
//   - 5 users browsing concurrently, each hits market-data every 30s during 7h/day market hours
//   - News refresh every 5min 24/7
//   - 50 AI analyses/day avg
//   - 12 broadcast segments TTS'd once/day
//   - 1 continuous RTMP stream (free)
const profile = {
  quotesPerDay:        Number(env.NUR_PROFILE_QUOTES_PER_DAY        ?? 20000),
  historyCallsPerDay:  Number(env.NUR_PROFILE_HISTORY_CALLS_PER_DAY ?? 800),
  newsCallsPerDay:     Number(env.NUR_PROFILE_NEWS_CALLS_PER_DAY    ?? 288),  // 1/5min
  aiCallsPerDay:       Number(env.NUR_PROFILE_AI_CALLS_PER_DAY      ?? 50),
  aiAvgTokens:         Number(env.NUR_PROFILE_AI_AVG_TOKENS         ?? 2000),
  ttsCharsPerDay:      Number(env.NUR_PROFILE_TTS_CHARS_PER_DAY     ?? 6000),
  avatarMinutesPerDay: Number(env.NUR_PROFILE_AVATAR_MIN_PER_DAY    ?? 0),
};

// Pricing table (USD, as of 2026). Keep up to date.
const prices = {
  eodhd:        { per: "req",      unit: 0.0,       plan: 20,   note: "Starter: unlimited quotes" },
  polygon:      { per: "req",      unit: 0.0,       plan: 29,   note: "Starter plan flat" },
  alphavantage: { per: "req_over_25", unit: 0.0,    plan: 0,    note: "Hard 25/day on free; upgrade $50+ paid" },
  finnhub:      { per: "req_over_60min", unit: 0.0, plan: 0,    note: "Free 60/min; $7-50 plans for more" },
  marketaux:    { per: "req_over_100", unit: 0.0,   plan: 0,    note: "Free 100/day; $15/mo for 500/day" },
  fred:         { per: "req",      unit: 0,         plan: 0,    note: "Free unlimited" },
  tcmb:         { per: "req",      unit: 0,         plan: 0,    note: "Free unlimited (TR govt)" },
  coingecko:    { per: "req",      unit: 0,         plan: 0,    note: "Demo free; Pro from $129/mo" },
  openai_mini:  { per: "1M_tokens", unit: 0.60,     plan: 0,    note: "gpt-4o-mini blended" },
  openai_4o:    { per: "1M_tokens", unit: 10.0,     plan: 0,    note: "gpt-4o blended" },
  openrouter_free: { per: "req",   unit: 0,         plan: 0,    note: "v8.1 primary free pool (Llama 3.3 70B / DeepSeek / Qwen :free)" },
  ollama:       { per: "req",      unit: 0,         plan: 0,    note: "Local — $0, costs only electricity" },
  msedge_tts:   { per: "1k_chars", unit: 0,         plan: 0,    note: "v8.1 media pipeline 8-lang Neural TTS ($0 via msedge-tts)" },
  quark19_media: { per: "flat",    unit: 0,         plan: 0,    note: "v8.1 dedicated CPU render node (1080x1080 FFmpeg -threads 3)" },
  elevenlabs:   { per: "1k_chars", unit: 0.30,      plan: 5,    note: "Optional fallback (Starter: 30k chars included)" },
  heygen:       { per: "min",      unit: 0.50,      plan: 24,   note: "Creator plan" },
  deepgram:     { per: "min",      unit: 0.0043,    plan: 0,    note: "Nova-2 streaming" },
  mux:          { per: "stream_hr", unit: 0.015,    plan: 0,    note: "Live stream" },
  alchemy:      { per: "req",      unit: 0,         plan: 0,    note: "Free 300M units/mo" },
  supabase:     { per: "flat",     unit: 0,         plan: 0,    note: "Free: 500MB DB, 50k MAU" },
};

const lines = [];
let dailyCost = 0;
let monthlyFlatCost = 0;
const warnings = [];
const recs = [];

function fmt(n) { return n < 0.01 ? "0.00" : n.toFixed(2); }

// ─── Market data ──
if (has("EODHD_API_TOKEN")) {
  lines.push({ svc: "EODHD",         usage: `${profile.quotesPerDay} quote reqs/day`,     daily: 0, note: prices.eodhd.note });
  monthlyFlatCost += prices.eodhd.plan;
} else if (has("ALPHA_VANTAGE_API_KEY")) {
  const dailyReq = profile.quotesPerDay / 5; // batching
  if (dailyReq > 25) {
    warnings.push(`Alpha Vantage free tier is 25 req/day but profile needs ~${Math.round(dailyReq)}. Upgrade or cache aggressively.`);
    recs.push("Cache Alpha Vantage quotes in Supabase for 60s minimum; batch symbols by endpoint where possible.");
  }
  lines.push({ svc: "Alpha Vantage", usage: `${Math.round(dailyReq)} reqs/day (quotes)`, daily: 0, note: prices.alphavantage.note });
}
if (has("POLYGON_API_KEY")) {
  lines.push({ svc: "Polygon",       usage: "flat plan",                                   daily: 0, note: prices.polygon.note });
  monthlyFlatCost += prices.polygon.plan;
}
if (has("FINNHUB_API_KEY")) {
  lines.push({ svc: "Finnhub",       usage: "~earnings/insider",                           daily: 0, note: prices.finnhub.note });
}
if (has("MARKETAUX_API_KEY")) {
  lines.push({ svc: "MarketAux",     usage: `${profile.newsCallsPerDay} news reqs/day`,    daily: 0, note: prices.marketaux.note });
  if (profile.newsCallsPerDay > 100) {
    warnings.push(`MarketAux free tier is 100/day but profile needs ${profile.newsCallsPerDay}.`);
    recs.push("Raise news refresh interval from 5min to 15min, or upgrade MarketAux to $15/mo tier.");
  }
}
if (has("FRED_API_KEY"))      lines.push({ svc: "FRED",      usage: "unlimited free",                       daily: 0, note: prices.fred.note });
if (has("TCMB_EVDS_API_KEY")) lines.push({ svc: "TCMB EVDS", usage: "unlimited free",                       daily: 0, note: prices.tcmb.note });
if (has("COINGECKO_API_KEY") || true) lines.push({ svc: "CoinGecko", usage: "free demo tier",             daily: 0, note: prices.coingecko.note });

// ─── AI ──
const localFirst = env.NUR_PREFER_LOCAL_AI !== "false";
if (has("OLLAMA_BASE_URL") && localFirst) {
  const ollamaCalls = Math.round(profile.aiCallsPerDay * 0.85);
  const openaiCalls = profile.aiCallsPerDay - ollamaCalls;
  lines.push({ svc: "Ollama (local)", usage: `${ollamaCalls} AI calls/day`,                              daily: 0,                            note: prices.ollama.note });
  if (openaiCalls > 0 && has("OPENAI_API_KEY")) {
    const tokens = openaiCalls * profile.aiAvgTokens;
    const cost = (tokens / 1_000_000) * prices.openai_mini.unit;
    dailyCost += cost;
    lines.push({ svc: "OpenAI (overflow)", usage: `${openaiCalls} calls × ${profile.aiAvgTokens} tok`, daily: cost,                        note: prices.openai_mini.note });
  }
} else if (has("OPENAI_API_KEY")) {
  const tokens = profile.aiCallsPerDay * profile.aiAvgTokens;
  const cost = (tokens / 1_000_000) * prices.openai_mini.unit;
  dailyCost += cost;
  lines.push({ svc: "OpenAI (gpt-4o-mini)", usage: `${profile.aiCallsPerDay} calls × ${profile.aiAvgTokens} tok`, daily: cost, note: prices.openai_mini.note });
  recs.push("Enable OLLAMA_BASE_URL and NUR_PREFER_LOCAL_AI=true to cut OpenAI spend by ~85%.");
}
if (has("OPENROUTER_API_KEY")) {
  lines.push({ svc: "OpenRouter", usage: "pay-as-you-go (fallback)", daily: 0, note: "Keep free models (DeepSeek R1) as first fallback" });
}

// ─── TTS / Avatar ──
if (has("ELEVENLABS_API_KEY")) {
  const chars = profile.ttsCharsPerDay;
  // Starter: 30k/mo = 1000/day free; after that $0.30 per 1k
  const dailyFreeAllowance = 1000;
  const billable = Math.max(0, chars - dailyFreeAllowance);
  const cost = (billable / 1000) * prices.elevenlabs.unit;
  dailyCost += cost;
  monthlyFlatCost += prices.elevenlabs.plan;
  lines.push({ svc: "ElevenLabs", usage: `${chars} chars/day`, daily: cost, note: prices.elevenlabs.note });
}
if (has("HEYGEN_API_KEY") && profile.avatarMinutesPerDay > 0) {
  const cost = profile.avatarMinutesPerDay * prices.heygen.unit;
  dailyCost += cost;
  monthlyFlatCost += prices.heygen.plan;
  lines.push({ svc: "HeyGen", usage: `${profile.avatarMinutesPerDay} min/day`, daily: cost, note: prices.heygen.note });
}
if (has("DEEPGRAM_API_KEY")) {
  lines.push({ svc: "Deepgram", usage: "on-demand", daily: 0, note: prices.deepgram.note });
}

// ─── Broadcast ──
if (has("MUX_TOKEN_ID")) {
  const cost = 24 * prices.mux.unit;
  dailyCost += cost;
  lines.push({ svc: "Mux Stream", usage: "24h continuous", daily: cost, note: prices.mux.note });
}

// ─── Chain ──
if (has("ALCHEMY_API_KEY")) lines.push({ svc: "Alchemy", usage: "~1M units/day", daily: 0, note: prices.alchemy.note });

// ─── Supabase ──
if (has("NEXT_PUBLIC_SUPABASE_URL")) lines.push({ svc: "Supabase", usage: "flat free", daily: 0, note: prices.supabase.note });

// Standard caching recommendations
recs.push("Set NUR_QUOTE_REFRESH_SEC=30 (minimum) and NUR_HISTORY_CACHE_SEC=300. Already defaults in template.");
recs.push("Add `revalidate: 3600` to FRED/TCMB fetch() calls — these change at most daily.");
recs.push("Pre-render all 12 broadcast segments overnight (03:00 local) and loop pre-rendered MP4s via ffmpeg concat.");
recs.push("Run `node scripts/env-validate.mjs --live` weekly to catch key expiration before 24/7 fails silently.");

// ─── Output ──
if (process.argv.includes("--json")) {
  console.log(JSON.stringify({
    profile, lines,
    dailyUsageCost: dailyCost,
    monthlyFlatCost,
    monthlyTotal: dailyCost * 30 + monthlyFlatCost,
    warnings, recs,
  }, null, 2));
  process.exit(0);
}

const bold = (s) => `\x1b[1m${s}\x1b[0m`;
const yellow = (s) => `\x1b[33m${s}\x1b[0m`;
const green = (s) => `\x1b[32m${s}\x1b[0m`;

console.log(bold("\n═══ NUR Finance — 24/7 Cost Projection ═══\n"));
console.log("Profile assumptions (set NUR_PROFILE_* env vars to override):");
Object.entries(profile).forEach(([k, v]) => console.log(`  ${k.padEnd(22)} = ${v}`));

console.log(bold("\nPer-service breakdown:"));
console.log(`  ${"service".padEnd(22)} ${"usage".padEnd(32)} ${"$/day".padStart(8)}   note`);
console.log("  " + "-".repeat(100));
for (const r of lines) {
  console.log(`  ${r.svc.padEnd(22)} ${r.usage.padEnd(32)} ${fmt(r.daily).padStart(8)}   ${r.note}`);
}

console.log(bold("\nTotals:"));
console.log(`  Usage-based (daily):   $${fmt(dailyCost)}`);
console.log(`  Flat subscriptions:    $${fmt(monthlyFlatCost)} / month`);
console.log(`  Projected monthly:     ${green("$" + fmt(dailyCost * 30 + monthlyFlatCost))}`);
console.log(`  Projected annual:      ${green("$" + fmt((dailyCost * 30 + monthlyFlatCost) * 12))}`);

if (warnings.length) {
  console.log(bold("\n⚠ Warnings:"));
  warnings.forEach((w) => console.log(`  ${yellow("•")} ${w}`));
}

console.log(bold("\n✓ Optimization recommendations:"));
recs.forEach((r) => console.log(`  ${green("•")} ${r}`));
console.log("");
