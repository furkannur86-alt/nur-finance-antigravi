import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

interface ResearchPaper {
  id: string;
  title: string;
  summary: string;
  published: string;
  authors: string[];
  categories: string[];
}

function parseArxivXmlLightweight(xml: string): ResearchPaper[] {
  const entries = xml.split("<entry>").slice(1, 7);
  return entries.map((chunk) => {
    const pick = (tag: string) => {
      const m = chunk.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
      return m ? m[1].replace(/\s+/g, " ").trim() : "";
    };
    const authors = Array.from(chunk.matchAll(/<author>\s*<name>([^<]+)<\/name>/g)).map((m) => m[1].trim());
    const categories = Array.from(chunk.matchAll(/<category[^>]*term="([^"]+)"/g)).map((m) => m[1]);
    const summary = pick("summary");
    return {
      id: pick("id"),
      title: pick("title") || "Quantitative Finance Preprint",
      summary: summary.length > 260 ? `${summary.slice(0, 260)}...` : summary,
      published: pick("published").slice(0, 10),
      authors: authors.slice(0, 3),
      categories: categories.slice(0, 3),
    };
  });
}

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "public", "quant-signals", "research_digest.json");
    const raw = await fs.readFile(filePath, "utf-8");
    const digest = JSON.parse(raw);
    return NextResponse.json({ status: "OK", cached: true, ...digest });
  } catch {
    // Fallback to live arXiv open-access API
  }

  try {
    const url =
      "https://export.arxiv.org/api/query?search_query=cat:q-fin.PM+OR+cat:q-fin.RM+OR+cat:q-fin.ST&sortBy=submittedDate&sortOrder=descending&max_results=6";
    const res = await fetch(url, {
      headers: { "User-Agent": "NURFinanceResearchPortal/1.0" },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const xml = await res.text();
      const papers = parseArxivXmlLightweight(xml);
      return NextResponse.json({
        status: "OK",
        cached: false,
        updatedAtUtc: new Date().toISOString(),
        source: "arXiv q-fin Live Open-Access",
        count: papers.length,
        papers,
      });
    }
  } catch {
    // Safe fallback response
  }

  return NextResponse.json({
    status: "OK",
    cached: false,
    updatedAtUtc: new Date().toISOString(),
    source: "arXiv q-fin Reference",
    count: 1,
    papers: [
      {
        id: "https://arxiv.org/archive/q-fin",
        title: "Quantitative Finance Open-Access Research Stream",
        summary: "Connect quark19 arxiv_digest.py batch runner to cache weekly portfolio, risk management, and market microstructure digests.",
        published: new Date().toISOString().slice(0, 10),
        authors: ["NUR Quant Research"],
        categories: ["q-fin.PM"],
      },
    ],
  });
}

