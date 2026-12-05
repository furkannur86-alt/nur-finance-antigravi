# NUR Finance — Beyond Bloomberg: Next-Generation Roadmap (Gemini handoff)

> **For:** Gemini (implementer). **Type:** vision + feature/design roadmap — not code.
> **Companion docs:** `docs/TERMINAL_MASTER_UPGRADE_PLAN.md` (parity roadmap + free-data map) and `docs/BLOOMBERG_ALIGNED_REDESIGN_SPEC.md` (dense-terminal redesign). This doc is the layer *beyond* parity.

Everything here sits on the **four approved foundations** — omni command engine · Panel SDK · data client · symbology + context bus — plus two new services introduced below: a **knowledge-graph** and an **agent runtime** (built on the existing `src/app/api/ai/*` routes + Supabase realtime). **Nothing here needs paid data**; it uses the free/open sources already mapped in the master plan.

---

## Thesis — we out-*workflow* Bloomberg, we don't out-data it

Bloomberg's moat is data + habit. But it is structurally weak exactly where modern software is strong:

| Bloomberg weakness | Our "beyond" bet |
|---|---|
| Closed — no real plugin ecosystem | **Open** SDK + marketplace |
| Single-seat, siloed | **Collaborative / multiplayer** |
| AI bolted on | **AI-native** from the core |
| Desktop-locked (Citrix, weak mobile) | **Web-native**, responsive, shareable |
| Opaque numbers (no provenance) | **Explainable** — click any number to its source |
| Dated UX, steep learning curve | **Modern, legible**, fast onboarding |
| ~$30k/seat/year | **Tiered + free** accessibility |

---

## The spine — an AI-native terminal (the core differentiator)

Do this one thing well and everything else compounds:

- **Agentic copilot** — reads every panel's data, drives any omni-engine function, synthesizes across panels, and *acts* (build a screen, run a backtest, set an alert, draft a note) from a single natural-language ask.
- **NL → command** — plain English resolves to functions/queries. *"What's my book's exposure to a China slowdown?"* runs a scenario across holdings.
- **Auto-research agent** — *"full DD on NVDA"* produces a **cited** report (EDGAR filings + estimates + peers + news), delivered as a live Research Canvas.
- **Provenance everywhere** — every number is click-to-source (which filing / API / timestamp) with a full audit trail. Bloomberg hides derivation; institutions crave it. This is also the **trust rule: the AI never shows a number it can't cite.**
- **Proactive intelligence** — the AI watches your portfolio + the world and drafts a personalized morning brief (we already have TTS → optional audio brief).

---

## Horizon 1 (0–3 mo) — parity+ wins that already out-feel Bloomberg

- Modern interactive charting (multi-pane, spread/ratio, studies) vs Bloomberg's dated `GP`.
- Linked color-group panels + **context follows you** across tabs and devices.
- **Shareable deep links / workspace snapshots** — a URL encodes layout + symbol + function. Bloomberg can't hand someone a screen as a link.
- Instant onboarding + free tier + responsive/mobile.
- Command palette + NL bar riding the omni-engine.

## Horizon 2 (3–9 mo) — true differentiators (the moat)

- **Collaboration / multiplayer** (Supabase realtime): shared workspaces, co-viewed charts, shared annotations, team dashboards, a live "trade-idea doc."
- **Research Canvas**: a live-data whiteboard (Notion × Figma × terminal) — assemble panels + notes + AI output into a narrative whose data stays live.
- **Open plugin/app SDK + marketplace**: expose the Panel SDK publicly so quants build and share panels → a flywheel Bloomberg's closed model can't match.
- **In-terminal notebooks** (sandboxed Python/JS) over the data client — scriptable analysis, custom signals, backtests; cleaner than BQL/Excel.
- **Knowledge graph**: companies · people · countries · supply chain · ownership · filings, all linked. *"Who's exposed to TSMC?"*, second-order supply-chain risk. Built from EDGAR 13F/Form 4 + supply-chain datasets + GDELT.
- **Alt-data fusion** (all free/open, policy-safe): SEC EDGAR, GDELT (geopolitics), shipping/AIS, Google Trends, weather, open ESG, and on-chain **market data only** → signals with provenance.

## Horizon 3 (9–18 mo) — moonshots ("beyond")

- **Autonomous analyst desk**: standing agents that monitor a mandate, run scheduled research, and brief you — "a desk of AI analysts" (maps onto scheduled-task infra).
- **Simulation engine**: portfolio/scenario/stress "what-if" with Monte Carlo + an agent-written narrative; a macro-regime simulator.
- **Live earnings-call intelligence**: real-time transcription + AI Q&A + sentiment + instant model update.
- **Cross-asset unified risk model**: equities/FX/rates/credit/commodities/crypto/private in one exposure model.
- **Voice/ambient mode**: voice commands + audio briefings + hands-free monitoring for active traders.
- **Personal alpha memory**: the terminal learns your workflow, theses and watchlist semantics and anticipates what you'll pull up.

---

## Design — beyond Bloomberg

- The dense amber terminal (redesign spec) for pros **plus** a modern legible layer: beautiful charts, real typography, light/dark, responsive, GPU viz done right (Canvas2D default, WebGL on-demand with cleanup).
- Micro-interactions that aid comprehension, not theater: smooth linked-panel transitions, inline sparklines, hover-to-provenance.
- **Zoomable market map** (heatmap → drill) and spatial navigation.
- **Focus modes**: War-room (dense multi-panel) · Research (canvas) · Brief (AI narrative) · Mobile (glanceable).
- **Accessibility as a feature**: keyboard-complete, screen-reader labels, colorblind-safe direction palette — a real Bloomberg gap and an institutional procurement checkbox.

---

## Architecture enablers (why this is cheap, not bespoke)

Four approved foundations + two new services:
- **Knowledge-graph service** — the entity/relationship backbone for graph queries, DD, and exposure analysis.
- **Agent runtime** — over `src/app/api/ai/*` + Supabase realtime; the execution layer for the copilot, auto-research, autonomous desk, and briefings.

Every moonshot plugs into these. The data client + provenance layer feed the AI; the Panel SDK makes both first-party panels and the public marketplace possible.

---

## Guardrails (carry forward)

- **CLAUDE.md**: crypto = **market data only** (no mining / tokens / smart contracts); no sci-fi/vanity; institutional credibility first; English-only `.ts/.tsx`.
- **Legal**: distinct NUR identity, no Bloomberg trade dress (see redesign spec §4).
- **Performance**: 60fps, Canvas2D default; provenance must not become a latency tax.
- **Trust**: AI output always cites sources, shows confidence + data lineage, and never fabricates figures — the precondition for institutional adoption.

---

## Sequencing & success metrics

**Sequence:** lock the foundations → ship H1 (visible wins on existing infra) → H2 collaboration + canvas + SDK + knowledge graph (the moat) → H3 agents + simulation (the moonshot).

**Track:** time-to-insight · cross-panel task completion · # community plugins · % of numbers with provenance · AI source-citation rate · mobile session share.
