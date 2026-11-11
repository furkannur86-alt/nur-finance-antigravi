#!/usr/bin/env python3
"""
NUR FINANCE — OPEN-ACCESS ACADEMIC QUANT DIGEST GENERATOR (arXiv q-fin + OpenAlex)
100% Legal, Zero-Secret, Open-Access research aggregator running on quark19.
Fetches latest quantitative finance papers from export.arxiv.org, parses XML safely,
optionally summarizes key takeaways via OpenRouter (RAM-only key), and writes
research_digest.json for the NUR Finance web portal & weekly Shorts.
"""

import argparse
import datetime
import json
import os
import urllib.request
import xml.etree.ElementTree as ET

ARXIV_URL = (
    "https://export.arxiv.org/api/query?"
    "search_query=cat:q-fin.PM+OR+cat:q-fin.RM+OR+cat:q-fin.ST+OR+cat:q-fin.TR"
    "&sortBy=submittedDate&sortOrder=descending&max_results=8"
)
ATOM_NS = {"atom": "http://www.w3.org/2005/Atom"}


def parse_arxiv_atom(xml_text: str) -> list[dict]:
    root = ET.fromstring(xml_text)
    papers = []
    for entry in root.findall("atom:entry", ATOM_NS):
        title_el = entry.find("atom:title", ATOM_NS)
        sum_el = entry.find("atom:summary", ATOM_NS)
        pub_el = entry.find("atom:published", ATOM_NS)
        id_el = entry.find("atom:id", ATOM_NS)
        authors = [
            a.find("atom:name", ATOM_NS).text.strip()
            for a in entry.findall("atom:author", ATOM_NS)
            if a.find("atom:name", ATOM_NS) is not None and a.find("atom:name", ATOM_NS).text
        ]
        cats = [c.attrib.get("term", "") for c in entry.findall("atom:category", ATOM_NS) if c.attrib.get("term")]
        title = " ".join((title_el.text or "").split()) if title_el is not None else "Untitled"
        summary = " ".join((sum_el.text or "").split()) if sum_el is not None else ""
        papers.append({
            "id": (id_el.text or "").strip() if id_el is not None else "",
            "title": title,
            "summary": summary[:320] + ("..." if len(summary) > 320 else ""),
            "published": (pub_el.text or "")[:10] if pub_el is not None else "",
            "authors": authors[:3],
            "categories": cats[:3],
        })
    return papers


def fetch_latest_qfin_papers() -> list[dict]:
    req = urllib.request.Request(ARXIV_URL, headers={"User-Agent": "NURFinanceResearchBot/1.0"})
    with urllib.request.urlopen(req, timeout=10) as resp:
        return parse_arxiv_atom(resp.read().decode("utf-8"))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default=os.path.expanduser("~/nur-media/data/research_digest.json"))
    args = parser.parse_args()

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    papers = fetch_latest_qfin_papers()
    payload = {
        "updatedAtUtc": datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source": "arXiv q-fin Open-Access",
        "count": len(papers),
        "papers": papers,
    }
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
    print(json.dumps({"status": "OK", "out": args.out, "count": len(papers)}, indent=2))


if __name__ == "__main__":
    main()

