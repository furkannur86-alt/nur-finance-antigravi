# Graph Report - nur-finance-antigravi  (2026-11-10)

## Corpus Check
- 425 files · ~392,350 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: .log 4, (none) 3, .bat 2)

## Summary
- 2468 nodes · 4673 edges · 172 communities (143 shown, 29 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 33 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `53828535`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- videoRenderer.ts
- marketRecapRenderer.ts
- pro/page.tsx
- functions.ts
- FloatingWindowManager.tsx
- heygen_integration.py
- react
- portfolio-optimizer.ts
- next
- NurEarth3DGlobe.tsx
- env-validate.mjs
- package.json
- broadcast.ts
- sec.ts
- omni-engine.ts
- isSupabaseAdminConfigured
- with
- 🏛️ NUR FINANCE (`nurfinans.com`) — SİVİL DÜNYADA İLK FİNANS İSTİHBARAT TERMİNALİ (FIT) & QUANT EKOSİSTEMİ ANA ANAYASASI (MASTER BIBLE v5.0)
- useIDEStore.ts
- tts_engine.py
- ccxt-bridge.ts
- nur_fleet_miner.py
- vault-sweep/route.ts
- eodhd.ts
- sovereign-v6-engines.test.ts
- orchestrator.mjs
- portrait_animator.py
- TopBar.tsx
- nfs-content.ts
- regional-desks.ts
- dependencies
- DashboardPanel.tsx
- finnhub.ts
- youtube.ts
- generate_bloomberg_v2.py
- main.ts
- NURTerminalPanel.tsx
- compilerOptions
- generate-and-upload-daily-recap.ts
- generate_bloomberg_broadcast.py
- GeopoliticsPanel.tsx
- translations.ts
- hardhat.config.ts
- FixTag
- WebGLStudioBackdrop.tsx
- TopBar.tsx
- GoogleEarth3DMapLibre.tsx
- nur-finance
- broadcast_composer.py
- alerts/route.ts
- pool-state.ts
- marketaux.ts
- live-snapshot/page.tsx
- orbitalData.ts
- ref_fs
- @sentry/nextjs
- fix-protocol.ts
- bridge.mjs
- acled.ts
- broker/route.ts
- onchain.ts
- globalConflictIntelligence.ts
- CyberSoundEngine
- MacroRiskPanel.tsx
- alpaca.ts
- gpu-worker.ts
- options-surface.ts
- ClientPoCMiner
- youtube-streamer.ts
- system-health/route.ts
- WebComputeEngine
- nurfinanceantigravi
- portrait_generator.py
- electron-main.js
- google-flow-veo-pipeline.ts
- build
- EconomicDataPanel.tsx
- fred.ts
- nurfinanceantigravi
- totp.ts
- api-key-vault.ts
- broker-gateway.ts
- ComplianceBanner.tsx
- SmartOrderRouter
- CockpitFrame.tsx
- openrouter.ts
- sovereignWallet.ts
- langfuse.ts
- FixMsgType
- briefing/route.ts
- solarTerminator.ts
- scripts
- FundamentalsPanel.tsx
- DownloadAppModal.tsx
- ScreenerPanel.tsx
- multilingual-broadcast.ts
- api/backtest/route.ts
- coingecko.ts
- OpenBBMcpBridge
- nelson-siegel-svensson.ts
- mood-engine.ts
- ref_crypto
- NurUnixMiner
- ncc-engine.ts
- NuclearSeismicPanel.tsx
- financial-database.ts
- deepl.ts
- turkey/route.ts
- tts/route.ts
- FixTimeInForce
- cyber-threats/route.ts
- iasam-regime.ts
- rss/route.ts
- fiat-settlement/route.ts
- status/page.tsx
- audit-logger.ts
- DataIngestPanel.tsx
- PanelExpander.tsx
- app/layout.tsx
- eslint.config.mjs
- telemetry-tracer.ts
- user-memory.ts
- bridge.ts
- web3-contract-service.ts
- electron
- HUDNotificationSystem.tsx
- fleet-worker.js
- react
- iasam-signals/route.ts
- ingest/route.ts
- central-bank-rate-arb.ts
- agb/page.tsx
- deepEarthExplorationEngine.ts
- institutionalIntelligenceEngine.ts
- LiveMetrics.tsx
- nur-access-control-check.ts
- watchdog.ps1
- api-log.ts
- orchestrator/route.ts
- vpin-darkpool-engine.ts
- maritime-ais.ts
- pillars.test.ts
- OANDAAdapter
- AIToolsPanel.tsx
- GlobalMarketsPanel.tsx
- execute/route.ts
- screener/route.ts
- impressum/page.tsx
- Sidebar.tsx
- widerruf/layout.tsx
- tatar-finans.ts
- sovereign-wallets.ts
- verify-invitation/route.ts
- postcss.config.mjs
- start-unix-miner.sh
- vercel.json

## God Nodes (most connected - your core abstractions)
1. `next` - 86 edges
2. `react` - 73 edges
3. `useIDEStore` - 66 edges
4. `Home()` - 47 edges
5. `EagleCrest()` - 34 edges
6. `vitest` - 33 edges
7. `FixTag` - 26 edges
8. `isSupabaseAdminConfigured()` - 26 edges
9. `FloatingWindowManager()` - 25 edges
10. `GET()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `BriefingData` --references--> `RegionId`  [EXTRACTED]
  src/components/media/NurAudioBriefing.tsx → src/lib/market/regional-desks.ts
- `FloatingWindow()` --calls--> `useIDEStore`  [EXTRACTED]
  src/components/layout/FloatingWindow.tsx → src/stores/useIDEStore.ts
- `Module` --references--> `PanelView`  [EXTRACTED]
  src/components/layout/ModuleLauncher.tsx → src/types/index.ts
- `WorkspaceGroup` --references--> `PanelView`  [EXTRACTED]
  src/components/layout/WorkspaceNavigation.tsx → src/types/index.ts
- `GET()` --calls--> `detectUserRegion()`  [EXTRACTED]
  src/app/api/ai/briefing/route.ts → src/lib/market/regional-desks.ts

## Import Cycles
- None detected.

## Communities (172 total, 29 thin omitted)

### Community 0 - "videoRenderer.ts"
Cohesion: 0.06
Nodes (53): GET(), POST(), BroadcastSession, createLiveBroadcast(), generateVideoMetadata(), getBroadcastStatus(), transitionBroadcast(), uploadVideo() (+45 more)

### Community 1 - "marketRecapRenderer.ts"
Cohesion: 0.11
Nodes (27): msedge-tts@^2.0.7, msedge-tts, buildFrames(), buildSceneSvg(), canvasAvailable(), COLORS, DEFAULT_RES, EncodeArgs (+19 more)

### Community 2 - "pro/page.tsx"
Cohesion: 0.07
Nodes (46): ActiveTab, FreeWebTerminal(), CodeEditor, FULLSCREEN_VIEWS, Home(), onMove(), onUp(), AIDebateRoomPanel() (+38 more)

### Community 3 - "functions.ts"
Cohesion: 0.13
Nodes (34): GET(), BacktestResponse, ADX(), ATR(), bollingerBands(), calmarRatio(), EMA(), expectedShortfall() (+26 more)

### Community 4 - "FloatingWindowManager.tsx"
Cohesion: 0.16
Nodes (23): AIQuantCopilot, AIToolsPanel, BacktestPanel, ChartsPanel, DashboardPanel, DataIngestPanel, FloatingWindowManager(), FundamentalsPanel (+15 more)

### Community 5 - "heygen_integration.py"
Cohesion: 0.09
Nodes (10): AvatarConfig, AvatarStyle, BackgroundType, _demo(), HeyGenClient, NURVideoProducer, VideoRequest, VideoResult (+2 more)

### Community 6 - "react"
Cohesion: 0.10
Nodes (30): LandingPage(), Language, Message, VoiceQuantConcierge(), VoiceQuantConciergeProps, CATEGORY_COLORS, HISTORICAL_EPOCHS, STRATEGY_LIST (+22 more)

### Community 7 - "portfolio-optimizer.ts"
Cohesion: 0.25
Nodes (17): AssetData, BlackLittermanView, computeBlackLittermanReturns(), computeCorrelationMatrix(), computeCovarianceMatrix(), computeDistanceMatrix(), computeJamesSteinExpectedReturns(), computeLedoitWolfCovariance() (+9 more)

### Community 8 - "next"
Cohesion: 0.05
Nodes (12): next, metadata, CheckoutRequest, POST(), dynamic, dynamic, metadata, card (+4 more)

### Community 9 - "NurEarth3DGlobe.tsx"
Cohesion: 0.07
Nodes (37): three@^0.186.0, three, CHOKEPOINTS, CommandIntelligenceLayer, createAtmosphericGlowMaterial(), GeoEntity, latLonToVec3(), LIVE_FLIGHTS (+29 more)

### Community 10 - "env-validate.mjs"
Cohesion: 0.06
Nodes (21): ARGS, CATALOG, __dirname, env, ENV_PATH, groups, hasKey(), JSON_OUT (+13 more)

### Community 11 - "package.json"
Cohesion: 0.07
Nodes (38): devDependencies, concurrently@^10.0.5, electron-builder@^26.15.3, ethers@^6.13.0, mocha@^10.4.0, @openzeppelin/contracts@^5.6.1, tailwindcss@^4, @tailwindcss/postcss@^4 (+30 more)

### Community 12 - "broadcast.ts"
Cohesion: 0.08
Nodes (29): BroadcastTab, CameraAngle, CHANNEL_TTS_LANG, CHANNEL_VIDEO_MAP, FEATURED_TICKERS, FeaturedTicker, HOST_PORTRAIT_MAP, WordBoundary (+21 more)

### Community 13 - "sec.ts"
Cohesion: 0.11
Nodes (30): dynamic, GET(), REVENUE_TAGS, acquireToken(), Bucket, bucket, cikFromTicker(), CompanyFact (+22 more)

### Community 14 - "omni-engine.ts"
Cohesion: 0.11
Nodes (30): GET(), POST(), semanticCache, QUICK_SYMBOLS, CRISIS_EPOCHES, ForensicSupplyReplayPanel(), SUPPLY_SHOCK_SCENARIOS, Command (+22 more)

### Community 15 - "isSupabaseAdminConfigured"
Cohesion: 0.18
Nodes (25): allExchanges, GET(), dynamic, GET(), GET(), POST(), allExchanges, GET() (+17 more)

### Community 16 - "with"
Cohesion: 0.09
Nodes (28): needs, runs-on, steps, concurrency, cancel-in-progress, group, jobs, build (+20 more)

### Community 17 - "🏛️ NUR FINANCE (`nurfinans.com`) — SİVİL DÜNYADA İLK FİNANS İSTİHBARAT TERMİNALİ (FIT) & QUANT EKOSİSTEMİ ANA ANAYASASI (MASTER BIBLE v5.0)"
Cohesion: 0.04
Nodes (46): 0.1. Stratejik Konumlandırma: "Ucuz Bloomberg" Tuzağını Kırmak, 0.2. 5 Katmanlı Şeffaf Fiyatlandırma Modeli (Product-Led Growth & Fiyat Uçurumu Çözümü), 0.3. Birim İktisat & Başabaş (Unit Economics & Break-Even Doğrulaması), 10.1. Rasyonel 3 Katmanlı Veritabanı Mimarisi, 10.2. NUR Earth 3D Smart Cluster Mimarisi, 11.1. 4 Çekirdek MVP Fazı (Öncelikli Lansman), 11.2. İleri Seviye Fazlar (Faz 5 — 10), 1.1. Kurumsal Meşruiyet ve Hukuki Uyum Düzeltmeleri (+38 more)

### Community 18 - "useIDEStore.ts"
Cohesion: 0.10
Nodes (32): FloatingWindow(), FloatingWindowProps, VerificationPanel(), OMSEMSPanel(), POPULAR_SYMBOLS, seededRandom(), sampleFiles, GenerativeWidgetDSL (+24 more)

### Community 19 - "tts_engine.py"
Cohesion: 0.14
Nodes (12): _chunk_text(), _fetch_tts_chunk(), _find_piper_model(), generate_speech(), generate_speech_auto(), generate_speech_espeak(), generate_speech_google(), generate_speech_piper() (+4 more)

### Community 20 - "ccxt-bridge.ts"
Cohesion: 0.19
Nodes (15): ccxt@^4.5.92, ccxt, compareQuotes(), fetchBalance(), fetchBtcTurkTicker(), fetchOHLCV(), fetchOrderBook(), fetchParibuTicker() (+7 more)

### Community 21 - "nur_fleet_miner.py"
Cohesion: 0.14
Nodes (7): main(), mine_worker(), MinerState, print_header(), print_status(), report_to_api(), rolling_hashrate_mhs()

### Community 22 - "vault-sweep/route.ts"
Cohesion: 0.10
Nodes (35): dynamic, GET(), POST(), runSweep(), GET(), MiningNodeReport, POST(), GET() (+27 more)

### Community 23 - "eodhd.ts"
Cohesion: 0.06
Nodes (60): chart.js@^4.5.1, react-chartjs-2@^5.3.1, chart.js, react-chartjs-2, analyzeSentiment(), computeKurtosis(), computeRiskMetrics(), computeRSI() (+52 more)

### Community 24 - "sovereign-v6-engines.test.ts"
Cohesion: 0.17
Nodes (22): GET(), CANONICAL_MAX_SUPPLY_NUR, CANONICAL_SINGLE_ORDER_CAP_USD, RegulatoryAuditReport, runAutonomousRegulatoryAudit(), calculateEpochNurReward(), computeDeterministicPoUWHash(), evaluateThermalAndBatterySafety() (+14 more)

### Community 25 - "orchestrator.mjs"
Cohesion: 0.18
Nodes (23): ACTIVE, args, COMPLETED, CONFIG, createTask(), daemon(), decomposeTask(), listTasks() (+15 more)

### Community 26 - "portrait_animator.py"
Cohesion: 0.16
Nodes (9): animate_portrait(), animate_portrait_on_background(), _apply_blink(), _blink_factor(), _breathing_offset(), _generate_blink_schedule(), iter_animated_portrait(), stream_frames_to_pipe() (+1 more)

### Community 27 - "TopBar.tsx"
Cohesion: 0.26
Nodes (15): @supabase/supabase-js@^2.112.4, @supabase/supabase-js, AccountAuthModal(), AccountAuthModalProps, AuthState, useSupabaseAuth(), getCurrentSession(), getMyProfile() (+7 more)

### Community 28 - "nfs-content.ts"
Cohesion: 0.14
Nodes (22): GET(), withinDateRange(), alertToPost(), briefToPost(), GET(), POST(), researchToPost(), SocialPost (+14 more)

### Community 29 - "regional-desks.ts"
Cohesion: 0.25
Nodes (13): GET(), RegionalDeskPanel(), BriefingData, NurAudioBriefing(), WordBoundary, BenchmarkIndex, detectUserRegion(), getRegionalDesk() (+5 more)

### Community 30 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, lucide-react@^1.35.0, maplibre-gl@^6.17.0, next@16.3.3, prismjs@^1.30.0, protobufjs@^7.6.6, react@19.2.8, react-dom@19.2.8 (+10 more)

### Community 31 - "DashboardPanel.tsx"
Cohesion: 0.17
Nodes (15): DashboardPanel(), MetricCard(), RiskGauge(), SectionHeader(), Spark(), LiveWatchList(), PortfolioChart(), INSIGHTS (+7 more)

### Community 32 - "finnhub.ts"
Cohesion: 0.15
Nodes (15): eodhdToken(), GET(), normaliseAV(), normaliseEODHD(), normaliseFinnhub(), fetchOverview(), call(), CompanyProfile (+7 more)

### Community 33 - "youtube.ts"
Cohesion: 0.13
Nodes (14): ChannelInfo, CommentInfo, createLiveBroadcast(), getAccessToken(), LiveBroadcast, LiveBroadcastInput, replyToComment(), TokenCache (+6 more)

### Community 34 - "generate_bloomberg_v2.py"
Cohesion: 0.16
Nodes (9): compose_video(), generate_tts(), main(), make_frame(), build_frame(), compose(), load_font(), main() (+1 more)

### Community 35 - "main.ts"
Cohesion: 0.16
Nodes (14): _config, CONFIG_PATH, createTray(), decryptWallet(), encryptWallet(), gotLock, ICON_PATH, KEYSTORE_PATH (+6 more)

### Community 36 - "NURTerminalPanel.tsx"
Cohesion: 0.15
Nodes (18): AI_TEMPLATES, COMMANDS, Commentary, FILL, fmt(), generateChartData(), generateCommentary(), generateCommentaryItem() (+10 more)

### Community 37 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 38 - "generate-and-upload-daily-recap.ts"
Cohesion: 0.22
Nodes (14): encodeVideo(), EodhdQuote, fetchQuotes(), FrameData, generateVoiceover(), getYouTubeToken(), INDICES, log() (+6 more)

### Community 39 - "generate_bloomberg_broadcast.py"
Cohesion: 0.22
Nodes (12): compose_video(), draw_breaking_banner(), draw_data_panel(), draw_lower_third(), draw_ticker(), draw_top_bar(), fonts(), generate_tts() (+4 more)

### Community 40 - "GeopoliticsPanel.tsx"
Cohesion: 0.21
Nodes (13): AssetImpact, AssetImpactRow(), ConflictEvent, ConflictSummary, EVENT_ICONS, EventRow(), GeopoliticsPanel(), Hotspot (+5 more)

### Community 41 - "translations.ts"
Cohesion: 0.15
Nodes (14): ar, COUNTRY_TO_LOCALE, de, en, getTranslation(), Locale, LOCALE_NAMES, RTL_LOCALES (+6 more)

### Community 42 - "hardhat.config.ts"
Cohesion: 0.12
Nodes (11): config, chai@^4.4.1, dotenv@^17.4.2, hardhat@^2.22.0, @nomicfoundation/hardhat-chai-matchers@^2.0.3, @nomicfoundation/hardhat-ethers@^3.0.5, chai, dotenv (+3 more)

### Community 43 - "FixTag"
Cohesion: 0.08
Nodes (25): FixTag, AvgPx, BeginString, BodyLength, CheckSum, ClOrdID, CumQty, ExecID (+17 more)

### Community 44 - "WebGLStudioBackdrop.tsx"
Cohesion: 0.40
Nodes (5): NurTVPage(), HUBS, latLonToVector3(), WebGLStudioBackdrop(), WebGLStudioBackdropProps

### Community 45 - "TopBar.tsx"
Cohesion: 0.18
Nodes (12): GROUP_ORDER, Module, ModuleLauncher(), MODULES, Props, TopBar(), CANONICAL_WORKSPACES, CanonicalWorkspace (+4 more)

### Community 46 - "GoogleEarth3DMapLibre.tsx"
Cohesion: 0.15
Nodes (17): GoogleEarth3DMapLibre(), isExchangeOpenUtc(), MAJOR_WORLD_EXCHANGES, QUICK_3D_PRESETS, SelectedEarthTarget, WorldExchangeDef, AssetHedgeRecommendation, calculateGlobalGeopoliticalShock() (+9 more)

### Community 47 - "nur-finance"
Cohesion: 0.13
Nodes (14): context, dockerfile, interval, retries, test, timeout, build, container_name (+6 more)

### Community 48 - "broadcast_composer.py"
Cohesion: 0.21
Nodes (4): compose_all(), compose_video(), create_broadcast_frame(), _draw_studio_background()

### Community 49 - "alerts/route.ts"
Cohesion: 0.20
Nodes (10): alertStore, DEFAULT_RULES, EodhdQuote, evaluate(), fetchQuote(), fetchVix(), makeId(), makeNotificationId() (+2 more)

### Community 50 - "pool-state.ts"
Cohesion: 0.16
Nodes (7): DeviceOS, devices, HeartbeatPayload, MiningStatus, poolState, PoolStats, RegisteredDevice

### Community 51 - "marketaux.ts"
Cohesion: 0.22
Nodes (12): GET(), NewsArticle, toArticle(), call(), fetchByTicker(), fetchNews(), key(), MarketAuxArticle (+4 more)

### Community 52 - "live-snapshot/page.tsx"
Cohesion: 0.20
Nodes (10): BinanceTicker, fetchBinanceBasket(), LiveSnapshotPage(), revalidate, fetchRecentFilings(), AVQuote, AVResponse, call() (+2 more)

### Community 53 - "orbitalData.ts"
Cohesion: 0.12
Nodes (15): ACTIVE_CONFLICT_THEATERS, AtmosphericEvent, ConflictUnitCluster, EnergyPipeline, GLOBAL_ATMOSPHERIC_EVENTS, GLOBAL_MILITARY_BASES, GLOBAL_STRATEGIC_CITIES, LatLon (+7 more)

### Community 54 - "ref_fs"
Cohesion: 0.08
Nodes (8): filePath, input, input, desktopPath, execAsync, POST(), toFile(), renderToVideo()

### Community 55 - "@sentry/nextjs"
Cohesion: 0.21
Nodes (5): nextConfig, @sentry/nextjs@^11.11.0, @sentry/nextjs, onRequestError(), register()

### Community 56 - "fix-protocol.ts"
Cohesion: 0.18
Nodes (15): UnifiedOrderRequest, calculateFixChecksum(), FixNewOrderParams, FixOrdType, Limit, Market, Stop, FixSide (+7 more)

### Community 57 - "bridge.mjs"
Cohesion: 0.17
Nodes (9): agents, artifacts, json(), messages, PORT, ROOT, routes, server (+1 more)

### Community 58 - "acled.ts"
Cohesion: 0.26
Nodes (11): GET(), AssetImpact, computeAssetImpacts(), computeRiskScore(), ConflictEvent, ConflictSummary, COUNTRY_ASSET_MAP, fetchACLED() (+3 more)

### Community 59 - "broker/route.ts"
Cohesion: 0.11
Nodes (12): dynamic, IBKRAccountSummary, IBKRAdapter, ibkrAdapter, IBKROrderRequest, IBKRPosition, BISTOrderRequest, MatriksAdapter (+4 more)

### Community 60 - "onchain.ts"
Cohesion: 0.23
Nodes (11): POST(), VALID_NETWORKS, OnChainNetworkId, validateFormat(), verifyBitcoin(), verifyEvmErc20(), verifyOnChainTransaction(), verifyTron() (+3 more)

### Community 61 - "globalConflictIntelligence.ts"
Cohesion: 0.17
Nodes (14): COMPREHENSIVE_MARITIME_CHOKEPOINTS, ConflictTrajectory, CriticalMineralDepositTarget, ElectronicWarfareJammingZone, GeopoliticalConflictEvent, GLOBAL_CONFLICT_THEATERS, GLOBAL_EW_JAMMING_ZONES, GLOBAL_NUCLEAR_FACILITIES (+6 more)

### Community 63 - "MacroRiskPanel.tsx"
Cohesion: 0.23
Nodes (12): computeCompositeRisk(), COUNTRY_FLAGS, generateCalendar(), generateIndicators(), generateScenarios(), MacroEvent, MacroRiskPanel(), PredictionScenario (+4 more)

### Community 64 - "alpaca.ts"
Cohesion: 0.27
Nodes (12): AlpacaAccount, AlpacaPosition, Bar, cancelOrder(), fetchAccount(), fetchBars(), fetchPositions(), headers() (+4 more)

### Community 65 - "gpu-worker.ts"
Cohesion: 0.23
Nodes (11): apiPost(), detectGpu(), estimateHashRate(), GpuInfo, heartbeat(), main(), MiningState, register() (+3 more)

### Community 66 - "options-surface.ts"
Cohesion: 0.26
Nodes (11): calculateDealerGEX(), calculateGreeks(), cdfNormal(), DealerGEXSummary, Greeks, OptionContract, OptionType, pdfNormal() (+3 more)

### Community 67 - "ClientPoCMiner"
Cohesion: 0.27
Nodes (4): checkRegionalEnergyPolicy(), ClientPoCMiner, MinerConfig, MinerStatus

### Community 68 - "youtube-streamer.ts"
Cohesion: 0.26
Nodes (10): BroadcastSegment, buildFfmpegArgs(), fetchLiveData(), log(), main(), Quote, runSegment(), SEGMENTS (+2 more)

### Community 69 - "system-health/route.ts"
Cohesion: 0.27
Nodes (12): GET(), probe(), probeAlpaca(), probeAlphaVantage(), probeBinance(), probeFinnhub(), probeFred(), probeMarketaux() (+4 more)

### Community 70 - "WebComputeEngine"
Cohesion: 0.21
Nodes (4): ComputeBenchmarkResult, MiningTelemetry, WebComputeEngine, webComputeEngine

### Community 71 - "nurfinanceantigravi"
Cohesion: 0.18
Nodes (10): context, dockerfile, NODE_ENV, build, command, environment, image, ports (+2 more)

### Community 72 - "portrait_generator.py"
Cohesion: 0.33
Nodes (5): _darken(), generate_all_portraits(), generate_portrait(), _lighten(), _seed()

### Community 73 - "electron-main.js"
Cohesion: 0.27
Nodes (10): { app, BrowserWindow, Menu, globalShortcut, shell }, buildSovereignMenu(), createWindow(), fs, log(), logFile, path, secondaryWindows (+2 more)

### Community 74 - "google-flow-veo-pipeline.ts"
Cohesion: 0.24
Nodes (10): GET(), channels, guests, hosts, buildGoogleFlowIngredientLock(), generateInstantFilingUnboxingShow(), GoogleFlowIngredientLock, InstantFilingUnboxingShow (+2 more)

### Community 75 - "build"
Cohesion: 0.18
Nodes (11): build, appId, directories, linux, mac, productName, win, output (+3 more)

### Community 76 - "EconomicDataPanel.tsx"
Cohesion: 0.25
Nodes (5): EconomicDataPanel, CATEGORIES, CategoryData, EconomicDataPanel(), YieldPoint

### Community 77 - "fred.ts"
Cohesion: 0.40
Nodes (9): GET(), ECONOMIC_INDICATORS, fetchFREDData(), fetchFREDSeries(), fetchMultipleFREDSeries(), FREDObservation, FREDSeries, getApiKey() (+1 more)

### Community 78 - "nurfinanceantigravi"
Cohesion: 0.20
Nodes (9): context, dockerfile, NODE_ENV, build, environment, image, ports, services (+1 more)

### Community 79 - "totp.ts"
Cohesion: 0.31
Nodes (7): RFC-6238, base32ToBytes(), counterToBytes(), generateCurrentTOTP(), hmacSha1(), totpAt(), verifyTOTP()

### Community 80 - "api-key-vault.ts"
Cohesion: 0.26
Nodes (8): assertBrowserCrypto(), decryptKey(), deriveKey(), encryptKey(), fromBase64(), loadKey(), storeKey(), toBase64()

### Community 81 - "broker-gateway.ts"
Cohesion: 0.18
Nodes (13): GET(), POST(), AlphaHyperparameters, getAlphaHyperparameters(), BrokerAccountSummary, executeUnifiedOrder(), getUnifiedAccountSummaries(), SupportedBroker (+5 more)

### Community 82 - "ComplianceBanner.tsx"
Cohesion: 0.33
Nodes (9): ComplianceBannerProps, DisclaimerLocale, DISCLAIMERS, enforceDisclaimer(), MANDATORY_DISCLAIMER_DE, MANDATORY_DISCLAIMER_EN, MANDATORY_DISCLAIMER_TR, pickDisclaimer() (+1 more)

### Community 83 - "SmartOrderRouter"
Cohesion: 0.17
Nodes (6): vitest, AlmgrenChrissParams, CircuitBreakerConfig, OrderSlice, SmartOrderRouter, smartOrderRouter

### Community 84 - "CockpitFrame.tsx"
Cohesion: 0.29
Nodes (8): AmbientNumberLayer(), CASCADE_ITEMS, CockpitFrame(), CockpitMode, HITCH_NUMBERS, HUDCorner(), StarCanvas(), ZoomControls()

### Community 85 - "openrouter.ts"
Cohesion: 0.27
Nodes (9): chat(), ChatMessage, chatOllama(), ChatOptions, ChatResponse, chatWithFallback(), FREE_MODELS, key() (+1 more)

### Community 86 - "sovereignWallet.ts"
Cohesion: 0.24
Nodes (7): addWalletTransaction(), BIP39_WORDLIST, generateSovereignWallet(), getWalletTransactions(), initInitialTransactions(), SovereignWalletAccount, WalletTransaction

### Community 87 - "langfuse.ts"
Cohesion: 0.36
Nodes (9): auth(), generation(), GenerationInput, host(), ingest(), score(), trace(), TraceInput (+1 more)

### Community 88 - "FixMsgType"
Cohesion: 0.25
Nodes (8): FixMsgType, ExecutionReport, Heartbeat, NewOrderSingle, OrderCancelRequest, Reject, ResendRequest, TestRequest

### Community 89 - "briefing/route.ts"
Cohesion: 0.36
Nodes (7): briefingCache, BriefingCacheItem, GET(), synthesizeVoiceWithBoundaries(), RegionId, BriefingScript, generateBriefingScript()

### Community 90 - "solarTerminator.ts"
Cohesion: 0.67
Nodes (4): getSolarTerminatorGeoJson(), getSubSolarCoordinates(), isCoordinateDaylight(), SolarTerminatorResult

### Community 91 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, desktop, desktop:build, dev, graphify, graphify:html, graphify:query (+4 more)

### Community 92 - "FundamentalsPanel.tsx"
Cohesion: 0.36
Nodes (8): fmt(), FundamentalsData, FundamentalsPanel(), GaugeBar(), MetricCard(), MetricRow(), pct(), POPULAR

### Community 93 - "DownloadAppModal.tsx"
Cohesion: 0.25
Nodes (8): detectOS(), DownloadAppModal(), FEATURE_ROWS, OS, OS_INFO, Props, SPECS, TIERS

### Community 94 - "ScreenerPanel.tsx"
Cohesion: 0.33
Nodes (8): fmt(), HeatmapBlock, ScreenerPanel(), ScreenerStock, SECTOR_COLORS, SectorHeatmap(), SECTORS, StockTable()

### Community 95 - "multilingual-broadcast.ts"
Cohesion: 0.25
Nodes (5): BOSS_NUR_SPECIAL, BROADCAST_LANGUAGES, hdVoiceEngine, HighDefinitionVoiceSynthesizer, LanguageBroadcastProfile

### Community 96 - "api/backtest/route.ts"
Cohesion: 0.11
Nodes (41): GET(), BacktestPayload, dynamic, generateDummyCloses(), POST(), applyInstitutionalFrictions(), BacktestTrialStats, calculateDeflatedSharpe() (+33 more)

### Community 97 - "coingecko.ts"
Cohesion: 0.28
Nodes (5): base(), call(), CoinMarket, CoinPrice, headers()

### Community 98 - "OpenBBMcpBridge"
Cohesion: 0.22
Nodes (4): FundamentalMetric, OpenBBMcpBridge, openBBMcpBridge, OpenBBQueryOptions

### Community 99 - "nelson-siegel-svensson.ts"
Cohesion: 0.29
Nodes (7): BondDurationConvexityInput, BondDurationConvexityResult, buildSovereignNssCurve(), evaluateNssYieldAtTenor(), NssCurveTenorPoint, NssParameters, NssYieldCurveSummary

### Community 100 - "mood-engine.ts"
Cohesion: 0.25
Nodes (3): MarketMood, MOOD_TRACKS, MoodTrack

### Community 101 - "ref_crypto"
Cohesion: 0.29
Nodes (3): BtcTurkAdapter, btcTurkAdapter, BtcTurkOrderRequest

### Community 103 - "ncc-engine.ts"
Cohesion: 0.28
Nodes (10): GET(), POST(), calculateNccComputeCredits(), NCC_CONVERSION_RATE_EUR_PER_10_CREDITS, NCC_SUBSCRIPTION_COSTS, NccAccountBalance, NccEarningParams, NccRedemptionResult (+2 more)

### Community 104 - "NuclearSeismicPanel.tsx"
Cohesion: 0.36
Nodes (5): ElectronicWarfareZone, EW_GPS_ZONES, NUKEMAP_TARGETS, NukemapFinancialTarget, SeismicNuclearEvent

### Community 105 - "financial-database.ts"
Cohesion: 0.25
Nodes (5): FinancialAsset, GLOBAL_ASSETS_DATABASE, LocalFinancialEngine, MACRO_DATABASE, MacroIndicatorRecord

### Community 106 - "deepl.ts"
Cohesion: 0.50
Nodes (7): baseUrl(), fetchUsage(), key(), Lang, translate(), translateBatch(), TranslateOptions

### Community 107 - "turkey/route.ts"
Cohesion: 0.22
Nodes (15): GET(), fetchKAPDisclosures(), KAP_MOCK_DISCLOSURES, KAPDisclosure, EVDS_FALLBACK_RATES, EVDSObservation, EVDSSeries, fetchEurTryLatest() (+7 more)

### Community 108 - "tts/route.ts"
Cohesion: 0.39
Nodes (7): generateElevenLabsTTS(), GET(), NEURAL_VOICE_MAP, POST(), resolveVoiceKey(), synthesizeEdgeNeuralHD(), VoiceProfile

### Community 109 - "FixTimeInForce"
Cohesion: 0.50
Nodes (4): FixTimeInForce, Day, GTC, IOC

### Community 110 - "cyber-threats/route.ts"
Cohesion: 0.32
Nodes (5): BASELINE_CYBER_EVENTS, CyberThreatEvent, SUBMARINE_CABLES, SubmarineCableStatus, VENDOR_TO_TICKER

### Community 111 - "iasam-regime.ts"
Cohesion: 0.32
Nodes (6): AssetClassTilt, BayesianIasamResult, evaluateBayesianIasamRegime(), gaussianPdf(), MacroIndicatorInput, MacroRegimeId

### Community 112 - "rss/route.ts"
Cohesion: 0.43
Nodes (6): cleanCDATA(), extractTag(), fetchRSSFeed(), GET(), RSS_FEEDS, RSSItem

### Community 113 - "fiat-settlement/route.ts"
Cohesion: 0.29
Nodes (4): Currency, fiatQueue, FiatRequest, FiatStatus

### Community 114 - "status/page.tsx"
Cohesion: 0.33
Nodes (6): fetchHealth(), HealthResponse, OVERALL_COLORS, ProbeResult, revalidate, StatusPage()

### Community 115 - "audit-logger.ts"
Cohesion: 0.42
Nodes (6): AuditLogEntry, computeBlockHash(), logAuditEvent(), memoryAuditChain, signAuditRecord(), verifyChainIntegrity()

### Community 116 - "DataIngestPanel.tsx"
Cohesion: 0.33
Nodes (6): DataIngestPanel(), ExchangeProgress, IngestLog, REGION_LABELS, REGIONS, StatusDot()

### Community 117 - "PanelExpander.tsx"
Cohesion: 0.38
Nodes (4): FloatingWindow(), MaximizedOverlay(), PanelExpander(), Props

### Community 118 - "app/layout.tsx"
Cohesion: 0.33
Nodes (3): geistMono, geistSans, metadata

### Community 119 - "eslint.config.mjs"
Cohesion: 0.29
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.3.3, eslint, eslint-config-next

### Community 120 - "telemetry-tracer.ts"
Cohesion: 0.29
Nodes (3): MODEL_PRICING, SpanRecord, traceLog

### Community 121 - "user-memory.ts"
Cohesion: 0.38
Nodes (6): DEFAULT_MEMORY, getUserInvestmentMemory(), MEMORY_STORE, recallUserContextForCopilot(), saveUserInvestmentMemory(), UserInvestmentMemory

### Community 122 - "bridge.ts"
Cohesion: 0.29
Nodes (4): isDesktop, NurBridge, nurBridge, STUBS

### Community 123 - "web3-contract-service.ts"
Cohesion: 0.29
Nodes (5): HTTPS_RPC, NUR_COIN_CONTRACT_ADDRESS, Web3WalletState, WEBSOCKET_RPC, Window

### Community 124 - "electron"
Cohesion: 0.33
Nodes (4): bridge, NurBridge, electron@^44.3.0, electron

### Community 125 - "HUDNotificationSystem.tsx"
Cohesion: 0.48
Nodes (3): HUDNotificationSystem(), AudioAlertSynthesizer, evaluateAlertRule()

### Community 126 - "fleet-worker.js"
Cohesion: 0.47
Nodes (5): lastHashTime, lastReport, mineNonce(), miningLoop(), sha256Hex()

### Community 127 - "react"
Cohesion: 0.07
Nodes (22): lucide-react, react, PAIR_CANDIDATES, STRESS_SCENARIOS, WISH_DATA, AiWatermarkBadge(), AiWatermarkProps, legalLinks (+14 more)

### Community 128 - "iasam-signals/route.ts"
Cohesion: 0.40
Nodes (5): classifyRegime(), dynamic, GET(), IasamSignal, Regime

### Community 129 - "ingest/route.ts"
Cohesion: 0.33
Nodes (3): activeJobs, dynamic, IngestPayload

### Community 130 - "central-bank-rate-arb.ts"
Cohesion: 0.33
Nodes (6): CashAndCarryBasisInput, CashAndCarryBasisResult, CentralBankTaylorInput, CentralBankTaylorResult, computeCentralBankTaylorPath(), getGlobalCentralBankMatrix()

### Community 131 - "agb/page.tsx"
Cohesion: 0.40
Nodes (3): card, list, sectionTitle

### Community 132 - "deepEarthExplorationEngine.ts"
Cohesion: 0.33
Nodes (5): CommodityDomain, ExplorationDeposit, SCIENTIFIC_RESEARCH_AI_FEED, ScientificLiteratureFeed, SOVEREIGN_EXPLORATION_DEPOSITS

### Community 133 - "institutionalIntelligenceEngine.ts"
Cohesion: 0.33
Nodes (3): InstitutionalPillarType, SOVEREIGN_INSTITUTIONAL_DOSSIERS, SovereignStateDossier

### Community 135 - "nur-access-control-check.ts"
Cohesion: 0.60
Nodes (4): evaluateTierEntitlement(), runAccessControlTests(), UserTenureRecord, verifyLiveApiRoute()

### Community 138 - "api-log.ts"
Cohesion: 0.67
Nodes (3): ApiCallRecord, logApiCall(), timed()

### Community 140 - "vpin-darkpool-engine.ts"
Cohesion: 0.33
Nodes (6): computeVpinBulkVolumeToxicity(), DarkPoolPrintInput, DarkPoolReconstructionResult, normalCdf(), VolumeBucketInput, VpinCalculationResult

### Community 141 - "maritime-ais.ts"
Cohesion: 0.40
Nodes (3): ChokepointRiskLevel, MaritimeChokepoint, STRATEGIC_CHOKEPOINTS

### Community 142 - "pillars.test.ts"
Cohesion: 0.27
Nodes (5): GhostVault, NuclearWipeReport, analyzeTreasuryCashFlow(), TreasuryArbitrageRecommendation, TreasuryMessage

### Community 144 - "AIToolsPanel.tsx"
Cohesion: 0.50
Nodes (4): AI_TOOLS, AIToolsPanel(), AnalysisResult, ResultDisplay()

### Community 145 - "GlobalMarketsPanel.tsx"
Cohesion: 0.40
Nodes (4): ExchangeInfo, MarketItem, StockItem, TabId

### Community 146 - "execute/route.ts"
Cohesion: 0.83
Nodes (3): POST(), simulateJS(), simulatePython()

### Community 147 - "screener/route.ts"
Cohesion: 0.67
Nodes (3): GET(), getApiToken(), MOCK_SCREENER

### Community 149 - "Sidebar.tsx"
Cohesion: 0.83
Nodes (3): FileIcon(), Sidebar(), TreeNode()

### Community 153 - "tatar-finans.ts"
Cohesion: 0.50
Nodes (3): convertSpeculativeToQuant(), EVConversionResult, SpeculativeBetInput

## Knowledge Gaps
- **40 isolated node(s):** `Day`, `GTC`, `IOC`, `AvgPx`, `BeginString` (+35 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 988 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `iasam-signals/route.ts`, `ingest/route.ts`, `videoRenderer.ts`, `agb/page.tsx`, `functions.ts`, `pro/page.tsx`, `react`, `FloatingWindowManager.tsx`, `package.json`, `orchestrator/route.ts`, `sec.ts`, `omni-engine.ts`, `isSupabaseAdminConfigured`, `broadcast.ts`, `execute/route.ts`, `screener/route.ts`, `impressum/page.tsx`, `vault-sweep/route.ts`, `eodhd.ts`, `sovereign-v6-engines.test.ts`, `widerruf/layout.tsx`, `nfs-content.ts`, `regional-desks.ts`, `dependencies`, `verify-invitation/route.ts`, `finnhub.ts`, `TopBar.tsx`, `alerts/route.ts`, `pool-state.ts`, `marketaux.ts`, `ref_fs`, `@sentry/nextjs`, `acled.ts`, `broker/route.ts`, `onchain.ts`, `system-health/route.ts`, `google-flow-veo-pipeline.ts`, `fred.ts`, `broker-gateway.ts`, `ComplianceBanner.tsx`, `briefing/route.ts`, `api/backtest/route.ts`, `ncc-engine.ts`, `NuclearSeismicPanel.tsx`, `turkey/route.ts`, `tts/route.ts`, `cyber-threats/route.ts`, `rss/route.ts`, `fiat-settlement/route.ts`, `status/page.tsx`, `app/layout.tsx`, `react`?**
  _High betweenness centrality (0.323) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Home()` (e.g. with `onMove()` and `onUp()`) actually correct?**
  _`Home()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Day`, `GTC`, `IOC` to the rest of the system?**
  _40 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `videoRenderer.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05803571428571429 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `pro/page.tsx`, `FloatingWindowManager.tsx`, `react`, `LiveMetrics.tsx`, `next`, `NurEarth3DGlobe.tsx`, `package.json`, `broadcast.ts`, `omni-engine.ts`, `AIToolsPanel.tsx`, `GlobalMarketsPanel.tsx`, `useIDEStore.ts`, `Sidebar.tsx`, `eodhd.ts`, `TopBar.tsx`, `nfs-content.ts`, `regional-desks.ts`, `dependencies`, `DashboardPanel.tsx`, `NURTerminalPanel.tsx`, `GeopoliticsPanel.tsx`, `translations.ts`, `WebGLStudioBackdrop.tsx`, `TopBar.tsx`, `GoogleEarth3DMapLibre.tsx`, `@sentry/nextjs`, `MacroRiskPanel.tsx`, `EconomicDataPanel.tsx`, `ComplianceBanner.tsx`, `CockpitFrame.tsx`, `FundamentalsPanel.tsx`, `DownloadAppModal.tsx`, `ScreenerPanel.tsx`, `NuclearSeismicPanel.tsx`, `cyber-threats/route.ts`, `DataIngestPanel.tsx`, `PanelExpander.tsx`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `marketRecapRenderer.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11330049261083744 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `SmartOrderRouter` to `videoRenderer.ts`, `portfolio-optimizer.ts`, `next`, `package.json`, `sec.ts`, `pillars.test.ts`, `omni-engine.ts`, `sovereign-v6-engines.test.ts`, `tatar-finans.ts`, `verify-invitation/route.ts`, `regional-desks.ts`, `ref_fs`, `fix-protocol.ts`, `onchain.ts`, `globalConflictIntelligence.ts`, `options-surface.ts`, `api-key-vault.ts`, `broker-gateway.ts`, `ComplianceBanner.tsx`, `briefing/route.ts`, `solarTerminator.ts`, `api/backtest/route.ts`, `ncc-engine.ts`, `turkey/route.ts`, `iasam-regime.ts`, `audit-logger.ts`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._