# NUR Finance — Tier 2 #2–#3: Adversarial IC Committee + Catalyst Sentinel (Gemini handoff spec)

> **For:** Gemini (implementer). **Type:** file-level implementation spec — build this.
> **Builds on the verified live baseline** `gemini/sovereign-2026-live` (HEAD `d17127c`): hardened Verifier (`independentlyRecomputed` + real `https` citation gate), SEC XBRL + Altman Z″ + Beneish M-Score (`edgarXbrl.ts`), Research Matrix, `verifyFinancialClaim`, `fetchSecXbrlAudit`, Alpha Pulse, `secFetchWithRateLimit`.
> **Prereq confirmed done:** Findings A–H + Tier 2 #1. This is Tier 2 #2 (Adversarial IC) + #3 (Catalyst Sentinel).
> **Not legal advice.** §4 compliance lines are engineering guardrails for IP/EU counsel to confirm.

---

## 0. The one hard rule (why this is a moat, not a chatbot)
Everything here sits behind the Verifier. **No LLM-authored number is ever displayed.** The agents argue over a **pre-computed, pre-verified fact set**; any numeric assertion an agent produces is matched back to a verified cell's value + `auditHash`, or it is stripped / shown as "⚠ unsupported — verify", never as fact. The **Forensic Auditor is deterministic (no LLM)** and can veto. That is the difference between NUR's IC and a generic "AI stock debate."

---

## 1. Adversarial 3-Agent IC Committee (Tier 2 #2)

Reconcile with the existing nav entry `ai-debate` ("4-Agent Council", F11 in `WorkspaceNavigation.tsx`) — make this the **real engine behind that view**, don't add a new nav group.

### 1.1 Fact set (built first, fully verified — no LLM)
`src/lib/research/icFactSet.ts`
- Input: a symbol (or an existing `MatrixRunResponse`).
- Assembles from existing engines: the Matrix row (price/return/Sharpe/MaxDD/RSI, each already recomputed), `fetchSecXbrlAudit` (10-yr fundamentals, margins, FCF, Altman Z″, Beneish M, restatements), dossier (OpenFIGI, SEC filings), Alpha Pulse macro (COT, TGA, Polymarket, VIX).
- Every numeric fact is a `FormulaSourceRow` already passed through `verifyFinancialClaim` (status + `auditHash` + `citationUrl`). **Blocked/partial facts are marked, not dropped** (the Bear needs to see gaps).

```ts
export interface IcFact {
  key: string;              // "fcf_margin", "altman_z", "beneish_m", "restatements"...
  label: string;
  value: number | string | null;
  display: string;
  status: VerificationStatus;   // from verifyFinancialClaim
  auditHash: string;
  citationUrl?: string;
}
export interface IcFactSet { symbol: string; entityName: string; asOf: string; facts: IcFact[]; auditHash: string; }
export async function buildIcFactSet(symbol: string): Promise<IcFactSet>;
```

### 1.2 The three agents
`src/lib/research/adversarialIc.ts` — orchestrates over the existing AI route (`src/app/api/ai/analyze`). Low temperature. Each agent is handed **only** the `IcFactSet` (as a compact table) + its role prompt.
- **Bull** — strongest evidence-based long thesis; must quote `IcFact` keys it relies on; no new numbers.
- **Bear / Short-seller** — attacks valuation, drawdown, macro-stress sensitivity, and specifically **any Beneish flag, restatement, or non-VERIFIED fact**.
- **Forensic Auditor — DETERMINISTIC, no LLM.** Pure function over the fact set:
  - Kill-criteria (configurable), e.g. `beneishM > -1.78` → manipulation screen flag; `altmanZone === "DISTRESS"`; `restatements > 0`; any cited fact not `VERIFIED`.
  - Emits `{ verdict: "PASS" | "WATCH" | "FAIL", killCriteriaHit: string[], altmanZ, beneishM, restatements, verifiedFactRatio }`.
  - Has **veto**: if a kill-criterion fires, the committee output is capped (no "clean long" synthesis can override a FAIL; it's shown as FAIL + reasons).

```ts
export interface AgentArgument { role: "BULL"|"BEAR"; points: Array<{ text: string; citesFactKeys: string[] }>; }
export interface ForensicVerdict { verdict: "PASS"|"WATCH"|"FAIL"; killCriteriaHit: string[]; altmanZ: number|null; beneishM: number|null; restatements: number; verifiedFactRatio: number; }
export interface IcDebateResult {
  factSet: IcFactSet; bull: AgentArgument; bear: AgentArgument; forensic: ForensicVerdict;
  synthesis: string;          // factual, non-advisory (see §4)
  auditId: string; auditHash: string; generatedAt: string; costUsd: 0;
}
export async function runAdversarialIc(symbol: string): Promise<IcDebateResult>;
```

### 1.3 Anti-hallucination post-check (mandatory)
After the LLM returns Bull/Bear text, run `guardAgentNumbers(text, factSet)`:
- Extract numeric tokens from each agent point; each must map to an `IcFact` (value within the Verifier's relative tolerance) → keep + attach its `auditHash`.
- Any number with no matching verified fact → strip the clause or replace with "⚠ unsupported — verify". Log it. An agent cannot smuggle a fabricated figure into the memo.

### 1.4 API + UI
- `src/app/api/research/ic-debate/route.ts` — `POST {symbol}` → `IcDebateResult`. Reuses `secFetchWithRateLimit` for any SEC calls.
- `src/components/intelligence/AdversarialIcPanel.tsx` — three columns (Bull / Bear / Forensic verdict) + a synthesis footer. Every numeric chip carries the Verifier badge + click-to-source. Wire to the existing `ai-debate` view id in `page.tsx` + registry (both wiring systems).
- 1-click **"Export verified IC memo"** reuses `buildVerifiedIcMemo` (already in `claimVerifier.ts`), appended with the Forensic verdict + kill-criteria.

---

## 2. Catalyst Sentinel (Tier 2 #3)

`src/lib/intelligence/catalystSentinel.ts` — pure, free-data detectors returning **factual events**, never actions.

```ts
export type CatalystKind = "SEC_8K" | "SEC_10Q" | "FORM4_CLUSTER" | "COT_SIGMA_FLIP" | "POLYMARKET_SHOCK" | "VIX_REGIME_BREAK";
export interface CatalystEvent {
  kind: CatalystKind; symbol?: string; severity: "INFO"|"NOTABLE"|"HIGH";
  factSummary: string;      // "NVDA filed an 8-K (Item 2.02)"  — a fact, not advice
  value?: number; threshold?: number; asOf: string; sourceUrl: string; auditHash: string;
}
export async function scanCatalysts(watchlist: string[]): Promise<CatalystEvent[]>;
```

Detectors (all `$0`, via existing feeds + `secFetchWithRateLimit`):
- **SEC_8K / SEC_10Q** — new filing since last scan via EDGAR submissions (`data.sec.gov/submissions/CIK…json`).
- **FORM4_CLUSTER** — ≥N insider Form 4 buys within a window (EDGAR).
- **COT_SIGMA_FLIP** — CFTC COT net position move > 2σ (reuse Alpha Pulse COT).
- **POLYMARKET_SHOCK** — a tracked macro market moves > 15pp (reuse Alpha Pulse Polymarket).
- **VIX_REGIME_BREAK** — VIX crosses a regime threshold.

### 2.1 Scheduling + delivery
- `src/app/api/intelligence/catalyst-sentinel/route.ts` — `GET?watchlist=…` runs `scanCatalysts`; idempotent (dedupe by `kind|symbol|asOf`, persist last-seen in Supabase).
- Fire it from the **scheduled-task infra** (not a client loop). On new events → deliver as a **notification** (browser push / email). Optionally attach a link to the IC debate for context.
- **State:** a Supabase table `catalyst_events` (dedupe + an audit ledger, ties into frontier doc §G).

---

## 3. Data & limits (reuse, don't re-add)
- SEC: **always** through `secFetchWithRateLimit` (≤~4.7 req/s + 429 backoff) — the sentinel's submissions polling and Form-4 scans must share it.
- No new paid feeds. COT/Polymarket/VIX come from the existing Alpha Pulse route. Generic SEC User-Agent, **no personal email**.

---

## 4. Compliance red-lines (§32 KWG *Hilfsmittel* / MiFID II) — not legal advice
- **No personalized suitability.** The IC debate is **general research, identical for every user**, with explicit assumptions + kill-criteria — the BaFin public-channel carve-out. Never combine a user's holdings/risk profile with a specific buy/sell conclusion.
- **Synthesis wording:** factual + conditional only ("Forensic verdict: WATCH — Beneish M −1.18 exceeds −1.78 on an SGI-driven growth screen"). **Never** "we recommend you buy/sell", "suitable for you", or a price target framed as advice. Bull/Bear are *arguments over facts*, not recommendations to a person.
- **Catalyst alerts fire on events, not actions** — "NVDA filed an 8-K" / "COT flipped >2σ", never "sell NVDA now".
- **Beneish/Altman are screens, not accusations** — label them "manipulation-risk screen" / "distress screen" with the formula + that high-growth firms (high SGI) commonly trip Beneish. Avoid defamatory phrasing about a real company.
- Non-custodial; English-only `.ts/.tsx`; every number cites + survives the Verifier; the Forensic auditor's veto is deterministic and logged.

---

## 5. Files
- New: `src/lib/research/icFactSet.ts`, `src/lib/research/adversarialIc.ts`, `src/lib/intelligence/catalystSentinel.ts`, `src/app/api/research/ic-debate/route.ts`, `src/app/api/intelligence/catalyst-sentinel/route.ts`, `src/components/intelligence/AdversarialIcPanel.tsx`.
- Edit (both wiring systems): `src/app/page.tsx` + `src/panels/registry.ts` — point the existing `ai-debate` view at `AdversarialIcPanel`.
- Reuse: `verifyFinancialClaim`, `recomputeFormula`, `buildVerifiedIcMemo`, `fetchSecXbrlAudit`, `computeForensicScorecard`, `secFetchWithRateLimit`, Alpha Pulse route.
- Supabase: `catalyst_events` table (dedupe + ledger).

## 6. Tests
- `adversarialIc.test.ts`: Forensic verdict is deterministic (same fact set → same verdict); a kill-criterion (`beneishM > -1.78`) forces `FAIL`/`WATCH` and caps synthesis; `guardAgentNumbers` strips a fabricated figure not in the fact set.
- `catalystSentinel.test.ts`: each detector fires on a crafted fixture and is idempotent (no duplicate event for the same `kind|symbol|asOf`); COT σ-flip and Polymarket 15pp thresholds trigger exactly at the boundary.
- No network in unit tests (inject fixtures + a fixed clock, per the verifier's `nowMs` pattern).

## 7. Acceptance criteria
- An IC debate on a symbol shows Bull/Bear/Forensic; **every numeric chip is VERIFIED + click-to-source**; a fabricated agent number cannot render as fact.
- A kill-criterion (Beneish/Altman-DISTRESS/restatement/non-verified fact) forces a non-PASS verdict and the veto holds.
- The sentinel detects a new 8-K / COT σ-flip on fixtures, dedupes, and emits an event with a working `sourceUrl` + `auditHash`; it fires from a scheduled task and delivers a notification, not a trade instruction.
- No personalized-suitability path exists; synthesis contains no advice language.
- `tsc --noEmit`, lint, `next build`, Vitest green; `$0` data cost; SEC calls go through the shared limiter.

## 8. Build order (smallest verified slice first)
1. `icFactSet.ts` (verified fact assembly) + tests — no LLM, no UI.
2. Forensic auditor (deterministic verdict + kill-criteria + veto) + tests — the trust anchor.
3. `guardAgentNumbers` + Bull/Bear over the AI route → `ic-debate` API.
4. `AdversarialIcPanel` wired to the existing `ai-debate` view.
5. `catalystSentinel.ts` detectors + idempotent route + Supabase ledger.
6. Schedule the sentinel + notification delivery.
