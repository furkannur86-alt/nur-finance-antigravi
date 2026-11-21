# NUR FINANCE — TERMİNAL PANEL & MODÜL ENVANTERİ
> **Son Güncelleme:** 2026-11-18  
> **Toplam PanelView Tipi:** 48  
> **Kayıtlı Analiz Paneli:** 22  
> **FloatingWindowManager:** Tüm paneller sürükle-bırak, resize, minimize, maximize destekli  

---

## 1. ÇEKİRDEK TERMİNAL PANELLERİ

| PanelView | Bileşen | Açıklama |
|---|---|---|
| `editor` | `EditorTabs` + `CodeEditor` | Monaco tabanlı kod editörü |
| `dashboard` | `DashboardPanel` | Ana terminal gösterge paneli |
| `portfolio` | `PortfolioManager` | Portföy yönetimi ve izleme |
| `charts` | `ChartsPanel` | TradingView lightweight-charts grafikleri |
| `terminal` | `NURTerminalPanel` | NUR komut satırı terminali |
| `backtest` | `BacktestPanel` | Strateji geriye dönük test |
| `news` | `MarketBriefsPanel` | Piyasa brifingleri |
| `alerts` | `RiskAlertsPanel` | Risk & fiyat alarmları |
| `research` | `ResearchPanel` | Araştırma raporları |
| `pricing` | `PricingPanel` | Abonelik planları |

---

## 2. PİYASA & MAKRO PANELLERİ

| PanelView | Bileşen | Karşılık |
|---|---|---|
| `global-markets` | `GlobalMarketsPanel` | Bloomberg MOST — Küresel endeksler |
| `economic-data` | `EconomicDataPanel` | Bloomberg ECST — Makroekonomik veri |
| `fundamentals` | `FundamentalsPanel` | Bloomberg FA — Temel analiz |
| `screener` | `ScreenerPanel` | Bloomberg EQS — Hisse tarama |
| `news-feed` | `NewsFeedPanel` | Bloomberg TOP — Canlı haber akışı |
| `options` | `OptionsPanel` | Bloomberg OV — Opsiyon zinciri |
| `macro-risk` | `MacroRiskPanel` | Bloomberg MAC — Makro risk haritası |
| `data-ingest` | `DataIngestPanel` | Veri besleme ve API durum izleme |

---

## 3. BLOOMBERG / FACTSET PARİTESİ ANALİZ PANELLERİ (22 Adet)

| # | PanelView | Bileşen | Profesyonel Karşılık | Teknik Detay |
|---|---|---|---|---|
| 1 | `portfolio-attribution` | `PortfolioAttributionPanel` | Bloomberg PORT | Brinson-Hood-Beebower attribution, Monte Carlo VaR (10k sim), 7 benchmark |
| 2 | `supply-chain` | `SupplyChainPanel` | Bloomberg SPLC | 32 şirket grafiği, BFS şok yayılımı (3 hop), HHI konsantrasyon |
| 3 | `sector-heatmap` | `SectorHeatmapPanel` | Bloomberg IMAP | SVG squarify treemap, 11 GICS sektör, 6 zaman dilimi |
| 4 | `yield-curve` | `YieldCurvePanel` | Bloomberg GC | 5 ülke (US/DE/GB/JP/TR), Nelson-Siegel-Svensson modeli, inversiyon alarmı |
| 5 | `earnings-calendar` | `EarningsCalendarPanel` | Bloomberg ERN | Takvim/liste görünümü, EPS sürpriz grafiği, sektör filtresi |
| 6 | `congress-trading` | `CongressTradingPanel` | Quiver Quant | Kongre üyesi işlem takibi, parti/meclis filtresi |
| 7 | `correlation-matrix` | `CorrelationMatrixPanel` | Bloomberg CRR | N×N varlık korelasyon ısı haritası |
| 8 | `volatility-surface` | `VolatilitySurfacePanel` | Bloomberg OVDV | 3D opsiyon volatilite yüzeyi |
| 9 | `backtest-results` | `BacktestResultsPanel` | FactSet Alpha Testing | Equity curve, drawdown, aylık getiri matrisi |
| 10 | `insider-trading` | `InsiderTradingPanel` | SEC EDGAR Form 4 | İçeriden öğrenenlerin işlem takibi |
| 11 | `esg-score` | `ESGScorePanel` | Bloomberg ESG | E/S/G radar grafiği, sektör kıyaslaması |
| 12 | `currency-matrix` | `CurrencyMatrixPanel` | Bloomberg FXC | 8×8 FX çapraz kur matrisi |
| 13 | `social-sentiment` | `SocialSentimentPanel` | Unusual Whales | Reddit/Twitter duygu analizi, word cloud |
| 14 | `earnings-transcript` | `EarningsTranscriptPanel` | Bloomberg BI | Kazanç çağrısı NLP analizi, anahtar kelime çıkarımı |
| 15 | `chart-replay` | `ChartReplayPanel` | TradingView Replay | Tarihsel grafik tekrarı, hız kontrolü |
| 16 | `company-comps` | `CompanyCompsPanel` | Capital IQ Comps | Karşılaştırılabilir şirket analizi, çarpan tablosu |
| 17 | `style-box` | `StyleBoxPanel` | Morningstar Style Box | 3×3 stil kutusu (büyüklük × değer/büyüme) |
| 18 | `dcf-calculator` | `DCFCalculatorPanel` | FactSet DCF | İNA hesaplayıcı, duyarlılık tablosu (WACC × büyüme) |
| 19 | `forensic-quant` | `ForensicSupplyReplayPanel` | Beneish M-Score | Adli muhasebe (Beneish + Altman Z + Piotroski F) |
| 20 | `ai-tools` | `AIToolsPanel` | — (NUR Orijinal) | Kuant modelleri ve AI araçları |
| 21 | `ai-debate` | `AIDebateRoomPanel` | — (NUR Orijinal) | 4-Ajanlı yatırım münazarası (Boğa/Ayı/Adli/Yargıç) |
| 22 | `quant-copilot` | `AIQuantCopilot` | — (NUR Orijinal) | Kuant yardımcı pilot, doğal dil sorgu |

---

## 4. JEOPOLİTİK & GÜVENLİK PANELLERİ

| PanelView | Bileşen | Açıklama |
|---|---|---|
| `geopolitics` | `GeopoliticsPanel` | 3D Küre + jeopolitik olay haritası |
| `cyber-radar` | `CyberThreatRadarPanel` | Siber tehdit radarı (BGP, 0-day, APT) |
| `nuclear-radar` | `NuclearSeismicPanel` | Nükleer / CTBTO sismik izleme |

---

## 5. TİCARET & EMİR YÖNETİMİ PANELLERİ

| PanelView | Bileşen | Açıklama |
|---|---|---|
| `oms-ems` | `OMSEMSPanel` | Emir Yönetim Sistemi (MARKET, LIMIT, STOP, TWAP, VWAP, ICEBERG) |
| `warroom-gainers` | `WarRoomImpactPanel (gainers)` | Şok kazananlar tablosu |
| `warroom-losers` | `WarRoomImpactPanel (losers)` | Şok kaybedenler tablosu |
| `warroom-editorial` | `EditorialVideoInjectionPanel` | Desk Brief video enjeksiyonu |

---

## 6. AI & KUANT PANELLERİ

| PanelView | Bileşen | Açıklama |
|---|---|---|
| `swarm` | `SwarmTelemetryPanel` | AI Sürü telemetrisi |
| `sovereign-v6` | `SovereignV6TelemetryPanel` | Sovereign v6.5 kuant sinyal telemetrisi |
| `graphify` | `GraphifyKnowledgePanel` | Bilgi grafiği AST görselleştirmesi |
| `gen-ui` | `GenerativeUIPanel` | Üretken arayüz paneli |

---

## 7. MEDYA & YAYIN PANELLERİ

| PanelView | Bileşen | Açıklama |
|---|---|---|
| `media-production` | `MediaProductionPanel` | Medya prodüksiyon stüdyosu |
| `briefing` | `MorningBriefingPanel` | Sabah sesli brifing (8 dilde) |
| `sovereign-desk` | `RegionalDeskPanel` | Bölgesel yayın masaları |

---

## 8. LAYOUT PRESET'LERİ

| Preset | Paneller | Kullanım |
|---|---|---|
| **Trading** | Charts, Portfolio, OMS-EMS, Alerts | Aktif ticaret masası |
| **Research** | Fundamentals, Screener, Research, ESG | Araştırma iş istasyonu |
| **Media TV** | Broadcast Studio, Media Production, Briefing | Medya prodüksiyon merkezi |
| **War-Room** | War-Room Gainers/Losers, Geopolitics, Macro Risk | Kriz yönetim odası |

---

## 9. TEKNİK KAYIT NOKTALARI

Her yeni panel 4 dosyada kayıt gerektirir:

1. **`src/types/index.ts`** → `PanelView` union tipine ekleme
2. **`src/components/layout/FloatingWindowManager.tsx`** → Dynamic import + switch case
3. **`src/components/layout/ModuleLauncher.tsx`** → Modül başlatıcı gridinde giriş
4. **`src/components/layout/StatusBar.tsx`** → `viewLabels` Record'una etiket

---

## 10. VERİ KAYNAKLARI (14+ Ücretsiz API)

| API | Veri | Maliyet |
|---|---|---|
| FMP | DCF, mali tablolar | 250 req/gün ücretsiz |
| Finnhub | ABD gerçek zamanlı WebSocket + haber | Ücretsiz tier |
| Alpha Vantage | Hisse fiyatları | 25 req/gün ücretsiz |
| Twelve Data | FX/hisse | 800 req/gün ücretsiz |
| FRED | ABD makro serileri (800k+) | Anahtarlı ücretsiz |
| ECB SDW | Euro bölgesi faiz/döviz | Anahtarsız |
| World Bank | Küresel kalkınma göstergeleri | Anahtarsız |
| CoinGecko | Kripto fiyatları | Demo anahtar |
| TCMB EVDS | Türkiye merkez bankası verileri | Anahtarlı |
| ACLED | Jeopolitik olay veritabanı | Anahtarlı |
| EODHD | Küresel borsa verileri | 20 req/gün ücretsiz |
| Tiingo | Hisse + IEX | Anahtarlı ücretsiz |
| Polygon.io | Kurumsal piyasa verisi | BYOK |
| SEC EDGAR | ABD regülatör dosyaları | Anahtarsız |
