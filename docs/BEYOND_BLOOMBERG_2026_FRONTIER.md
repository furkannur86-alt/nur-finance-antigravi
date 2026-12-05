# NUR Finance — 2026 Frontier Additions (research-backed, Gemini handoff)

> **For:** Gemini (implementer). **Type:** research synthesis + prioritized proposals — not code.
> **Builds on what's already shipped:** Click-to-Citation Provenance, DD Dossier, Stress Lab, Shareable Links, Focus Mode. This doc is the *next* layer.
> **Companion docs:** `TERMINAL_MASTER_UPGRADE_PLAN.md`, `BLOOMBERG_ALIGNED_REDESIGN_SPEC.md`, `BEYOND_BLOOMBERG_ROADMAP.md`.

## What the 2026 market is actually converging on (independent research)

Scanning the current leaders (Hebbia, AlphaSense, Rogo/Felix, Brightwave, Bloomberg ASKB, FactSet Mercury, Fiscal.ai, Quartr/Aiera) surfaces **four** consistent signals — and we already have a head start on the fourth:

1. **Trust/accuracy is the #1 adoption barrier.** A Bloomberg poll of 100+ UK finance leaders ranked *inaccurate AI outputs* the top barrier; 66% said *full workflow AI assistants* are the most exciting next thing. Academic work (arXiv verifier/VeriFin papers) is moving toward **deterministic checkers that recompute and ground every claim before it's shown.**
2. **The grid is the winning research UX.** Hebbia's Matrix = rows (entities/filings) × columns (NL questions), every cell a **cited** answer computed in parallel, with a reasoning trace. The two known Matrix complaints (users had to design the grid; output stopped at the table) are exactly the gaps to beat.
3. **Agents run long, scheduled, and produce deliverables.** AlphaSense ships scheduled deep-research agents; Rogo's *Felix* auto-produces deal docs (CIMs, comps, diligence memos). Speed on earnings days is a named edge (Quartr/Aiera do live capture; analysis tools race to process transcripts in minutes).
4. **Click-through auditability is the selling point** (Fiscal.ai, Hebbia cell-level citations) — **we already built this.** So we don't chase it; we extend it into a verifier + scale it into a grid.

**Strategic read:** our provenance work already puts us on the 2026 frontier. The highest-leverage next moves turn that single-metric provenance into (a) **scale** (a grid) and (b) **a trust guarantee** (a verifier) — the exact axis the whole market says matters most, and where incumbents are weakest.

---

## Proposed additions — prioritized

### A. Research Grid (Matrix-style) — flagship, highest leverage
Rows = entities (peers, a watchlist, a portfolio, a set of SEC filings); Columns = natural-language questions ("gross-margin trend?", "any going-concern language?", "buyback authorization size?", "customer concentration?"); each **cell = a cited answer** computed in parallel from EDGAR filings + market/fundamental data, click-to-source + reasoning trace (reuse the provenance engine already built).
- **Beat Hebbia's two known gaps from day one:** an agent **auto-suggests the columns** for the entity type (don't make the user design the grid), and a one-click **"synthesize grid → memo"** (don't stop at the table).
- **Data:** SEC EDGAR (free) + EODHD/FRED. **Fit:** new panel on the Panel SDK + data client; `GRID`/`MATRIX` mnemonic + CLI `GRID AAPL,MSFT,NVDA`.

### B. Verifier layer — "Zero-Hallucination Guard" (attacks the #1 barrier head-on)
A deterministic recompute + grounding checker that runs on every AI-surfaced figure before it's displayed:
- **Deterministic math**: numbers are re-derived from their cited source rows (don't trust the LLM's arithmetic).
- **Grounding check**: each claim is matched to a source passage; ungrounded → shown as a RED "verify — unsupported" lead, never as a fact (per 2026 practitioner guidance + arXiv verifier design).
- **Confidence + escalation**: each output carries a confidence; low confidence routes to human review.
- **Pitch:** *"NUR cannot display a number it can't recompute from a primary source."* This is the single strongest institutional trust message in 2026, and it directly extends the provenance engine. **Fit:** a `verify()` wrapper in the research lib + a badge component used everywhere numbers render.

### C. Standing Analyst Agents (scheduled deep research)
Named agents bound to a mandate + schedule (maps onto our scheduled-task infra): *"Each morning re-run the China-exposure screen and brief me; alert if any holding files an 8-K with going-concern language."* On-trend with AlphaSense's scheduled agents, but personalized to the user's book. **Fit:** agent runtime over `src/app/api/ai/*` + scheduled tasks + alerts route.

### D. One-click cited IC deliverables (Felix-style production)
From a grid or dossier → **investment memo / IC one-pager / comps table**, every claim cited, export MD/PDF. Extends the existing `EXPORT MD`. Turns research into the thing the buy-side actually hands to a committee. **Fit:** a template layer over the dossier + grid output.

### E. Live earnings-call intelligence
Real-time transcript + AI Q&A + sentiment + an instant **"what changed vs. estimates"** diff — speed is the named earnings-day edge. **Fit:** a streaming transcript source + the agent runtime; `CALL`/`ERN` mnemonic.

### F. NUR MCP server + API — the openness moat
Expose NUR's functions, data and agents as an **MCP server** so Claude, ChatGPT and Excel can query the terminal directly ("NUR as infrastructure"). Hebbia ships an MCP server + Office add-ins; almost no startup terminal does this. Cheap to build on our existing API routes, and it makes NUR reachable from every analyst's AI client. **Fit:** a thin MCP wrapper over `src/app/api/*`.

### G. System of record for reasoning (audit ledger)
Persist every agent run — inputs, citations, reasoning trace, verifier verdict — as an immutable, searchable record (Supabase). This is Hebbia's "system of record for enterprise reasoning" framing and a compliance magnet for regulated buyers. **Fit:** a Supabase table + a "Research History" panel; ties provenance → governance.

---

## Recommended sequence
1. **B. Verifier** (small, extends provenance, instantly becomes the trust headline).
2. **A. Research Grid** (flagship; the verifier makes every cell trustworthy).
3. **D. Cited IC deliverables** (grid → memo closes the loop buy-siders pay for).
4. **C. Standing agents** + **G. audit ledger** (recurring value + compliance moat).
5. **F. MCP server** (distribution/openness) and **E. earnings-call layer** (earnings-season spikes).

Everything above uses **free/open data** (SEC EDGAR, EODHD, FRED, OpenFIGI, Treasury) and sits on the four approved foundations + the agent runtime. All of it inherits the guardrails: crypto = market-data only, distinct NUR identity (no Bloomberg trade dress), and the trust rule — **every number cites and survives the verifier, or it isn't shown.**

---

### Sources
- https://www.marvin-labs.com/blog/ai-tools-for-equity-research-complete-platform-comparison/
- https://www.gaiiinstitute.com/research-updates/hebbia-coverage-update-21-oct-2026/
- https://medium.com/@takafumi.endo/hebbias-edge-building-a-system-of-record-for-enterprise-reasoning-1264ab76ec6b
- https://www.bloomberg.com/company/press/bloomberg-survey-uk-finance-leaders-say-inaccurate-outputs-are-the-biggest-barrier-to-ai-adoption/
- https://www.jefferies.com/insights/markets/insights-from-bloomberg-how-ai-is-reshaping-the-research-desk/
- https://a-teaminsight.com/blog/inside-bloombergs-askb-roadmap-the-data-moat-behind-the-ai/
- https://arxiv.org/pdf/2606.27570 (auditing AI investment recommendations as executable actions)
- https://arxiv.org/pdf/2611.04375 (LLM-generated investment memos need validation)
- https://www.forbes.com/sites/jeffkauflin/2025/04/11/fintechs-latest-trend-ai-agents-for-investment-research/
