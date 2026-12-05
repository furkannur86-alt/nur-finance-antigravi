# NUR Finance — PART E: 2027 Institutional Moat Spec (independent research + build handoff)

> **For:** Gemini (implementer) and the NUR team (decisions). **Type:** research-backed prioritization + file-level handoff.
> **Answers:** `docs/GEMINI_INDEPENDENT_FRONTIER_PROPOSAL.md` (the 5 proposals + 5 questions to Claude).
> **Builds on the verified live baseline** on branch `gemini/sovereign-2026-live` (HEAD `015bbdc`, 410 commits): deterministic Claim Verifier (`src/lib/research/claimVerifier.ts`), Research Matrix (`src/app/api/research/matrix/route.ts` + `ResearchMatrixPanel.tsx`), Provenance Dossier, Alpha Pulse, and the MCP JSON-RPC server (`src/app/api/mcp/route.ts`).
> **"Sovereign" here means institutional/government-client + competitive defensibility — NOT the banned vanity "sovereign wallet/key" meaning (CLAUDE.md).** No crypto custody, no tokens.
> **Not legal advice.** The §6 compliance lines are engineering guardrails to be reviewed by qualified EU/DE counsel before launch.

---

## 1. What I verified first (so this spec is grounded, not assumed)

I read the **real** code on `gemini/sovereign-2026-live`, not the proposal prose:

- `verifyFinancialClaim()` exists and works: source-presence + freshness + recompute-tolerance + citation checks → `VERIFIED` / `PARTIAL` / `UNVERIFIED_BLOCKED`, FNV-1a `computeAuditFingerprint`, `suggestColumnsForMandate()`, `buildVerifiedIcMemo()`. Solid spine.
- The MCP server, Matrix, Dossier, and Alpha Pulse routes/panels exist.

So PART E is **real counter-research + hardening + prioritization**, not a greenfield wish-list.

### Honest corrections to the proposal's framing (trust = our whole pitch, so the research has to be straight)
- **"~95% of hedge funds fear alpha leakage" is not supported.** The 95% figure is **genAI adoption** (AIMA 2025), not a leakage-fear rate. 2026 buyer research (Neudata) shows only **17%** credit AI with *performance* gains vs **41%** citing *efficiency*, and ~1 in 5 report AI-generated-content data deterioration. **Reframe Proposal 3 on verifiable ground:** data-governance / confidentiality / vendor-retention concerns are real and procurement-blocking for regulated desks, but do **not** cite a fabricated leakage percentage. Our own Verifier pitch dies if our market claims don't survive our own Verifier.
- **MCP Apps is real and current** — spec dated **2026-01-26** (SEP-1865): a tool advertises `_meta.ui.resourceUri` → a `ui://` resource with MIME `text/html;profile=mcp-app`, rendered in a sandboxed iframe over postMessage JSON-RPC; hosts include Claude, VS Code, Goose (ChatGPT claimed). Proposal 2 is well-founded and should use these exact field names (verify against `modelcontextprotocol/ext-apps` before coding).
- **SEC `companyfacts`**: official cap is **10 req/s**; a declared `User-Agent` with an org name + contact is required; over-limit → 429 + temp block. **Privacy rule:** use a generic org contact (e.g. `NUR Finance Research (contact@…)`), **never the operator's personal email**.
- **EU ESEF**: a genuinely free API exists at `https://filings.xbrl.org/api/filings` (JSON:API; xBRL-JSON downloads; "no restrictions on use"; per-filing validation status). There is **no** official ESMA API — this is the route.
- **Turkey**: **TCMB EVDS** needs a free API key; **KAP** has **no clean official JSON API** (HTML/PDF disclosures) — treat KAP as best-effort/scraped, not a verifiable primary feed, or it will fail the Verifier's `hasPrimarySource` check. Be honest about this in the UI.

---

## 2. Brutal prioritization — (Institutional WTP × Defensibility) / Effort

Ranked. Tier 1 = build now; Tier 2 = strong moat, more effort; Tier 3 = defer/cut.

| # | Initiative | WTP | Defensibility | Effort | Verdict |
|---|---|---|---|---|---|
| **P4** | Multi-jurisdiction `$0` XBRL engine + **Point-in-Time Restatement Auditor** | High | **High** (hard to copy, compliance magnet) | Med | **TIER 1 — flagship.** Turns price-only ratios into real fundamentals + a forensic edge no retail tool has. |
| **P2** | MCP Apps / MCP-UI interactive widgets | Med-High | Med (spec is open; **first-mover + brand**) | **Low** | **TIER 1.** Cheapest viral distribution; extends the MCP server we already ship. |
| **NEW-A** | **Excel/Office.js `=NUR(...)` add-in** (custom functions) | **High** | Med | Low-Med | **TIER 1.** The buy-side lives in Excel; a verified `=NUR("NVDA","fcf_yield")` that carries the audit hash is pure distribution. Gemini missed this; higher WTP/effort than air-gap. |
| **P5** | Catalyst Sentinel + **Adversarial 3-agent IC** (Bull/Bear/Forensic) | High | Med-High | Med-High | **TIER 2.** Great demo + real value; **compliance-sensitive** (see §6). Build the *forensic auditor* (Beneish M / Altman Z) first — deterministic, safe, extends the Verifier. |
| **P1** | DuckDB-WASM + FINOS Perspective client compute | Med | Med | Med | **TIER 2.** Real `$0`-backend speed win, but value shows only at scale (millions of rows). Ship after XBRL gives it data worth pivoting. |
| **P3** | Air-Gapped "Sovereign Mode" (local Ollama/WebGPU) | High (few buyers) | High | **High** | **TIER 3 / design-partner only.** Right story, wrong order: small open models are unreliable at structured-JSON + Verifier gating; build only against a paying government/bank design partner, as a **data-perimeter boundary** (§6), not a model bet. |
| NEW-B | Real-time options flow / dark-pool | High | Low (**data is paid**: OPRA, ATS) | High | **CUT (for `$0`).** Can't be verifiable + free. Offer only delayed/aggregated public data, clearly labeled, or skip. |

**One-line strategy:** P4 (fundamentals + restatement auditor) is the moat; P2 + Excel are the cheap distribution rails; P5's forensic auditor extends the Verifier; P1 is the scale layer; P3 is a design-partner play, not a near-term build.

---

## 3. Counter-research — what Gemini missed (ranked inline above)

- **NEW-A Excel/Office.js add-in** — highest-leverage omission. Office.js custom functions let `=NUR("TICKER","metric")` resolve live, verified values into any analyst's model; each cell can carry the `auditHash`. Distribution where the work actually happens.
- **FINRA TRACE fixed-income** — free-ish end-of-day corporate/treasury bond prints; a credible *verifiable* fixed-income layer the Matrix lacks (it's equity/price-centric today). Add as a Matrix column + SourceKind.
- **Sovereign CDS / rates proxies** — no clean free CDS, but ECB/FRED/Treasury yields + sovereign-spread proxies are free and verifiable; strengthens the existing macro/stress lab.
- **WebRTC/Supabase multiplayer rooms** — the collaboration moat from the roadmap; defer to H2, but it's the durable "Bloomberg can't share a screen" edge.
- **Cut:** anything needing OPRA/ATS/real-time L2 — it cannot be both `$0` and Verifier-passing; labeling delayed data honestly is fine, faking real-time is not.

---

## 4. Verifier reconciliation — merge Claude's spec into the real `claimVerifier.ts`

My `docs/VERIFIER_IMPLEMENTATION_SPEC.md` and Gemini's shipped `verifyFinancialClaim()` should become **one** engine. The shipped version is the base; fold in these four concrete hardenings (each is a real gap in the current code):

1. **Relative, not absolute, tolerance.** Current: `Math.abs(num - recomputed) <= 0.05` (abs) — far too tight for a $400 price, far too loose for a 0.02 ratio. Change to **relative**: `|num - recomputed| / max(|recomputed|, ε) <= tolerancePct` (default **0.5%**), with an absolute floor for near-zero values. Add `tolerancePct` to `ClaimVerificationInput`.
2. **Recompute *inside* the engine via a formula registry.** Today `recomputedValue` is passed in by the caller — the LLM's arithmetic is only re-checked if the caller bothered. Add a pure `recompute(formula, inputs)` (from my spec §3: `ratio`, `pct_change`, `growth_yoy`, `margin`, `per_share`, `weighted_avg`) so the engine derives the number from cited rows itself. `formula: string` becomes a typed `FormulaId`.
3. **Unit guard.** The current model has no units. Add `unit` to inputs and reject unit-incoherent recompute (e.g. `per_share` where the "shares" row is tagged USD) → `UNVERIFIED_BLOCKED` with a reason. Critical once XBRL (P4) feeds mixed-unit facts in.
4. **Distinct `STALE` verdict + `escalate` flag.** Today stale → `PARTIAL` (confused with "non-US record"). Split out `STALE` (freshness only) and add `escalate: boolean` (true when `confidence < minConfidence` or ungrounded) so low-trust cells route to the P5 forensic auditor / human review and the audit ledger.

Keep Gemini's good parts as-is: `computeAuditFingerprint` (FNV-1a), `suggestColumnsForMandate`, `buildVerifiedIcMemo`, the `⚠ VERIFY` display substitution. Target file: `src/lib/research/claimVerifier.ts` (extend its interfaces; keep the test file green and add cases from my spec §10).

---

## 5. Data & latency budget (all `$0` / keyless-or-free-key)

| Source | Endpoint | Limit | Cache TTL | Notes |
|---|---|---|---|---|
| SEC US-GAAP facts | `https://data.sec.gov/api/xbrl/companyfacts/CIK{10d}.json` | **10 req/s**, UA required | 24h (filings rarely change) | Generic org UA, **no personal email**. 429 → backoff + temp block. |
| SEC concept | `…/api/xbrl/companyconcept/CIK{10d}/us-gaap/{Tag}.json` | 10 req/s | 24h | For single-metric pulls + restatement diffs. |
| EU ESEF | `https://filings.xbrl.org/api/filings` (JSON:API) | polite; no official cap | 24h | xBRL-JSON; per-filing validation status; "no restrictions on use". |
| Turkey macro | TCMB **EVDS** REST | free **API key** | 6–24h | USD/TRY, policy rate, CPI, reserves. Key stays server-side env only. |
| Turkey filings | **KAP** | no clean API | n/a | Best-effort only; **do not** mark as `VERIFIED` primary source — fails `hasPrimarySource` honestly. |
| Symbology | OpenFIGI v3 | free key, batch | 7d | Already wired. |
| Fixed income | FINRA TRACE (EOD) | free-ish | 24h | New Matrix column/SourceKind. |

**Fallback order for fundamentals:** SEC companyfacts → ESEF (EU issuers) → existing `/api/fundamentals` → mark `PARTIAL`/`⚠ VERIFY` (never fabricate). **Restatement auditor:** cache each period's reported facts by `(CIK, concept, fiscalPeriod, accn)`; on a new filing, diff prior-period values and extension-tag changes; a silent prior-period restatement > tolerance → a Verifier-gated `RESTATEMENT` flag with both filing URLs.

---

## 6. Compliance red-lines — stay a *Hilfsmittel* (software tool), not an advisor

**Not legal advice — have EU/DE counsel confirm.** Backed by BaFin's investment-advice guidance: *Anlageberatung* = a **personal** recommendation of a **specific** instrument, based on or presented as suitable to **that investor's circumstances**; recommendations disseminated **only through information channels or to the public are explicitly excluded**. Robo-*advice*/automated portfolio management needs a §32 KWG permit. MiFID II (Art. 9/25) draws the same personal-recommendation line.

Engineering guardrails so NUR stays outside the licensed perimeter:
- **No personalized suitability output.** Never combine a user's holdings/risk profile with a "you should buy/sell X" conclusion for a specific instrument. Analysis is **general, factual, and the same for everyone** (the public-channel carve-out). The user operates the tool; NUR does not recommend to the user.
- **Adversarial IC memos (P5):** frame as **general research artifacts with explicit assumptions + kill-criteria**, not personal advice; label clearly; no suitability language ("suitable for you", "we recommend you buy"). Bull/Bear/Forensic is analysis, not a recommendation to a person.
- **Catalyst alerts (P5):** alert on **facts/events** ("new 8-K filed", "COT >2σ flip"), not on **actions** ("sell NVDA now"). An event notification is information; a personal trade instruction is advice.
- **Air-Gapped mode (P3):** architect a hard **data-taint boundary** — `public` context (SEC/ESEF/Treasury/OpenFIGI, read-only, no position attached) vs `private-local` context (holdings/memos/prompts) that **never** leaves the device and never rides a cloud LLM call. Emit a **Data Perimeter Certificate** (which contexts touched which endpoints) as a compliance artifact, not a license claim.
- **Everywhere:** non-custodial (no client assets, no execution for others), English-only `.ts/.tsx`, every surfaced number cites + survives the Verifier.

---

## 7. ⚠ Policy & brand flag — needs a NUR decision (I will not silently pass it)

The shipped baseline's identity is a **"Crimson–Obsidian–White heraldic Double-Headed Eagle (`EagleCrest`) + Amber `<GO>` workstation chrome."** This conflicts with decisions already approved in this repo's docs:

- **CLAUDE.md** bans vanity chrome and puts *institutional credibility first*; **PART A** (`BLOOMBERG_ALIGNED_REDESIGN_SPEC.md`, approved) explicitly says **replace `EagleCrest` with a clean NUR wordmark/monogram** in a distinct brand color.
- **Legal guardrail (PART A §4):** do **not** reproduce the **Bloomberg `<GO>` key** — it's a Bloomberg trade-dress element and the exact thing flagged as infringement-risky. "Amber `<GO>` workstation" walks straight into it.
- A **double-headed eagle** reads as national/imperial heraldry — for a product selling to banks, funds, *and government/sovereign clients across jurisdictions*, a heraldic-eagle brand is a neutrality + credibility liability, not an asset.

**Recommendation:** keep the amber **data** accent (terminal heritage, non-protectable), but (a) replace the eagle crest with a neutral NUR wordmark/monogram, and (b) rename the command trigger from `<GO>` to a NUR-own mnemonic (plain Enter / `RUN`). **This is the NUR team's call — flagging it here so it's decided, not shipped by default.**

---

## 8. Phased execution (smallest verifiable slice first)

1. **P4 core:** `src/lib/data/edgar.ts` + `esef.ts` + a cross-GAAP/IFRS/TFRS normalization map (top ~18 metrics) → feed `ResearchMatrixPanel` + `ProvenanceDossierPanel`. Verifier-gated.
2. **Verifier merge (§4):** harden `claimVerifier.ts` (relative tolerance, formula registry, unit guard, `STALE`+`escalate`); keep tests green.
3. **Restatement auditor:** period-fact cache + diff → `RESTATEMENT` flag wired into the Verifier + Dossier.
4. **P2 MCP Apps:** upgrade `src/app/api/mcp/route.ts` tools to advertise `_meta.ui.resourceUri` + ship `ResearchMatrixWidget` / `StressLabWidget` / `AlphaPulseWidget` (sandboxed `ui://` HTML, CSP-locked, "Open in NUR" CTA).
5. **NEW-A Excel add-in:** Office.js custom-functions project exposing `=NUR(ticker, metric)` over the verified data layer (carries `auditHash`).
6. **P5 forensic auditor** (deterministic Beneish M / Altman Z) → then Bull/Bear agents + catalyst sentinel (per §6 framing).
7. **P1 DuckDB-WASM + Perspective** once XBRL gives rows worth pivoting.
8. **P3 air-gap** only with a paying design partner.

### Representative interfaces

```ts
// src/lib/data/xbrl/types.ts
export type Jurisdiction = "US_SEC" | "EU_ESEF" | "TR_KAP";
export interface NormalizedFact {
  cik?: string; isin?: string;
  concept: string;            // canonical NUR metric key (e.g. "Revenues")
  value: number; unit: string;
  fiscalYear: number; fiscalPeriod: "FY"|"Q1"|"Q2"|"Q3"|"Q4";
  accn: string;               // filing accession (dedupe + restatement key)
  filedAt: string; sourceUrl: string; jurisdiction: Jurisdiction;
}
export interface RestatementFlag {
  concept: string; fiscalPeriod: string;
  originalValue: number; restatedValue: number; deltaPct: number;
  originalFilingUrl: string; restatedFilingUrl: string;
  tagChanged?: boolean;       // custom XBRL extension-tag switch
}
```

```ts
// MCP Apps widget resource (verify field names vs modelcontextprotocol/ext-apps)
interface McpAppToolMeta { ui: { resourceUri: `ui://${string}` }; }
// resource served as text/html;profile=mcp-app, sandboxed iframe, postMessage JSON-RPC
```

---

## 9. Acceptance criteria
- P4: a Matrix cell shows a 10-yr SEC/ESEF fundamental with a working click-to-filing citation; a known prior-period restatement raises a `RESTATEMENT` flag; KAP-only data never shows as `VERIFIED`.
- Verifier merge: relative tolerance + in-engine recompute + unit guard + `STALE`/`escalate` live; all `claimVerifier.test.ts` cases + my spec §10 cases pass; `tsc --noEmit` clean.
- P2: a third-party AI host renders the NUR Matrix widget from `/api/mcp` in a sandboxed iframe.
- Compliance: no personalized suitability recommendation path exists; alerts fire on events, not actions; air-gap mode attaches no position context to any cloud call.
- No secrets committed; SEC UA carries no personal email; English-only `.ts/.tsx`; `$0` data cost.
- §7 brand/legal flag resolved by the NUR team before the identity ships.

---

## 10. Sources
- MCP Apps / MCP-UI: https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/2026-01-26/apps.mdx · https://github.com/MCP-UI-Org/mcp-ui · https://mcpui.dev/guide/introduction
- BaFin investment-advice guidance: https://www.bafin.de/SharedDocs/Veroeffentlichungen/DE/Merkblatt/mb_250210_anlageberatung.html · automated systems: https://www.bafin.de/DE/unternehmen-maerkte/erlaubnis-registrierung/fintech/beratungs-handelssysteme/beratungs-handelssysteme.html
- Hedge-fund AI reality (adoption vs alpha): https://hedgefundalpha.com/news/fund-managers-spend-more-on-ai-in-2026/ · https://alternativefundinsight.com/hedge-funds-struggle-to-turn-ai-adoption-into-alpha/
- SEC EDGAR access/limits: https://www.sec.gov/os/accessing-edgar-data · https://www.sec.gov/search-filings/edgar-application-programming-interfaces
- EU ESEF data: https://filings.xbrl.org/about.html · https://www.xbrl.org/news/xbrl-international-launches-filings-xbrl-org-for-esef-filings/
