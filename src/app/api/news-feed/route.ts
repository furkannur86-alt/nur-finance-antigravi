import { NextRequest, NextResponse } from "next/server";
import { fetchNews, type MarketAuxArticle } from "@/lib/market/marketaux";

interface NewsArticle {
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  urlToImage: string | null;
  sentimentScore?: number | null;
  sentimentLabel?: string | null;
  symbols?: string[];
}

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get("q") || "stock market finance";
  const category = req.nextUrl.searchParams.get("category") || "";
  const limit = Math.min(parseInt(req.nextUrl.searchParams.get("limit") || "20"), 50);
  const symbols = (req.nextUrl.searchParams.get("symbols") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  // ── Preferred: MarketAux (free tier, 100/day, has sentiment) ───────────────
  if (process.env.MARKETAUX_API_KEY) {
    const articles = await fetchNews({
      symbols: symbols.length ? symbols : undefined,
      limit,
      must_have_entities: symbols.length > 0,
    });
    return NextResponse.json({
      articles: articles.map(toArticle),
      total: articles.length,
      source: "marketaux",
    });
  }

  // ── Fallback: NewsAPI.org ──────────────────────────────────────────────────
  const newsApiKey = process.env.NEWSAPI_API_KEY;
  if (newsApiKey) {
    try {
      const url = category
        ? `https://newsapi.org/v2/top-headlines?category=${category}&language=en&pageSize=${limit}&apiKey=${newsApiKey}`
        : `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&sortBy=publishedAt&pageSize=${limit}&apiKey=${newsApiKey}`;
      const res = await fetch(url, { next: { revalidate: 300 } });
      if (res.ok) {
        const data = await res.json();
        const articles: NewsArticle[] = (data.articles || [])
          .filter((a: Record<string, unknown>) => a.title && a.title !== "[Removed]")
          .map((a: Record<string, unknown>) => ({
            title: (a.title as string) || "",
            description: (a.description as string) || "",
            url: (a.url as string) || "",
            source: ((a.source as Record<string, unknown>)?.name as string) || "",
            publishedAt: (a.publishedAt as string) || "",
            urlToImage: (a.urlToImage as string) || null,
          }));
        return NextResponse.json({
          articles,
          total: data.totalResults || articles.length,
          source: "newsapi",
        });
      }
    } catch {
      // fall through to empty response
    }
  }

  // ── No source configured — degrade gracefully, don't 500 ──────────────────
  return NextResponse.json(
    {
      articles: [],
      total: 0,
      source: "none",
      message: "No news provider configured. Set MARKETAUX_API_KEY or NEWSAPI_API_KEY in .env.local.",
    },
    { status: 200 }
  );
}

function toArticle(a: MarketAuxArticle): NewsArticle {
  return {
    title: a.title,
    description: a.description || a.snippet,
    url: a.url,
    source: a.source,
    publishedAt: a.publishedAt,
    urlToImage: a.imageUrl,
    sentimentScore: a.sentimentScore,
    sentimentLabel: a.sentimentLabel,
    symbols: a.symbols,
  };
}
