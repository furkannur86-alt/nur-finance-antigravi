# NUR Finance — Genişletilmiş Terminal & Fintech Araştırma Raporu

> **Doküman Kodu:** `NUR-EXTENDED-RESEARCH-2026`  
> **Tarih:** 15 Kasım 2026  
> **Kapsam:** Bloomberg gelişmiş fonksiyonlar, Reddit/forum topluluk görüşleri, yeni nesil platformlar (Koyfin, Quiver Quant, Unusual Whales, OpenBB), veri kaynağı karşılaştırması, NUR mevcut altyapı ile kodlanabilir özellikler, eksik panel listesi, nurfinance.com site haritası önerisi  
> **Yöntem:** Web araştırması + kaynak kod taraması + sektör analizi

---

## 1. Bloomberg Terminal — Gelişmiş & Az Bilinen Fonksiyonlar

### 1.1 Supply Chain Analizi (SPLC)

Bloomberg'in **SPLC** (Supply Chain Analysis) fonksiyonu şirketlerin tedarik zinciri ilişkilerini görselleştirir:

- **Kullanım:** `[Ticker] Equity SPLC <GO>` — örnek: `AAPL US Equity SPLC <GO>`
- **İçerik:** Tedarikçiler, müşteriler ve ortaklar listesi + gelir maruziyeti yüzdeleri
- **Geo-Exposure sekmesi:** Tedarikçilerin üretim tesislerinin coğrafi dağılımı
- **Company Exposure vs Relationship Exposure:** İki perspektiften analiz
- **Kısıtlama:** İlk ekranda yalnızca 5 tedarikçi/müşteri/ortak görünür; Excel'e aktarım üniversite lisanslarında kapalı

**NUR Durumu:** `ForensicSupplyReplayPanel.tsx` BFS 3-hop şok propagasyon motoru ile benzer bir mekanizma mevcut. Ancak Bloomberg'deki gibi gerçek zamanlı şirket-tedarikçi veritabanı yok — statik senaryolar kullanılıyor. **Kodlanabilir:** SEC EDGAR veya OpenBB üzerinden tedarik zinciri verileri çekilip dinamik hale getirilebilir.

### 1.2 Portföy Analitikleri (PORT & PORT Enterprise)

Bloomberg **PORT** fonksiyonu kurumsal portföy yönetiminin temel aracı:

- **Risk metrikleri:** Tracking error, absolute/relative VaR, stress testler
- **Attribution:** Brinson-Hood-Beebower sektörel katkı analizi
- **Faktör modeli:** Bloomberg'in kendi çok faktörlü risk modeli (MAC3 GRM)
- **Senaryo analizi:** FBS (Factor-Based Scenario) stress testler
- **AI Portfolio Commentary (Eylül 2025):** PORT Enterprise'da attribution verileri + Bloomberg haberlerini birleştiren yapay zeka yorumları
- **Batch raporlama:** PORT Enterprise ile özelleştirilebilir toplu risk raporları

**NUR Durumu:** `portfolioAttribution.ts` dosyasında Brinson attribution, parametrik + Monte Carlo VaR, faktör exposure ve what-if senaryoları zaten kodlanmış. **Kodlanabilir:** AI tabanlı portföy yorumu NUR AI Mesh altyapısı ile entegre edilebilir. Bloomberg'in MAC3 faktör modeline benzer şekilde Fama-French 5-factor model implemente edilebilir.

### 1.3 Risk Sistemi (MARS — Multi-Asset Risk System)

- **Modüller:** Valuations, Front Office, Market Risk, Credit Risk, XVA, Climate Risk
- **Kapsam:** Gün içi + gün sonu risk izleme, stres testleri, portföy değerlemeleri
- **Çapraz varlık:** Hisse, sabit getiri, türev, FX, emtia aynı çatı altında

**NUR Durumu:** `MacroRiskPanel.tsx`, `RiskAlertsPanel.tsx`, monte-carlo motoru, pre-trade risk modülü mevcut. **Kodlanabilir:** Mevcut modüller birleştirilerek tek bir "Risk Dashboard" paneli oluşturulabilir. Credit risk için CDS spread verileri entegre edilebilir.

### 1.4 Diğer Kritik Bloomberg Fonksiyonları

| Fonksiyon | Kod | Açıklama | NUR Karşılığı |
|---|---|---|---|
| Worksheets | `GWORK` | Canlı formüllü özelleştirilebilir veri tabloları | `LiveWatchList` (kısmi) |
| Launchpad | — | Tam özelleştirilebilir çok ekranlı layout | `layoutPresets.ts` (mevcut) |
| FLDS | `FLDS` | Alan bulucu — Bloomberg veri alanlarını arama | Yok — **Kodlanabilir** |
| ECST | `ECST` | Ekonomik istatistikler portalı | `EconomicDataPanel` (mevcut) |
| WEI | `WEI` | Dünya hisse endeksleri tablosu | `GlobalMarketsPanel` (mevcut) |
| CACS | `CACS` | Kurumsal aksiyon takvimi (temettü, bölünme) | Yok — **P2** |
| CRPR | `CRPR` | Kredi notu profili | Yok — **P2** |
| IMAP | `IMAP` | Gerçek zamanlı sektör ısı haritası | Kısmi (mock veri ile) |
| BQuant | `BQNT` | Python tabanlı kuantitatif analiz ortamı | `CodeEditor` + Backtest (mevcut) |
| Instant Bloomberg | `IB` | Profesyonel mesajlaşma | Kapsam dışı |
| ALRT | `ALRT` | Gelişmiş alarm/uyarı sistemi | `alert-engine.ts` (mevcut) |
| Excel Add-in | `BDH/BDP` | Excel entegrasyonu | Yok — **P3** |

---

## 2. Forum & Topluluk Analizi

### 2.1 Reddit & Finans Toplulukları Genel Görüşler

Reddit r/investing, r/finance ve r/fatFIRE topluluklarındaki genel konsensüs:

- **Bloomberg'in asıl değeri veriden çok ağ etkisi:** IB (Instant Bloomberg) mesajlaşma, Bloomberg listeleri ve kurumsal itibar
- **Bireysel yatırımcılar için overkill:** $24.000-32.000/yıl fiyatı retail kullanıcılar için mantıksız
- **En çok aranan alternatif özellikler:**
  - Gerçek zamanlı haber akışı (Bloomberg First Word kalitesinde)
  - Earnings sürpriz analizi ve konsensüs karşılaştırma
  - Sektörel ısı haritaları
  - Makro gösterge dashboard'ları
  - Supply chain görselleştirme
- **OpenBB'ye ilgi yüksek:** Açık kaynak olması ve Python entegrasyonu nedeniyle teknoloji topluluğunda popüler
- **Koyfin "retail Bloomberg" olarak anılıyor:** Makro dashboard'ları ve fundamentaller için tercih ediliyor

### 2.2 Profesyonel Kullanıcı Şikayetleri

- Bloomberg arayüzünün yaşlı ve kullanıcı dostu olmadığı sık vurgulanıyor
- Öğrenme eğrisi çok dik — yeni kullanıcılar `CHEAT <GO>` ve `EASY <GO>` kısayollarına muhtaç
- Çok ekranlı çalışma mecburiyeti — tek monitörde verimli değil
- API erişimi ek ücretli ve kısıtlı

**NUR Avantajı:** Modern web arayüzü, tek ekran responsive tasarım, AI copilot ile natural language sorgulama, ücretsiz API entegrasyonları.

---

## 3. Yeni Nesil Platform Özellikleri

### 3.1 Koyfin

**Öne çıkan özellikler:**

| Özellik | Açıklama | NUR İçin Değerlendirme |
|---|---|---|
| Financial Health Dashboard | Borç/Özsermaye, Cari Oran, FCCF/Net Borç tek ekranda | **Kodlanabilir** — `FundamentalsPanel` genişletilebilir |
| Macro Dashboard | Ülke bazlı ekonomik gösterge tablosu | Mevcut (`EconomicDataPanel`) |
| Market Scatter | X-Y scatter plot — teknik ve temel metrikleri birleştir | **Kodlanabilir** — lightweight-charts + custom scatter |
| Advanced Search/Screener | Varlık sınıfı, ülke, sektör, borsa, transkript filtresi | Mevcut (`ScreenerPanel`) — genişletilebilir |
| Custom Dashboard Templates | Kullanıcı tarafından kaydedilebilir düzenler | Mevcut (`layoutPresets.ts`) |
| Capital IQ Veri Kaynağı | Kurumsal kalite fundamentaller | NUR: OpenBB + FMP + SEC EDGAR |

**Fiyat:** Ücretsiz tier (2 yıl financials), Plus $39/ay, Premium $79/ay  
**NUR karşı:** Koyfin'in tüm özelliklerini ücretsiz olarak sunma potansiyeli var. Veri kaynağı olarak Alpha Vantage + FRED + FMP + SEC yeterli.

### 3.2 Unusual Whales

**Öne çıkan özellikler:**

| Özellik | Açıklama | NUR İçin Değerlendirme |
|---|---|---|
| Options Flow (Gerçek Zamanlı) | Anormal opsiyon aktivitesi tespiti | NUR: `vpin-darkpool-engine.ts` temel mevcut |
| Dark Pool Prints | 50+ ATS mekan verisi | **Kodlanabilir** — FINRA ATS verileri ücretsiz |
| Congress Trading Tracker | Politikacı alım/satım takibi | **Kodlanabilir** — SEC EDGAR verileri açık |
| Insider Trading | İçeriden öğrenenlerin ticareti | Mevcut (SEC bridge) |
| Heatmap | Sektörel performans haritası | Mevcut (kısmi) |

**Fiyat:** Premium $50/ay, ücretsiz tier 15-20 dakika gecikmeli  
**NUR karşı:** Congress trading ve dark pool flow verileri tamamen açık kaynaklardan kodlanabilir.

### 3.3 Quiver Quantitative

**Öne çıkan özellikler:**

| Özellik | Açıklama | NUR İçin Değerlendirme |
|---|---|---|
| Congressional Trading | Politikacı portföy takibi | **Kodlanabilir** — House/Senate Financial Disclosures |
| Government Contracts | Devlet sözleşmeleri veritabanı | **Kodlanabilir** — USAspending.gov API |
| Insider Activity | SEC Form 4 verileri | Mevcut (SEC bridge) |
| Lobbying Data | Lobi faaliyetleri | **P3** — Senate.gov verileri |
| Alternative Data Aggregation | Çoklu alternatif veri kaynağı | NUR: OpenBB bridge mevcut |

**NUR karşı:** Quiver'ın tüm veri kaynakları açık ve ücretsiz API'lerden çekilebilir. NUR mevcut SEC bridge altyapısı üzerine inşa edilebilir.

### 3.4 OpenBB Platform

**Öne çıkan özellikler:**

| Özellik | Açıklama | NUR İçin Değerlendirme |
|---|---|---|
| 100+ Veri Kaynağı | Standardize edilmiş çoklu provider | NUR: `openbb-bridge.ts` zaten mevcut |
| Python SDK | Programatik veri erişimi | NUR: TypeScript tabanlı — OpenBB MCP bridge |
| AI Financial Analyst | LLM tabanlı veri sorgulama | NUR: AI Copilot + Quant Concierge mevcut |
| Custom Extensions | Kullanıcı tarafından genişletilebilir | NUR: Panel sistemi ile mümkün |
| MIT Lisans | Tam açık kaynak | NUR: İlham kaynağı |

**NUR'un OpenBB'ye göre avantajı:** NUR hem terminal, hem medya prodüksiyon hem de 3D Globe ile çok daha geniş kapsamlı. OpenBB sadece veri analizi sunarken NUR tam bir ekosistem.

---

## 4. Veri Kaynağı Karşılaştırması

### 4.1 NUR Mevcut Entegrasyonlar

| Kaynak | Dosya | Kapsam | Durum |
|---|---|---|---|
| Alpha Vantage | `alpha-vantage.ts` | Hisse fiyat, fundamentaller | ✅ Aktif |
| FRED (St. Louis Fed) | `fred.ts` | ABD makro göstergeler | ✅ Aktif |
| Finnhub | `finnhub.ts` | Gerçek zamanlı kotasyonlar | ✅ Aktif |
| CoinGecko | `coingecko.ts` | Kripto fiyatlar | ✅ Aktif |
| EODHD | `eodhd.ts` | Küresel EOD veriler | ✅ Aktif |
| MarketAux | `marketaux.ts` | Haber akışı | ✅ Aktif |
| TCMB EVDS | `tcmb-evds.ts` | Türkiye merkez bankası verileri | ✅ Aktif |
| KAP | `kap.ts` | BIST şirket bildirimleri | ✅ Aktif |
| TEFAS | `tefas.ts` | Türkiye yatırım fonları | ✅ Aktif |
| SEC EDGAR | `sec.ts` | ABD şirket raporları | ✅ Aktif |
| Alpaca | `alpaca.ts` | ABD hisse trading API | ✅ Aktif |
| CCXT | `ccxt-bridge.ts` | Çoklu kripto borsası | ✅ Aktif |
| OpenBB MCP | `openbb-bridge.ts` | Çoklu kaynak köprüsü | ✅ Aktif |
| YouTube Data API | `youtube.ts` | Video dağıtım | ✅ Aktif |
| DeepL | `deepl.ts` | Çeviri | ✅ Aktif |

### 4.2 Eklenmesi Önerilen Veri Kaynakları

| Kaynak | Maliyet | Kapsam | Öncelik | Kodlama Efor |
|---|---|---|---|---|
| **Financial Modeling Prep (FMP)** | Ücretsiz (250 req/gün) | Fundamentaller, financials, DCF | **P1** | 1 gün |
| **Twelve Data** | Ücretsiz (800 req/gün) | Gerçek zamanlı + 4 saat gecikme | **P1** | 1 gün |
| **ECB Statistical Data Warehouse** | Ücretsiz | Euro bölgesi makro, yield curves | **P1** | 1 gün |
| **World Bank API** | Ücretsiz | Küresel kalkınma göstergeleri | **P2** | 0.5 gün |
| **FINRA ATS Transparency** | Ücretsiz | Dark pool hacim verileri | **P1** | 1 gün |
| **USAspending.gov** | Ücretsiz | ABD devlet sözleşmeleri | **P2** | 1 gün |
| **House Financial Disclosures** | Ücretsiz | Kongre üyeleri alım/satımları | **P2** | 1.5 gün |
| **Nasdaq Data Link (eski Quandl)** | Ücretsiz tier | Alternatif veri setleri | **P2** | 1 gün |
| **CoinMarketCap** | Ücretsiz tier | Kripto piyasa verileri | **P3** | 0.5 gün |
| **Polygon.io** | Ücretsiz (EOD) | ABD hisse EOD + snapshot | **P3** | 1 gün |

### 4.3 Ücretsiz Tier Limitleri Özet

| Kaynak | Günlük Limit | Gecikme | Ticari Kullanım |
|---|---|---|---|
| Alpha Vantage | ~25 istek | Premium olmadan gecikme var | Kısıtlı |
| FRED | Sınırsız (makul kullanım) | Yok (tarihsel) | ✅ Serbest |
| Finnhub | ~60 istek/dk | Gerçek zamanlı | Kısıtlı |
| FMP | ~250 istek | Gerçek zamanlı | Kısıtlı |
| Twelve Data | ~800 istek | ~4 saat | Kısıtlı |
| ECB SDW | Sınırsız | Yok | ✅ Serbest |
| World Bank | Sınırsız | Yok | ✅ Serbest |
| FINRA ATS | Sınırsız | 2-4 hafta | ✅ Serbest |

---

## 5. NUR Mevcut Altyapı ile Hızlı Kazanımlar (Quick Wins)

Aşağıdaki özellikler **mevcut kod altyapısı** üzerine kısa sürede inşa edilebilir:

### 5.1 Hemen Kodlanabilir (1-3 gün)

| # | Özellik | Mevcut Altyapı | Yapılacak |
|---|---|---|---|
| 1 | **Financial Health Dashboard** | `FundamentalsPanel.tsx` + OpenBB bridge | Borç/Özsermaye, Cari Oran, FCF/EBITDA gösterge kartları ekle |
| 2 | **Sector Heatmap (IMAP benzeri)** | `GlobalMarketsPanel.tsx` + mock data | Treemap görselleştirme + gerçek sektör performans verileri |
| 3 | **Earnings Calendar & Surprise** | `EconomicDataPanel.tsx` + FMP API | Kazanç takvimi + gerçekleşen vs beklenti karşılaştırma |
| 4 | **Congress Trading Panel** | `sec.ts` (SEC bridge) | House/Senate disclosure scraper + tablo/grafik |
| 5 | **Dark Pool Volume Monitor** | `vpin-darkpool-engine.ts` | FINRA ATS verisi bağla + VPIN ile birleştir |
| 6 | **ECB Yield Curve Panel** | `fred.ts` + `EconomicDataPanel` | ECB SDW API + Nelson-Siegel-Svensson model |
| 7 | **Scatter Plot Screener** | `ScreenerPanel.tsx` + chart kütüphanesi | X-Y temel/teknik metrik scatter plot |
| 8 | **Risk Dashboard Konsolidasyonu** | `MacroRiskPanel` + `RiskAlertsPanel` + monte-carlo | Tek çatı altında VaR + stress test + faktör exposure |

### 5.2 Orta Vadeli (1-2 hafta)

| # | Özellik | Mevcut Altyapı | Yapılacak |
|---|---|---|---|
| 9 | **AI Portfolio Commentary** | `portfolioAttribution.ts` + AI Mesh | Attribution verisi → LLM yorumu → panel |
| 10 | **Supply Chain Dinamik Grafik** | `ForensicSupplyReplayPanel` | SEC EDGAR + OpenBB veri → dinamik node/edge grafik |
| 11 | **Paper Trading Modu** | `OMSEMSPanel` + Alpaca API | Simülasyon emir → kağıt portföy → P&L takibi |
| 12 | **Corporate Actions Calendar** | `alert-engine.ts` | Temettü, bölünme, birleşme takvimi |
| 13 | **FMP Fundamentals Bridge** | `openbb-bridge.ts` | FMP API entegrasyonu — 250 ücretsiz istek/gün |
| 14 | **Multi-Timeframe Chart** | `NurChart.tsx` + lightweight-charts | 1D/1W/1M/1Y karşılaştırmalı grafik düzeni |

### 5.3 Uzun Vadeli (1+ ay)

| # | Özellik | Açıklama |
|---|---|---|
| 15 | **NLP Earnings Call Analyzer** | Kazanç çağrısı transkriptlerini AI ile analiz et |
| 16 | **Credit Risk Dashboard** | CDS spread + kredi notu profili + default probability |
| 17 | **FIX 4.4 Gateway** | Kurumsal broker bağlantısı |
| 18 | **TCA (Transaction Cost Analysis)** | Emir maliyeti analizi + slippage raporu |
| 19 | **Excel/CSV Export API** | Bloomberg BDH/BDP benzeri veri dışa aktarım |
| 20 | **Onboarding Wizard** | Yeni kullanıcı rehberi + demo mod |

---

## 6. Eksik Panel Listesi — Tam Envanter

### 6.1 Mevcut Paneller (32 aktif PanelView)

```
Terminal & Layout:         NURTerminalPanel, CockpitFrame, Sidebar, TopBar,
                          StatusBar, CommandPalette, FloatingWindowManager,
                          ModuleLauncher, WorkspaceNavigation, KeyboardShortcutsModal
                          
Dashboard & Piyasa:       DashboardPanel, ChartsPanel, LiveChart, LiveMetrics,
                          LiveWatchList, PortfolioChart, PriceChart, NurChart,
                          GlobalMarketsPanel, RegionalDeskPanel, EconomicDataPanel

Analiz & Quant:           FundamentalsPanel, OptionsPanel, ScreenerPanel,
                          BacktestPanel, MacroRiskPanel, ForensicSupplyReplayPanel

AI & Araştırma:           AIToolsPanel, AIQuantCopilot, AIDebateRoomPanel,
                          GenerativeUIPanel, VoiceQuantConcierge, ResearchPanel

Trading:                  OMSEMSPanel, PortfolioManager, PortfolioIntelligenceBar

Medya & Yayın:            MediaProductionPanel, BroadcastStudioView,
                          TradingDeskOverlay, AudioReactiveAnchor, FloatingPiPTV,
                          EditorialVideoInjectionPanel, CustomerMediaGallery,
                          NurAudioBriefing, MorningBriefingPanel

Jeopolitik & Geo:         GeopoliticsPanel, GoogleEarth3DMapLibre, NurEarth3DGlobe,
                          CyberThreatRadarPanel, NuclearSeismicPanel, DualGlobeToggle,
                          WarRoomImpactPanel

Diğer:                    DataIngestPanel, CodeEditor, HUDNotificationSystem,
                          PricingPanel, VerificationPanel, ComplianceBanner,
                          SwarmTelemetryPanel, GraphifyKnowledgePanel,
                          ComputeAndWalletDock, AccountAuthModal, DownloadAppModal,
                          MarketBriefsPanel, KeylessPulseStrip, SovereignV6TelemetryPanel,
                          Quantum2126Ticker, WebGLStudioBackdrop, ServiceWorkerRegister,
                          AiWatermarkBadge, EagleCrest, DataSourceBadge, PanelExpander
```

### 6.2 Eklenmesi Gereken Yeni Paneller

| # | Panel Adı | Bloomberg Karşılığı | Öncelik | Tahmini Efor |
|---|---|---|---|---|
| 1 | `SectorHeatmapPanel` | IMAP | **P1** | 2 gün |
| 2 | `FinancialHealthPanel` | FA (Financial Analysis) | **P1** | 2 gün |
| 3 | `EarningsCalendarPanel` | EE / ERN | **P1** | 2 gün |
| 4 | `CongressTradingPanel` | — (Unusual Whales/Quiver) | **P1** | 3 gün |
| 5 | `DarkPoolFlowPanel` | — (Unusual Whales) | **P1** | 2 gün |
| 6 | `YieldCurvePanel` | GC / FWCV | **P1** | 2 gün |
| 7 | `RiskDashboardPanel` | PORT + MARS birleşik | **P1** | 3 gün |
| 8 | `ScatterScreenerPanel` | — (Koyfin scatter) | **P2** | 2 gün |
| 9 | `AIPortfolioCommentaryPanel` | PORT AI Commentary | **P2** | 3 gün |
| 10 | `SupplyChainGraphPanel` | SPLC (dinamik) | **P2** | 4 gün |
| 11 | `PaperTradingPanel` | — (simülasyon modu) | **P2** | 3 gün |
| 12 | `CorporateActionsPanel` | CACS | **P2** | 2 gün |
| 13 | `CreditRiskPanel` | CRPR + CDS | **P3** | 4 gün |
| 14 | `EarningsNLPPanel` | BI AlphaSeek | **P3** | 5 gün |
| 15 | `OnboardingWizardPanel` | EASY <GO> | **P2** | 2 gün |

**Toplam tahmini efor:** ~41 iş günü (P1: 16 gün, P2: 16 gün, P3: 9 gün)

---

## 7. nurfinance.com Site Haritası Önerisi

### 7.1 Açılış Sayfası (Landing)

```
nurfinance.com/
├── Hero: "Bloomberg Alternatifiniz — Ücretsiz & Yapay Zeka Destekli"
│   ├── CTA: Terminal'i Aç (ana buton)
│   ├── CTA: Demo İzle (medya kanalından clip)
│   └── Canlı Ticker Strip (Quantum2126Ticker bileşeni)
│
├── Özellikler Bölümü
│   ├── 🖥️ Terminal — Profesyonel düzeyde piyasa analizi
│   ├── 🤖 AI Copilot — Doğal dil ile finans sorguları
│   ├── 📺 24/7 Yayın — 13 dilde AI haber ağı
│   ├── 🌍 3D Küre — Jeopolitik & piyasa görselleştirme
│   ├── 📊 Portföy — Attribution, VaR, faktör analizi
│   └── ⚡ Kuantitatif — Opsiyon surface, VPIN, backtest
│
├── Fiyatlandırma Bölümü
│   ├── Free Tier — Temel terminal + gecikmelı veri
│   ├── Pro Tier — Gerçek zamanlı + AI araçları
│   └── Kurumsal — Özel API + white-label
│
├── Medya Ağı Tanıtımı
│   ├── Umay Nur — Global Baş Anchor tanıtımı
│   ├── Canlı yayın embed (YouTube Live)
│   └── Kanal listesi — 28 YouTube kanalı
│
├── Güvenlik & Uyumluluk
│   ├── §32 KWG Disclaimer (Almanca)
│   ├── EU AI Act Art. 50 uyumu
│   └── C2PA 2.1 dijital provenance
│
└── Footer
    ├── Hakkımızda, SSS, Blog, API Docs
    ├── Yasal: Impressum, Datenschutz, AGB
    └── Sosyal: YouTube, X/Twitter, LinkedIn
```

### 7.2 Terminal Uygulaması

```
nurfinance.com/terminal
├── /terminal — Ana IDE görünümü (CockpitFrame)
├── /terminal/charts — Grafik modu
├── /terminal/portfolio — Portföy yönetimi
├── /terminal/screener — Hisse tarayıcı
├── /terminal/macro — Makro göstergeler
├── /terminal/news — Haber akışı
├── /terminal/ai — AI Copilot
└── /terminal/globe — 3D Küre görünümü
```

### 7.3 Medya & İçerik

```
nurfinance.com/media
├── /media/live — Canlı yayın (embed)
├── /media/channels — Tüm kanallar listesi
├── /media/anchors — Anchor profilleri (Umay Nur, Victoria, vb.)
├── /media/schedule — Yayın programı
└── /media/archive — Arşiv videoları
```

### 7.4 API & Geliştirici

```
nurfinance.com/developers
├── /developers/api — REST API dokümantasyonu
├── /developers/websocket — WebSocket akış API
├── /developers/widgets — Embed widget'ları
└── /developers/changelog — Versiyon notları
```

### 7.5 Hesap & Ayarlar

```
nurfinance.com/account
├── /account/login — Giriş
├── /account/register — Kayıt
├── /account/settings — Hesap ayarları
├── /account/subscription — Abonelik yönetimi
└── /account/api-keys — API anahtar yönetimi
```

---

## 8. Sonuç & Aksiyon Planı

### 8.1 NUR'un Mevcut Güçlü Yanları

1. **70+ bileşen/panel** ile profesyonel terminal altyapısı hazır
2. **15+ veri kaynağı** entegre edilmiş
3. **AI ekosistemi** (4-agent adversarial, copilot, voice concierge) rakiplerde yok
4. **3D Globe** ile jeopolitik görselleştirme benzersiz
5. **Medya prodüksiyon pipeline** tamamen otomatik — rakiplerde yok
6. **VPIN dark pool engine, Nelson-Siegel-Svensson, Monte Carlo** kuantitatif derinlik
7. **13 dilli yayın ağı** ile küresel erişim

### 8.2 Kritik Eksikler (Bloomberg Gap)

1. ~~Gerçek zamanlı veri kaynağı bağlantısı~~ — Finnhub + WebSocket mevcut (kısmi)
2. **Sektör ısı haritası** (IMAP) — Kodlanması kolay
3. **Earnings takvimi ve sürpriz analizi** — FMP API ile hızlı
4. **Dinamik supply chain grafiği** — ForensicSupply paneli var, veri lazım
5. **Kurumsal portföy raporu çıktısı** — Attribution motoru var, PDF/CSV export lazım
6. **Onboarding** — Yeni kullanıcı rehberi yok

### 8.3 Önerilen İlk Sprint (2 Hafta)

| Gün | Görev |
|---|---|
| 1-2 | `SectorHeatmapPanel` — Treemap + sektör performans |
| 3-4 | `FinancialHealthPanel` — Borç metrikleri dashboard |
| 5-6 | `EarningsCalendarPanel` — FMP API + takvim görünümü |
| 7-8 | `YieldCurvePanel` — ECB + FRED yield curve |
| 9-10 | `RiskDashboardPanel` — Mevcut risk modüllerini birleştir |
| 11-12 | `CongressTradingPanel` — SEC disclosure verisi |
| 13-14 | `DarkPoolFlowPanel` — FINRA ATS + VPIN entegrasyon |

### 8.4 Disclaimer

> *"Nur Finance stellt Research und Werkzeuge bereit — keine Anlageberatung und keine Vermögensverwaltung."*

---

**Rapor Sonu**  
*NUR Finance Terminal Araştırma Birimi — Kasım 2026*
