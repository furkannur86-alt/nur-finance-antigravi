# NUR Finance

**NUR Finance — institutional-grade terminal (Bloomberg/Reuters alternative) with DePIN mining, NurCoin ledger, multi-broker gateway, and 24/7 AI broadcast.**

Version: **v3.0.0**
Latest commit: `590c895` (2026-11-07)

---

## Architecture — Three Canonical Routes

| Route | Audience | Purpose |
|---|---|---|
| `/` | Public | Landing, product overview, compliance footer, sign-in entry |
| `/terminal/free` | Registered users | Compute-for-access tier: live markets, basic charts, news, DePIN mining opt-in |
| `/terminal/pro` | Paid subscribers | Full 33-panel institutional desk: OMS/EMS, backtester, broadcast studio, VIP, Quant Copilot |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Fill in EODHD, FRED, Supabase, and any broker keys you plan to use

# 3. Run the dev server
npm run dev

# 4. Open the terminal
# http://localhost:3000
```

Desktop (Electron) build:

```bash
npm run desktop         # dev
npm run desktop:build   # production bundle via electron-builder
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.3.3 (App Router, Turbopack) |
| UI | React 19.2, Tailwind CSS 4 |
| State | Zustand 5 |
| Database / Auth | Supabase (PostgreSQL + RLS) |
| Market Data | EODHD, FRED, ACLED |
| Crypto / Brokers | CCXT 4.5, Alpaca, IBKR, OANDA, Matriks, BtcTurk |
| Smart Contracts | Hardhat + Solidity (`contracts/NurCoin.sol`) |
| Charts / 3D | Chart.js 4, Three.js 0.186 |
| TTS / Media | msedge-tts, FFmpeg, Pillow |
| Desktop | Electron (`electron-main.js`) |

---

## Features

- **33 Panel Views** — Dashboard, Portfolio, Charts, Backtest, Global Markets, Economic Data, Screener, Options, AI Tools, MacroRisk, OMS/EMS, Quant Copilot, Broadcast Studio, VIP Verify, NUR Coin Ecosystem, Holding Ecosystem, Education, Kids, Tatar Finans, and more
- **Institutional OMS / EMS** — Direct Market Access L2 Depth of Market ladder, algorithmic smart order types (TWAP, VWAP, Iceberg), Kelly margin sizing, and execution audit logging
- **AI Quant Copilot & WISH Engine** — WISH Framework matrix (Worldview, Indicators, Setup Gatekeeping, Discipline), autonomous long/short pair trade generator, and macro stress tests
- **Real-Time HUD Alert Center** — Price, VIX regime shift, ACLED conflict proximity, and macro surprise evaluation with synthesized Web Audio chimes
- **Interactive Broadcast Studio** — 12-language AI newsroom with 30 AI Anchors, real-time teleprompter, breaking banner injector, and canvas audio spectrum visualizer
- **NUR Finance B & R VIP Verification** — Institutional compliance portal enforcing 1-year Reuters / Bloomberg history and handpicked VIP leadership invitations per non-negotiable business rules
- **MacroRisk Engine & Kill Switch** — 10 macroeconomic risk indicators, scenario matrix, dynamic double-headed Eagle Crest, and emergency portfolio liquidation
- **Real-Time Market Data** — Equities, forex, commodities, crypto, and indices across 60+ global exchanges
- **NUR Terminal** — Bloomberg/Reuters-tier command-line interface for power users
- **Code Editor** — Integrated quantitative finance development environment with backtesting
- **Smart Mining Free Access** — Country-aware compute-for-access: Germany capped (€30/mo max electricity, 14h/day off-peak), all other countries aggressive mining with no caps
- **NUR Coin Ecosystem** — Mining bots, staking, governance, and multi-chain settlement
- **Holding Ecosystem** — 7 Growth Pillars organizational structure
- **NUR Education** — 10 quantitative finance courses with compute consent
- **NUR Kids** — Parent-supervised child financial tracking
- **Crypto-Only Settlement** — Zero-PII multi-chain payment (USDT/USDC on Polygon, Arbitrum, Ethereum, TRON, BTC)

---

## Documentation

- [ROADMAP.md](./ROADMAP.md) — canonical delivery plan (Phases 1–7) and external-key blockers
- [docs/agents/AGENT_SWARM_MASTER_PROTOCOL.md](./docs/agents/AGENT_SWARM_MASTER_PROTOCOL.md) — multi-agent swarm coordination contract

---

## Project Structure

```
src/
  app/          Next.js routes and API endpoints
  components/   Panels, layout, editors
  lib/          Market clients, video, broadcast, mining, crypto
  stores/       Zustand stores
contracts/      NurCoin.sol and auxiliary Solidity
scripts/        Hardhat deploy, YouTube streamer, ingest jobs
supabase/       SQL migrations and seed data
electron/       Desktop shell
```

---

## Legal & Compliance

NUR Finance GmbH (i.Gr.) — operated under German financial-services law.

- **BaFin / MiFID II**: product disclosures, suitability flows, and risk warnings are rendered on every trading surface. See `/impressum`, `/datenschutz`, `/agb`, `/widerruf`.
- **§32 KWG disclaimer**: **NFS does not place orders. The platform connects to users' own broker accounts (Alpaca, IBKR, OANDA, Matriks, BtcTurk, CCXT venues) via credentials the user supplies. All execution is on the user's authority at the user's own broker.**
- Non-custodial sovereign wallet design — private keys never leave the client.
- All trading involves substantial risk. Past performance is not indicative of future results.

License: Proprietary — NUR Finance GmbH (i.Gr.)
