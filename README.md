# NUR Finance Sovereign Terminal OS (v8.1)

> **Institutional-Grade Financial & Geopolitical Intelligence Workstation**  
> Bloomberg Terminal & Reuters Eikon Sovereign Replacement with 3D Geo-Financial Globe, AI Council Debate, and Omnichannel Broadcast Studio.

---

## ⚡ Quick Start

```bash
# Install dependencies
npm install

# Run local development server (Turbopack)
npm run dev
# Live at: http://localhost:3000 and http://localhost:3000/terminal

# Verify type safety
npx tsc --noEmit

# Run unit & integration test suites
npm run test

# Launch Electron desktop workstation
npm run desktop

# Package desktop installer (Windows NSIS / Portable)
npm run desktop:build
```

---

## 💎 Plan Gating & Demo Modes (Runtime URL Parameters)

The terminal enforces strict runtime tier gating with zero-configuration demo modes for video recording and institutional walkthroughs:

| Query Parameter | Resolved Tier | Mode Description | TopBar HUD Badge |
|---|---|---|---|
| `?plan=b` | `sovereign` | **NUR Finance B** (Bloomberg Tier) — Full unlock across all panels, Sobol Monte Carlo, IASAM 4-Regime signals, and C2PA studio pipeline. | `FURKAN \| NUR Finance B` |
| `?plan=r` | `institutional` | **NUR Finance R** (Reuters Tier) — Institutional desk, 3 seats, FIX 4.4 payload inspector, and DORA compliance radar. | `FURKAN \| NUR Finance R` |
| `?plan=free` or `?plan=observer` | `observer` | **Free Observer** — Preview mode with real-time blur overlay and upgrade CTA on locked quant panels. | `OBSERVER \| Free` |
| `?view=<panel-id>` | Direct Link | Directly mounts the specified panel into the main area. | Contextual |
| `?popout=<panel-id>` | Multi-Monitor | Launches dedicated multi-monitor popout window synchronized via `BroadcastChannel`. | Popout Window |

---

## 🌍 3D Background Shadow Globe (`BackgroundGlobe.tsx`)

Following sovereign design principles, the 3D Earth functions across dual modes:
- **Ambient Shadow Mode (`z-0`):** Lightweight Canvas 3D particle sphere rotating at `0.0006 rad/frame` behind active workspace panels. Zero distraction, minimal GPU load, providing an institutional geopolitical backdrop.
- **Top 5 High-Alpha Macro HUD:** Translucent news card in the bottom-right corner cycling through verified market-moving headlines (WSJ, Bloomberg, Reuters, FT, BBC) with asset price impact and a 1-click **`🌍 Expand 3D Earth`** transition button.

---

## 🧭 8 Sidebar Navigation Groups

The left sidebar features a collapsible accordion with instant search filtering across all 8 strategic categories:

1. **DOCTORAL v5.0 (AI & DEF)**:
   - `geopolitics` — NUR Earth 3D (Live Conflicts, Nuclear Sites & Strategic Chokepoints)
   - `cyber-radar` — BGP Hijack, CISA 0-Day & Ransomware Tracker
   - `nuclear-radar` — CTBTO Seismic, NUKEMAP & Space Weather DEFCON
   - `ai-debate` — 4-AI Council Debate (Bull vs Bear vs Forensic vs Judge)
   - `gen-ui` — Generative UI Workspace Synthesizer
   - `forensic-quant` — Beneish M-Score, 4-Tier Supply Chain & Forensic Replay
   - `swarm` — Autonomous Sub-Agent Orchestrator
   - `sovereign-v6` — IASAM Regimes & Sobol CVaR
   - `graphify` — Codebase AST Knowledge Graph

2. **CORE TERMINAL**:
   - `dashboard` — Live markets multi-asset overview
   - `portfolio` — Multi-broker positions & real-time P&L tracker
   - `charts` — Interactive Canvas2D price charting
   - `backtest` — Quantitative backtesting engine
   - `editor` — Monaco IDE supporting Python and PineScript

3. **MARKETS & MACRO**:
   - `global-markets` — World indices, commodities, and FX crosses
   - `economic-data` — FRED macroeconomic time-series dashboard
   - `fundamentals` — SEC Edgar financial statements & ratios
   - `screener` — Multi-variable equity and ETF screener
   - `news-feed` — Institutional wire and news feed
   - `options` — Options chains, volatility smiles, and Greeks
   - `sovereign-desk` — 7 Regional Sovereign Desks (Frankfurt, NY, London, Tokyo, etc.)
   - `briefing` — 7-Region Neural Audio Briefing

4. **QUANT & ANALYSIS (Full Main Area Support)**:
   - `portfolio-attribution` — Brinson-Fachler attribution & VaR
   - `supply-chain` — SPLC 4-tier supply chain dependency graph
   - `yield-curve` — Sovereign yield curves & Nelson-Siegel-Svensson fitting
   - `sector-heatmap` — IMAP interactive sector treemap
   - `correlation-matrix` — Cross-asset correlation heatmap
   - `volatility-surface` — 3D options volatility surface
   - `dcf-calculator` — Dynamic discounted cash flow model
   - `earnings-calendar` — Corporate earnings dates & EPS surprises
   - `congress-trading` — STOCK Act Congressional trading tracker
   - `insider-trading` — SEC Form 4 insider transactions
   - `esg-score` — Environmental, Social, and Governance scoring
   - `currency-matrix` — Cross-FX currency matrix
   - `social-sentiment` — Real-time social sentiment analysis
   - `earnings-transcript` — Conference call NLP sentiment analysis
   - `chart-replay` — Historical tick chart replay mode
   - `company-comps` — Comparable companies valuation matrix
   - `style-box` — Morningstar 9-box equity style matrix
   - `backtest-results` — Deep statistical metrics (Deflated Sharpe, Sortino, Drawdown)

5. **TRADING & EXECUTION**:
   - `oms-ems` — Order Preparation System (OPS) & Paper Sandbox
   - `quant-copilot` — AI-driven quantitative signal copilot
   - `macro-risk` — Tail risk and systemic macro surveillance
   - `ai-tools` — Machine learning quantitative models
   - `data-ingest` — Automated data ingestion pipelines

6. **WAR ROOM & MEDIA**:
   - `warroom-gainers` — High-conviction gainers shock desk
   - `warroom-losers` — Capital flight losers shock desk
   - `warroom-editorial` — Breaking news editorial injection
   - `media-production` — 5-PIP Studio Pipeline & Trading Desk Launcher
   - `media-library` — Master Media & Video Production Library (C2PA Provenance, 6 Desktop 1080p/9:16 Assets)

7. **NFS INTELLIGENCE & TIERS**:
   - `terminal` — Command-line interface with 41 canonical omni-commands
   - `news` — Curated market intelligence briefs
   - `alerts` — Tactical risk alerts HUD
   - `research` — Institutional macro research papers
   - `pricing` — Sovereign tier catalog and B2B verification

8. **WORKSPACE FILES**:
   - Live file tree explorer for quant scripts, models, and data exports.

---

## 🧩 UI Component Library (`src/components/ui/`)

Standardized reusable components matching Bloomberg & Reuters terminal design language:

- **`PanelShell`**: Institutional header with status badges, toolbar actions, and custom-scrolled content area.
- **`DataTable`**: Tabular grid with column sorting, live search filter, monospace tabular numbers, and delta highlights.
- **`StatCard`**: KPI metric card featuring change pill, subtext, and inline mini SVG sparkline.
- **`TabBar`**: Keyboard-accessible tab switcher with counts, badges, and terminal underline styling.
- **`MiniSparkline` & `MiniBarChart`**: Lightweight SVG charts with gradient fill, leading indicator pulses, and dual-direction bars.

---

## 🗄️ Database Architecture (Supabase / PostgreSQL)

Database schemas and migrations reside in `supabase/migrations/`:
- `profiles`: User tiers (`observer`, `pro`, `quant_pro`, `institutional`, `enterprise_team`, `sovereign`), RLS policies.
- `broadcast_channels` & `broadcast_hosts`: 28 global hubs and 13 AI anchor profiles.
- `broadcast_visual_tasks` & `broadcast_audio`: Media generation job queue and audio packages.
- `daily_prices`: Partitioned historical OHLCV data.
- `stocks` & `exchanges`: Master instrument directory with computed `full_symbol`.
- `watchlists` & `portfolios`: User security buckets and holdings with strict RLS.
- `price_cache`: Low-latency TTL cache for market data APIs.
- `audit_logs` & `api_log`: BaFin and MiFID II compliance logging.

---

## 🖥️ Electron Workstation Build

Packaged as an air-gapped or live desktop workstation:
- Configuration: `electron-main.js` and `package.json` (`build` config).
- NSIS and Portable targets configured for Windows 64-bit (`dist-electron/`).
- Multi-window synchronized messaging via Electron IPC and `BroadcastChannel`.
