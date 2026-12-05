# NUR Finance — Verifier ("Zero-Hallucination Guard") Implementation Spec

> **For:** Gemini (implementer). **Type:** file-level implementation spec — build this.
> **Source of design:** Proposal **B** in `docs/BEYOND_BLOOMBERG_2026_FRONTIER.md`.
> **Companion docs:** `BEYOND_BLOOMBERG_ROADMAP.md` (trust rule), `BLOOMBERG_ALIGNED_REDESIGN_SPEC.md` (tokens/badge styling), `TERMINAL_MASTER_UPGRADE_PLAN.md` (free-data map).

---

## 0. Repository reality check (read before you start)

I verified the live repo on branch `claude/loving-cannon-u6d588` and `claude/ide-project-completion-wlgbbk` (HEAD `ce8c307`):

- **There is no provenance/citation engine in the repo**, and **no `claimVerifier.ts`, Research Matrix, DD Dossier, or `api/mcp` route**. The frontier doc calls provenance "already shipped" — it is not present on any reachable branch. So **do not `import` a provenance module; this spec defines the minimal citation contract the Verifier needs**, and the future provenance work adopts the same types.
- What **does** exist and this spec builds on:
  - `src/lib/verification/` (directory exists; currently holds `onchain.ts`, which PHASE 0 removes — put the verifier here).
  - Data **API routes** (not lib clients): `src/app/api/fundamentals/`, `src/app/api/market-data/`, `src/app/api/economic-data/`, `src/app/api/historical-data/`, `src/app/api/screener/`, `src/app/api/news/`.
  - `src/app/api/ai/analyze/` (the only AI route today — the Verifier wraps its output).
  - `src/components/analysis/SECFilingPanel.tsx` (anchor for EDGAR-backed claims).
  - Design tokens `--ag-*` in `src/app/globals.css`; panel wiring in **both** `src/panels/registry.ts` and `src/app/page.tsx`.

**Goal of the Verifier:** before any AI-surfaced figure or claim is rendered, deterministically re-derive its numbers from cited source rows, check each claim is grounded in a source passage, attach a confidence, and route low-confidence/ungrounded output to a visible "verify" state instead of presenting it as fact. Pitch: *"NUR cannot display a number it can't recompute from a primary source."*

---

## 1. Contract (the one function everything calls)

```ts
// src/lib/verification/verifier.ts
export async function verify(claim: Claim, opts?: VerifyOptions): Promise<VerifyResult>;
```

- **Pure + deterministic for the math path.** Given the same `Claim` (same cited source rows + same stated value + same formula id), `verify()` returns the same numeric verdict every run. No LLM call is needed to recompute a number — only to *extract/ground* text claims (and that path is cached + flagged, never trusted for arithmetic).
- **Never throws for a bad claim** — an unverifiable claim resolves to an `UNGROUNDED` verdict, not an exception. It throws only on programmer error (malformed `Claim` shape).
- **Fail-closed:** if a number cannot be recomputed from its cited rows, the verdict is `UNGROUNDED` (shown as a red "verify — unsupported" lead), never `VERIFIED`.

---

## 2. Types — `src/lib/verification/types.ts`

```ts
/** A primary-source row the claim is derived from (EDGAR fact, API quote, FRED series point…). */
export interface SourceRow {
  id: string;                 // stable id, e.g. "edgar:AAPL:us-gaap:Revenues:FY2025"
  source: SourceKind;         // where it came from
  label: string;              // human label, e.g. "Revenues, FY2025 (10-K)"
  value: number | null;       // numeric value if the row is a number
  unit?: string;              // "USD", "USD/sh", "%", "bp", "shares"
  asOf: string;               // ISO date of the datum (filing/quote timestamp)
  url?: string;               // click-to-source URL (filing/API endpoint)
  passage?: string;           // the exact text passage, for text (non-numeric) grounding
}

export type SourceKind =
  | "SEC_EDGAR" | "EODHD" | "FRED" | "TREASURY" | "OPENFIGI"
  | "MARKET_DATA" | "FUNDAMENTALS" | "NEWS" | "USER_INPUT";

/** One AI-surfaced assertion to be verified before display. */
export interface Claim {
  kind: "numeric" | "textual";
  statement: string;          // the claim text as the AI would show it
  statedValue?: number;       // for numeric claims: the number the AI wants to show
  unit?: string;
  formula?: FormulaId;        // how statedValue should be recomputed from citations
  inputs?: Record<string, string>; // formula arg name -> SourceRow.id
  citations: SourceRow[];     // every row this claim leans on (>=1 or it's UNGROUNDED)
  tolerancePct?: number;      // allowed relative error for numeric match (default 0.5%)
}

export type Verdict = "VERIFIED" | "PARTIAL" | "UNGROUNDED" | "STALE";

export interface VerifyResult {
  verdict: Verdict;
  confidence: number;         // 0..1
  recomputed?: number;        // value re-derived from citations (numeric claims)
  deltaPct?: number;          // |stated - recomputed| / |recomputed|
  grounded: boolean;          // every sub-claim matched to a passage/row
  reasons: string[];          // human-readable trace ("Revenue FY25 recomputed from EDGAR row …")
  escalate: boolean;          // true => route to human review
  checkedAt: string;          // ISO timestamp
}

export interface VerifyOptions {
  now?: Date;                 // injectable clock (testing + STALE checks)
  stalenessDays?: number;     // numeric data older than this => STALE (default 2 for prices, 400 for filings)
  minConfidence?: number;     // below this => escalate (default 0.75)
}
```

---

## 3. Deterministic recompute — `src/lib/verification/recompute.ts`

A **formula registry**: each `FormulaId` maps to a pure function over named `SourceRow` inputs. The LLM's arithmetic is never trusted — the number is re-derived here and compared to `statedValue`.

```ts
export type FormulaId =
  | "identity"            // value = inputs.a (passthrough, must equal a cited row)
  | "sum" | "difference"
  | "ratio"              // a / b
  | "pct_change"         // (curr - prev) / prev
  | "growth_yoy"         // (curr - prevYear) / prevYear
  | "margin"             // numerator / revenue
  | "per_share"          // total / shares
  | "weighted_avg";      // Σ(w_i * x_i) / Σ w_i

export interface RecomputeOutput { value: number; trace: string; }

export function recompute(
  formula: FormulaId,
  inputs: Record<string, SourceRow>,
): RecomputeOutput;
```

Rules:
- Every input must be a `SourceRow` with a non-null numeric `value`; a missing/null input => throw `MissingInputError` (caught by `verify()` → `UNGROUNDED`).
- **Unit guard:** `ratio`/`margin`/`per_share` must check unit compatibility (e.g. per_share total is `USD`, shares is `shares`); mismatch => `UNGROUNDED` with a reason.
- `trace` is a one-line human explanation, e.g. `"growth_yoy = (394.3B − 383.3B) / 383.3B = 2.87%"`.
- No floating-point surprises: compare with relative tolerance (`tolerancePct`, default 0.5%), not `===`.

---

## 4. Grounding check — `src/lib/verification/grounding.ts`

```ts
export interface GroundingResult { grounded: boolean; matched: string[]; unmatched: string[]; reasons: string[]; }
export function checkGrounding(claim: Claim): GroundingResult;              // deterministic, no LLM
export async function checkGroundingLLM(claim: Claim): Promise<GroundingResult>; // server-only, for textual claims
```

- **Numeric claims:** grounded iff every `inputs` id resolves to a row in `citations` **and** recompute succeeds within tolerance. No LLM.
- **Textual claims:** grounded iff each sentence can be matched to a `citations[].passage`. The deterministic pass does normalized substring / key-figure matching; only genuinely ambiguous sentences go to `checkGroundingLLM` (server route §6), whose job is **matching, not generating** — it returns which passage supports which sentence, never new facts.
- A claim with **zero citations is always `UNGROUNDED`** (the headline rule).

---

## 5. Confidence + escalation — `src/lib/verification/confidence.ts`

```ts
export function scoreConfidence(args: {
  deltaPct?: number;          // numeric agreement (smaller is better)
  grounding: GroundingResult;
  citationCount: number;
  stale: boolean;
}): { confidence: number; escalate: boolean; reasons: string[] };
```

Scoring (keep simple + explainable, not a black box):
- Start at `1.0`. Numeric: subtract a penalty scaled by `deltaPct` beyond tolerance (exact match → no penalty; delta ≥ 5% → confidence ≤ 0.3). Textual: `matched / (matched + unmatched)`.
- `stale` caps confidence at 0.6 and sets verdict `STALE`.
- `escalate = confidence < opts.minConfidence (0.75)` **or** `!grounded`.

`verify()` composition:
1. `STALE` if any numeric citation older than `stalenessDays`.
2. else `UNGROUNDED` if `!grounded` or recompute failed.
3. else `PARTIAL` if grounded but `deltaPct` outside tolerance **or** confidence < 0.75.
4. else `VERIFIED`.

---

## 6. Optional server route — `src/app/api/verify/claim/route.ts`

Next 16 route handler (check `node_modules/next/dist/docs/` for the current route-handler signature before writing — per `AGENTS.md`). Needed only for the **textual-grounding LLM match** and to keep any model key server-side; the numeric path runs client-side with no network.

- `POST` body: `{ claim: Claim }` → `VerifyResult`.
- Reuses the existing AI route pattern in `src/app/api/ai/analyze/route.ts`.
- Must **recompute numerics server-side too** (defense in depth) and reconcile with the client result; disagreement → `escalate`.
- No secrets in the repo (CLAUDE.md §Security) — read the model key from env only.

---

## 7. UI — badge + click-through

### `src/components/verification/VerifiedBadge.tsx`
A small inline badge rendered next to any AI-surfaced number/claim.
- Props: `{ result: VerifyResult; compact?: boolean }`.
- Verdict → token (define/confirm in `globals.css`, reuse `--ag-*`, **no glow/shadow** per redesign spec):
  - `VERIFIED` → `--ag-success` (green) check — "Verified · recomputed from source".
  - `PARTIAL` → `--ag-accent` (amber) — "Partial · check derivation".
  - `STALE` → `--ag-muted` (gray) clock — "Stale · data as of …".
  - `UNGROUNDED` → `--ag-danger` (red) — **"verify — unsupported"** (never styled like a confirmed fact).
- Keyboard-focusable; opens the popover on Enter/click.

### `src/components/verification/VerifyPopover.tsx`
Click-through audit detail:
- The `recompute` **trace** line, the `statedValue` vs `recomputed` with `deltaPct`.
- Each `SourceRow`: label · value · unit · `asOf` · click-to-source `url`.
- `reasons[]` list and the confidence number.
- This is the "click any number to its source" promise from the roadmap, realized for AI output.

---

## 8. Free data sources (no paid feeds — CLAUDE.md)

Claims cite rows fetched from, in priority order:
- **SEC EDGAR** `companyfacts`/`companyconcept` (XBRL facts; authoritative for fundamentals). Add a thin client `src/lib/data/edgar.ts` (set a descriptive, non-personal User-Agent per SEC fair-access — **do not** put the user's email in it; use a generic client name).
- **Existing routes:** `/api/fundamentals`, `/api/market-data`, `/api/historical-data`, `/api/economic-data`.
- **FRED** (macro series), **US Treasury** (yields), **OpenFIGI** (symbology) as needed.

Every `SourceRow.url` must deep-link to the primary source (e.g. the EDGAR filing), not an internal page.

---

## 9. Wiring (both systems — don't forget `page.tsx`)

The Verifier is infrastructure, not a panel, so it needs **no** `GROUP_ORDER`/registry entry by itself. But the first consumer panel (e.g. a "Trust / Verification Log" panel under `ANALYSIS`, optional) must be added to **both** `src/panels/registry.ts` and the switch/dynamic-import block in `src/app/page.tsx`. For now, the badge/popover are imported directly by whatever renders AI output (start with the consumer of `src/app/api/ai/analyze`).

---

## 10. Tests — `src/lib/verification/__tests__/verifier.test.ts`

Cover the contract, not the plumbing:
1. **VERIFIED:** AAPL `growth_yoy` recomputed from two EDGAR revenue rows matches stated 2.9% within tolerance → `VERIFIED`, `escalate=false`.
2. **PARTIAL:** stated margin 25% but recompute gives 23% (delta 8%) with valid citations → `PARTIAL`, confidence < 0.75, `escalate=true`.
3. **UNGROUNDED (no citations):** numeric claim with `citations: []` → `UNGROUNDED`, `grounded=false`.
4. **UNGROUNDED (bad math):** `ratio` where recompute ≠ stated beyond tolerance and inputs don't resolve → `UNGROUNDED`.
5. **STALE:** price claim citing a quote 10 days old with `stalenessDays: 2` → `STALE`, confidence ≤ 0.6.
6. **Unit mismatch:** `per_share` with shares row tagged `USD` → `UNGROUNDED` with a unit reason.
7. **Determinism:** same `Claim` run 100× → identical `verdict`/`recomputed`/`deltaPct`.
8. **Textual grounding:** sentence matched to a `passage` → grounded; unmatched sentence → `UNGROUNDED`, listed in `unmatched`.

Use the repo's existing test runner (check `package.json` scripts; add one if none). No network in unit tests — inject `SourceRow`s and a fixed `now`.

---

## 11. Acceptance criteria

- `verify()` exists with the exact signature in §1; `npx tsc --noEmit` clean; lint clean; `next build` succeeds.
- A number the AI surfaces renders a `VerifiedBadge`; clicking it shows the recompute trace + every cited source row with working click-to-source links.
- A claim with no citations, failed recompute, or an ungrounded sentence **cannot** render as `VERIFIED` — it shows the red "verify — unsupported" state.
- Low-confidence/ungrounded claims set `escalate=true` (hook for the future human-review/audit-ledger path, frontier doc §G).
- Numeric path makes **no** network/LLM call; only textual grounding may call the server route.
- All §10 tests pass. No secrets committed; EDGAR client uses a generic User-Agent (no personal email).
- Guardrails honored: distinct NUR identity, no Bloomberg trade dress; crypto = market-data only; English-only `.ts/.tsx`.

---

## 12. Build order (smallest shippable first)

1. `types.ts` → `recompute.ts` → `confidence.ts` → `grounding.ts` (deterministic core, fully unit-tested — no UI, no network).
2. `verifier.ts` composing them + tests (§10.1–7).
3. `VerifiedBadge.tsx` + `VerifyPopover.tsx` wired to a static `VerifyResult`.
4. `src/lib/data/edgar.ts` + point the first real AI-surfaced metric through `verify()`.
5. Server route `api/verify/claim` only when textual grounding is needed.

This makes the deterministic trust guarantee shippable in step 2, before any model or data integration — the fastest path to the "recompute from a primary source" headline.
