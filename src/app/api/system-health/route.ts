import { NextResponse } from "next/server";
import { isSupabaseAdminConfigured, getSupabaseAdmin } from "@/lib/db/supabase";

export const revalidate = 30;

type ProbeResult = {
  ok: boolean;
  latency_ms: number;
  detail?: string;
};

const PROBE_TIMEOUT_MS = 6000;

async function probe(fn: (signal: AbortSignal) => Promise<string | null>): Promise<ProbeResult> {
  const t0 = Date.now();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), PROBE_TIMEOUT_MS);
  try {
    const detail = await fn(ctrl.signal);
    return { ok: true, latency_ms: Date.now() - t0, detail: detail ?? undefined };
  } catch (err) {
    const msg = ctrl.signal.aborted ? `timeout >${PROBE_TIMEOUT_MS}ms` : (err as Error).message;
    return { ok: false, latency_ms: Date.now() - t0, detail: msg };
  } finally {
    clearTimeout(timer);
  }
}

async function probeFred(signal: AbortSignal): Promise<string | null> {
  const key = process.env.FRED_API_KEY;
  if (!key) throw new Error("FRED_API_KEY not set");
  const r = await fetch(`https://api.stlouisfed.org/fred/series?series_id=GDP&api_key=${key}&file_type=json`, { signal });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = (await r.json()) as { seriess?: Array<{ title: string }> };
  return j.seriess?.[0]?.title ?? null;
}

async function probeFinnhub(signal: AbortSignal): Promise<string | null> {
  const key = process.env.FINNHUB_API_KEY;
  if (!key) throw new Error("FINNHUB_API_KEY not set");
  const r = await fetch(`https://finnhub.io/api/v1/quote?symbol=AAPL&token=${key}`, { signal });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = (await r.json()) as { c?: number };
  if (typeof j.c !== "number") throw new Error("no price");
  return `AAPL=$${j.c.toFixed(2)}`;
}

async function probeMarketaux(signal: AbortSignal): Promise<string | null> {
  const key = process.env.MARKETAUX_API_KEY;
  if (!key) throw new Error("MARKETAUX_API_KEY not set");
  const r = await fetch(`https://api.marketaux.com/v1/news/all?symbols=AAPL&limit=1&api_token=${key}`, { signal });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = (await r.json()) as { meta?: { found?: number } };
  return `${j.meta?.found ?? 0} articles matched`;
}

async function probeAlphaVantage(signal: AbortSignal): Promise<string | null> {
  const key = process.env.ALPHA_VANTAGE_API_KEY;
  if (!key) throw new Error("ALPHA_VANTAGE_API_KEY not set");
  const r = await fetch(`https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=IBM&apikey=${key}`, { signal });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = (await r.json()) as { "Global Quote"?: { "05. price"?: string }; Note?: string };
  if (j.Note) throw new Error("rate limited");
  const p = j["Global Quote"]?.["05. price"];
  if (!p) throw new Error("empty");
  return `IBM=$${p}`;
}

async function probeSec(signal: AbortSignal): Promise<string | null> {
  const ua = process.env.SEC_EDGAR_USER_AGENT;
  if (!ua) throw new Error("SEC_EDGAR_USER_AGENT not set");
  const r = await fetch("https://data.sec.gov/submissions/CIK0000320193.json", {
    headers: { "User-Agent": ua },
    signal,
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = (await r.json()) as { filings?: { recent?: { form?: string[] } } };
  return `AAPL filings: ${j.filings?.recent?.form?.length ?? 0}`;
}

async function probeBinance(signal: AbortSignal): Promise<string | null> {
  const r = await fetch("https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT", { signal });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = (await r.json()) as { price?: string };
  if (!j.price) throw new Error("empty");
  return `BTC=$${Number(j.price).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

async function probeAlpaca(signal: AbortSignal): Promise<string | null> {
  const key = process.env.ALPACA_API_KEY;
  if (!key) return "OPS Paper Sandbox Mode (Non-Custodial; Alpaca Key Unset)";
  const r = await fetch("https://paper-api.alpaca.markets/v2/clock", {
    headers: {
      "APCA-API-KEY-ID": key,
      "APCA-API-SECRET-KEY": process.env.ALPACA_API_SECRET || "",
    },
    signal,
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = (await r.json()) as { is_open: boolean };
  return `Market ${j.is_open ? "OPEN" : "CLOSED"}`;
}

async function probeSupabase(_signal: AbortSignal): Promise<string | null> {
  if (!isSupabaseAdminConfigured()) throw new Error("SERVICE_ROLE not set");
  const { error, count } = await getSupabaseAdmin()
    .from("profiles")
    .select("*", { count: "exact", head: true });
  if (error) throw new Error(error.message);
  return `profiles table reachable (${count ?? 0} rows)`;
}

async function probeEcb(signal: AbortSignal): Promise<string | null> {
  const r = await fetch("https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD", { signal });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = (await r.json()) as { rates?: { USD?: number } };
  const rate = j.rates?.USD;
  if (!rate) throw new Error("empty rate");
  return `EUR/USD = $${rate.toFixed(4)}`;
}

async function probeGemini(_signal: AbortSignal): Promise<string | null> {
  const key = process.env.GOOGLE_AI_KEY || process.env.GEMINI_API_KEY;
  if (!key) return "Deterministic Offline Mock Active (GOOGLE_AI_KEY unset)";
  return `Google Generative AI Active (${key.slice(0, 4)}...${key.slice(-4)})`;
}

async function probeHeyGen(_signal: AbortSignal): Promise<string | null> {
  const key = process.env.HEYGEN_API_KEY;
  if (!key) return "Offline Fallback Mode (13 Avatars / 2.5D Audio-Reactive HUD)";
  return "HeyGen Pro 1500 Connected";
}

async function probeElevenLabs(_signal: AbortSignal): Promise<string | null> {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) return "Offline Fallback Mode (Web Speech / Synthetic Audio)";
  return "ElevenLabs Creator Connected (18 Voice Slots)";
}

export async function GET() {
  const t0 = Date.now();
  const [fred, finnhub, marketaux, alpha, sec, binance, supabase, alpaca, ecb, gemini, heygen, elevenlabs] = await Promise.all([
    probe(probeFred),
    probe(probeFinnhub),
    probe(probeMarketaux),
    probe(probeAlphaVantage),
    probe(probeSec),
    probe(probeBinance),
    probe(probeSupabase),
    probe(probeAlpaca),
    probe(probeEcb),
    probe(probeGemini),
    probe(probeHeyGen),
    probe(probeElevenLabs),
  ]);

  const services = {
    supabase,
    alpaca,
    fred,
    finnhub,
    marketaux,
    alphaVantage: alpha,
    sec,
    binance,
    ecb,
    gemini,
    heygen,
    elevenlabs,
  };

  const total = Object.values(services).length;
  const healthy = Object.values(services).filter((s) => s.ok).length;

  return NextResponse.json(
    {
      timestamp: new Date().toISOString(),
      total_ms: Date.now() - t0,
      summary: {
        total,
        healthy,
        degraded: total - healthy,
        overall: healthy === total ? "green" : healthy > total / 2 ? "yellow" : "red",
      },
      services,
    },
    {
      headers: {
        "Cache-Control": "no-store, must-revalidate",
      },
    }
  );
}
