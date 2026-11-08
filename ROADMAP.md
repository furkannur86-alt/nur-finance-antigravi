# NUR Finance — Canonical Roadmap

> Single source of truth. Merged from `CLAUDE_PLAN.md`, `CLAUDE_MEDIA_PRODUCTION_MASTER_PLAN.md`, and `AUTONOMOUS_OVERNIGHT_MASTER_ROADMAP.md`.
> Partner agents: Antigravity (frontend / UI / WebGPU) and Claude Code (backend / media / contracts).

## Status

- Date: 2026-11-08
- Latest commit: `4cf5fb8` — db: add RLS + Sentry + CI/CD + migrations
- Branch: `claude/ide-project-completion-wlgbbk`
- Version: v3.0.0

Legend: `[x]` = done (commit SHA attached), `[ ]` = pending.

---

## Phase 1 — Core Platform

- [x] Next.js 16 app scaffold with App Router and Turbopack (590c895)
- [x] Three canonical routes: `/`, `/terminal/free`, `/terminal/pro` (590c895)
- [x] Legal routes: `/impressum`, `/datenschutz`, `/agb`, `/widerruf` (590c895)
- [x] Zustand client stores for panels and session state (590c895)
- [x] Supabase SSR + browser clients wired (`@supabase/ssr`, `@supabase/supabase-js`) (590c895)
- [x] 33-panel dashboard shell (Portfolio, Charts, Screener, OMS/EMS, Broadcast, VIP, etc.) (590c895)
- [x] `.env.example` with EODHD, FRED, Supabase, ACLED keys (590c895)
- [x] Production Supabase schema migrations committed under `supabase/migrations/` (f863567)
- [x] Row-Level Security policies for user, portfolio, mining, wallet tables (4cf5fb8)
- [ ] End-to-end smoke test on `/terminal/pro` across all 33 panels

## Phase 2 — Quant Engine

- [x] `/api/backtest`, `/api/historical-data`, `/api/indicators` route skeletons (590c895)
- [x] `/api/ingest-all` orchestrator route (590c895)
- [x] SEC EDGAR facts API (`/api/quant/sec-facts`) with rate limiter + ticker cache (2f6706c)
- [x] OHLCV ingest endpoint skeleton (`/api/quant/ingest`) — job queue + polling (372552c)
- [x] IASAM macro regime classifier (`/api/quant/iasam-signals`) — RISK_ON/OFF/NEUTRAL (372552c)
- [ ] Monte Carlo 10,000-path GBM + Jump Diffusion simulator
- [ ] Markowitz efficient frontier, Kelly sizing, VaR (parametric + historical)
- [x] Strategy backtester API (`/api/quant/backtest`) — sharpe, sortino, maxDD, alpha, beta (372552c)
- [x] Pure math metrics library (`src/lib/quant/metrics.ts`) — 16 functions (677a2f5)
- [ ] Strategies: Momentum 12-1, 200-DMA trend, All-Weather risk parity, Sovereign Value-Momentum

## Phase 3 — DePIN & NurCoin

- [x] `contracts/NurCoin.sol` present with sovereign invariants (13, 35, 42, 55, 54,751,113) (590c895)
- [x] `hardhat.config.ts` committed (590c895)
- [x] Mining pool API routes (`/api/mining`, `pool-state.ts`) (590c895)
- [ ] Regional policy engine (Germany capped 14h off-peak, others aggressive)
- [ ] Proof-of-Useful-Work worker verifying matrix iterations server-side
- [ ] Heartbeat timeout eviction (30s) + rolling 24h GFLOPS leaderboard
- [x] Hardhat test suite `test/NurCoin.test.ts` covering genesis mint, batch rewards, fiat settlement burn (pre-existing)
- [ ] `scripts/deploy-nur.ts` for Polygon Amoy testnet + local Hardhat
- [ ] Staking, timelocked treasury vesting, zk-SNARK settlement verifier
- [ ] Fiat settlement queue (`/api/wallet/fiat-settlement`) with SHA-256 IBAN hashing
- [ ] Admin transitions: APPROVE / SETTLE_WITH_SEPA / REJECT_REFUND → `settleFiatWithdrawal(requestId)`

## Phase 4 — Broker Gateway

- [x] CCXT dependency pinned in `package.json` (590c895)
- [x] `/api/execute` route placeholder (590c895)
- [ ] Alpaca equities adapter (paper + live) with OAuth
- [ ] IBKR TWS / Client Portal Gateway adapter
- [ ] OANDA v20 FX adapter
- [ ] Matriks (Turkey) adapter for BIST equities
- [ ] BtcTurk adapter for TRY crypto pairs
- [ ] Unified CCXT adapter covering 60+ global crypto venues
- [ ] §32 KWG guard: NFS never places orders — all routes delegate to user's own broker credentials

## Phase 5 — Media & Broadcast

- [x] `public/nur-tv-broadcast.html` and broadcast HTML scaffolding (590c895)
- [x] `/api/youtube` route stub (590c895)
- [x] `msedge-tts` dependency wired (590c895)
- [x] Server-side TTS endpoint (`/api/ai/tts`) returning audio + viseme/phoneme timestamps (803a774)
- [ ] `src/lib/video/videoRenderer.ts`: FFmpeg 1080p60 MP4 renderer with chart burn-in, lower-third, waveform sync
- [ ] 4 automated templates: DAILY_MARKET_BRIEF, STOCK_DEEP_DIVE, DEPIN_COMPUTE_METRICS, BREAKING_FLASH
- [ ] 1280x720 YouTube thumbnail generator with Eagle crest watermark
- [ ] `src/lib/broadcast/youtubeUploader.ts`: YouTube Data API v3 resumable upload + OAuth2 refresh lifecycle
- [ ] `scripts/youtube-streamer.ts`: 24/7 RTMP to `rtmp://a.rtmp.youtube.com/live2` with auto-reconnect
- [ ] Scene scheduler: Studio Avatar → Geophysics Radar → Quant Heatmaps → Live Risk HUD, 120s rotation
- [ ] Daily cron: morning + evening market recap upload (`scripts/generate-and-upload-daily-recap.ts`)

## Phase 6 — Compliance & Security

- [x] Legal pages: Impressum, Datenschutz, AGB, Widerruf (590c895)
- [ ] BaFin / MiFID II disclosure block on `/terminal/free` and `/terminal/pro`
- [x] Mandatory risk disclaimers module (`src/lib/compliance/disclaimers.ts`) — EN/DE/TR + wrapAiOutput (prev session)
- [x] AES-256-GCM API key vault (`src/lib/security/api-key-vault.ts`) — PBKDF2 210k iters (prev session)
- [ ] KYC / AML flow with ID verification and sanctioned-jurisdiction gate
- [ ] §32 KWG non-custodial attestation: "NFS does not place orders; connects users' own broker accounts"
- [ ] SHA-256 hashing enforced on IBAN / SWIFT inputs
- [ ] Audit log retention policy (7-year WORM-style archive)

## Phase 7 — Observability

- [x] `/api/system-health` and `/status` route present (590c895)
- [x] Sentry SDK (server + client) with release tagging per deploy (this session)
- [ ] Langfuse tracing on every LLM and agent call (`/api/ai/*`, broadcast scripts)
- [ ] UptimeRobot external checks on `/`, `/terminal/pro`, `/api/system-health`
- [ ] Health endpoints: `/api/health/db`, `/api/health/broker`, `/api/health/stream`
- [ ] Structured JSON logs to Supabase `logs` table with trace correlation IDs
- [ ] Dashboard: p50/p95 latency, error rate, active miners, RTMP uptime

## Phase 8 — AI Swarm Infrastructure

> Zero-cost 24/7 autonomous coding via local Ollama models + multi-agent orchestration.
> Architecture: Orchestrator (Hermes/Qwen) → Bridge (HTTP bus) → Agents (Aider/OpenCode/KiloCode/Cline)
> Config: `.swarm/config.json` | Launch: `.swarm/launch.ps1` | Daemon: `node .swarm/orchestrator.mjs --daemon`

- [x] Swarm orchestrator (`orchestrator.mjs`) — ROADMAP parser, task decomposition, Aider dispatch, tsc gate, auto-commit (this session)
- [x] Inter-agent bridge (`bridge.mjs`) — HTTP message bus on port 7777, task/artifact/message endpoints (this session)
- [x] Agent profiles: planner (Hermes 3:8b), coder (Qwen 2.5 Coder:7b via Aider), reviewer (Hermes 3:8b + BaFin/MiFID II) (this session)
- [x] One-click setup (`setup-swarm.ps1`) — Ollama + models + Aider + OpenCode + VS Code extensions (this session)
- [x] One-click launcher (`launch.ps1`) — Ollama → Bridge → VS Code → Orchestrator (this session)
- [x] Windows boot auto-start (`nur-finance-startup.bat`) — Ollama + Bridge + Antigravity IDE (this session)
- [x] Desktop shortcut (NUR Finance Swarm.lnk) → launch.ps1 (this session)
- [ ] Claude Code ↔ Bridge integration: register Claude as an agent via `/register`, poll `/messages` for orchestrator directives
- [ ] Swarm dashboard panel in terminal UI — live task queue, agent status, Ollama model health
- [ ] Auto-seed from ROADMAP.md on commit hooks (new `- [ ]` items → `.swarm/tasks/pending/`)
- [ ] Review gate: require reviewer agent approval before auto-commit (currently commits on tsc pass alone)
- [ ] Metrics: tasks/hour, success rate, avg completion time, model token usage

---

## Blockers — External Keys Required

1. `EODHD_API_TOKEN` — equities / FX / crypto market data
2. `FRED_API_KEY` — macro and economic series
3. `ACLED_API_KEY` — geopolitical conflict feed
4. `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` — database and auth
5. `YOUTUBE_OAUTH_CLIENT_ID` / `_SECRET` / `_REFRESH_TOKEN` — Data API v3 uploader + RTMP key
6. `ALPACA_API_KEY_ID` / `ALPACA_API_SECRET` — US equities broker
7. `IBKR_GATEWAY_URL` + session token — IBKR Client Portal
8. `OANDA_API_TOKEN` + account ID — FX broker
9. `MATRIKS_API_KEY` — Turkey BIST broker
10. `BTCTURK_API_KEY` + `BTCTURK_API_SECRET` — TRY crypto venue
11. `POLYGON_AMOY_RPC_URL` + `DEPLOYER_PRIVATE_KEY` — NurCoin.sol deployment
