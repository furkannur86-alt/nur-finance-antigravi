# 🌍 NUR FINANCE — VISION V2 GLOBAL EXPANSION

**Mission:** NUR Terminal'i 4 sütunlu süper platforma dönüştürmek — her bir sütun için eksik araçların haritası ve Antigravity auto-install playbook'u.

**4 Sütun:**
1. **AI Bloomberg Media** — Film + TV + podcast + makale üreten komuta merkezi
2. **Bloomberg / Reuters Terminal Replacement** — Professional market data + research + analytics
3. **Dünya Brokerleri Connectivity** — Her kıtada, her asset class'ta emir rotası
4. **Conversational AI Avatar** — Kullanıcı ile gerçek zamanlı konuşan AI yüzü

**Hazırlayan metod:** `claude-code-toolkit:planner` perspective ile sistem düşünce. Her araç için `DEV USE` (kod yazarken) + `RUNTIME USE` (ürün özelliği) + `PRIORITY` (P0 kritik / P1 should / P2 nice) belirlendi.

---

## 📊 Şu an elimizde ne var? (Ana audit)

### Zaten entegre
- **Veri:** FRED (set), Alpha Vantage (set), CoinGecko (bekliyor), TCMB EVDS (bekliyor), SEC EDGAR direct API (helper yazıldı), Yahoo Finance MCP
- **AI/LLM:** Claude Code + Opus 4.7, OmniRoute lokal (200+ model), OpenRouter (key bekliyor)
- **Lokal AI:** Ollama hazır
- **Blockchain:** Hardhat 3.16 + OpenZeppelin 5.6 + NUR coin kontratı
- **UI:** Next.js 16.3.3 + React 19 + Tailwind 4 + Three.js + Chart.js
- **Database:** Supabase (URL set, key bekliyor)
- **Desktop:** Electron 44 + electron-builder
- **Media:** msedge-tts, OBS Studio 33 yüklü
- **Plugin'ler:** 9 adet (firecrawl, equity-research, pyvar-portfolio-analytics, claude-code-toolkit, agent-evaluation, claude-code-setup, omniout, caveman, superpowers)
- **MCP:** 10 kayıtlı (filesystem, memory, playwright, context7, github, fetch, brave-search, yahoo-finance, quiver-quant, sequential-thinking)
- **Multi-PC:** Tailscale mesh (4 cihaz)
- **Scripts:** env-validate, watchdog, preflight, startup, token-budget, clean-cache, Bloomberg broadcast v1+v2, AFD broadcast, YouTube streamer, unix miner, build 36 terminals

### Boş olan yerler → bu doküman

---

## 🏛️ SÜTUN 1 — Professional Market Data (Bloomberg/Reuters Replacement)

> **Hedef:** Bloomberg Terminal $24K/yıl + Reuters Eikon $22K/yıl = **$46K/yıl müşteri gideri** — NUR'da aynı kalite daha iyi fiyata.

### P0 — Çekirdek pro-feed
| Tool | Fiyat | DEV USE | RUNTIME USE |
|------|-------|---------|-------------|
| **Databento** | $99+ kullanım bazlı | `databento-node` ile tick-level veri çek | NUR L2 orderbook + historical tick dataset |
| **Polygon.io Launchpad** | $29+ | Real-time US stock/crypto WebSocket | Live price feed, Lightweight Charts entegrasyonu |
| **ICE Data Services** | Enterprise | US/Europe birleşik tick API | Fixed income + commodities |
| **DXFeed** | Enterprise | CME + ICE + NASDAQ consolidated | Low-latency streaming kullanıcıya |

### P1 — Eikon + BBG alternatifi
| Tool | DEV USE | RUNTIME USE |
|------|---------|-------------|
| **LSEG DataScope** | Refinitiv Eikon REST API — fundamental + news | Reuters-grade data pane |
| **FactSet** | Portfolio Analytics API | Institutional dashboard panel |
| **S&P Capital IQ** | Fundamentals + ownership data | Research panel |
| **AlphaSense** | Earnings call transcripts + financials | Transcript AI search in NUR |
| **Sentieo** | Research platform API | Document AI tagging |

### P2 — Niş ama yararlı
- **FactSet StreetAccount** — street consensus
- **Zacks Investment Research** — rating changes
- **Bloomberg BPIPE** (eğer kullanıcı sub varsa) — direct BBG integration

---

## 📈 SÜTUN 2 — Global Broker Connectivity (Dünya Brokerleri)

> **Hedef:** Kullanıcı NUR Terminal'den tek click ile dünyadaki her brokerde emir verebilsin.

### P0 — Çekirdek (ilk entegrasyon)
| Broker | Region | Package | DEV USE | RUNTIME USE |
|--------|--------|---------|---------|-------------|
| **Interactive Brokers** | Global | `@stoqey/ib` veya TWS API | TWS'e köprü + Client Portal REST | 80+ borsa tek broker |
| **Alpaca Markets** | US | `@alpacahq/alpaca-trade-api` | 0 komisyonlu + paper trading | Retail US entry |
| **OANDA v20** | FX Global | `@oanda/v20-rest` | FX + CFD execution | Forex pair execution |
| **CCXT** | 100+ Crypto borsası | `ccxt` npm | Binance, Coinbase, Kraken, Bybit, OKX, Paribu, BtcTurk tek köprüde | Crypto aggregator |
| **Matriks IQ API** 🇹🇷 | BIST | REST + WebSocket | BIST canlı veri + emir | Türkiye primary broker |

### P1 — Regional expansion
| Broker | Region | Not |
|--------|--------|-----|
| **Charles Schwab** | US | Eski TDA, yeni API |
| **tastytrade** | US options | Options-specific, iyi API |
| **Saxo Bank OpenAPI** | EU | 40+ asset class |
| **IG Markets** | UK/EU | CFD odaklı |
| **CMC Markets** | UK | Spread betting + CFD |
| **DEGIRO** | EU | Ucuz Europeye ticarat |
| **Tradier** | US | Options + REST friendly |
| **MetaTrader 5 (MT5)** | FX Global | MT5 Python/Node bridge |
| **Deribit** | Crypto options | Btc/Eth options industry std |
| **BtcTurk / Paribu API** 🇹🇷 | Crypto TR | TR kullanıcı için zorunlu |
| **Foreks API** 🇹🇷 | TR Equity | BIST alternatifi |
| **Garanti Yatırım Trader** 🇹🇷 | TR Equity | Banka bağlı broker |
| **İş Yatırım TradeMaster** 🇹🇷 | TR Equity | Banka bağlı broker |
| **Midas Menkul API** 🇹🇷 | TR Equity | Retail popüler |

### P2 — Niş / enterprise
- **FIX API bridge** — kurumsal (QuickFIX/J veya Fix8)
- **CQG Continuum** — futures professional
- **CME Direct** — direct CME venue
- **Bloomberg EMSX** — if subscription

---

## 🎬 SÜTUN 3 — AI Bloomberg Media Studio

> **Hedef:** NUR TV = otomatik günde 3 kez finansal yayın, çok dilli, canlı, data-driven.

### P0 — Avatar + Video
| Tool | Fiyat | DEV USE | RUNTIME USE |
|------|-------|---------|-------------|
| **Tavus** | $39+/ay | Digital twin oluştur, Replica API | Gerçek sunucu avatar — kullanıcı tanımaz AI olduğunu |
| **HeyGen Interactive Avatar** | $29+/ay | Interactive API ile canlı sohbet avatar | NUR TV sunucusu + müşteri desteği |
| **ElevenLabs** | $5/ay+ | Türkçe TTS + voice clone | Sunucu sesi, podcast anlatıcısı |
| **D-ID** | $5.90+/ay | Tek fotoğraftan konuşan avatar | Hızlı short-form video |
| **Runway Gen-3** | $15+/ay | Text-to-video | Intro/outro/stock footage |

### P0 — Streaming / Distribution
| Tool | Fiyat | Not |
|------|-------|-----|
| **Restream.io** | $49/ay | 30+ platforma tek yayın (YouTube, LinkedIn, X, FB, Twitch) |
| **Mux Live** | Pay-per-use | Video API altyapı, CDN dahil |
| **Cloudflare Stream** | Pay-per-use | Ucuz CDN + Live |
| **YouTube Data API v3** | Ücretsiz quota | Programmatic upload + scheduling |
| **OBS WebSocket** | Ücretsiz | OBS'i Node.js'ten kontrol et |

### P1 — İçerik üretim
| Tool | DEV USE | RUNTIME USE |
|------|---------|-------------|
| **Descript API** | Text-based audio/video edit | Yayın sonrası otomatik highlight |
| **Pika Labs** | Text-to-video alternatif | Short-form trading content |
| **Luma Dream Machine** | Text-to-video premium | Cinematic intro'lar |
| **Kling AI** | Chinese model, güçlü | Asya pazarına özel content |
| **Suno AI** | Müzik üretimi | NUR TV jingle, intro müzik |
| **Synthesia** | Kurumsal video avatar | Haftalık investor letter |
| **InVideo AI** | Script → video pipeline | Otomatik günlük özet video |

### P2 — İleri seviye
- **Hyperframes** — After Effects tarzı motion in Claude
- **Rodin** — 3D karakter (avatar backdrop için)
- **Hume Octave** — emotional TTS

---

## 🗣️ SÜTUN 4 — Conversational AI Avatar (Kullanıcı ile konuşan)

> **Hedef:** Kullanıcı NUR Terminal'e bakmadan sadece sesle "AAPL son durum?" diyebilir, avatar yanıt verir.

### P0 — Çekirdek ses platformu
| Tool | Fiyat | DEV USE | RUNTIME USE |
|------|-------|---------|-------------|
| **LiveKit Agents** | Açık kaynak + self-host | STT+LLM+TTS orchestration altyapısı | Multi-user voice session |
| **Vapi** | $0.05/dk | Voice-first platform turnkey | Hızlı voice bot — telefon dahil |
| **Deepgram Nova-3** | $200 free kredi | Türkçe + 36 dil STT | Kullanıcı sesini metne, 300ms latency |
| **ElevenLabs Flash v2** | $5+/ay | Türkçe ultra-hızlı TTS | Avatar'ın cevap sesi, 75ms latency |

### P0 — Avatar entegrasyonu
| Tool | Not |
|------|-----|
| **Tavus Conversation API** | Yüz + ses + LLM beraber, real-time |
| **HeyGen Interactive** | Enterprise alternative |
| **Simli** | Hızlı/ucuz video avatar API |

### P1 — Emotional intelligence
| Tool | Ne verir |
|------|----------|
| **Hume EVI** | Kullanıcının ses tonundan duygu algılar — stres varsa yatıştırıcı yanıt |
| **Hume Octave** | Duygusal nüans TTS |
| **Cartesia Sonic** | 40ms TTS latency (premium UX) |
| **Rime AI** | Çok hızlı TTS alternative |

### P1 — Memory + persona
| Tool | Not |
|------|-----|
| **Mem0** | Kullanıcıya özel uzun vadeli hafıza ("Pat sektör rotation sever") |
| **Letta / MemGPT** | Agent persistent memory |
| **Zep** | Enterprise agent memory |

### P0 — Agent orchestration
| Tool | Not |
|------|-----|
| **LangGraph** | Multi-agent workflow (Research → Risk → Trade → Approval) |
| **LangChain** | Tool wiring |
| **CrewAI** | Alternatif multi-agent |
| **AutoGen** (Microsoft) | Conversational multi-agent |

### P1 — AI observability
| Tool | Ne verir |
|------|----------|
| **Langfuse** | Her LLM çağrısı trace, cost tracking |
| **LangSmith** | LangChain official |
| **Helicone** | Proxy-tabanlı LLM observability |
| **Humanloop** | Prompt management + evaluation |
| **Portkey** | AI gateway + cache + observability |

---

## 💾 SÜTUN 5 — Alternative Data (Hedge Fund Alpha)

> **Hedef:** Retail'in görmediği sinyaller.

### P0 (ucuz)
| Tool | Fiyat | Ne verir |
|------|-------|----------|
| **Quiver Quant** | $30/ay | Kongre + Form 4 + 13F + lobbying + dark pool (zaten MCP) |
| **OpenInsider** | Ücretsiz scrape | Insider izleme |
| **Unusual Whales** | $48/ay | Options akış + whale alert |

### P1 (orta)
| Tool | Fiyat | Not |
|------|-------|-----|
| **S3 Partners BLACK App** | $200+/ay | Short interest + crowded trades |
| **Nansen Standard** | $150/ay | Smart money on-chain |
| **DataTrek Research** | Research subscription | Macro insights |

### P2 (pahalı ama değerli)
- **Thinknum** — webscraping finansal sinyaller
- **YipitData** — pre-earnings
- **M Science** — alternative macro
- **Second Measure** — card spending
- **Earnest Analytics** — retail credit card data
- **Orbital Insight** — satellite (perakende park trafiği, petrol stokları)
- **RS Metrics** — satellite perakende

---

## 💰 SÜTUN 6 — Fixed Income / Derivatives

### P0
| Tool | Fiyat | Not |
|------|-------|-----|
| **CBOE DataShop** | Pay-per-use | Options chain + flow |
| **OPRA** (Options Price Reporting Authority) | Exchange fee | Consolidated options tape |
| **CME Group API** | Market data fee | Futures consolidated |
| **Deribit API** | Ücretsiz data | BTC/ETH options ground truth |

### P1
- **SpotGamma** — gamma exposure maps
- **Cboe LiveVol** — options analytics
- **tastytrade / tastylive** — options education data
- **MarketAxess** — bond trading (TRACE equivalent)
- **Tradeweb** — electronic bond platform
- **Bloomberg BQL** — if subscription

---

## 🇹🇷 SÜTUN 7 — Türkiye & Emerging Markets Deep

### P0 — TR zorunlu
| Tool | Fiyat | Ne verir |
|------|-------|----------|
| **TCMB EVDS** ✓ | Ücretsiz | USD/TRY, faiz, CPI (zaten listede) |
| **TÜİK API** | Ücretsiz | Enflasyon, işsizlik, dış ticaret |
| **KAP** (web scrape) | Ücretsiz | Halka açık şirket duyuruları, bilançolar |
| **MKK** (Merkezi Kayıt) | Ücretsiz | Türk pay sahipliği |
| **BIST Datastore** | Lisanslı | BIST canlı veri |
| **EPDK API** | Ücretsiz | Enerji verileri |
| **Matriks IQ** | $10-50/ay | BIST retail terminal (bkz. Sütun 2) |

### P1 — Emerging Markets
- **Hindistan:** NSE + BSE data (NSEPY, BSEPY)
- **Çin:** CSMAR, Wind (if subscription), East Money
- **Rusya:** MOEX (dikkat — sanction riski)
- **Brezilya:** B3 + Comdinheiro
- **Meksika:** BMV
- **MENA:** Tadawul (Suudi), DFM (Dubai), EGX (Mısır)
- **Afrika:** JSE (Güney Afrika), NSE (Nigerya)

---

## ⛓️ SÜTUN 8 — On-Chain / DeFi Pro

### P0
- **Alchemy** (var) + **Etherscan** multi-chain
- **Dune Analytics** — SQL on-chain (var)
- **DefiLlama** — TVL (ücretsiz)
- **Pyth Network** — on-chain price oracle
- **Chainlink Price Feeds** — oracle

### P1
- **Nansen Pro** — $150/ay smart money takip
- **Arkham Intelligence** — wallet labeling
- **Tenderly** — contract simulation (Hardhat ile şart)
- **Flashbots MEV data** — MEV opportunity
- **EigenPhi** — MEV analytics
- **Blocknative Mempool** — pre-execution insights
- **Biconomy** — account abstraction
- **Alchemy Smart Wallets**

### P2
- **IntoTheBlock** — AI on-chain
- **Santiment** — on-chain + sentiment
- **Token Terminal** — DeFi financials
- **Messari** — token research

---

## 🛡️ SÜTUN 9 — Compliance / KYC / AML

> **NUR Finance B'nin €100K/yıl kurumsal müşterisi için ŞART.** Bloomberg/Reuters history verify + invitation flow.

### P0
| Tool | Ne verir |
|------|----------|
| **Onfido** | Government ID + biometric verification (NUR B invitation-only için) |
| **Persona** | Identity + document verification |
| **Chainalysis** | Crypto AML (NUR'ın blockchain tarafı için) |
| **ComplyAdvantage** | Transaction monitoring + sanction screening |
| **SumSub** | KYC / KYB (Avrupa ile uyumlu) |

### P1
- **Elliptic** — crypto compliance
- **TRM Labs** — AML
- **Jumio** — ID + biometrics
- **Sardine** — fraud + KYC
- **Alloy** — identity decisioning platform
- **DocuSign API** — invitation confirmation + agreement
- **Vouched** — ID verification

### P2
- **Harvey AI** — legal AI assistant
- **Ironclad** — contract management
- **CSC Patent Services** — IP tracking (UMAY patentlerin için)

---

## 📊 SÜTUN 10 — Observability & Infrastructure

### P0
| Tool | Ne verir |
|------|----------|
| **Sentry** | Error tracking (Next.js hazır config) |
| **Grafana Cloud** (free tier) | Metric + log + dashboard |
| **Langfuse** | LLM observability (NUR'da critical — multi-model tracing) |
| **Helicone** | LLM proxy observability + cache |
| **PostHog** (plugin kurulacak) | Product analytics + session replay |
| **UptimeRobot** | Uptime monitoring (ücretsiz 50 monitor) |

### P1
- **Datadog** — full APM (paralı)
- **New Relic** — APM alternative
- **BetterStack** — uptime + logs + alerts
- **Honeycomb** — distributed tracing
- **Checkly** — synthetic monitoring
- **Grafana Loki** — log aggregation

### P2 — Backup / Disaster
- **Restic** — encrypted backup (self-host)
- **Backblaze B2** — S3-compatible cheap storage
- **Tarsnap** — encrypted backup alternative
- **Cloudflare R2** — zero egress

---

## 🧠 SÜTUN 11 — AI Orchestration Platform

### P0
| Tool | Rol |
|------|-----|
| **LangGraph** | Multi-step agent workflow (zorunlu Chief-of-Staff için) |
| **LangChain** | Tool binding |
| **DSPy** | Programmatic prompt optimization |
| **Langfuse** | Tracing + eval (bkz. Sütun 10) |

### P1
- **CrewAI** — role-based multi-agent
- **AutoGen** — Microsoft multi-agent
- **Haystack** — RAG framework
- **LlamaIndex** — RAG + knowledge graph
- **Portkey** — AI gateway (OmniRoute alternative)
- **Humanloop** — prompt management

### P2
- **AgentOps** — agent monitoring
- **Guardrails AI** — output validation
- **Deepeval** — LLM eval
- **Promptfoo** — prompt testing
- **Ragas** — RAG evaluation

---

## 🔍 SÜTUN 12 — Research / OSINT / Enrichment

### P0
| Tool | Ne verir |
|------|----------|
| **Firecrawl** (plugin ✓) | Web scraping |
| **Perplexity API** (key bekliyor) | AI web research |
| **Exa Search** | Semantic web search |
| **Tavily** | AI-optimized search |

### P1 — Company enrichment
- **Clearbit** — company data
- **Crunchbase API** — startup intelligence
- **Hunter.io** — email finder
- **Apollo.io** — contact DB
- **ZoomInfo** — enterprise contact

### P2
- **PitchBook** — if subscription (VC/PE intelligence)
- **CB Insights** — market intelligence
- **Owler** — competitive intel
- **BuiltWith** — tech stack detection

---

## 📣 SÜTUN 13 — Social Sentiment Deep

### P0
| Tool | Cost | Not |
|------|------|-----|
| **Reddit API** | Free (OAuth) | r/wallstreetbets sentiment |
| **StockTwits API** | Free | Trader sentiment |
| **X/Twitter API v2** | $100+/ay Basic | FinTwit aggregation |
| **4chan /biz/ scrape** | Free | Early signal (dikkat spam) |

### P1
- **SwaggyStocks** — Reddit sentiment aggregator
- **Discord bot** — crypto communities takip
- **Telegram Bot API** — signal channel monitoring
- **Bluesky Jetstream** — Twitter alternative (free firehose)
- **Mastodon API** — Twitter alternative

### P2
- **CrowdTangle** (Meta kapatıyor)
- **Brandwatch** — enterprise sentiment
- **Sprinklr** — enterprise social

---

## 🌐 SÜTUN 14 — Content Localization

> **Hedef:** NUR Terminal TR/EN/AR/ES/ZH/HI 6 dilde aynı anda.

### P0
| Tool | Fiyat | Not |
|------|-------|-----|
| **DeepL API** | €5.49/ay+ | En iyi translation kalitesi (Google'dan çok daha iyi) |
| **ElevenLabs Multilingual v2** | $5/ay+ | 29 dilde ses klonu (sunucu sesi) |
| **Azure Neural Voice** | Pay-per-use | Türkçe + 140+ dil TTS |
| **Lingvanex** | $10/ay+ | DeepL alternative |

### P1
- **Google Cloud Translation** — Google NMT
- **Microsoft Translator** — enterprise
- **MessageBird** — multi-language SMS
- **Transifex** — translation management for UI

---

## 💼 SÜTUN 15 — Business / Growth / CRM

### P0
| Tool | Rol |
|------|-----|
| **Stripe** + **Stripe Connect** | Payment + multi-party |
| **Clerk** veya **WorkOS** | Enterprise auth (SAML/SSO for NUR Finance B) |
| **Linear** | Internal project mgmt |
| **Plaid** | Bank account linking (US/EU) |
| **Mercury** | Business banking |

### P1
- **Attio** — modern CRM
- **Pipedrive** — sales CRM
- **HubSpot** — marketing hub
- **Intercom** — in-app messaging
- **Customer.io** — lifecycle email
- **Rutter** — unified commerce API
- **Codat** — accounting unification

### P2
- **Appcues** — user onboarding guides
- **UserPilot** — in-app tours
- **Mintlify** — API docs
- **ReadMe** — developer portal
- **LaunchDarkly** — feature flags (PostHog alternative)

---

## 📅 PHASE'LI KURULUM PLANI

### 🟢 PHASE 0 — Bugün / Bu hafta (ücretsiz veya düşük maliyet)
**Hedef:** Foundation — bundan sonra her şey hızlanır.

1. **Supabase keys** (ANON + SERVICE_ROLE) — Antigravity bekliyor
2. **OpenRouter key** — OmniRoute fallback aktifleşir
3. **CCXT** npm paketi — `npm install ccxt` → 100+ kripto borsası tek köprü
4. **SEC EDGAR direct API** — `src/lib/api/sec.ts` (zaten scratch'te data var)
5. **YouTube Data API v3** — service account oluştur
6. **DeepL API** (free tier) — `src/lib/i18n/deepl.ts`
7. **Sentry** — `npx @sentry/wizard@latest -i nextjs`
8. **Langfuse** (self-host veya cloud free tier) — LLM tracing
9. **Alpaca paper trading** — US retail broker test
10. **UptimeRobot** — monitoring

### 🟡 PHASE 1 — Ay 1 (temel trading + content)
11. **Interactive Brokers** paper account + TWS API
12. **OANDA v20** demo account
13. **Matriks IQ** 🇹🇷 — en kritik TR broker
14. **BtcTurk / Paribu** API 🇹🇷
15. **Vapi** — ilk voice bot demo
16. **ElevenLabs** Pro tier — Türkçe ses klonu
17. **Tavus** — digital twin oluştur
18. **Restream.io** — multi-platform streaming

### 🔵 PHASE 2 — Ay 2-3 (professional data)
19. **Polygon.io Launchpad** — $29/ay real-time
20. **Databento** — pay-per-use tick data
21. **CBOE DataShop** — options
22. **Deribit API** — crypto options
23. **Nansen Pro** — smart money
24. **Hume EVI** — emotional voice

### 🟣 PHASE 3 — Ay 4-6 (enterprise scale)
25. **LSEG DataScope** — Reuters-grade
26. **AlphaSense** — transcripts
27. **S3 Partners** — short interest
28. **Onfido + Persona** — NUR B KYC
29. **Chainalysis** — AML
30. **Datadog** — enterprise APM

### 🔴 PHASE 4 — Ay 6+ (kurumsal NUR B)
31. **Bloomberg BPIPE** (if subscription)
32. **FactSet / Capital IQ**
33. **Dataminr Pulse** — jeopolitik
34. **FIX protocol gateway**
35. **Soul Machines** — AAA avatar

---

## 💵 Aylık Tahmini Maliyet Tablosu

| Tier | Aylık | Bileşen |
|------|-------|---------|
| **Bootstrap** | $0-50 | Free tier'lar + Supabase + Alpaca paper + Vapi free |
| **Growth** | $200-500 | + Polygon Launchpad + ElevenLabs Pro + Tavus + Restream |
| **Scale** | $2K-5K | + Nansen + Databento + Perplexity Pro + AlphaSense entry |
| **Pre-Revenue** | $5K-15K | + FactSet + LSEG + Hume EVI + Onfido |
| **Enterprise NUR B** | $30K-80K/yıl | + Bloomberg BPIPE + Dataminr + Soul Machines |

**Not:** Her tier bir öncekini kapsar. İlk ay $0-50 ile başlar, revenue geldikçe tırmanır.

---

## 🤖 ANTİGRAVİTY PLAYBOOK

Bu dosyayı Antigravity'e aç ve şunu de:

```
@NUR_VISION_V2_GLOBAL_EXPANSION.md oku. PHASE 0'daki 10 maddeyi sırayla uygula:
1. Her maddeye: signup URL varsa Chrome'da aç
2. .env.local.template'e placeholder ekle (varsa)
3. src/lib/api/<service>.ts skeleton oluştur (varsa)
4. Her uygulandığında bir satır onay ver
5. Blocked (key gerektiren) adımları en sona yığ, benden iste

Başla.
```

Veya PowerShell ile iskeletlerin hepsini hızlıca oluştur:

```powershell
pwsh -File scripts\scaffold-phase-0.ps1
```

(Bu script bir sonraki commit'te yazılacak — şimdilik Antigravity'ye handoff en hızlısı.)

---

## 🎯 Hemen Öncelikli 5 (24 saat içinde)

1. **Supabase keys** — Antigravity zaten bekliyor
2. **OpenRouter key** — OmniRoute fallback için
3. **`src/lib/api/sec.ts`** — scratch'teki AAPL verisiyle test edilebilir
4. **CCXT npm install** — crypto broker aggregator
5. **Sentry wizard** — hata takibi gün 1'den

---

## 📝 Mevcut dokümantasyon zincirı

Bu doküman şunların üstüne biner:
- `NUR_SUPER_YAPI_MASTER_BLUEPRINT.md` — ilk strateji
- `PHASE_1_SETUP_GUIDE.md` — API key toplama rehberi
- `NUR_TOOL_ARSENAL.md` — Claude Code plugin arsenali
- `CLAUDE_AUTOMATION_RECOMMENDATIONS.md` — codebase-özel Claude Code önerileri
- **Bu dosya (V2)** — 15 sütun global araç expansion
- Gelecek: `NUR_RUNTIME_INTEGRATION_PLAN.md` — her tool'un NUR içinde nasıl kullanıldığı

---

**Hazırlayan:** NUR Finance Mimari — V2 Vision
**Tarih:** 2026-11-06
**Yöntem:** `claude-code-toolkit:planner` perspective ile 15-pillar systematic breakdown
**Sonraki:** PHASE 0 Antigravity otomatik çalıştırma
