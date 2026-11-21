# NUR FINANCE — BİRLEŞİK MASTER YÜRÜTME YOL HARİTASI (EXECUTION ROADMAP)
> **Doküman Kodu:** `NUR-ROADMAP-2026-FINAL`  
> **Son Güncelleme:** 2026-11-18  
> **Kapsam:** Terminal OS (Modüler UI + İkili Küre) & 24/7 Medya Yayın Motoru (HeyGen Pro + ElevenLabs Creator)  
> **Hedef:** "Önce Terminali Kusursuz Yap, Sonra Medya ile Küresel Akışı Çek"  

---

## 1. STRATEJİK İLKE: TERMİNAL-MEDYA SİMBİYOZU

Medya ve TV yayınları bağımsız bir eğlence kanalı değil, **NUR Terminali'ne kurumsal ve bireysel yatırımcı çeken devasa bir huni (funnel)**'dir.
* **Terminal:** Bloomberg / FactSet kalitesinde çalışan, modüler sürükle-bırak panelli, G29 Digital Twin şok simülasyonuna sahip operasyon merkezi.
* **Medya & 24/7 TV:** Terminaldeki canlı 3D küreyi, borsa açılışlarını ve şok analizlerini 8 dilde 17 stüdyo üzerinden dünyaya yayınlayan ses ve yüz.

---

## 2. TAMAMLANANLAR ENVANTERİ (Kasım 2026 — Güncel)

### 2.1 Çekirdek Altyapı

| Modül | Dosyalar | Durum |
| :--- | :--- | :--- |
| **Sinematik Parabolik Küre Uçuşları** | `src/lib/geo/cinematicFlight.ts` & test | ✅ Haversine mesafe uyarlamalı, 2-7.5s yumuşak parabolik uçuş |
| **195 Ülke Sınır Geometrisi** | `src/lib/geo/countryBorders.ts` | ✅ 195 egemen ülke sınır koordinatları ve numerik renk paletleri |
| **Kültürel Borsa Emblemleri** | `src/lib/geo/globalBourseData.ts` | ✅ 20+ borsa için Wall Street Boğası, Torii, Hilal simgeleri |
| **17 Sanal Yayın Stüdyosu** | `src/lib/geo/nurStudioLocations.ts` | ✅ 8 dilde 17 finans merkezi koordinatı ve spiker profilleri |
| **G29 Digital Twin Şok Motoru** | `src/lib/geo/worldModelSeed.ts`, `worldModelEngine.ts` | ✅ 29 ülke, 18 merkez bankası, 18 FX koridoru, derinlik-3 BFS yayılımı |
| **War-Room Şok Etki Paneli** | `src/components/terminal/WarRoomImpactPanel.tsx` | ✅ Suez, Malacca, Tayvan, Panama, Karadeniz senaryoları |

### 2.2 Bloomberg / FactSet Paritesi — 22 Analiz Paneli

| # | Panel | Dosya | Karşılık | Durum |
|---|---|---|---|---|
| 1 | Portfolio Attribution | `PortfolioAttributionPanel.tsx` | Bloomberg PORT | ✅ Brinson-Hood-Beebower, Monte Carlo VaR |
| 2 | Supply Chain Graph | `SupplyChainPanel.tsx` | Bloomberg SPLC | ✅ 32 şirket, BFS şok yayılımı, HHI |
| 3 | Sector Heatmap | `SectorHeatmapPanel.tsx` | Bloomberg IMAP | ✅ SVG squarify treemap, 11 GICS sektör |
| 4 | Yield Curve | `YieldCurvePanel.tsx` | Bloomberg GC | ✅ 5 ülke, Nelson-Siegel-Svensson modeli |
| 5 | Earnings Calendar | `EarningsCalendarPanel.tsx` | Bloomberg ERN | ✅ Takvim/liste, EPS sürpriz grafiği |
| 6 | Congress Trading | `CongressTradingPanel.tsx` | Quiver Quant | ✅ Parti/meclis filtresi |
| 7 | Correlation Matrix | `CorrelationMatrixPanel.tsx` | Bloomberg CRR | ✅ N×N ısı haritası |
| 8 | Volatility Surface | `VolatilitySurfacePanel.tsx` | Bloomberg OVDV | ✅ 3D opsiyon vol yüzeyi |
| 9 | Backtest Results | `BacktestResultsPanel.tsx` | FactSet Alpha Testing | ✅ Equity curve, drawdown, aylık getiri |
| 10 | Insider Trading | `InsiderTradingPanel.tsx` | SEC Form 4 / EDGAR | ✅ İçeriden işlem takibi |
| 11 | ESG Score | `ESGScorePanel.tsx` | Bloomberg ESG | ✅ E/S/G radar grafiği |
| 12 | Currency Matrix | `CurrencyMatrixPanel.tsx` | Bloomberg FXC | ✅ 8×8 FX çapraz kur matrisi |
| 13 | Social Sentiment | `SocialSentimentPanel.tsx` | Unusual Whales | ✅ Reddit/Twitter duygu analizi |
| 14 | Earnings Transcript | `EarningsTranscriptPanel.tsx` | Bloomberg BI | ✅ Kazanç çağrısı NLP analizi |
| 15 | Chart Replay | `ChartReplayPanel.tsx` | TradingView Replay | ✅ Tarihsel grafik tekrarı |
| 16 | Company Comps | `CompanyCompsPanel.tsx` | Capital IQ Comps | ✅ Karşılaştırılabilir şirket analizi |
| 17 | Style Box | `StyleBoxPanel.tsx` | Morningstar Style Box | ✅ 3×3 stil kutusu |
| 18 | DCF Calculator | `DCFCalculatorPanel.tsx` | FactSet DCF | ✅ İNA + duyarlılık tablosu |
| 19 | Forensic & SPLC | `ForensicSupplyReplayPanel.tsx` | Beneish M-Score | ✅ Adli muhasebe analizi |
| 20 | Macro Risk | `MacroRiskPanel.tsx` | Bloomberg MAC | ✅ Makro risk haritası |
| 21 | Options | `OptionsPanel.tsx` | Bloomberg OV | ✅ Opsiyon zinciri |
| 22 | AI Debate Room | `AIDebateRoomPanel.tsx` | — (NUR Orijinal) | ✅ 4-Ajanlı yatırım münazarası |

### 2.3 Medya & Yayın Altyapısı

| Modül | Dosya | Durum |
|---|---|---|
| **HeyGen Avatar Registry** | `src/lib/media/heygenAvatarRegistry.ts` | ✅ 13 aktif karakter, avatar-voice mapping |
| **28 Kanal Konfigürasyonu** | `src/lib/media/channelNetworkConfig.ts` | ✅ 15 ana + 13 bireysel kanal |
| **Trading Desk Pipeline** | `src/lib/media/tradingDeskPipeline.ts` | ✅ 5-kişilik kayıt → dubbing → clip → dağıtım |
| **Senkronize Yayın Zamanlayıcı** | `src/lib/media/syncScheduler.ts` | ✅ 07:00/07:15/07:30 üç dalga |
| **YouTube Dağıtıcı** | `src/lib/media/youtubeDistributor.ts` | ✅ YouTube Data API v3 çoklu kanal |
| **Cross-Promo Engine** | `src/lib/media/crossPromoEngine.ts` | ✅ Otomatik cross-referans + end screen |
| **Thumbnail Templates** | `src/lib/media/thumbnailTemplates.ts` | ✅ Karakter bazlı standart thumbnail |
| **Video Renderer** | `src/lib/video/videoRenderer.ts` | ✅ 5-PIP Trading Desk composite |
| **Trading Desk Overlay** | `src/components/tv/TradingDeskOverlay.tsx` | ✅ 5-kişilik panel bileşeni |
| **Briefing Generator** | `src/lib/media/briefing-generator.ts` | ✅ 4-model AI waterfall script üretimi |
| **Video Production Orchestrator** | `src/lib/media/videoProductionOrchestrator.ts` | ✅ Uçtan uca prodüksiyon pipeline |
| **ElevenLabs Dubbing Client** | `src/lib/media/elevenLabsDubbingClient.ts` | ✅ Çok dilli dubbing API |
| **Broadcast Studio View** | `src/components/tv/BroadcastStudioView.tsx` | ✅ 16:9 canlı TV düzeni |
| **Audio Reactive Anchor** | `src/components/tv/AudioReactiveAnchor.tsx` | ✅ 2.5D HUD acil durum spikeri |

### 2.4 AI Mesh & Quant Altyapısı

| Modül | Dosya | Durum |
|---|---|---|
| **6 Katmanlı Sıfır Maliyet AI Mesh** | `src/lib/ai/nur-ai-mesh.ts` | ✅ WebGPU → Ollama → Quark-19 → pgvector → OmniRoute → BYOK |
| **OpenRouter Multi-Model Gateway** | `src/lib/ai/openrouter.ts` | ✅ 4 ücretsiz model waterfall + ücretli fallback |
| **Google Generative AI SDK** | `@google/generative-ai` paketi | ✅ Doğrudan Gemini API erişimi |
| **4-Ajanlı Adversarial Münazara** | `src/lib/ai/nur-ai-mesh.ts` → `runFourAgentDebateWithAi()` | ✅ Boğa/Ayı/Adli/Yargıç + Half-Kelly |
| **WISH Framework** | `src/lib/terminal/omni-engine.ts` | ✅ ISM → Sektör → VIX Gate → Kelly |
| **Sovereign v6.5 Telemetri** | `src/components/quant/SovereignV6TelemetryPanel.tsx` | ✅ Kuant sinyal telemetrisi |

---

## 3. KODLAMA YÜRÜTME SIRASI (UYGULAMA FAZLARI)

### FAZ 1: TERMİNAL SES VE DİJİTAL İKİZ KÖPRÜLERİ — ✅ TAMAMLANDI
1. **`src/lib/audio/numberToSpokenWord.ts`:** 8 dilde sayı/kur/yüzde okunuşu. 6/6 test. ✅
2. **`src/lib/media/warRoomBriefingEnhancer.ts`:** BFS şok → brifing enjeksiyonu. 3/3 test. ✅
3. **`src/lib/audio/broadcastThemeEngine.ts`:** Lo-Fi Ambient + Sonar Ping + Auto-ducking. 5/5 test. ✅
4. **`/tv` Canlı Yayın Sayfası:** 16:9 TV, 3D Küre, video switcher, ticker. ✅

### FAZ 2: KARAKTER AĞI & 13 BİREYSEL KANAL — ✅ TAMAMLANDI
> Bkz: `docs/NUR_CHARACTER_NETWORK_STRATEGY.md`
1. Umay Nur (Chief Anchor), 5 çekirdek kadro, 8 bölgesel moderatör. ✅
2. `broadcast.ts` isim/fenotip güncellemeleri (Defne Aras, Serena Blake, Maya Rivera). ✅
3. `heygenAvatarRegistry.ts` — 13 aktif karakter avatar-voice mapping. ✅
4. 17 stüdyo senkronizasyonu. ✅

### FAZ 3: TERMİNAL MODÜLER UI & İKİLİ KÜRE — ✅ TAMAMLANDI
1. **FloatingWindowManager:** Sürükle-bırak, resize, minimize, maximize, pop-out. 48 PanelView tipi. ✅
2. **Layout Presets:** Trading, Research, Media TV, War-Room. ✅
3. **İkili Küre Modu:** Finans ↔ Medya/Jeopolitik toggle. ✅
4. **22 Analiz Paneli:** Bloomberg/FactSet/TradingView/Morningstar/Capital IQ paritesi. ✅

### FAZ 3B: TERMINAL CANLI TV VE STÜDYO — ✅ TAMAMLANDI
1. **BroadcastStudioView:** 16:9 TV, 3D Küre + telemetri, spiker alanı, ticker. ✅
2. **Double-Buffering Video Switcher:** Sıfır siyah ekran geçiş. ✅
3. **AudioReactiveAnchor:** 2.5D ses-tepkimeli acil durum HUD spikeri. ✅
4. **TradingDeskOverlay:** 5-kişilik panel görünümü. ✅

### FAZ 4: MEDYA PRODÜKSIYON ALTYAPISI — ✅ KOD TAMAMLANDI
1. **heygenAvatarRegistry.ts:** 13 karakter, avatar ID + voice ID haritası. ✅
2. **HeyGen API Routes:** generate, status, translate, WebRTC stream. ✅
3. **tradingDeskPipeline.ts:** 5-kişilik desk → dubbing → clip → dağıtım. ✅
4. **syncScheduler.ts:** 07:00/07:15/07:30 üç dalga zamanlayıcı. ✅
5. **youtubeDistributor.ts:** YouTube Data API v3 çoklu kanal. ✅
6. **crossPromoEngine.ts + thumbnailTemplates.ts:** Cross-referans + thumbnail. ✅
7. **C2PA 2.1 İmza Enjeksiyonu:** EU AI Act Art. 50 uyumlu. ✅

### FAZ 5: PRODÜKSIYON LANSMAN — SIRADA
> Terminal kod altyapısı tamamlandı. Sıradaki adımlar:
1. HeyGen dashboard'dan 13 avatar oluştur (photo avatar)
2. ElevenLabs'te 18 ses slotu konfigüre et
3. İlk Trading Desk test oturumunu kaydet
4. Video Translation pipeline canlı test
5. 13 bireysel YouTube kanalı oluştur
6. nurfinance.com domain'ine deploy

---

## 4. GÜNCEL İSTATİSTİKLER

```
Kod Tabanı Boyutu:     ~95.000+ satır
Kaynak Dosya Sayısı:   210+ lib, 114+ bileşen
Analiz Panelleri:      22 adet (Bloomberg/FactSet/TradingView paritesi)
PanelView Tipleri:     48 adet
Test Dosyaları:        79 dosya
Test Sayısı:           491+ test (tamamı yeşil)
TypeScript Hataları:   0
Medya Dosyaları:       15+ lib (pipeline, dubbing, thumbnail, sync)
API Entegrasyonları:   14+ ücretsiz veri API'si
AI Model Erişimi:      6 katmanlı mesh (WebGPU → Ollama → Quark-19 → Cache → OpenRouter → BYOK)
Desteklenen Diller:    8 dil (TR, EN, DE, FR, JA, ZH, AR, HI)
Yayın Kanalları:       28 (15 ana + 13 bireysel)
Karakter Kadrosu:      13 aktif + 17 yedek + 14 konuk uzman
Aylık Bütçe:           ~€84/ay (HeyGen €64 + ElevenLabs $22)
```

---

## 5. GATE KRİTERLERİ VE KALİTE GÜVENCESİ

- `npx vitest run` — 79 dosya / 491+ test, tamamı yeşil.
- `npx tsc --noEmit` — sıfır TypeScript hatası.
- API anahtarları olmasa dahi mock/fallback modunda tüm sistem çökmeksizin çalışır.
- `DemoBadge` bileşeni mock-data panellerinde görünür şeffaflık sağlar.
- Hukuki disclaimer her sayfada görünür: "Nur Finance stellt Research und Werkzeuge bereit — keine Anlageberatung und keine Vermögensverwaltung."
