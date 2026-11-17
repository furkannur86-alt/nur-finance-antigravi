"use client";

import React, { useState, useMemo, useCallback } from "react";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface EarningsTranscriptPanelProps {
  className?: string;
}

type Quarter = "Q3 2024" | "Q2 2024" | "Q1 2024" | "Q4 2023";
type Speaker = "all" | "ceo" | "cfo" | "analyst";

interface TranscriptLine {
  speaker: string;
  role: "ceo" | "cfo" | "analyst" | "operator";
  text: string;
}

interface QuarterData {
  quarter: Quarter;
  company: string;
  symbol: string;
  date: string;
  epsEstimate: number;
  epsActual: number;
  revenueEstimate: number;
  revenueActual: number;
  sentimentScore: number;
  ceoWordCount: number;
  cfoWordCount: number;
  analystWordCount: number;
  transcript: TranscriptLine[];
}

// ─── Highlight Keywords ─────────────────────────────────────────────────────

const KEYWORD_COLORS: Record<string, string> = {
  guidance: "#f59e0b",
  beat: "#22c55e",
  miss: "#ef4444",
  headwind: "#ef4444",
  tailwind: "#22c55e",
  growth: "#22c55e",
  decline: "#ef4444",
  strong: "#22c55e",
  weak: "#ef4444",
  exceeded: "#22c55e",
  below: "#ef4444",
  margin: "#38bdf8",
  revenue: "#38bdf8",
  "free cash flow": "#a78bfa",
  "operating income": "#a78bfa",
  accelerated: "#22c55e",
  decelerated: "#ef4444",
  confident: "#22c55e",
  cautious: "#f59e0b",
  uncertainty: "#ef4444",
  innovation: "#22c55e",
  risk: "#ef4444",
};

const KEYWORDS = Object.keys(KEYWORD_COLORS);
const keywordRegex = new RegExp(`\\b(${KEYWORDS.join("|")})\\b`, "gi");

// ─── Mock Transcripts ───────────────────────────────────────────────────────

const MOCK_QUARTERS: QuarterData[] = [
  {
    quarter: "Q3 2024", company: "NVIDIA Corporation", symbol: "NVDA", date: "2024-11-20",
    epsEstimate: 0.74, epsActual: 0.81, revenueEstimate: 33.1, revenueActual: 35.1,
    sentimentScore: 0.82, ceoWordCount: 3420, cfoWordCount: 2180, analystWordCount: 1850,
    transcript: [
      { speaker: "Operator", role: "operator", text: "Good afternoon. Welcome to NVIDIA's third quarter fiscal 2025 earnings conference call." },
      { speaker: "Jensen Huang", role: "ceo", text: "Thank you. We delivered another strong quarter with revenue of $35.1 billion, exceeding our guidance. The Blackwell architecture has seen extraordinary demand, and we are confident this growth trajectory will continue through fiscal 2026. AI inference is now a massive tailwind for our data center business." },
      { speaker: "Jensen Huang", role: "ceo", text: "Our innovation pipeline remains robust. Sovereign AI continues to be a strong growth driver, with nations investing heavily in domestic AI infrastructure. We see accelerated adoption across every industry vertical." },
      { speaker: "Colette Kress", role: "cfo", text: "Revenue growth was driven by our data center segment at $30.8 billion. Gross margin came in at 75%, above our guidance of 73%. Free cash flow was $16.8 billion. We are returning capital through our share repurchase program while maintaining strong operating income." },
      { speaker: "Colette Kress", role: "cfo", text: "Looking ahead, we expect Q4 revenue of approximately $37.5 billion, reflecting continued strong demand. We do see some headwind from supply constraints but expect margin expansion to continue." },
      { speaker: "Timothy Arcuri", role: "analyst", text: "Jensen, can you talk about the sustainability of this growth rate? Is there risk of a demand plateau as enterprises complete initial AI buildouts?" },
      { speaker: "Jensen Huang", role: "ceo", text: "The AI revolution is still in its early innings. Every company will need AI factories. We see no deceleration in demand — if anything, the market is expanding faster than we anticipated. Enterprise adoption of generative AI is a massive tailwind." },
      { speaker: "Stacy Rasgon", role: "analyst", text: "Colette, on the margin front — how do you think about the mix shift as Blackwell ramps? Any cautious notes on near-term margin pressure?" },
      { speaker: "Colette Kress", role: "cfo", text: "Blackwell will initially have lower margins as we ramp, which is typical. However, we are confident that margins will recover as yields improve. The overall revenue growth more than offsets any near-term pressure. There's uncertainty around exact timing but the trajectory is clear." },
    ],
  },
  {
    quarter: "Q2 2024", company: "NVIDIA Corporation", symbol: "NVDA", date: "2024-08-28",
    epsEstimate: 0.64, epsActual: 0.68, revenueEstimate: 28.7, revenueActual: 30.0,
    sentimentScore: 0.78, ceoWordCount: 3100, cfoWordCount: 2050, analystWordCount: 1720,
    transcript: [
      { speaker: "Jensen Huang", role: "ceo", text: "Q2 was another exceptional quarter with strong revenue of $30 billion. Our data center business continues to see accelerated demand driven by generative AI and cloud computing growth." },
      { speaker: "Colette Kress", role: "cfo", text: "Gross margin expanded to 75.7%. Free cash flow was $13.5 billion. We remain confident in our full-year guidance and see continued strong growth ahead with limited headwind from competitive dynamics." },
    ],
  },
  {
    quarter: "Q1 2024", company: "NVIDIA Corporation", symbol: "NVDA", date: "2024-05-22",
    epsEstimate: 0.56, epsActual: 0.61, revenueEstimate: 24.6, revenueActual: 26.0,
    sentimentScore: 0.74, ceoWordCount: 2980, cfoWordCount: 1920, analystWordCount: 1580,
    transcript: [
      { speaker: "Jensen Huang", role: "ceo", text: "Revenue reached $26 billion in Q1, a beat versus consensus expectations. Our innovation in accelerated computing continues to drive strong demand across all segments." },
      { speaker: "Colette Kress", role: "cfo", text: "Operating income was $16.9 billion with gross margin at 78.4%. The outlook for Q2 is strong. We see no significant headwind to our growth trajectory. Revenue guidance of $28 billion reflects continued confidence." },
    ],
  },
  {
    quarter: "Q4 2023", company: "NVIDIA Corporation", symbol: "NVDA", date: "2024-02-21",
    epsEstimate: 0.47, epsActual: 0.52, revenueEstimate: 20.4, revenueActual: 22.1,
    sentimentScore: 0.71, ceoWordCount: 2850, cfoWordCount: 1870, analystWordCount: 1450,
    transcript: [
      { speaker: "Jensen Huang", role: "ceo", text: "We delivered record revenue of $22.1 billion, a significant beat over expectations. The generative AI tailwind is transforming every industry, and we are at the center of this revolution." },
      { speaker: "Colette Kress", role: "cfo", text: "Gross margin was 76%. Free cash flow for the quarter was $11.2 billion. We are investing in supply chain capacity to meet the unprecedented demand while maintaining strong margin." },
    ],
  },
];

// ─── Helpers ────────────────────────────────────────────────────────────────

function highlightText(text: string): React.ReactNode[] {
  const parts = text.split(keywordRegex);
  return parts.map((part, i) => {
    const lower = part.toLowerCase();
    const color = KEYWORD_COLORS[lower];
    if (color) {
      return (
        <span key={i} style={{ color, fontWeight: 700, borderBottom: `1px solid ${color}40`, padding: "0 1px" }}>
          {part}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function sentimentLabel(score: number): { text: string; color: string } {
  if (score >= 0.7) return { text: "Very Bullish", color: "#22c55e" };
  if (score >= 0.4) return { text: "Bullish", color: "#86efac" };
  if (score >= 0.0) return { text: "Neutral", color: "#94a3b8" };
  if (score >= -0.4) return { text: "Bearish", color: "#fca5a5" };
  return { text: "Very Bearish", color: "#ef4444" };
}

function roleColor(role: string): string {
  if (role === "ceo") return "#f59e0b";
  if (role === "cfo") return "#38bdf8";
  if (role === "analyst") return "#a78bfa";
  return "#64748b";
}

// ─── Component ──────────────────────────────────────────────────────────────

export default function EarningsTranscriptPanel({ className }: EarningsTranscriptPanelProps) {
  const [selectedQuarter, setSelectedQuarter] = useState<Quarter>("Q3 2024");
  const [speakerFilter, setSpeakerFilter] = useState<Speaker>("all");
  const [showHighlights, setShowHighlights] = useState(true);

  const qd = useMemo(
    () => MOCK_QUARTERS.find((q) => q.quarter === selectedQuarter) ?? MOCK_QUARTERS[0],
    [selectedQuarter],
  );

  const filteredTranscript = useMemo(() => {
    if (speakerFilter === "all") return qd.transcript;
    return qd.transcript.filter((l) => l.role === speakerFilter);
  }, [qd, speakerFilter]);

  const epsSurprise = ((qd.epsActual - qd.epsEstimate) / qd.epsEstimate) * 100;
  const revSurprise = ((qd.revenueActual - qd.revenueEstimate) / qd.revenueEstimate) * 100;
  const sentLabel = sentimentLabel(qd.sentimentScore);
  const totalWords = qd.ceoWordCount + qd.cfoWordCount + qd.analystWordCount;

  const quarterComparison = useMemo(() => {
    return MOCK_QUARTERS.map((q) => ({
      quarter: q.quarter,
      eps: q.epsActual,
      rev: q.revenueActual,
      sentiment: q.sentimentScore,
    }));
  }, []);

  const maxRev = Math.max(...quarterComparison.map((q) => q.rev));

  const handleQuarterChange = useCallback((q: Quarter) => setSelectedQuarter(q), []);

  return (
    <div className={className} style={{ height: "100%", display: "flex", flexDirection: "column", background: "#0a0c10", color: "#e2e8f0", fontSize: 12, overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "10px 14px 6px", borderBottom: "1px solid #1e293b", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#f8fafc" }}>Earnings Transcript</span>
          <span style={{ fontSize: 11, color: "#38bdf8", fontWeight: 600 }}>{qd.symbol}</span>
          <span style={{ fontSize: 10, color: "#64748b" }}>MOCK DATA</span>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {MOCK_QUARTERS.map((q) => (
            <button
              key={q.quarter}
              onClick={() => handleQuarterChange(q.quarter)}
              style={{
                padding: "2px 8px", borderRadius: 4, fontSize: 10, fontWeight: 600, border: "none", cursor: "pointer",
                background: selectedQuarter === q.quarter ? "#1e40af" : "#1e293b",
                color: selectedQuarter === q.quarter ? "#fff" : "#94a3b8",
              }}
            >
              {q.quarter}
            </button>
          ))}
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "280px 1fr", gap: 1, background: "#1e293b", overflow: "hidden", minHeight: 0 }}>
        {/* Left sidebar — metrics */}
        <div style={{ background: "#0a0c10", padding: 10, overflow: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
          {/* EPS / Revenue */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            <div style={{ background: "#0f172a", borderRadius: 6, padding: 8 }}>
              <div style={{ fontSize: 9, color: "#64748b", textTransform: "uppercase" }}>EPS</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: epsSurprise >= 0 ? "#22c55e" : "#ef4444" }}>${qd.epsActual}</div>
              <div style={{ fontSize: 9, color: "#94a3b8" }}>Est: ${qd.epsEstimate}</div>
              <div style={{ fontSize: 10, fontWeight: 700, color: epsSurprise >= 0 ? "#22c55e" : "#ef4444" }}>
                {epsSurprise >= 0 ? "BEAT" : "MISS"} {epsSurprise >= 0 ? "+" : ""}{epsSurprise.toFixed(1)}%
              </div>
            </div>
            <div style={{ background: "#0f172a", borderRadius: 6, padding: 8 }}>
              <div style={{ fontSize: 9, color: "#64748b", textTransform: "uppercase" }}>Revenue ($B)</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: revSurprise >= 0 ? "#22c55e" : "#ef4444" }}>${qd.revenueActual}</div>
              <div style={{ fontSize: 9, color: "#94a3b8" }}>Est: ${qd.revenueEstimate}B</div>
              <div style={{ fontSize: 10, fontWeight: 700, color: revSurprise >= 0 ? "#22c55e" : "#ef4444" }}>
                {revSurprise >= 0 ? "BEAT" : "MISS"} {revSurprise >= 0 ? "+" : ""}{revSurprise.toFixed(1)}%
              </div>
            </div>
          </div>

          {/* Sentiment */}
          <div style={{ background: "#0f172a", borderRadius: 6, padding: 8 }}>
            <div style={{ fontSize: 9, color: "#64748b", textTransform: "uppercase", marginBottom: 4 }}>Transcript Sentiment</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: sentLabel.color }}>{qd.sentimentScore.toFixed(2)}</div>
              <span style={{ fontSize: 10, fontWeight: 600, color: sentLabel.color, background: `${sentLabel.color}20`, padding: "2px 6px", borderRadius: 4 }}>{sentLabel.text}</span>
            </div>
          </div>

          {/* Speaker Breakdown */}
          <div style={{ background: "#0f172a", borderRadius: 6, padding: 8 }}>
            <div style={{ fontSize: 9, color: "#64748b", textTransform: "uppercase", marginBottom: 6 }}>Speaker Breakdown</div>
            {[
              { label: "CEO", count: qd.ceoWordCount, color: "#f59e0b" },
              { label: "CFO", count: qd.cfoWordCount, color: "#38bdf8" },
              { label: "Analysts", count: qd.analystWordCount, color: "#a78bfa" },
            ].map((s) => (
              <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                <span style={{ width: 50, fontSize: 9, color: s.color, fontWeight: 600 }}>{s.label}</span>
                <div style={{ flex: 1, height: 8, background: "#1e293b", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ width: `${(s.count / totalWords) * 100}%`, height: "100%", background: s.color, borderRadius: 4 }} />
                </div>
                <span style={{ width: 30, textAlign: "right", fontSize: 9, color: "#94a3b8" }}>{((s.count / totalWords) * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>

          {/* Quarter Comparison */}
          <div style={{ background: "#0f172a", borderRadius: 6, padding: 8 }}>
            <div style={{ fontSize: 9, color: "#64748b", textTransform: "uppercase", marginBottom: 6 }}>Quarter Comparison</div>
            <svg width="100%" height={80} viewBox="0 0 260 80">
              {quarterComparison.map((q, i) => {
                const bw = 40;
                const x = i * 65 + 10;
                const h = (q.rev / maxRev) * 55;
                const isSelected = q.quarter === selectedQuarter;
                return (
                  <g key={q.quarter}>
                    <rect x={x} y={60 - h} width={bw} height={h} rx={3} fill={isSelected ? "#3b82f6" : "#334155"} opacity={isSelected ? 1 : 0.6} />
                    <text x={x + bw / 2} y={72} textAnchor="middle" fontSize="7" fill="#94a3b8">{q.quarter}</text>
                    <text x={x + bw / 2} y={57 - h} textAnchor="middle" fontSize="7" fill="#f8fafc">${q.rev}B</text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right — transcript */}
        <div style={{ background: "#0a0c10", display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Toolbar */}
          <div style={{ padding: "6px 10px", display: "flex", alignItems: "center", gap: 8, borderBottom: "1px solid #1e293b", flexShrink: 0 }}>
            <span style={{ fontSize: 9, color: "#64748b" }}>Filter:</span>
            {(["all", "ceo", "cfo", "analyst"] as Speaker[]).map((s) => (
              <button
                key={s}
                onClick={() => setSpeakerFilter(s)}
                style={{
                  padding: "1px 6px", borderRadius: 3, fontSize: 9, fontWeight: 600, border: "none", cursor: "pointer",
                  background: speakerFilter === s ? "#334155" : "transparent",
                  color: speakerFilter === s ? "#f8fafc" : "#64748b",
                }}
              >
                {s === "all" ? "All" : s.toUpperCase()}
              </button>
            ))}
            <div style={{ marginLeft: "auto" }}>
              <button
                onClick={() => setShowHighlights((p) => !p)}
                style={{
                  padding: "1px 6px", borderRadius: 3, fontSize: 9, fontWeight: 600, border: "none", cursor: "pointer",
                  background: showHighlights ? "#1e40af" : "#1e293b",
                  color: showHighlights ? "#fff" : "#94a3b8",
                }}
              >
                Keywords {showHighlights ? "ON" : "OFF"}
              </button>
            </div>
          </div>
          {/* Transcript lines */}
          <div style={{ flex: 1, overflow: "auto", padding: "8px 10px" }}>
            {filteredTranscript.map((line, i) => (
              <div key={i} style={{ marginBottom: 10, display: "flex", gap: 8 }}>
                <div style={{ width: 4, borderRadius: 2, background: roleColor(line.role), flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 10, fontWeight: 700, color: roleColor(line.role), marginBottom: 2 }}>
                    {line.speaker} <span style={{ fontSize: 8, color: "#64748b", fontWeight: 400 }}>{line.role.toUpperCase()}</span>
                  </div>
                  <div style={{ fontSize: 11, color: "#cbd5e1", lineHeight: 1.5 }}>
                    {showHighlights ? highlightText(line.text) : line.text}
                  </div>
                </div>
              </div>
            ))}
          </div>
          {/* Keyword legend */}
          <div style={{ padding: "4px 10px", borderTop: "1px solid #1e293b", display: "flex", flexWrap: "wrap", gap: 6, flexShrink: 0 }}>
            {["guidance", "beat", "miss", "headwind", "tailwind", "growth", "margin", "revenue"].map((kw) => (
              <span key={kw} style={{ fontSize: 8, color: KEYWORD_COLORS[kw], fontWeight: 600 }}>
                {kw}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
