# NUR FINANCE TERMINAL 2030 — INDEPENDENT RESEARCH & NEXT-GEN ARCHITECTURE

**Prepared:** December 2026
**Scope:** Independent competitive research, IP preservation policy, and execution blueprint to leap *one full generation beyond* Bloomberg Terminal ($32,000/yr) and LSEG/Reuters Workspace ($22,000/yr).

---

## 1. Competitive Landscape Audit (2025–2026)

| Platform | Annual Cost | Core Strength | Critical Weakness NUR Finance Exploits |
|---|---|---|---|
| **Bloomberg Terminal + ASKB** | ~$32,000/seat | Fixed income, OMS, OpenFIGI, Launchpad color-linked groups | 30-year-old mnemonic friction, closed ecosystem, zero crowd prediction markets, no integrated 3D geo-chokepoint/supply-chain shock simulator |
| **LSEG Workspace (Refinitiv)** | ~$22,000/seat | Reuters news, StarMine/I/B/E/S, RIC symbology | Slow web shell, fragmented add-ins, no Bloomberg syntax compatibility, weak AI multi-agent verification |
| **OpenBB Workspace** | Free / Custom | Modular widgets, BYOD/BYO-AI, Python integration | Requires heavy self-hosting/setup; lacks out-of-the-box live institutional terminal UX & global session satellite |
| **Koyfin / Perplexity Finance** | $400–$1,200/yr | Clean modern UX, instant AI summaries & tables | Retail/RIA ceiling — no OMS/EMS, no CFTC positioning, no 3D geo-risk/chokepoint bridge, no dual BBG/LSEG syntax |
| **NUR Finance Terminal (2030 Target)** | Open Self-Serve SaaS (Zero Gatekeeping) | **Dual Bloomberg ⟺ Reuters/LSEG engine + 100% live $0 institutional feeds + Prediction Markets + CFTC Smart Money + SEC EDGAR + 3D Global Session Satellite + 4-AI Debate Council** | Needs continuous UX focus, panel crash isolation (`PanelShell`), color-link groups, and strict zero-mock discipline |

---

## 2. Strategic IP Preservation Policy (Never Blindly Destroy Assets)

Unlike destructive cleanup plans that permanently `git rm` founder IP:
1. **REMOVE Gatekeeping Immediately:** `VerificationPanel` / invitation-code barriers (`FURKAN-VIP`, "12-month Bloomberg requirement") hurt revenue and conversion. NUR Finance is an **open, instant self-serve SaaS** — anyone who pays uses it immediately.
2. **KEEP & ELEVATE Core Differentiators:**
   - **Global Markets Satellite (20s Physical Earth Session Globe)** — real-time OPEN / PRE-MARKET / AFTER-HOURS / CLOSED physical country map.
   - **NUR Earth 3D & Maritime Chokepoints / Supply Chain / Cyber Risk** — framed strictly as institutional market-impact intelligence (connecting Hormuz/Suez/Taiwan/Cyber shocks directly to Brent, ZIM, LMT, RHM, ASELS).
   - **Dual Bloomberg ⟺ Reuters/LSEG Command Engine** (`omni-engine.ts` + `command-executor.ts`) — zero switching cost for any institutional desk.
3. **SAFE-ARCHIVE Non-Core / Experimental Modules (`ARCHIVE_IP_VAULT/`):**
   - Orphan side-modules not used in the active terminal (`kids/`, `umay/`, `tatar/`, `geophysics/`, `mining/`, `crypto/` wallets, `VerificationPanel.tsx`) are moved out of `src/` into `ARCHIVE_IP_VAULT/` (excluded from TypeScript & Next.js builds). Result: **faster builds, spotless institutional repo, 0% IP lost.**

---

## 3. Zero-Cost ($0) Institutional Data Moat (No API Key Required)

Every feature below runs on **official, free, keyless institutional APIs** with built-in TTL caching, request deduplication, and exponential retry (`src/lib/api/resilientClient.ts`):

| Institutional Feature | Free Official Source | Endpoint | Why It Beats Legacy Terminals |
|---|---|---|---|
| **Crowd-Priced Macro & Geo Odds** | **Polymarket Gamma API** | `https://gamma-api.polymarket.com/events` | Real-money probabilities for Fed cuts, recession, elections, tariffs & geopolitics in real time |
| **US Liquidity & Fiscal Debt (TGA)** | **US Treasury Fiscal Data** | `https://api.fiscaldata.treasury.gov/services/api/fiscal_service/` | Daily Debt to the Penny & Treasury General Account (TGA) cash balance — macro desks' #1 liquidity driver |
| **Institutional Futures Positioning** | **CFTC COT SODA API** | `https://publicreporting.cftc.gov/resource/` | Weekly Asset Manager & Hedge Fund Net Long/Short positions across S&P 500, Gold, Crude, EUR, JPY, 10Y |
| **Global Symbology (ISIN/FIGI/RIC)** | **Bloomberg OpenFIGI v3** | `https://api.openfigi.com/v3/mapping` | Bloomberg's own open instrument resolver for global equities, ETFs, FX, and fixed income |
| **Official Corporate Filings & XBRL** | **SEC EDGAR API** | `https://data.sec.gov/submissions/` + `companyfacts` | Real 10-K, 10-Q, 8-K, Form 4 insider filings directly from SEC.gov with verifiable citations |
| **Global Geopolitical Event Tone** | **GDELT 2.0 DOC API** | `https://api.gdeltproject.org/api/v2/doc/doc` | 15-minute global geopolitical event & sentiment tone across 100+ languages |
| **Live Spot FX, Crypto & Indices** | **Frankfurter ECB + Binance + Yahoo v8** | `/api/market/keyless`, `/api/market/ohlcv` | Already live in NUR Terminal with $0 data cost |

---

## 4. Next-Gen UX Innovations Implemented in This Sprint

1. **Crash-Proof `PanelShell` & `PanelErrorBoundary` (`src/components/terminal/PanelShell.tsx`):** Every terminal panel runs inside an isolated error boundary with live reload recovery, source transparency badge, and Color Link Group selector.
2. **Bloomberg-Style Color Link Groups (`A: Red`, `B: Emerald`, `C: Amber`, `D: Cyan`, `ALL`) in `useIDEStore` + `TopBar`:** Instantly switch between 4 pinned multi-asset workspaces with 1 click across all panels and popout monitors.
3. **Resilient Data Client (`src/lib/api/resilientClient.ts`):** In-memory TTL caching, in-flight request deduplication (prevents duplicate hits when multiple panels mount), timeout protection, and automatic backoff retry.
4. **Flagship "Future Desk" Panel (`AlphaPulsePanel.tsx`):** Single unified live workspace combining **Polymarket Odds + US Treasury TGA/Debt + CFTC Smart Money Positioning + Live SEC EDGAR Filings + Bloomberg OpenFIGI Resolver + GDELT Geo Tone**, accessible via UI or CLI commands (`POLY`, `COT`, `TGA`, `FIGI <SYM>`, `EDGAR <SYM>`, `ALPHA`).
5. **100% Open Self-Serve Checkout:** Gatekeeping (`VerificationPanel` / invitation codes) removed from active routing — users go directly to transparent plans in `PricingPanel`.
