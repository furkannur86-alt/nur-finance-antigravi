/**
 * MarketAux news + sentiment client.
 * Free tier: 100 requests/day — cache ≥15 min for 24/7 operation.
 *
 * Returns [] when the key is missing or the API errors — never throws.
 */

const BASE = "https://api.marketaux.com/v1";

function key(): string {
  return process.env.MARKETAUX_API_KEY || "";
}

export interface MarketAuxArticle {
  uuid: string;
  title: string;
  description: string;
  snippet: string;
  url: string;
  imageUrl: string | null;
  publishedAt: string;
  source: string;
  symbols: string[];           // top mentioned tickers
  sentimentScore: number | null; // -1..1 or null
  sentimentLabel: string | null; // "positive" | "neutral" | "negative" | null
}

interface RawEntity {
  symbol?: string;
  name?: string;
  sentiment_score?: number;
  highlights?: Array<{ sentiment?: string }>;
}

interface RawArticle {
  uuid?: string;
  title?: string;
  description?: string;
  snippet?: string;
  url?: string;
  image_url?: string;
  published_at?: string;
  source?: string;
  entities?: RawEntity[];
}

async function call<T>(path: string, params: Record<string, string>, revalidateSec = 900): Promise<T | null> {
  const k = key();
  if (!k) return null;
  const qs = new URLSearchParams({ ...params, api_token: k }).toString();
  try {
    const r = await fetch(`${BASE}${path}?${qs}`, { next: { revalidate: revalidateSec } });
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch {
    return null;
  }
}

function normalise(raw: RawArticle): MarketAuxArticle {
  const entities = raw.entities ?? [];
  const sentimentScores = entities
    .map((e) => (typeof e.sentiment_score === "number" ? e.sentiment_score : null))
    .filter((v): v is number => v !== null);
  const avgSentiment =
    sentimentScores.length > 0
      ? sentimentScores.reduce((a, b) => a + b, 0) / sentimentScores.length
      : null;
  const label =
    avgSentiment === null
      ? null
      : avgSentiment > 0.15
      ? "positive"
      : avgSentiment < -0.15
      ? "negative"
      : "neutral";
  return {
    uuid: raw.uuid ?? "",
    title: raw.title ?? "",
    description: raw.description ?? "",
    snippet: raw.snippet ?? "",
    url: raw.url ?? "",
    imageUrl: raw.image_url ?? null,
    publishedAt: raw.published_at ?? "",
    source: raw.source ?? "",
    symbols: entities.map((e) => e.symbol).filter((s): s is string => !!s),
    sentimentScore: avgSentiment,
    sentimentLabel: label,
  };
}

export interface NewsQuery {
  symbols?: string[];
  countries?: string[];
  languages?: string[];
  limit?: number; // 1-50
  must_have_entities?: boolean;
}

export async function fetchNews(q: NewsQuery = {}): Promise<MarketAuxArticle[]> {
  const params: Record<string, string> = {
    limit: String(Math.min(q.limit ?? 20, 50)),
  };
  if (q.symbols?.length) params.symbols = q.symbols.join(",");
  if (q.countries?.length) params.countries = q.countries.join(",");
  if (q.languages?.length) params.language = q.languages.join(",");
  if (q.must_have_entities) params.must_have_entities = "true";

  const d = await call<{ data?: RawArticle[] }>("/news/all", params, 900);
  return (d?.data ?? []).map(normalise);
}

export async function fetchByTicker(symbol: string, limit = 20): Promise<MarketAuxArticle[]> {
  return fetchNews({ symbols: [symbol], limit, must_have_entities: true });
}
