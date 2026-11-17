"use client";

import React, { useState, useMemo, useCallback } from "react";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface SocialSentimentPanelProps {
  className?: string;
}

type Platform = "all" | "reddit" | "twitter" | "stocktwits";
type TimeRange = "1H" | "4H" | "1D" | "1W";

interface TickerSentiment {
  symbol: string;
  mentions: number;
  mentionsDelta: number;
  bullish: number;
  bearish: number;
  neutral: number;
  score: number;
  trending: boolean;
  platforms: { reddit: number; twitter: number; stocktwits: number };
}

interface WordCloudItem {
  word: string;
  count: number;
  sentiment: "bullish" | "bearish" | "neutral";
}

interface TrendPoint {
  time: string;
  mentions: number;
  sentiment: number;
}

// ─── Mock Data ──────────────────────────────────────────────────────────────

const MOCK_TICKERS: TickerSentiment[] = [
  { symbol: "NVDA", mentions: 12847, mentionsDelta: 34.2, bullish: 68, bearish: 18, neutral: 14, score: 0.72, trending: true, platforms: { reddit: 5200, twitter: 4800, stocktwits: 2847 } },
  { symbol: "TSLA", mentions: 9823, mentionsDelta: -8.1, bullish: 42, bearish: 44, neutral: 14, score: -0.02, trending: true, platforms: { reddit: 4100, twitter: 3200, stocktwits: 2523 } },
  { symbol: "AAPL", mentions: 7651, mentionsDelta: 12.5, bullish: 58, bearish: 22, neutral: 20, score: 0.45, trending: false, platforms: { reddit: 2800, twitter: 2900, stocktwits: 1951 } },
  { symbol: "PLTR", mentions: 6234, mentionsDelta: 67.8, bullish: 74, bearish: 12, neutral: 14, score: 0.81, trending: true, platforms: { reddit: 3800, twitter: 1200, stocktwits: 1234 } },
  { symbol: "AMD", mentions: 5102, mentionsDelta: 21.3, bullish: 61, bearish: 24, neutral: 15, score: 0.48, trending: false, platforms: { reddit: 2100, twitter: 1800, stocktwits: 1202 } },
  { symbol: "GME", mentions: 4891, mentionsDelta: -15.4, bullish: 71, bearish: 20, neutral: 9, score: 0.62, trending: false, platforms: { reddit: 3200, twitter: 800, stocktwits: 891 } },
  { symbol: "SMCI", mentions: 4312, mentionsDelta: 89.2, bullish: 55, bearish: 30, neutral: 15, score: 0.33, trending: true, platforms: { reddit: 1800, twitter: 1500, stocktwits: 1012 } },
  { symbol: "MSFT", mentions: 3987, mentionsDelta: 5.1, bullish: 62, bearish: 18, neutral: 20, score: 0.55, trending: false, platforms: { reddit: 1400, twitter: 1600, stocktwits: 987 } },
  { symbol: "META", mentions: 3654, mentionsDelta: 18.7, bullish: 59, bearish: 25, neutral: 16, score: 0.42, trending: false, platforms: { reddit: 1300, twitter: 1400, stocktwits: 954 } },
  { symbol: "AMZN", mentions: 3201, mentionsDelta: 9.4, bullish: 64, bearish: 20, neutral: 16, score: 0.56, trending: false, platforms: { reddit: 1100, twitter: 1200, stocktwits: 901 } },
];

const MOCK_WORD_CLOUD: WordCloudItem[] = [
  { word: "moon", count: 2841, sentiment: "bullish" },
  { word: "calls", count: 2312, sentiment: "bullish" },
  { word: "earnings", count: 2105, sentiment: "neutral" },
  { word: "squeeze", count: 1987, sentiment: "bullish" },
  { word: "buy", count: 1876, sentiment: "bullish" },
  { word: "dip", count: 1654, sentiment: "bullish" },
  { word: "overvalued", count: 1543, sentiment: "bearish" },
  { word: "crash", count: 1321, sentiment: "bearish" },
  { word: "puts", count: 1298, sentiment: "bearish" },
  { word: "AI", count: 1245, sentiment: "bullish" },
  { word: "hold", count: 1198, sentiment: "neutral" },
  { word: "breakout", count: 1087, sentiment: "bullish" },
  { word: "sell", count: 987, sentiment: "bearish" },
  { word: "bubble", count: 876, sentiment: "bearish" },
  { word: "YOLO", count: 834, sentiment: "bullish" },
  { word: "dividend", count: 765, sentiment: "neutral" },
  { word: "support", count: 721, sentiment: "bullish" },
  { word: "resistance", count: 698, sentiment: "neutral" },
  { word: "rally", count: 654, sentiment: "bullish" },
  { word: "bagholding", count: 543, sentiment: "bearish" },
];

const MOCK_TREND: TrendPoint[] = Array.from({ length: 24 }, (_, i) => ({
  time: `${String(i).padStart(2, "0")}:00`,
  mentions: Math.floor(800 + Math.random() * 1200 + (i > 9 && i < 16 ? 600 : 0)),
  sentiment: 0.3 + Math.random() * 0.4 + (i > 14 ? 0.1 : 0),
}));

// ─── Helpers ────────────────────────────────────────────────────────────────

function sentimentColor(score: number): string {
  if (score > 0.5) return "#22c55e";
  if (score > 0.2) return "#86efac";
  if (score > -0.2) return "#94a3b8";
  if (score > -0.5) return "#fca5a5";
  return "#ef4444";
}

function wordSentimentColor(s: "bullish" | "bearish" | "neutral"): string {
  if (s === "bullish") return "#22c55e";
  if (s === "bearish") return "#ef4444";
  return "#64748b";
}

function formatNum(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return String(n);
}

// ─── Component ──────────────────────────────────────────────────────────────

export default function SocialSentimentPanel({ className }: SocialSentimentPanelProps) {
  const [platform, setPlatform] = useState<Platform>("all");
  const [timeRange, setTimeRange] = useState<TimeRange>("1D");
  const [selectedTicker, setSelectedTicker] = useState<string | null>("NVDA");

  const filteredTickers = useMemo(() => {
    if (platform === "all") return MOCK_TICKERS;
    return [...MOCK_TICKERS].sort((a, b) => b.platforms[platform] - a.platforms[platform]);
  }, [platform]);

  const trendingTickers = useMemo(() => MOCK_TICKERS.filter((t) => t.trending), []);

  const selected = useMemo(
    () => MOCK_TICKERS.find((t) => t.symbol === selectedTicker) ?? MOCK_TICKERS[0],
    [selectedTicker],
  );

  const totalMentions = useMemo(() => MOCK_TICKERS.reduce((s, t) => s + t.mentions, 0), []);
  const avgSentiment = useMemo(
    () => MOCK_TICKERS.reduce((s, t) => s + t.score, 0) / MOCK_TICKERS.length,
    [],
  );

  const maxMentions = useMemo(() => Math.max(...MOCK_TREND.map((p) => p.mentions)), []);

  const handleTickerSelect = useCallback((sym: string) => setSelectedTicker(sym), []);

  // ── Gauge SVG ──
  const gaugeAngle = selected.score * 90;
  const bullBearRatio = selected.bullish / Math.max(selected.bearish, 1);

  return (
    <div className={className} style={{ height: "100%", display: "flex", flexDirection: "column", background: "#0a0c10", color: "#e2e8f0", fontSize: 12, overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "10px 14px 6px", borderBottom: "1px solid #1e293b", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#f8fafc" }}>Social Sentiment</span>
          <span style={{ fontSize: 10, color: "#64748b" }}>MOCK DATA</span>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {(["all", "reddit", "twitter", "stocktwits"] as Platform[]).map((p) => (
            <button
              key={p}
              onClick={() => setPlatform(p)}
              style={{
                padding: "2px 8px", borderRadius: 4, fontSize: 10, fontWeight: 600, border: "none", cursor: "pointer",
                background: platform === p ? "#1e40af" : "#1e293b",
                color: platform === p ? "#fff" : "#94a3b8",
              }}
            >
              {p === "all" ? "ALL" : p === "reddit" ? "Reddit" : p === "twitter" ? "X/Twitter" : "StockTwits"}
            </button>
          ))}
        </div>
      </div>

      {/* Time Range */}
      <div style={{ padding: "4px 14px", display: "flex", gap: 4, flexShrink: 0 }}>
        {(["1H", "4H", "1D", "1W"] as TimeRange[]).map((t) => (
          <button
            key={t}
            onClick={() => setTimeRange(t)}
            style={{
              padding: "1px 6px", borderRadius: 3, fontSize: 10, fontWeight: 600, border: "none", cursor: "pointer",
              background: timeRange === t ? "#334155" : "transparent",
              color: timeRange === t ? "#f8fafc" : "#64748b",
            }}
          >
            {t}
          </button>
        ))}
        <div style={{ marginLeft: "auto", fontSize: 10, color: "#64748b" }}>
          Total: <span style={{ color: "#38bdf8" }}>{formatNum(totalMentions)}</span> mentions | Avg Sentiment: <span style={{ color: sentimentColor(avgSentiment) }}>{avgSentiment.toFixed(2)}</span>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 1, background: "#1e293b", overflow: "hidden", minHeight: 0 }}>
        {/* Trending Tickers */}
        <div style={{ background: "#0a0c10", padding: 10, overflow: "auto" }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#f59e0b", marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>Trending Tickers</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 8 }}>
            {trendingTickers.map((t) => (
              <button
                key={t.symbol}
                onClick={() => handleTickerSelect(t.symbol)}
                style={{
                  padding: "3px 8px", borderRadius: 4, fontSize: 11, fontWeight: 700, border: "1px solid #334155", cursor: "pointer",
                  background: selectedTicker === t.symbol ? "#1e3a5f" : "#0f172a",
                  color: sentimentColor(t.score),
                }}
              >
                ${t.symbol} <span style={{ fontSize: 9, color: t.mentionsDelta > 0 ? "#22c55e" : "#ef4444" }}>{t.mentionsDelta > 0 ? "+" : ""}{t.mentionsDelta.toFixed(0)}%</span>
              </button>
            ))}
          </div>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>All Tickers</div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10 }}>
            <thead>
              <tr style={{ color: "#64748b", borderBottom: "1px solid #1e293b" }}>
                <th style={{ textAlign: "left", padding: "2px 4px" }}>Ticker</th>
                <th style={{ textAlign: "right", padding: "2px 4px" }}>Mentions</th>
                <th style={{ textAlign: "right", padding: "2px 4px" }}>Chg%</th>
                <th style={{ textAlign: "right", padding: "2px 4px" }}>Score</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickers.map((t) => (
                <tr
                  key={t.symbol}
                  onClick={() => handleTickerSelect(t.symbol)}
                  style={{ cursor: "pointer", borderBottom: "1px solid #0f172a", background: selectedTicker === t.symbol ? "#1e293b" : "transparent" }}
                >
                  <td style={{ padding: "3px 4px", fontWeight: 700, color: "#f8fafc" }}>${t.symbol}</td>
                  <td style={{ textAlign: "right", padding: "3px 4px", color: "#94a3b8" }}>{formatNum(t.mentions)}</td>
                  <td style={{ textAlign: "right", padding: "3px 4px", color: t.mentionsDelta > 0 ? "#22c55e" : "#ef4444" }}>
                    {t.mentionsDelta > 0 ? "+" : ""}{t.mentionsDelta.toFixed(1)}%
                  </td>
                  <td style={{ textAlign: "right", padding: "3px 4px", color: sentimentColor(t.score) }}>{t.score.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Sentiment Gauge + Detail */}
        <div style={{ background: "#0a0c10", padding: 10, display: "flex", flexDirection: "column", gap: 8, overflow: "auto" }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#38bdf8", textTransform: "uppercase", letterSpacing: 1 }}>
            {selected.symbol} Sentiment
          </div>
          {/* Gauge */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <svg width={100} height={60} viewBox="0 0 100 60">
              <path d="M 10 55 A 40 40 0 0 1 90 55" fill="none" stroke="#1e293b" strokeWidth={6} strokeLinecap="round" />
              <path d="M 10 55 A 40 40 0 0 1 90 55" fill="none" stroke="url(#gaugeGrad)" strokeWidth={6} strokeLinecap="round" strokeDasharray={`${(selected.bullish / 100) * 126} 126`} />
              <line
                x1="50" y1="55"
                x2={50 + 30 * Math.cos(((gaugeAngle - 180) * Math.PI) / 180)}
                y2={55 + 30 * Math.sin(((gaugeAngle - 180) * Math.PI) / 180)}
                stroke="#f8fafc" strokeWidth={2} strokeLinecap="round"
              />
              <circle cx="50" cy="55" r="3" fill="#f8fafc" />
              <defs>
                <linearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#22c55e" />
                </linearGradient>
              </defs>
              <text x="10" y="58" fontSize="7" fill="#ef4444">Bear</text>
              <text x="76" y="58" fontSize="7" fill="#22c55e">Bull</text>
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: sentimentColor(selected.score) }}>{selected.score.toFixed(2)}</div>
              <div style={{ fontSize: 9, color: "#64748b" }}>Bull/Bear: <span style={{ color: "#f8fafc" }}>{bullBearRatio.toFixed(2)}x</span></div>
            </div>
          </div>
          {/* Bars */}
          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {[
              { label: "Bullish", pct: selected.bullish, color: "#22c55e" },
              { label: "Bearish", pct: selected.bearish, color: "#ef4444" },
              { label: "Neutral", pct: selected.neutral, color: "#64748b" },
            ].map((b) => (
              <div key={b.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 48, fontSize: 9, color: b.color }}>{b.label}</span>
                <div style={{ flex: 1, height: 8, background: "#1e293b", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ width: `${b.pct}%`, height: "100%", background: b.color, borderRadius: 4, transition: "width 0.3s" }} />
                </div>
                <span style={{ width: 28, textAlign: "right", fontSize: 9, color: "#94a3b8" }}>{b.pct}%</span>
              </div>
            ))}
          </div>
          {/* Platform breakdown */}
          <div style={{ fontSize: 9, color: "#64748b", display: "flex", gap: 8 }}>
            <span>Reddit: <span style={{ color: "#ff4500" }}>{formatNum(selected.platforms.reddit)}</span></span>
            <span>X: <span style={{ color: "#1d9bf0" }}>{formatNum(selected.platforms.twitter)}</span></span>
            <span>ST: <span style={{ color: "#ffb800" }}>{formatNum(selected.platforms.stocktwits)}</span></span>
          </div>
        </div>

        {/* Mention Trend Chart */}
        <div style={{ background: "#0a0c10", padding: 10, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#a78bfa", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>Mention Trend (24h)</div>
          <svg width="100%" height="100%" viewBox="0 0 480 120" preserveAspectRatio="none" style={{ flex: 1 }}>
            <defs>
              <linearGradient id="mentionFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
              </linearGradient>
            </defs>
            {/* Grid lines */}
            {[0, 30, 60, 90].map((y) => (
              <line key={y} x1="0" y1={y} x2="480" y2={y} stroke="#1e293b" strokeWidth={0.5} />
            ))}
            {/* Area */}
            <path
              d={`M0,${120 - (MOCK_TREND[0].mentions / maxMentions) * 100} ${MOCK_TREND.map((p, i) => `L${(i / 23) * 480},${120 - (p.mentions / maxMentions) * 100}`).join(" ")} L480,120 L0,120 Z`}
              fill="url(#mentionFill)"
            />
            {/* Line */}
            <path
              d={`M0,${120 - (MOCK_TREND[0].mentions / maxMentions) * 100} ${MOCK_TREND.map((p, i) => `L${(i / 23) * 480},${120 - (p.mentions / maxMentions) * 100}`).join(" ")}`}
              fill="none" stroke="#a78bfa" strokeWidth={1.5}
            />
            {/* Sentiment dots */}
            {MOCK_TREND.map((p, i) => (
              <circle
                key={i}
                cx={(i / 23) * 480}
                cy={120 - (p.mentions / maxMentions) * 100}
                r={2}
                fill={sentimentColor(p.sentiment)}
                opacity={0.8}
              />
            ))}
            {/* Time labels */}
            {MOCK_TREND.filter((_, i) => i % 4 === 0).map((p, idx) => (
              <text key={idx} x={(idx * 4 / 23) * 480} y={118} fontSize="7" fill="#475569">{p.time}</text>
            ))}
          </svg>
        </div>

        {/* Word Cloud */}
        <div style={{ background: "#0a0c10", padding: 10, overflow: "auto" }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#e879f9", marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>Word Cloud</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, alignContent: "flex-start" }}>
            {MOCK_WORD_CLOUD.map((w) => {
              const size = 9 + (w.count / MOCK_WORD_CLOUD[0].count) * 12;
              return (
                <span
                  key={w.word}
                  style={{
                    fontSize: size,
                    fontWeight: w.count > 1500 ? 800 : w.count > 1000 ? 600 : 400,
                    color: wordSentimentColor(w.sentiment),
                    opacity: 0.5 + (w.count / MOCK_WORD_CLOUD[0].count) * 0.5,
                    padding: "1px 4px",
                    cursor: "default",
                  }}
                  title={`${w.word}: ${w.count} mentions (${w.sentiment})`}
                >
                  {w.word}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
