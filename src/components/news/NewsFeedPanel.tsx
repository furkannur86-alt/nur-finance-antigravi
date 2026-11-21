"use client";

import { useState, useEffect, useMemo } from "react";
import { useIDEStore } from "@/stores/useIDEStore";

interface NewsArticle {
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  urlToImage: string | null;
}

const LOCALIZED_QUERIES: Record<string, Array<{ id: string; label: string; q: string }>> = {
  de: [
    { id: "markets", label: "Märkte", q: "DAX Aktien Börse EZB Wirtschaft" },
    { id: "crypto", label: "Krypto", q: "Bitcoin Krypto Ethereum Finanzen" },
    { id: "forex", label: "Devisen", q: "Euro Dollar Devisen Währung EZB" },
    { id: "commodities", label: "Rohstoffe", q: "Gold Öl Rohstoffe Energie Gas" },
    { id: "economy", label: "Wirtschaft", q: "Wirtschaft Inflation Zinsen Deutschland EZB" },
    { id: "tech", label: "Tech", q: "Technologie KI Halbleiter Software" },
  ],
  tr: [
    { id: "markets", label: "Piyasalar", q: "BIST Borsa İstanbul hisse piyasa" },
    { id: "crypto", label: "Kripto", q: "Bitcoin kripto para ethereum borsa" },
    { id: "forex", label: "Döviz", q: "Dolar Euro döviz kuru altın TCMB" },
    { id: "commodities", label: "Emtia", q: "Altın petrol brent emtia enerji" },
    { id: "economy", label: "Ekonomi", q: "TCMB enflasyon faiz ekonomi Türkiye" },
    { id: "tech", label: "Teknoloji", q: "Teknoloji yapay zeka yazılım çip" },
  ],
  es: [
    { id: "markets", label: "Mercados", q: "IBEX 35 bolsa mercados acciones" },
    { id: "crypto", label: "Cripto", q: "Bitcoin criptomonedas ethereum finanzas" },
    { id: "forex", label: "Divisas", q: "Euro dólar divisas tipo de cambio" },
    { id: "commodities", label: "Materias Primas", q: "Oro petróleo materias primas energía" },
    { id: "economy", label: "Economía", q: "Economía inflación tipos de interés PIB" },
    { id: "tech", label: "Tecnología", q: "Tecnología inteligencia artificial semiconductores" },
  ],
  en: [
    { id: "markets", label: "Markets", q: "stock market S&P nasdaq" },
    { id: "crypto", label: "Crypto", q: "bitcoin ethereum crypto" },
    { id: "forex", label: "Forex", q: "forex currency exchange rates" },
    { id: "commodities", label: "Commodities", q: "gold oil commodities" },
    { id: "economy", label: "Economy", q: "economy GDP inflation interest rates" },
    { id: "tech", label: "Tech", q: "technology AI semiconductor" },
  ],
};

function timeAgo(dateStr: string, locale = "en"): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = Math.floor((now - then) / 1000);
  const loc = locale.slice(0, 2);

  if (loc === "de") {
    if (diff < 60) return "gerade eben";
    if (diff < 3600) return `vor ${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `vor ${Math.floor(diff / 3600)}h`;
    return `vor ${Math.floor(diff / 86400)}T`;
  }
  if (loc === "tr") {
    if (diff < 60) return "az önce";
    if (diff < 3600) return `${Math.floor(diff / 60)}dk önce`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}sa önce`;
    return `${Math.floor(diff / 86400)}g önce`;
  }
  if (loc === "es") {
    if (diff < 60) return "hace un momento";
    if (diff < 3600) return `hace ${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `hace ${Math.floor(diff / 3600)}h`;
    return `hace ${Math.floor(diff / 86400)}d`;
  }

  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function NewsFeedPanel() {
  const currentLocale = useIDEStore((s) => s.locale);
  const queries = useMemo(() => {
    const loc = currentLocale.slice(0, 2);
    return LOCALIZED_QUERIES[loc] || LOCALIZED_QUERIES.en;
  }, [currentLocale]);

  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeQuery, setActiveQuery] = useState("markets");
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      const query = queries.find((q) => q.id === activeQuery) || queries[0];
      try {
        const langParam = encodeURIComponent(currentLocale.slice(0, 2));
        const res = await fetch(`/api/news-feed?q=${encodeURIComponent(query.q)}&lang=${langParam}&limit=30`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        let nextArticles: NewsArticle[] = Array.isArray(data.articles) ? data.articles : [];
        if (nextArticles.length === 0) {
          const rssRes = await fetch(`/api/news/rss?q=${encodeURIComponent(query.q)}&lang=${langParam}`);
          if (rssRes.ok) {
            const rssData = await rssRes.json();
            if (Array.isArray(rssData.articles) && rssData.articles.length > 0) {
              nextArticles = rssData.articles;
            }
          }
        }
        if (!cancelled) setArticles(nextArticles);
      } catch (e) {
        try {
          const rssRes = await fetch(`/api/news/rss?q=${encodeURIComponent(query.q)}`);
          if (rssRes.ok) {
            const rssData = await rssRes.json();
            if (Array.isArray(rssData.articles) && rssData.articles.length > 0) {
              if (!cancelled) setArticles(rssData.articles);
              return;
            }
          }
        } catch {
          // ignore RSS fallback failure and surface original error
        }
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to fetch");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    const interval = setInterval(load, 5 * 60 * 1000);
    return () => { cancelled = true; clearInterval(interval); };
  }, [activeQuery, refreshKey, currentLocale, queries]);

  const getPanelTitle = () => {
    const loc = currentLocale.slice(0, 2);
    if (loc === "de") return "Live-Nachrichten-Feed";
    if (loc === "tr") return "Canlı Haber Akışı";
    if (loc === "es") return "Canal de Noticias en Vivo";
    return "Live News Feed";
  };

  return (
    <div className="flex flex-col h-full" style={{ background: "var(--ag-bg)" }}>
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: "var(--ag-border)" }}>
        <div className="flex items-center gap-2">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--ag-accent)" strokeWidth="2">
            <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
            <path d="M18 14h-8M15 18h-5M10 6h8v4h-8V6Z" />
          </svg>
          <span className="text-sm font-semibold" style={{ color: "var(--ag-text)" }}>{getPanelTitle()}</span>
          <span className="text-[9px] px-1.5 py-0.5 rounded animate-pulse" style={{ background: "rgba(0,212,170,0.15)", color: "var(--ag-accent)" }}>
            LIVE
          </span>
        </div>

        <div className="flex items-center gap-1 ml-2">
          {queries.map((q) => (
            <button
              key={q.id}
              onClick={() => setActiveQuery(q.id)}
              className="px-2.5 py-1 text-[10px] rounded transition-colors"
              style={{
                background: activeQuery === q.id ? "rgba(0,212,170,0.15)" : "transparent",
                color: activeQuery === q.id ? "var(--ag-accent)" : "var(--ag-muted)",
              }}
            >
              {q.label}
            </button>
          ))}
        </div>

        <div className="flex-1" />
        <button onClick={() => setRefreshKey((k) => k + 1)} disabled={loading}
          className="px-2.5 py-1 text-[10px] rounded"
          style={{ background: "rgba(0,212,170,0.15)", color: "var(--ag-accent)" }}>
          {loading ? "..." : "Refresh"}
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 min-h-0">
        {/* Article list */}
        <div className="flex-1 overflow-y-auto border-r" style={{ borderColor: "var(--ag-border)" }}>
          {error && (
            <div className="text-xs p-3 m-2 rounded border" style={{ borderColor: "var(--ag-error)", color: "var(--ag-error)" }}>
              {error}
            </div>
          )}

          {loading && articles.length === 0 && (
            <div className="flex items-center justify-center py-20">
              <div className="text-xs animate-pulse" style={{ color: "var(--ag-muted)" }}>Loading news...</div>
            </div>
          )}

          {articles.map((article, i) => (
            <button
              key={`${article.url}-${i}`}
              onClick={() => setSelectedArticle(article)}
              className="w-full text-left px-4 py-3 border-b transition-colors hover:bg-white/[0.02]"
              style={{
                borderColor: "rgba(255,255,255,0.03)",
                background: selectedArticle?.url === article.url ? "rgba(0,212,170,0.05)" : "transparent",
              }}
            >
              <div className="flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-medium line-clamp-2 mb-1" style={{ color: "var(--ag-text)" }}>
                    {article.title}
                  </h3>
                  <div className="flex items-center gap-2 text-[10px]" style={{ color: "var(--ag-muted)" }}>
                    <span className="font-medium" style={{ color: "var(--ag-accent)" }}>{article.source}</span>
                    <span>{timeAgo(article.publishedAt, currentLocale)}</span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Article detail */}
        <div className="w-[380px] overflow-y-auto p-4 hidden md:block">
          {selectedArticle ? (
            <div>
              <h2 className="text-sm font-bold mb-2" style={{ color: "var(--ag-text)" }}>
                {selectedArticle.title}
              </h2>
              <div className="flex items-center gap-2 text-[10px] mb-3" style={{ color: "var(--ag-muted)" }}>
                <span className="px-1.5 py-0.5 rounded" style={{ background: "rgba(0,212,170,0.15)", color: "var(--ag-accent)" }}>
                  {selectedArticle.source}
                </span>
                <span>{new Date(selectedArticle.publishedAt).toLocaleString()}</span>
              </div>
              <p className="text-xs leading-relaxed mb-3" style={{ color: "var(--ag-text)" }}>
                {selectedArticle.description}
              </p>
              <a
                href={selectedArticle.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] px-3 py-1.5 rounded"
                style={{ background: "var(--ag-accent)", color: "var(--ag-bg)" }}
              >
                Read Full Article
                <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M6 3h7v7M13 3L6 10" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
              </a>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-2">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--ag-border)" strokeWidth="1.5">
                <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
              </svg>
              <span className="text-[10px]" style={{ color: "var(--ag-muted)" }}>Select an article to read</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
