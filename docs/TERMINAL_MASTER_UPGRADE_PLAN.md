# NUR Finance Terminal — Master Upgrade Plan

> Scope: the most comprehensive, developer-ready upgrade plan for the NUR terminal surfaces.
> Three goals, in order of leverage:
> 1. **Zero-cost feature parity** — Bloomberg/Reuters-grade capabilities we can ship using free/open data and pure client logic.
> 2. **Fill the gaps** — the specific things Bloomberg Terminal and Refinitiv Eikon have that we do not.
> 3. **Engineering efficiency** — architecture so the next 100 features cost half as much to build.
>
> Status snapshot (verified against the repo): Next.js 16.3.3 / React 19 / Tailwind 4 / Zustand / Supabase / EODHD + FRED + Yahoo. ~169 registered panels, two independent terminal engines, ~100 panels dumped into the `ANALYSIS` group, and significant policy-violating residue still on disk.

---

## 0. Current-state diagnosis (what the repo actually looks like today)

| Area | Finding | Consequence |
|---|---|---|
| **Two command engines** | `components/terminal/NURTerminalPanel.tsx` (657 lines, 25+ commands, **all hardcoded/fake data**) and `components/terminal/TerminalPanel.tsx` (271 lines, 7 commands, **real API**). Zero shared code. A local `omni-engine.ts` exists on disk but is **not in the repo**. | Two sources of truth; fake data in the flagship panel destroys institutional credibility. |
| **Design tokens split** | `NURTerminalPanel` uses hardcoded hex (`#00d4aa` etc.); `TerminalPanel` + registry use CSS custom properties (`--ag-accent`). | No theming, inconsistent look, re-skinning is manual. |
| **Panel group bloat** | `src/panels/registry.ts` (1075 lines): `ANALYSIS` holds ~100 of ~169 panels. `GROUP_ORDER` is correct (`CORE, MARKETS, TRADING, ANALYSIS, RISK, MEDIA, SOCIAL`) but navigation is unusable because one menu is a dumping ground. | Users can't find anything; violates "categorized navigation" UX principle. |
| **Policy-violating residue on disk** | `hardhat` + `@openzeppelin/contracts` in devDeps (smart contracts), `lib/crypto/sovereignWallet.ts`, `lib/verification/onchain.ts`, `components/sovereign/`, `components/kids/`, `components/geophysics/` (mining), `lib/geo/tacticalUnits136.ts`, `cyberWarfareData.ts`, `osintIntelligenceEngine.ts`, `deepEarthExplorationEngine.ts`, `mineralResources.ts`, and API routes `verify-invitation`, `verify-sovereign-key`. | Directly contradicts CLAUDE.md content policy and "no invitation system / no usage-history gatekeeping." An institutional buyer auditing this repo would walk. Also dead weight on the bundle and the build. |
| **No shared panel shell** | Each of 169 panels hand-rolls header/status/loading/error/empty states. | Every new panel is expensive; look drifts. |
| **No data-fetch layer** | Panels call `fetch()` directly; no cache, dedup, retry, rate-limit, or schema validation. | Duplicate requests, hammering free APIs into rate limits, runtime crashes on schema drift. |
| **No symbology** | No ticker↔exchange↔FIGI↔RIC resolution. | Can't do Bloomberg Yellow-Key or Reuters RIC input; ambiguous tickers break panels. |
| **Polling, not streaming** | "Live" panels poll REST on intervals. | Not real-time, wasteful, won't scale to a blotter. |
| **No tests, no CI gate** | No Vitest/Playwright, no typecheck-on-PR. | Regressions ship silently; refactors are scary. |

---

## 1. North-star architecture (where we are going)

```
                          ┌─────────────────────────────┐
  UI surfaces             │  Command bar  ·  Dock panels │
  (all consume the SDK)   │  Palette      ·  Launchpad    │
                          └───────────────┬─────────────┘
                                          │
        ┌─────────────────────────────────┼──────────────────────────────┐
        │                                 │                              │
 ┌──────▼───────┐              ┌──────────▼─────────┐          ┌─────────▼────────┐
 │ Command/omni │              │   Panel SDK        │          │  Symbology svc   │
 │ engine       │              │ (PanelShell, hooks)│          │ (OpenFIGI/RIC/YK)│
 │ grammar+regs │              └──────────┬─────────┘          └─────────┬────────┘
 └──────┬───────┘                         │                              │
        └──────────────┬──────────────────┴──────────────┬───────────────┘
                       │                                  │
              ┌────────▼─────────┐              ┌─────────▼──────────┐
              │  Data client     │              │  Context bus       │
              │ cache/dedup/retry│              │ (symbol link grps) │
              │ zod validation   │              │  Zustand           │
              └────────┬─────────┘              └────────────────────┘
                       │
        ┌──────────────┼───────────────────────────────┐
        │              │                                │
   ┌────▼───┐    ┌─────▼────┐   ┌──────────┐   ┌────────▼─────┐
   │ EODHD  │    │  FRED    │   │ SEC EDGAR│   │ WebSocket hub│  … free providers
   └────────┘    └──────────┘   └──────────┘   └──────────────┘
```

Four new core pieces, everything else plugs into them:
1. **Omni command engine** (one grammar, one registry).
2. **Panel SDK** (`PanelShell` + `usePanelData`, `useSymbolContext`).
3. **Data client** (cache / dedup / retry / rate-limit / zod).
4. **Symbology + context bus** (ticker resolution + cross-panel symbol linking).

---

## 2. PHASE 0 — Alignment & purge (credibility + build speed) · ~2–3 days

This is the cheapest, highest-credibility win and it makes every later phase faster (smaller tree, fewer distractions, faster builds).

**0.1 Remove policy-violating modules** (CLAUDE.md forbids these explicitly):
- Delete dirs: `src/components/sovereign/`, `src/components/kids/`, `src/components/geophysics/`.
- Delete libs: `src/lib/crypto/sovereignWallet.ts`, `src/lib/verification/onchain.ts`, `src/lib/geo/tacticalUnits136.ts`, `cyberWarfareData.ts`, `osintIntelligenceEngine.ts`, `deepEarthExplorationEngine.ts`, `mineralResources.ts`.
- Delete routes: `src/app/api/verify-invitation/`, `src/app/api/verify-sovereign-key/`.
- Remove devDeps: `hardhat`, `@nomicfoundation/hardhat-toolbox`, `@openzeppelin/contracts` from `package.json`; delete any `contracts/`, `hardhat.config.*`.
- Grep for orphan imports/registry entries after deletion (`grep -rn "sovereign\|geophysics\|tacticalUnits\|onchain\|invitation" src`), remove dangling panel registrations.

**0.2 Keep the legitimate geo/intel that affects markets** — CLAUDE.md allows "Geopolitical intelligence (as it affects markets)." Keep `NurEarth3DGlobe` but (a) default to Canvas2D, WebGL on-demand, (b) ensure `renderer.dispose()` + geometry/texture cleanup on unmount (UX principle). Reclassify it under an **Intelligence** sub-menu, not the ANALYSIS dump.

**0.3 Re-group the 169 panels.** `ANALYSIS` must not hold ~100 entries. Introduce sub-groups within the existing `GROUP_ORDER` (labels only, no new top-level groups):
- MARKETS → Equities, FX, Rates, Commodities, Crypto-data
- ANALYSIS → Fundamentals, Quant, Technicals, Intelligence, ESG/Credit
- RISK → VaR/Stress, Exposure, Compliance
- Add a `subGroup` field to `PanelEntry` and render nested dropdowns in `ModuleLauncher`/`Sidebar`.

**0.4 Purge Turkish strings from `.ts/.tsx`** (CLAUDE.md: all content English). `grep -rnP "[çğıöşüÇĞİÖŞÜ]" src --include=*.ts --include=*.tsx`.

**Deliverable:** smaller, policy-clean tree; navigable menus; faster `next build`. No behavior regressions in legitimate panels.

---

## 3. PHASE 1 — Foundation (the four core pieces) · ~1.5–2 weeks

### 1.1 Unified Omni command engine → `src/lib/terminal/omni-engine.ts`
Single registry consumed by **all four surfaces** (NURTerminalPanel, TerminalPanel, command palette, and a new global command bar). Replace the fake-data engine entirely.

- **Command model:** `{ id, aliases[], group, argsSpec, minPlan, run(ctx): Promise<Block[]> }`.
- **Function-code grammar (Bloomberg-style):** `TICKER <YELLOW-KEY> FUNCTION` → `AAPL US Equity DES`. Parser resolves the security via the symbology service, then dispatches the function (`DES`, `GP`, `FA`, `EE`, `DVD`, `RV`, `HDS`, `GIP`, `ECO`, `N`, `TOP`, `WIRP`, `OMON` …). Reuters/Eikon RIC input (`AAPL.O`, `EUR=`) accepted by the same parser.
- **Output = typed render blocks** (`table`, `quote`, `chart`, `text`, `grid`, `heatmap`, `error`) so terminals and palette render identically and we can snapshot-test.
- **Discovery:** `HELP`, fuzzy autocomplete, "did you mean", function catalog (mirrors Bloomberg's `F1`/function finder — a free killer feature).
- **Everything hits the data client.** No command returns hardcoded numbers.

**Migration:** port the 25 fake commands' *intent* onto real endpoints (the repo already has `market-data`, `historical-data`, `fundamentals`, `news-feed`, `economic-data`, `screener`, `global-markets`, `indicators`, `backtest`, `conflicts`, `geo`, `social`, `content` routes). Delete `NURTerminalPanel`'s private engine; make it a thin renderer over omni-engine.

### 1.2 Panel SDK → `src/components/ui/PanelShell.tsx` + `src/lib/panels/usePanelData.ts`
- `<PanelShell title status dataMode minPlan onSymbolChange>` renders the standard chrome: header, status chip, data-mode badge (demo/delayed/live), loading skeleton, error boundary, empty state, export button, "pop-out" and link-group color dot.
- `usePanelData(key, fetcher, opts)` → wraps the data client (loading/error/stale/refetch).
- `useSymbolContext(groupId)` → reads/writes the linked symbol (see 1.4).
- **Payoff:** a new panel becomes ~40 lines instead of ~400. Refactor the 10 biggest panels onto it as proof, then migrate incrementally.

### 1.3 Data client → `src/lib/data/client.ts`
- Thin typed wrapper over `fetch` with: in-memory + `sessionStorage` cache (TTL per feed), request **dedup** (same key in flight = one request), retry w/ backoff, **per-provider rate-limit queue** (critical for free tiers), and **zod** response validation that fails *soft* (logs schema drift, returns best-effort) — this directly fixes the "probe live schemas" fragility.
- Optional: add **TanStack Query** (free) instead of hand-rolling cache/dedup; it's the industry standard and removes a lot of this code. Recommended.
- One typed module per provider under `src/lib/providers/*` so panels never see raw URLs.

### 1.4 Symbology + context bus
- **Symbology service** `src/lib/terminal/symbology.ts` using **OpenFIGI** (Bloomberg's *own* free open-symbology API, no cost): map any ticker → FIGI + exchange + security type, and parse Yellow-Key / RIC. This is how we legitimately support Bloomberg- and Reuters-style input.
- **Context bus** (Zustand slice): Bloomberg's single best feature is **linked panels by color group**. A user types a symbol in one panel, every panel in the same color group retargets. Pure client state, zero data cost, massive UX win. Implement 4–6 color groups (A/B/C…) + "global" context.

---

## 4. PHASE 2 — Core terminal UX to match the Bloomberg feel · ~2 weeks

- **Global command bar** (always-on, top of terminal): type `AAPL US Equity GP ⏎`. Keyboard-first. Backed by omni-engine.
- **Launchpad / layouts:** save & restore dock layouts to Supabase per user (Bloomberg Launchpad). Named workspaces, quick-switch.
- **Panel numbering & hotkeys:** `1`–`4` to focus panels, `/` to focus command bar, `g` prefixes (`g c` charts, `g n` news) — vim-like, discoverable via a shortcut overlay (`?`).
- **High-density theme:** Bloomberg black + amber default via tokens (already have `--ag-*`); kill all hardcoded hex. Light theme as alt.
- **Streaming hub** `src/lib/data/ws-hub.ts`: one multiplexed WebSocket; panels subscribe to symbols; fan-out to the context bus. Replace per-panel polling. (Free sources: Finnhub WS free tier for US equities/FX/crypto trades; fall back to polling where no WS.)
- **Virtualized blotters/tables:** custom windowing (or `@tanstack/react-virtual`, free) so watchlists/news/options chains stay 60 FPS.
- **Per-panel error boundaries:** one panel crash never kills the dock.
- **Export everywhere:** CSV/clipboard/PNG from any `table`/`chart` block.

---

## 5. PHASE 3 — Close the Bloomberg/Reuters feature gap (what they have, we don't)

Each item below is mapped to a **free** data source so it costs engineering time only, not data fees.

| Bloomberg/Reuters capability | Function code | We build | Free data source |
|---|---|---|---|
| Security description / profile | `DES` | Profile panel + command | EODHD fundamentals · **SEC EDGAR** |
| Financial analysis (statements, ratios) | `FA` | Statements + ratio trend | **SEC EDGAR XBRL `companyfacts`** (free, no key) · EODHD |
| Earnings estimates & surprises | `EE`/`ERN` | Estimates vs actual, drift | **Finnhub** free · EODHD |
| Dividends & calendar | `DVD` | Dividend history + calendar | EODHD · Finnhub |
| Relative value / comps | `RV` | Peer multiples table | SEC EDGAR + screener |
| **Ownership / 13F holders** | `HDS` | Institutional holders, Δ QoQ | **SEC EDGAR 13F** (free) |
| **Insider transactions** | `GPTR`/insiders | Form 4 feed | **SEC EDGAR Form 4** (free) |
| **Company filings** | `CF` | Filings viewer (10-K/Q/8-K) | **SEC EDGAR** (free) |
| Supply chain | `SPLC` | Suppliers/customers graph | EDGAR text + public datasets (partial) |
| Economic calendar | `ECO` | Event calendar w/ consensus | **Finnhub**/TradingEconomics free · FRED releases |
| Rate-hike probabilities | `WIRP` | Implied policy path | Derive from **Treasury** curve + FRED |
| Yield curve & auctions | `YCRV`/`YAS` | Live curve + spreads | **Treasury FiscalData** (free, no key) |
| FX cross-rate matrix | `WCRS`/`FXFM` | Cross matrix + forwards | **ECB / Frankfurter** (free) · Finnhub |
| Options monitor & vol surface | `OMON`/`OVDV` | Chain + Greeks + IV surface | EODHD options · compute Greeks client-side |
| Equity screener | `EQS` | Multi-factor screen | existing `screener` route + EDGAR facts |
| News + sentiment | `N`/`NSE`/`TOP` | Tagged stream + sentiment | existing `news-feed`/RSS + `ai/analyze` route |
| Market heatmap | `IMAP` | Sector/index heatmap (Canvas2D) | global-markets route |
| Credit / CDS / ratings | `CDSW` | Spread & rating panel | FRED (credit spreads) · public rating actions |
| ESG | `ESG` | ESG scores panel | public ESG datasets / free tiers |
| Messaging (IB chat) | `IB`/`MSG` | SOCIAL group chat | Supabase realtime (free) |
| Alerts | `ALRT` | Rule builder + triggers | existing `alerts` route + client rules |
| Excel/API access | `BQL`/API | Documented REST + WS + API keys | our own routes (institutional tier) |
| Backtesting / strategy | `BT` | Strategy lab | existing `backtest` route + `strategies` lib |
| Scenario / stress (risk) | `MARS` | Shock scenarios, VaR | compute client-side from history |

**Highest-leverage additions (institutional buyers notice these immediately, all free):**
1. **SEC EDGAR integration** → real `FA`, `HDS` (13F ownership), insider Form 4, filings. This single provider gives genuinely institutional-grade, audit-defensible data for $0.
2. **Treasury + ECB** → real yield curve, auctions, FX matrix.
3. **Finnhub free tier** → real-time-ish quotes (WS), earnings/economic calendars, recommendations.
4. **OpenFIGI** → the symbology that makes Yellow-Key/RIC input real.

---

## 6. PHASE 4 — Differentiators (modern-web wins Bloomberg can't easily match)

These are *free* and lean on our being a modern web/Electron app, not a 1990s terminal:
- **Shareable deep links & snapshots** — any layout/command state encodes to a URL; share a workspace.
- **AI co-pilot wired to real panels** — the `ai/analyze` + `ai/tts` routes already exist; let the AI *drive* omni-engine commands and narrate results (briefings). Keep it to professional broadcast roles per CLAUDE.md (Global Macro Anchor, Rates Host, FX/Commodities Strategist, etc.) — no character personas.
- **Responsive + mobile** — Bloomberg Anywhere is clunky; a clean responsive terminal is a real edge.
- **Collaborative workspaces** via Supabase realtime (shared layouts, chat, annotations).
- **Instant onboarding** — free tier, instant checkout per CLAUDE.md pricing principles (no invitation/gatekeeping — which is also why PHASE 0 deletes the invitation/sovereign-key routes).

---

## 7. Engineering efficiency & DX (so the next 100 features are cheap)

| Investment | Payoff |
|---|---|
| **Panel SDK (1.2)** | New panel 40 lines not 400; consistent UX for free. |
| **Data client / TanStack Query (1.3)** | No duplicate fetches, no rate-limit bans, no schema-drift crashes. |
| **One command engine (1.1)** | One place to add a command; all surfaces get it. |
| **zod schemas at the edge** | Runtime safety against free-API drift; types generated from schemas. |
| **Provider modules `lib/providers/*`** | Swap/augment a data source without touching panels. |
| **Vitest** unit tests for engine + parser + providers | Refactor without fear; snapshot the render blocks. |
| **Playwright smoke tests** (preinstalled in this env) | Each panel mounts, fetches, renders, unmounts clean (catches the WebGL-leak class of bug). |
| **CI gate**: `tsc --noEmit` + `eslint` + `next build` on PR | Regressions blocked before merge. |
| **Delete dead code (PHASE 0)** | Smaller bundle, faster builds, less cognitive load. |
| **Error boundaries + Suspense per panel** | Resilience; partial failures don't nuke the dock. |
| **Streaming hub (one WS)** | O(1) connections instead of O(panels) polls. |
| **Storybook (optional)** | Build/QA panels in isolation. |

**New deps proposed (all free/MIT):** `@tanstack/react-query`, `@tanstack/react-virtual`, `zod`, `vitest` + `@testing-library/react`, (optional) `storybook`. No paid services anywhere in this plan.

---

## 8. Free data-source map (keep handy)

- **EODHD** (have) — EOD, intraday, fundamentals, options, dividends.
- **FRED** (have) — US/global macro, releases, credit spreads.
- **Yahoo Finance** (have, unofficial) — quotes, charts fallback.
- **SEC EDGAR** (free, no key) — filings, XBRL `companyfacts` (statements), 13F ownership, Form 4 insiders. *Add first.*
- **OpenFIGI** (free, key optional) — symbology / FIGI / Yellow-Key resolution.
- **US Treasury FiscalData** (free, no key) — par yield curve, auctions.
- **ECB / Frankfurter** (free, no key) — FX reference rates, history.
- **Finnhub** (free tier) — WS quotes, earnings & economic calendars, recommendations, insiders.
- **Alpha Vantage / Tiingo** (free tiers) — FX, indicators, fallback.
- **World Bank / IMF / OECD** (free) — long-run macro.
- **GDELT** (free) — market-relevant geopolitical events (feeds the legit Intelligence panel).
- **CoinGecko** (free) — crypto *market data* only (quotes/levels) — never mining, never token issuance (CLAUDE.md).
- **Supabase realtime** (have) — chat, shared layouts, alerts fan-out.

---

## 9. Prioritized backlog (impact × effort)

**Do now (high impact, low effort):**
1. PHASE 0 purge + re-group panels.
2. Omni-engine skeleton + move it into the repo; kill fake data in NURTerminalPanel.
3. Data client (or TanStack Query) + 3 provider modules (EODHD, FRED, EDGAR).
4. PanelShell + migrate top 10 panels.
5. Context bus (color-group symbol linking) + global command bar.

**Next (high impact, medium effort):**
6. SEC EDGAR suite: `FA`, `HDS`, insiders, filings viewer.
7. Symbology (OpenFIGI) + Yellow-Key/RIC parsing.
8. Treasury yield curve + ECB FX matrix.
9. Launchpad layouts (Supabase) + hotkeys/shortcut overlay.
10. Streaming hub (Finnhub WS) + virtualized blotter.

**Then (differentiators / depth):**
11. Economic calendar, earnings calendar, `WIRP`.
12. Options monitor + vol surface + client-side Greeks.
13. AI briefings driving omni-engine.
14. Heatmaps, `RV` comps, ESG/credit panels.
15. Documented REST/WS API for institutional tier.

**Always-on (DX):** Vitest + Playwright + CI gate land alongside PHASE 1 and gate every PR after.

---

## 10. Risks & guardrails

- **Free-tier rate limits** — the data client's per-provider queue + caching is mandatory, not optional. Centralize keys server-side (API routes), never client-side (Security section of CLAUDE.md). Keys stay in env vars only.
- **Schema drift on unofficial APIs** — zod soft-validation + provider modules isolate blast radius.
- **WebGL leaks** — Playwright mount/unmount test + mandatory `dispose()` cleanup (globe already flagged).
- **Scope creep in ANALYSIS** — enforce sub-group taxonomy; PR template rejects new top-level groups (GROUP_ORDER is frozen per CLAUDE.md).
- **Policy regressions** — a CI grep check fails the build if any forbidden term (`sovereign`, `galactic`, `mining`, `onchain`, `invitation`, smart-contract deps) reappears.
- **Don't break legitimate features during PHASE 0** — delete only policy-violating modules; reclassify the market-relevant geo/intel rather than deleting it.

---

### One-paragraph summary for the team
Collapse the two terminals into a single real-data **omni command engine**, stand up a **Panel SDK + data client + symbology/context bus** so panels become cheap and consistent, then use **free institutional-grade sources — above all SEC EDGAR, Treasury, ECB, Finnhub and OpenFIGI** — to deliver Bloomberg/Reuters staples we lack (FA, 13F ownership, insiders, filings, yield curve, FX matrix, economic/earnings calendars, options/vol, Yellow-Key/RIC input, linked panels, Launchpad layouts). Before any of it, run **PHASE 0**: delete the policy-violating crypto/sovereign/kids/mining/smart-contract residue, de-bloat the ANALYSIS menu, and add a CI gate so it never comes back. Everything here is zero data-cost; the spend is engineering time, front-loaded into four reusable foundations that make the following 100 features half the work.
