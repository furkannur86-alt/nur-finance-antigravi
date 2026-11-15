# NUR Finance — Extended Fintech Research V2

> **Date:** 2026-11-15  
> **Scope:** Bloomberg AI, Refinitiv/LSEG, FactSet, Capital IQ Pro, TradingView, OpenBB, QuantConnect, API-first platforms, social trading, community insights  
> **Purpose:** Expanded technical reference beyond existing NUR research docs — focuses on 2024-2026 innovations and codeable feature priorities for the NUR Terminal stack (Next.js 15, React 19, Zustand 5, lightweight-charts v4.2.2, MapLibre GL JS v6, Three.js)

---

## 1. Bloomberg / Refinitiv / FactSet Latest Innovations (2024-2026)

### 1.1 Bloomberg Terminal — AI & Agentic Workflows

Bloomberg's 2025-2026 strategy centers on **ASKB**, the conversational agentic AI assistant, and the **BQuant Assistant**.

#### ASKB (Conversational AI)

| Milestone | Date | Details |
|---|---|---|
| ASKB Beta Launch | Feb 2026 | Conversational AI interface; agents run in parallel across documents, news, analytics |
| ASKB Mobile | Aug 2026 | Conversations started at desk carry on mid-thread on phone/tablet |
| ASKB GA | Oct 2026 | Generally available to all financial professionals |

**Key capabilities (GA release):**
- Multi-source parallel agents: ASKB agents fan out across Bloomberg's document corpus, news, and analytics simultaneously
- BQL code generation: Produces Bloomberg Query Language for advanced analysis in Excel or BQuant
- Annotated charts and tables: AI-generated visualizations with source attribution
- Reusable workflows: Multi-step research workflows that can be saved, re-run, and shared across a firm
- Client content integration via Bloomberg Drive: Persistent file storage accessible in future conversations
- IM and Worksheet import: Brings Instant Bloomberg chats and Worksheets into AI context

**Scale:** ~375,000 Terminal users; beta was open to roughly one-third before GA.

**NUR Relevance:** NUR's AIQuantCopilot (4-Agent Adversarial) already provides multi-agent AI, but lacks:
- Persistent conversation memory across sessions
- User-uploaded document context (RAG over custom files)
- Shareable/replayable workflow chains
- Mobile conversation continuity

#### BQuant Assistant (Oct 2026)

Bloomberg introduced a domain-grounded conversational AI coding assistant built into BQuant Desktop and BQuant Enterprise. It assists with:
- Python code generation for financial analysis
- BQL query construction
- Data pipeline automation
- Statistical modeling workflows

**NUR Relevance:** NUR's GenerativeUIPanel and VoiceQuantConcierge cover parts of this space. The gap is a dedicated code-generation assistant grounded in financial domain knowledge.

#### Bloomberg Intelligence (BI)

Bloomberg BI provides deep sector research reports with 500+ analysts. The 2025-2026 focus has been on:
- AI-assisted report generation from structured data
- Integration with ASKB for conversational querying of BI reports
- Cross-referencing BI insights with PORT attribution data

**NUR Relevance:** NUR's ResearchPanel and MorningBriefingPanel provide curated content but lack the depth of sell-side quality sector reports. AI-generated research summaries using OpenRouter could partially close this gap.

#### PORT Enterprise Updates (2025-2026)

| Feature | Date | Details |
|---|---|---|
| AI Portfolio Commentary | Sep 2025 | Generative AI produces attribution narratives combining portfolio data + Bloomberg News via RAG |
| Climate Risk & Transition Analytics | Early 2026 | Climate scenarios, stress testing, look-through across funds/indices/ETFs, Temporal Carbon Attribution |
| Private Fund Data Integration | Apr 2026 | Canoe Intelligence integration for private fund data; MAC3 risk model for cross-asset analysis |

**PORT Enterprise feature set:**
- Brinson-Fachler performance attribution (sector, factor, security-level)
- Multi-Asset Class Fundamental Risk Model (MAC3): Monte Carlo VaR, stress testing
- Benchmark comparison against Bloomberg indices
- What-if trade simulation
- ESG/Sustainability scoring integration

**NUR Relevance:** NUR has PortfolioManager + PnL + Margin Risk Guard + BacktestPanel. Critical gaps:
- Brinson attribution model (partially addressed in recent `PortfolioAttributionPanel` module)
- AI-generated portfolio commentary (high-value, achievable with OpenRouter)
- Climate/ESG risk scoring (P3 priority)

#### SPLC Supply Chain Analytics

Bloomberg's SPLC covers 900,000+ identified global supply chain relationships (200,000+ quantified). Key features:
- Supplier/customer network mapping with revenue/cost percentages
- Geographic concentration analysis with MAPS overlay
- SPLC GeoRiskFactors: Country-level supply chain exposure scores
- ESG risk propagation through supply chains
- Integration with company fundamentals for cascading risk analysis

**NUR Relevance:** NUR's `SupplyChainGraphPanel` + G29 Digital Twin (BFS shock propagation) provides the architectural foundation. The gap is real company-level supplier/customer data. With SEC filing parsing + earnings transcript NLP, NUR could build a competitive dataset.

---

### 1.2 LSEG Workspace (formerly Refinitiv Eikon)

**Migration completed June 30, 2025:** Eikon withdrawn; LSEG Workspace is now the flagship.

#### Key 2025-2026 Features

| Feature | Details |
|---|---|
| LSEG Workspace 1.26.x | New Snippets view, Advanced Dealing keyboard shortcuts, mobile Deals tab |
| LSEG Deep Research | AI research agent for multi-step financial analysis |
| LSEG Digest | Automated alert system with AI-powered summaries |
| CodeBook | Python-based analysis environment (Jupyter-like) within the terminal |
| Microsoft 365 Integration | Deeper Teams + Office integration; Workspace for Microsoft Office add-in |
| Office Add-in Updates | Lowercase mnemonics in Ribbon, format tooltips (Oct 2026) |

**Architecture notes:**
- Web-based interface (Electron/web hybrid)
- REST/WebSocket APIs for data delivery
- Python environment via CodeBook for custom analysis
- Microsoft partnership drives enterprise workflow integration

**NUR Relevance:** LSEG's CodeBook (in-terminal Python) parallels NUR's planned interactive notebook feature. The Microsoft 365 integration angle is less relevant for NUR's independent terminal approach, but the AI Digest concept (automated alert summaries) maps directly to NUR's MorningBriefingPanel.

---

### 1.3 FactSet — AI-Native Transformation

FactSet is transitioning from a traditional workstation to an AI-native, agentic platform.

#### Key 2025-2026 Developments

| Feature | Date | Details |
|---|---|---|
| AI Beta Deployment | Mar 2026 | FactSet AI deployed to 85,000+ users with source-linked results |
| AI Document Search | Spring 2026 | Natural-language search across trusted financial documents |
| AI for Banking (Finster AI) | Mar 2026 (alpha) | Capital markets intelligence; comp analysis from natural-language requests |
| Google Cloud Partnership | Jun 2026 | Gemini Enterprise Agent Platform integration; Google Cloud interoperability |
| MCP Data Delivery | FY2027 roadmap | Expanding Model Context Protocol for AI agent data access |

**Key architectural direction:**
- Moving from workstation to agentic AI platform
- Source-linked results (everything traceable to original documents)
- MCP (Model Context Protocol) as data delivery mechanism
- Enterprise agreement model replacing per-seat licensing

**NUR Relevance:** FactSet's MCP adoption for data delivery is significant — NUR could implement MCP-compatible data endpoints, enabling AI agents (including external ones) to query NUR data natively.

---

### 1.4 S&P Capital IQ Pro — ChatIQ Evolution

Capital IQ Pro's 2026 updates center on **ChatIQ**, their AI assistant.

#### ChatIQ Feature Set (Oct 2026 GA)

| Feature | Details |
|---|---|
| Multi-source screening | Company, market, credit, economic data + financial documents + news in one interface |
| ChatIQ Spreadsheets | Excel modeling assistant with refreshable Capital IQ Pro formulas |
| ChatIQ Presentations (Labs) | PowerPoint generation from platform data |
| Portfolio Insights (Beta) | AI links portfolio return drivers to market news + earnings context |
| ProntoNLP Sentiment | Earnings call transcript theme/sentiment analysis |
| DCF Analysis | Discounted cash flow with customizable TEV calculations |
| Point-in-time Comparables | Trading comparables with historical context |
| Private Market Benchmarking | With Intelligence data integration |

**NUR Relevance:** ChatIQ's multi-source screening approach (combining structured data, documents, and news in one query) is a strong design pattern. NUR's AIQuantCopilot could adopt this unified query interface.

---

## 2. Open Source & Alternative Terminals (OpenBB, QuantConnect)

### 2.1 OpenBB Platform v4

OpenBB has evolved from a CLI terminal to a modular platform architecture.

#### Architecture (v4)

```
OpenBB Platform
├── OpenBB Core (orchestration, routing, validation)
├── OpenBB Extensions (data providers, analysis modules)
├── Interfaces:
│   ├── Python SDK (obb.*)
│   ├── REST API (FastAPI-based)
│   ├── MCP Server (for AI agent integration)
│   └── Excel Add-in
└── Commercial: OpenBB Workspace (web-based terminal)
```

**Key technical decisions:**
- v4 reduced top-level dependencies from ~400 (v3) to <20
- Built on Pydantic for data validation
- FastAPI for REST layer
- Python 3.13/3.14 support, Pandas 3.0 support
- Provider-based data architecture (plug in any data source)

**Sunsetting the Terminal:** The original OpenBB Terminal CLI is deprecated; Platform CLI is a thin wrapper. The community (~50,000 users, 200+ contributors) has shifted to the Platform SDK and Workspace web interface.

**NUR Relevance:**
- OpenBB's provider-based data architecture is a good pattern for NUR's multi-source data ingestion
- MCP server for AI agent integration aligns with FactSet's direction and NUR's AI strategy
- The v3 → v4 dependency reduction is instructive for NUR's own module management

### 2.2 QuantConnect LEAN Engine

QuantConnect provides the most mature open-source algorithmic trading infrastructure.

#### Architecture

```
LEAN Engine (Open Source, C#/.NET)
├── Event-driven backtesting
├── Live trading execution
├── Data library (~400TB+ historical data in cloud)
├── Universe selection (dynamic asset filtering)
├── Broker integrations (20+ brokers)
│   ├── Interactive Brokers
│   ├── OANDA
│   ├── Alpaca
│   ├── Coinbase
│   └── ...
├── Language support: Python 3.11, C#
└── Risk modeling: slippage, liquidity, margin, swap rates
```

**Asset coverage:** Equities, ETFs, options, futures, FX, CFDs, crypto  
**Pricing:** Free backtesting; live trading from ~$60-84/month  
**Key strength:** Event-driven architecture with realistic market simulation (fills, slippage, margin)

**NUR Relevance:**
- NUR's BacktestPanel could integrate LEAN as a backend engine (via REST API)
- LEAN's event-driven architecture is the gold standard for backtesting accuracy
- Universe selection pattern (dynamic screening → strategy) maps to NUR's ScreenerPanel → BacktestPanel workflow

### 2.3 Other Open-Source Terminals

| Project | Type | Key Feature | Notes |
|---|---|---|---|
| **Gloomberb** | Desktop + TUI | Charts, options, filings, earnings, portfolios, volatility, macro | Desktop focus; SSH-friendly TUI mode |
| **Fincept Terminal** | CLI | AI-driven insights, extendable data connectors | OpenBB alternative |
| **alphai-tui** | Rust TUI | MIT licensed, cross-platform (macOS/Linux/Windows) | Lightweight, fast |
| **Open Terminal** (Show HN) | Web | SEC filings for ~10K US public companies | Early stage |
| **Finterm.ai** | CLI/MCP | Bloomberg-style data for Claude Code and AI agents | MCP-native; launched Jul 2026 |

**Community trend:** The Hacker News/open-source community is converging on MCP-native financial tools that serve AI agents directly, rather than human-only terminal interfaces.

---

## 3. Community & Forum-Sourced Insights

### 3.1 r/algotrading & r/quant Consensus (2025-2026)

Based on aggregated community recommendations across trading forums and comparison sites:

#### Tier 1: Universally Recommended
| Tool | Use Case | Community Sentiment |
|---|---|---|
| **QuantConnect** | Python/C# quant research + backtesting | "Leader for custom quant strategy development" |
| **Interactive Brokers** | Execution + API access | "Undisputed king for pros needing top-tier API" |
| **Alpaca** | API-first US equity brokerage | "Strongest API-first brokerage for developers" |
| **Backtrader** | Python backtesting library | Mature, well-documented, large community |

#### Tier 2: Specialized Tools
| Tool | Use Case | Notes |
|---|---|---|
| **vectorbt** | Vectorized backtesting (NumPy-based) | Fast for parameter sweeps |
| **Zipline-reloaded** | Quantopian's backtester, maintained fork | Good for pipeline-based strategies |
| **NinjaTrader** | Futures trading | Popular in futures community |
| **MetaTrader 5** | Forex/CFDs | Ubiquitous but limited for quants |
| **Tradetron** | No-code algo builder | Growing retail audience |

#### Tier 3: Emerging/Niche
| Tool | Use Case | Notes |
|---|---|---|
| **Composer** | Visual algo builder | Retail-friendly; limited customization |
| **Trade Ideas** | AI-powered stock scanning | Scanner-first, not a full platform |
| **TradingView** | Charting + Pine Script | Strong screener; limited for institutional workflows |

### 3.2 Hacker News Trends

Key themes from HN discussions on financial tools (2025-2026):

1. **MCP-native finance tools** are the emerging pattern — Finterm.ai, OpenBB MCP server
2. **AI agent architectures** for finance are hot (agentic workflows, tool-use patterns)
3. **Open-source skepticism:** Community notes that free data quality rarely matches paid sources
4. **SEC filing parsing** remains an underserved niche — several Show HN projects target this
5. **TUI/terminal interfaces** have a devoted following (Rust-based tools gaining traction)

### 3.3 Industry-Wide Agentic AI Trends (BCG, BizTech, Analyst Reports)

Per BCG's June 2026 executive perspective and industry analysis:

- **Conversational interfaces** with guided agentic workflows are the cross-finance priority
- **Natural-language demand insight generation** replaces manual report building
- **Proactive monitoring** agents send alerts with recommended actions
- **Governance requirements:** Least-privilege access, reasoning/execution separation, human oversight for high-stakes actions, immutable logs, kill switches
- **Multi-step orchestration:** Single request → database queries + statistics + case pulls + dashboard link

**NUR Relevance:** NUR's AIQuantCopilot already implements multi-agent adversarial AI. The next evolution is:
- Agentic workflow orchestration (multi-step, tool-using agents)
- Proactive monitoring agents (market alerts with context + suggested actions)
- Audit trail / immutable logging for all AI decisions

---

## 4. API-First Platforms (Alpaca, IBKR, Polygon.io, Twelve Data)

### 4.1 Alpaca Markets

| Aspect | Free Tier | Algo Trader Plus |
|---|---|---|
| Data feed | IEX exchange only | All US exchanges (full SIP) |
| WebSocket symbols | 30 symbols | Unlimited |
| API rate limit | 200 calls/min | Higher limits |
| Options data | Delayed | Real-time |
| Pricing | $0 | ~$99/month |

**Key features:**
- Paper trading with separate API keys (excellent for development)
- Commission-free US equity/option trading
- REST + WebSocket APIs
- OAuth 2.0 for third-party app integration
- Fractional shares support

**NUR Integration path:** Alpaca is the lowest-friction broker API for NUR's paper trading mode. Implementation via REST API + WebSocket for real-time order status.

### 4.2 Interactive Brokers (IBKR)

| Aspect | Details |
|---|---|
| API types | TWS API (socket), Client Portal API (REST), FIX CTCI |
| Rate limits | 10 req/sec per session; HTTP 429 on excess |
| Streaming | 100-line subscription limit per connection |
| Market data | Mostly paid subscriptions required for real-time |
| Asset coverage | Global multi-asset (stocks, options, futures, forex, bonds, funds, crypto) |

**Key strengths:**
- Most comprehensive broker API for global multi-asset trading
- Gateway and TWS connection modes
- Extensive order types (200+ including adaptive, IBKR algo, pegged)
- Portfolio margin and risk management APIs

**NUR Integration path:** Already partially integrated (IBKR adapter in SmartOrderRouter). Priority: complete TWS API socket connection for real-time streaming.

### 4.3 Polygon.io (now branded "Massive")

| Tier | Price | Features |
|---|---|---|
| Free/Starter | $0 | 15-min delayed, REST only |
| Developer | ~$79/month | Real-time WebSocket streaming |
| Stocks Advanced | ~$199/month | Full SIP, all exchanges |

**Key features:**
- Data-only provider (no order execution)
- US stocks, options, crypto, forex
- Real-time WebSocket + REST
- Historical tick-level data
- Reference data (tickers, exchanges, conditions)
- Snapshot endpoints for current market state

**Rebranding note:** Some sources now refer to Polygon.io as "Massive" — verify current branding before integration.

**NUR Integration path:** Polygon as primary market data source for US equities. Pair with Alpaca for execution. WebSocket for real-time price feeds to ChartsPanel and LiveWatchList.

### 4.4 Twelve Data

| Tier | Price | Features |
|---|---|---|
| Basic (Free) | $0 | Limited API calls; 8 trial WebSocket connections |
| Starter | ~$29/month | Extended limits |
| Developer | ~$79/month | Higher rate limits |
| Pro | Higher | Real-time European markets, fixed income, mutual fund NAV, full WebSocket |

**Key features:**
- REST API + WebSocket (wss://ws.twelvedata.com/v1/quotes/price)
- 100+ technical analysis indicators built-in
- Batch requests (up to 120 symbols)
- Pre-market/after-hours data (Pro+ plans)
- Company fundamentals, statements, dividends, earnings
- Global coverage: stocks, forex, crypto, ETFs, indices, commodities, funds

**NUR Integration path:** Twelve Data as a complementary data source alongside existing Finnhub/Alpha Vantage integrations. The built-in technical indicator API could offload server-side computation for NUR's ChartsPanel.

### 4.5 API Platform Comparison Matrix

| Feature | Alpaca | IBKR | Polygon/Massive | Twelve Data |
|---|---|---|---|---|
| Execution | ✅ US equity/options | ✅ Global multi-asset | ❌ Data only | ❌ Data only |
| Real-time streaming | ✅ WebSocket | ✅ TWS socket | ✅ WebSocket | ✅ WebSocket |
| Historical data | Limited | Extensive | Extensive (tick-level) | Moderate |
| Free tier | ✅ (IEX only) | ❌ (data subscriptions) | ✅ (delayed) | ✅ (limited) |
| Paper trading | ✅ Built-in | ✅ (separate account) | N/A | N/A |
| Options data | ✅ | ✅ | ✅ | Limited |
| Crypto | ✅ (limited) | ✅ | ✅ | ✅ |
| Global markets | ❌ (US only) | ✅ | ❌ (US focus) | ✅ |

---

## 5. Social Trading & Sentiment Analysis Tools

### 5.1 Sentiment Data Landscape (2026)

#### Scored Sentiment APIs

| Provider | Coverage | Pricing | Key Feature |
|---|---|---|---|
| **Adanos** | Reddit (50+ subreddits), X, News, Polymarket | Freemium | Bull/bear scoring per ticker |
| **Finnhub** | News + social | From $15/month | Integrated with market data |
| **StockGeist** | Social media aggregate | Paid | Real-time sentiment streaming |
| **LunarCrush** | Crypto social | Freemium | Galaxy Score (social rank) |
| **Utradea** | X, StockTwits, Reddit | $22.95/month | Multi-platform coverage |
| **Quiver Quantitative** | Reddit + congressional + insider | Freemium | Alt data mashup |
| **AltIndex** | Reddit + Google Trends + more | Paid | Multi-signal composite score |

#### Free Tools & Dashboards

| Tool | Coverage | Limitation |
|---|---|---|
| **ApeWisdom** | Reddit mention volume | No sentiment scoring |
| **SwaggyStocks** | Reddit ticker mentions | Basic frequency only |
| **Reddit API** | Raw posts/comments | 100 queries/min; must score yourself |
| **StockTwits** | Bullish/bearish gauge | API closed to new developers (2026) |

#### Key Insight: StockTwits API Closure

As of 2026, StockTwits has closed its API to new developers. Existing integrations may still work, but new applications cannot register. **Reddit's API** (100 queries/min per OAuth client) remains the primary free social data source.

### 5.2 Seeking Alpha Quant Ratings

- Proprietary quant model covering 10,000+ stocks
- Ratings based on: valuation, growth, profitability, momentum, EPS revisions
- Available only to paying subscribers (Premium: ~$239/year; Pro: ~$2,400/year)
- 5,000+ analyst articles/month alongside quant ratings
- No public API — screen-scraping is against ToS

**NUR Relevance:** NUR could build a comparable quant rating system using freely available fundamental data (SEC EDGAR, KAP) + technical indicators. The multi-factor scoring approach (valuation + growth + profitability + momentum + revisions) is well-documented in academic literature.

### 5.3 Koyfin Features (2026)

| Feature | Details |
|---|---|
| Screener | 5,900+ filter criteria across global markets |
| Charting | Advanced multi-panel charting with overlays |
| Dashboard | Customizable KPI dashboards per portfolio |
| Fundamentals | Deep financial statement analysis |
| Estimates | Consensus estimates and revisions tracking |
| Pricing | Inconsistent reports: ~$45-79/month for Pro |
| API | Enterprise tier only |

**NUR Relevance:** Koyfin's screener depth (5,900+ criteria) sets the bar for NUR's ScreenerPanel. Current NUR screener should target 500+ criteria as P1, scaling to 1,000+ as P2.

### 5.4 Finviz Screener

| Tier | Price | Features |
|---|---|---|
| Free | $0 | 90 filters, delayed data, basic heatmaps |
| Elite | ~$24.96-39.50/month | Real-time data, export/API, advanced filters |

**NUR Relevance:** Finviz's visual heatmap design is a strong reference for NUR's market visualization. The free tier's 90 filters provide a baseline feature set.

---

## 6. TradingView Ecosystem Updates

### 6.1 Pine Script v6

Released November 2024; all future updates apply to v6 only.

**Notable v6 additions:**
- `request.footprint()` (Jan 2026): Volume-profile data access for footprint/market-profile charts
- Bid/ask price variables for tick-based timeframes (Feb 2025)
- Enhanced type system and language features over v5

**Pine Screener updates:**
- AI Screener: Natural-language → filter + column + sort translation
- Index-as-source: Scan entire index (up to 4,000 symbols)
- Watchlist-as-source: Scan custom watchlists

### 6.2 Lightweight Charts v5 (Library Update)

**Critical for NUR:** The lightweight-charts library (TradingView's open-source charting) has released v5 with significant changes.

| Feature | v4 (NUR current) | v5 (latest) |
|---|---|---|
| Bundle size | ~42kB | ~35kB (-16%) |
| Multi-pane | Plugin-based workaround | Native support |
| Chart types | Standard (candle, line, area, bar, histogram) | + Yield curve + Options charts |
| Series creation | `chart.addCandlestickSeries()` | `new CandlestickSeries()` constructor |
| Module format | CommonJS + ESM | ESM only (ES2020 target) |
| Watermarks | Built-in | Plugin-based (tree-shakeable) |
| Series markers | Built-in | Plugin-based (tree-shakeable) |
| Price scale control | Limited | `setVisibleRange()`, `getVisibleRange()`, `setAutoScale()` (v5.0.7) |
| Plugin authoring | DrawingPrimitive | + PaneDrawingPrimitive + DrawingUtils (v5.0.9) |
| Large datasets | Standard rendering | Data conflation for performance (v5.1.0) |
| AI assistance | None | Agent Skill in repo for AI coding assistants (v5.2.1) |

**Migration consideration:** NUR uses lightweight-charts v4.2.2. Upgrading to v5 requires:
1. Rewriting series creation API calls
2. Removing CommonJS imports (already ESM in Next.js, likely minimal impact)
3. Migrating watermark and marker usage to plugins
4. Testing all chart interactions for breaking changes

**Recommendation:** P1 — Upgrade to lightweight-charts v5 for native multi-pane support and yield curve charts. The 16% bundle reduction and data conflation features directly benefit NUR's performance.

---

## 7. NUR Terminal Codeable Feature List (P0-P2 Priority)

### Priority Definitions

- **P0 — Must Have (Sprint 1-2):** Core features that close critical gaps with competitors
- **P1 — Should Have (Sprint 3-6):** Features that differentiate NUR or match industry standard
- **P2 — Nice to Have (Sprint 7+):** Advanced features for institutional positioning

### 7.1 P0 — Critical Path Features

| # | Feature | Module/Panel | Tech Stack | Effort | Reference |
|---|---|---|---|---|---|
| P0-1 | **lightweight-charts v5 Upgrade** | ChartsPanel | lightweight-charts v5.2.x, ESM migration | M | Multi-pane, yield curve, -16% bundle |
| P0-2 | **Persistent AI Conversation Memory** | AIQuantCopilot | Zustand persist + IndexedDB, OpenRouter | M | Bloomberg ASKB conversation continuity |
| P0-3 | **User Document Upload + RAG** | AIQuantCopilot, ResearchPanel | File API, vector embeddings (client-side), OpenRouter | L | Bloomberg ASKB Drive integration |
| P0-4 | **Agentic Workflow Orchestration** | AIQuantCopilot | Multi-step agent chains, tool-use pattern, Zustand state machine | L | Bloomberg ASKB reusable workflows |
| P0-5 | **AI Portfolio Commentary** | PortfolioAttributionPanel | OpenRouter (Claude/GPT), attribution data + news context | S | Bloomberg PORT AI Commentary |
| P0-6 | **Multi-Factor Quant Rating** | ScreenerPanel | Valuation + growth + profitability + momentum + EPS revision scoring | M | Seeking Alpha Quant Ratings |
| P0-7 | **WebSocket Real-Time Data Pipeline** | DataIngestPanel, ChartsPanel | WebSocket (Twelve Data / Polygon), Zustand real-time store | M | All major terminals |

### 7.2 P1 — Differentiation Features

| # | Feature | Module/Panel | Tech Stack | Effort | Reference |
|---|---|---|---|---|---|
| P1-1 | **Natural Language Screener** | ScreenerPanel | OpenRouter NLP → filter translation, Zustand filter state | M | TradingView AI Screener, ChatIQ |
| P1-2 | **MCP Data Server** | New: NURMCPServer | MCP protocol, FastAPI or Node.js, JSON-RPC | L | FactSet MCP, OpenBB MCP, Finterm.ai |
| P1-3 | **Volatility Surface 3D** | OptionsPanel | Three.js (already in stack), options chain data | M | Bloomberg OVME/VOLC |
| P1-4 | **Yield Curve Builder** | New: YieldCurvePanel | lightweight-charts v5 yield curve type, sovereign bond data | M | Bloomberg GC/YCRV |
| P1-5 | **Sentiment Dashboard** | New: SentimentPanel | Reddit API + Finnhub sentiment + custom NLP scoring | M | Adanos, StockGeist, Quiver Quant |
| P1-6 | **Proactive Alert Agents** | HUDNotificationSystem | Background agents with condition monitoring, push notifications | M | LSEG Digest, BCG agentic pattern |
| P1-7 | **Shareable Workflows** | CommandPalette, AIQuantCopilot | Workflow serialization (JSON), share via URL/export | S | Bloomberg ASKB shared workflows |
| P1-8 | **Code Generation Assistant** | New: CodeAssistantPanel | OpenRouter + financial domain prompts, syntax highlighting | M | Bloomberg BQuant Assistant |
| P1-9 | **Earnings Transcript NLP** | FundamentalsPanel | OpenRouter for transcript summarization, sentiment extraction | M | Capital IQ ProntoNLP, Bloomberg AlphaSeek |
| P1-10 | **Alpaca Paper Trading Integration** | OMSEMSPanel | Alpaca REST + WebSocket API, paper trading keys | M | Community consensus pick |

### 7.3 P2 — Advanced / Institutional Features

| # | Feature | Module/Panel | Tech Stack | Effort | Reference |
|---|---|---|---|---|---|
| P2-1 | **LEAN Engine Integration** | BacktestPanel | QuantConnect LEAN REST API, event-driven backtest results | XL | QuantConnect architecture |
| P2-2 | **Supply Chain Data Pipeline** | SupplyChainGraphPanel | SEC filing parser (EDGAR API), earnings transcript NER for supplier/customer extraction | XL | Bloomberg SPLC |
| P2-3 | **Climate/ESG Risk Scoring** | New: ESGPanel | Third-party ESG data APIs, Scope 1/2/3 emissions data | L | Bloomberg PORT Climate |
| P2-4 | **DCF Valuation Tool** | FundamentalsPanel | Custom DCF model, customizable TEV, sensitivity tables | M | Capital IQ Pro DCF |
| P2-5 | **CDS Spread Tracker** | MacroRiskPanel | Credit default swap data integration, term structure visualization | M | Bloomberg CRVF |
| P2-6 | **Portfolio Optimization Engine** | PortfolioManager | Markowitz/Black-Litterman optimization, efficient frontier visualization | L | Bloomberg AAA |
| P2-7 | **FIX Protocol Gateway** | OMSEMSPanel | FIX 4.4 message library, broker gateway | XL | Institutional standard |
| P2-8 | **Private Market Analytics** | New: PrivateMarketsPanel | Fund data ingestion, IRR/TVPI/DPI calculations | L | Bloomberg PORT + Canoe |

### 7.4 Effort Key

| Code | Description | Approximate Time |
|---|---|---|
| S | Small | 1-3 days |
| M | Medium | 1-2 weeks |
| L | Large | 2-4 weeks |
| XL | Extra Large | 4+ weeks |

### 7.5 Recommended Sprint Plan

**Sprint 1-2 (Weeks 1-4): Foundation**
- P0-1: lightweight-charts v5 upgrade
- P0-5: AI Portfolio Commentary
- P0-7: WebSocket real-time data pipeline

**Sprint 3-4 (Weeks 5-8): AI Core**
- P0-2: Persistent AI conversation memory
- P0-4: Agentic workflow orchestration
- P0-6: Multi-factor quant rating

**Sprint 5-6 (Weeks 9-12): Data & Analysis**
- P0-3: User document upload + RAG
- P1-1: Natural language screener
- P1-4: Yield curve builder

**Sprint 7-8 (Weeks 13-16): Integration**
- P1-5: Sentiment dashboard
- P1-10: Alpaca paper trading
- P1-6: Proactive alert agents

**Sprint 9-12 (Weeks 17-24): Differentiation**
- P1-2: MCP data server
- P1-3: Volatility surface 3D
- P1-8: Code generation assistant
- P1-9: Earnings transcript NLP

---

## Appendix A: Source References

### Bloomberg
- [Bloomberg Terminal gets AI research interface](https://www.finextra.com/pressarticle/108940/bloomberg-terminal-gets-ai-research-interface)
- [Bloomberg Introduces BQuant Assistant](https://www.bloomberg.com/company/press/bloomberg-introduces-bquant-assistant-to-help-financial-professionals-accelerate-data-analysis-and-coding-workflows/)
- [ASKB: Bloomberg Introduces Agentic AI](https://www.bloomberg.com/company/stories/meet-askb-bloomberg-introduces-agentic-ai-to-the-bloomberg-terminal/)
- [ASKB Next Evolution (GA)](https://www.bloomberg.com/professional/insights/press-announcement/the-next-evolution-of-askb-your-insights-bloombergs-intelligence-one-conversation/)
- [Bloomberg AI Portfolio Commentary in PORT Enterprise](https://www.bloomberg.com/company/press/bloomberg-advances-portfolio-analytics-with-launch-of-ai-portfolio-commentary-in-port-enterprise)
- [Bloomberg launches AI portfolio analytics for PORT Enterprise](https://finadium.com/bloomberg-launches-ai-portfolio-analytics-for-port-enterprise/)
- [Bloomberg Portfolio Analytics Product Page](https://www.bloomberg.com/professional/products/bloomberg-terminal/portfolio-analytics/)
- [Bloomberg Transition Toolkit](https://www.bloomberg.com/company/press/bloomberg-helps-investors-turn-transition-intelligence-into-action-with-expanded-transition-toolkit/)

### LSEG / Refinitiv
- [LSEG Workspace Release Notes v1.26.8](https://www.lseg.com/content/dam/data-analytics/en_us/documents/support/workspace/release-notes.pdf)
- [LSEG Workspace for Microsoft Office Add-in Notes](https://www.lseg.com/content/dam/data-analytics/en_us/documents/support/workspace/add-in-release-notes.pdf)
- [Refinitiv Eikon (LSEG Workspace) 2026 Guide](https://www.winapplications.com/software/refinitiv-eikon)
- [Refinitiv Eikon Retired: LSEG Workspace Guide](https://tradingtoolshub.com/review/reuters-eikon/)

### FactSet
- [FactSet Deploys AI Beta to 85K Users](https://www.factset.com/newsroom/press-release/factset-deploys-ai-beta-to-more-than-85k-users-announces-ai-enabled-document-search-functionality-to-transform-financial-productivity)
- [FactSet AI for Banking with Finster AI](https://investor.factset.com/news-releases/news-release-details/factset-accelerates-innovation-banking-launch-new-ai-native)
- [FactSet + Google Cloud Partnership](https://www.googlecloudpresscorner.com/2026-06-30-FactSet-Announces-Strategic-Partnership-with-Google-Cloud-to-Bring-Advanced-AI-to-Financial-Intelligence)

### S&P Capital IQ Pro
- [ChatIQ Leads Capital IQ Pro Update (Oct 2026)](https://press.spglobal.com/2026-10-06-ChatIQ-Leads-S-P-Globals-Latest-Capital-IQ-Pro-Update-with-Expanded-AI-Powered-Research-Capabilities)
- [Capital IQ Pro Enhanced with AI + Drift AI](https://pulse2.com/sp-global-capital-iq-pro-enhanced-with-ai-capabilities-drift-ai-acquisition-and-expanded-market-data/)
- [Capital IQ Pro Fixed Income + Biopharma + Private Markets](https://press.spglobal.com/2026-03-12-S-P-Global-Enhances-Capital-IQ-Pro-with-Expanded-Fixed-Income,-Biopharma-and-Private-Markets-Data-Content-and-AI-Capabilities)

### TradingView & Lightweight Charts
- [Pine Script v6 Features for Algorithmic Trading](https://blog.traderspost.io/article/pine-script-v6-features-algorithmic-traders)
- [TradingView Pine Script v6 Release Guide](https://blog.traderspost.io/article/tradingview-pine-script-v6-release-guide)
- [Welcome Lightweight Charts v5](https://www.tradingview.com/blog/en/tradingview-lightweight-charts-version-5-50837)
- [lightweight-charts GitHub Releases](https://github.com/tradingview/lightweight-charts/releases)

### OpenBB
- [Goodbye OpenBB SDK, Hello OpenBB Platform](https://openbb.co/blog/goodbye-openbb-sdk-hello-openbb-platform/)
- [OpenBB Platform v4 Beta](https://openbb.co/blog/celebrating-the-openbb-platform-v4-beta/)
- [Sunsetting OpenBB Terminal](https://openbb.co/blog/sunsetting-openbb-terminal-why-how-and-what-now/)
- [Fintech OpenBB Beyond Open Source Bloomberg (TechCrunch)](https://techcrunch.com/2024/10/07/fintech-openbb-aims-to-be-more-than-an-open-source-bloomberg-terminal/)

### QuantConnect
- [QuantConnect LEAN Engine GitHub](https://github.com/quantconnect/lean)
- [QuantConnect LEAN Review 2026](https://brokersdb.com/learn/quantconnect-lean-engine-review)

### API Platforms
- [Interactive Brokers API vs Alpaca (2026)](https://imryn.com/blog/2026-08-11-alpaca-vs-interactive-brokers-api/)
- [Real-Time Data API Providers (2026)](https://qubitlogic.dev/professional-edge/top-5-apis-real-time-financial-data/)
- [Market Data API Pricing 2026](https://aifinhub.io/benchmarks/state-of-ai-market-data-2026/)
- [Best Broker APIs for Algorithmic Trading (2026)](https://www.tradealgo.com/trading-guides/tools/best-broker-apis-for-algorithmic-trading-in-2026)

### Sentiment & Social Trading
- [Best Stock Sentiment Data Providers 2026](https://sentisense.ai/blog/best-stock-sentiment-data-providers-2026/)
- [Best Stock Sentiment APIs 2026](https://adanos.org/insights/blog/best-stock-sentiment-apis-2026/)
- [Best Reddit Stock Sentiment Trackers 2026](https://adanos.org/insights/blog/best-reddit-stock-sentiment-trackers-2026/)

### Koyfin & Finviz
- [Koyfin Review 2026](https://traderhq.com/koyfin-review-best-investment-analysis-tool/)
- [Koyfin Complete Guide 2026](https://tradingtoolshub.com/blog/koyfin-setup-guide-2026/)
- [Koyfin vs Seeking Alpha Premium (2026)](https://traderhq.com/koyfin-vs-seeking-alpha-premium/)

### Industry Analysis
- [BCG: Applying Agentic AI in Finance (June 2026)](https://www.bcg.com/assets/2026/executive-perspectives-applying-agentic-ai-in-the-finance-function-for-transformative-impact.pdf)
- [AI in Financial Workflows 2026 (BizTech)](https://biztechmagazine.com/article/2026/03/how-artificial-intelligence-reshaping-financial-workflows-2026)
- [From Models to Systems: 2026 Shift to Agentic AI](https://www.ultrai.com/blogs/from-models-to-systems)

---

## Appendix B: Data Freshness Notes

- All Bloomberg, FactSet, and Capital IQ Pro information reflects press releases through October 2026
- LSEG Workspace release notes through October 2026
- OpenBB information reflects GitHub releases through late 2026; some blog posts are from 2024
- Pricing for all tools is approximate and sourced from third-party comparison sites; verify on vendor sites before integration decisions
- Reddit/HN community sentiment is aggregated from comparison guides, not direct forum scraping
- StockTwits API closure status is from a single vendor source (Sentisense) — verify independently

---

*This document supplements the existing NUR research suite:*
- `docs/NUR_FINTECH_FEATURES_RESEARCH.md` — Turkish-language feature gap analysis
- `docs/NUR_TERMINAL_BLOOMBERG_DEEP_ANALYSIS.md` — Bloomberg function-by-function deep analysis
- `docs/NUR_EXPANSION_STRATEGY_REPORT.md` — Expansion and modernization strategy
