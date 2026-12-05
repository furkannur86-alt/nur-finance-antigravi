# NUR Finance — PART E Tier 1 + Header Compaction: Code Review & Tier 2 Plan

> **Reviewer:** Claude (planning/review session). **Type:** verification + bug/gap report on real code.
> **Target reviewed:** branch `gemini/sovereign-2026-live`, HEAD `bacb485` (read-only).
> **Method:** read the actual source (not the summaries). File:line references are to that branch.
> **Verdict in one line:** strong, genuinely-shipped work; the numbers are sourced from real primary data; but the headline *"independently recomputes every number"* guarantee is only half-realized, and three secondary claims (Altman zone, EU fundamentals, MCP render) aren't fully true yet. All fixable, and fixing the top two makes the trust pitch real.

---

## 1. Header compaction — VERIFIED GOOD ✅

Matches `HEADER_COMPACTION_SPEC.md`:
- `cyberSound` / `playClick` **removed** from `TopBar.tsx`, `WorkspaceNavigation.tsx`, `ChartsPanel.tsx` (grep clean).
- Dev/debug jargon (`YAHOO-CHART`, `Math.random`, `Lightweight-Charts`, `CANVAS2D`) **removed** from `ChartsPanel.tsx` (grep clean).
- New `src/components/layout/PanelHeader.tsx` — a clean **32px** (`h-8`) shared header: amber title, 1px hairline border, no backdrop-blur, tabular-friendly. Good.
- Reported measurement (64px global + 32px panel) is consistent with the code.
- **Acceptance still open:** a Playwright screenshot @1366×768 to confirm the first panel's content starts within ~100px and the category dropdown + responsive collapse behave. (Recommended, not blocking.)

---

## 2. Tier 1 findings (ranked, with file:line and fix)

| ID | Sev | Finding | Where | Fix |
|---|---|---|---|---|
| **A** | **Important** | **Deterministic recompute registry is not wired into production.** `recomputeFormula` + unit guard (the entire §4 hardening) is referenced only in `claimVerifier.ts` + tests. Every API caller either passes `recomputedValue === numericValue` (circular → math check always passes) or recomputes market stats inline. So **fundamentals/margins are "verified" against themselves.** | `excel/nur/route.ts:138,225`; `research/matrix/route.ts:327` (xbrl_rev), `:351` (restatements), `:289` (conviction). *(Genuine recompute does happen for market stats: `matrix/route.ts:239–279` return/Sharpe/DD/RSI from the close series.)* | In the XBRL + Excel margin/fcf/eps paths, pass `formulaId:"margin"\|"difference"\|"per_share"` + `formulaInputs` built from the **raw** SEC facts (OperatingIncome, Revenues, OCF, CapEx, shares) so the engine re-derives independently and the unit guard actually runs. |
| **B** | **Important** | **VERIFIED requires neither a recompute nor a real citation.** With no formula, `mathRecomputedMatch` defaults `true`; `hasCitation` (`citationUrl \|\| formula`) never gates `status`. A numeric claim with no independent recompute and no URL can still read VERIFIED. | `claimVerifier.ts` `verifyFinancialClaim` | Add a `recomputed:boolean`; a numeric claim with neither an in-engine recompute nor a real `citationUrl` **caps at PARTIAL**, never VERIFIED. This is what makes the "can't show a number it can't recompute from a primary source" slogan literally true. |
| **C** | Moderate | **Altman "Z-Score" coefficients don't match the thresholds.** Uses a custom 4-term proxy (Cash/Assets, EBIT/Assets, Equity/Liab, Rev/Assets) but applies classic Altman cutoffs (2.99 / 1.81) and shows **SAFE/GREY/DISTRESS**. It omits Working-Capital/Assets and Retained-Earnings/Assets and swaps WC→Cash, so the zone verdict isn't a validated Altman result (a forensic/credibility claim shown to institutions). | `edgarXbrl.ts` `computeForensicScorecard` | Implement a proper **Altman Z″** (6.56·WC/TA + 3.26·RE/TA + 6.72·EBIT/TA + 1.05·Eq/TL; cutoffs 2.6 / 1.1) with the right facts, **or** relabel it as a non-Altman internal distress proxy and drop the Altman zone names. |
| **D** | Moderate | **No SEC rate-limiting.** 15-min/6-h caches exist but there's no ≤~5 req/s queue or 429 backoff. A cold 10-symbol Matrix (or the public `/api/mcp` and `/api/excel` endpoints) can burst past SEC's 10 req/s → temp block. | `edgarXbrl.ts` `fetchSecXbrlAudit` | Add a server-side concurrency limiter (~5 req/s) + exponential backoff on 429, shared across matrix/excel/mcp callers. |
| **E** | Minor | **Restatement `tagChanged` is dead code.** The bucket key is `concept\|rawTag\|periodEnd`, so within any bucket `earliest.rawTag === latest.rawTag` always → `tagChanged` is never `true`. The "extension-tag switch" detector (a PART E ask) never fires. | `edgarXbrl.ts` `parseSecCompanyFacts` | To detect a silent tag swap, compare across *different* tags of the same concept for the same `periodEnd`, not within a single-tag bucket. |
| **F** | Moderate (gap) | **EU ESEF is discovery-only.** `esef.ts` returns filing links + ESMA validation counts but `latestAnnual:null`, `history:[]`, and never parses `json_url` (xBRL-JSON). PART E Proposal 4's EU "10-year standardized statements + restatement auditing" is **not** built — only the US leg has it. | `esef.ts` `fetchEuEsefFilings` | Either parse the `json_url` (xBRL-JSON) into `NormalizedFact`s to give EU issuers the same treatment, or label the EU panel clearly as "filing discovery" so it doesn't overpromise. |
| **G** | Moderate | **MCP Apps `protocolVersion` likely too old.** `initialize` advertises `2024-11-05` while MCP Apps is `2026-01-26`; a real host negotiating Apps may not render the UI resources. The widget's iframe `postMessage` listener also guesses at message shapes rather than the spec's host→app contract. | `mcp/route.ts` `MCP_PROTOCOL_VERSION`, `buildMcpAppHtml` | Bump to the base protocol version the Apps spec requires and confirm the host→iframe render/message contract against `modelcontextprotocol/ext-apps`; verify end-to-end in Claude Desktop before claiming it renders in Claude/ChatGPT. |
| **H** | Minor | MCP widget CSP allows `script-src 'unsafe-inline'` (needed for the inline bridge, but note it); `nur_verified_dossier` reuses the matrix widget URI, so its (non-matrix-shaped) data falls back to a raw JSON dump. | `mcp/route.ts` | Give the dossier its own widget/template, or render it as key/value rather than the matrix table. Tighten CSP if the bridge can move to a nonce. |

### What's genuinely solid (so this reads fairly)
- The hardened `claimVerifier.ts` itself is correct: all 9 formulas, real unit guards (division-by-zero, incompatible units, shares-denominator), relative tolerance with a near-zero floor, distinct `STALE`, `escalate`, injectable clock, and a scraped/unofficial-source block (so KAP-scraped data honestly can't read VERIFIED). The tests exercise it (557/557). The gap is purely that **callers don't use it** (A/B).
- `edgarXbrl.ts` sources real US-GAAP facts with sensible cross-tag fallbacks, annual-form filtering, a ≥300-day duration guard against quarterly bleed, and split-sensitive concept exclusion in restatement diffing. The UA is a generic org string (**no personal email** — good, per the privacy rule).
- Matrix market-stat columns (return/Sharpe/MaxDD/RSI) **are** independently recomputed from the close series — real verification, not circular.

---

## 3. Honest framing for the team
The numbers displayed are real (primary SEC/market data), and some verification is genuine (market stats). But the brand promise — *"NUR cannot display a number it can't recompute from a primary source"* — is currently **half-true**: fundamentals/margins pass a circular check (A), and VERIFIED doesn't require a citation (B). Fixing **A + B** is the single highest-value move: it turns the Verifier from a label into a guarantee, and it's the precondition for the Tier 2 forensic layer. Claims C (Altman zone), F (EU fundamentals), and G (MCP render) should be softened in the UI until implemented, so the product's own output survives its own Verifier.

---

## 4. Tier 2 plan (sequenced)
1. **Wire the formula registry (fix A + B).** Precondition. Makes VERIFIED = "independently recomputed + cited."
2. **Forensic auditor** — deterministic **Beneish M-Score** + corrected **Altman Z″** (fix C). Extends the Verifier, no LLM, compliance-safe. Build first.
3. **Adversarial 3-agent IC** (Bull / Bear / Forensic) over `src/app/api/ai/*`. Frame per §32 KWG: general research + explicit kill-criteria, **never** personalized suitability advice.
4. **Catalyst Sentinel** (new 8-K / Form 4 cluster / COT >2σ / Polymarket shock / VIX break) on the scheduled-task infra → **event notification**, not a trade instruction.
5. **DuckDB-WASM + FINOS Perspective** client compute once XBRL supplies rows worth pivoting; **EU ESEF xBRL-JSON parsing** (fix F); **SEC limiter + 429 backoff** (fix D).

---

## 5. Files reviewed
`src/lib/research/claimVerifier.ts` · `src/lib/data/xbrl/{types,edgarXbrl,esef}.ts` · `src/app/api/research/{xbrl,matrix}/route.ts` · `src/app/api/mcp/route.ts` · `src/app/api/excel/nur/route.ts` · `src/components/layout/{PanelHeader,WorkspaceNavigation,TopBar}.tsx` · `src/components/dashboard/ChartsPanel.tsx`.
