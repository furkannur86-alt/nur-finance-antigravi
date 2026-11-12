# NUR_TERMINAL_BLUEPRINT_V1.md
**Birleşik Terminal Mimarisi, 6-PhD Adli Kod Denetimi & Sprint Yol Haritası**

> **Tarih:** 2026-11-11  
> **Durum:** Strateji & Mühendislik Yol Haritası (**Uygulama kodu henüz değiştirilmedi**)  
> **Denetim Heyeti:** 6 Uzman Ajan (*Forensic Codebase Auditor, Workstation UX Architect, WebGL & Low-Spec Perf Architect, RegTech & KWG-MiFID Counsel, Market Data & AI Copilot Architect, Monetization & Gating Strategist*)  
> **Bağlı Belgeler:** `NUR_FINAL_SYNTHESIS_BOARD_V1.md`, `NUR_WEBSITE_BLUEPRINT_V2.md`

---

## 0. Yönetici Özeti: 6-PhD Kod Denetimi Terminalde Ne Buldu?

Mevcut kod tabanında (`/terminal/free`, `/terminal/pro`, `useIDEStore.ts`, `TopBar.tsx`, `GeopoliticsPanel.tsx`, `NurChart.tsx`, `src/app/api/*`) yapılan satır-satır adli inceleme sonucunda, **kodlamaya başlamadan önce çözülmesi zorunlu 4 büyük kategori** tespit edildi:

1. **Rota & Kablo Kırıkları:**
   - `src/app/terminal/page.tsx` ve `src/app/terminal/layout.tsx` **mevcut değil** → `/terminal` rotası şu an **404** dönüyor.
   - `FloatingWindowManager.tsx` (`22` görünüm için yüzen pencere motoru) ne `pro/page.tsx` ne de `free/page.tsx` içinde **mount edilmemiş**. TopBar'daki `"Sesli Brifing"` ve `"7 Egemen Piyasa Masası"` butonları tıklandığında state değişiyor ama **ekrana hiçbir şey açılmıyor**.
   - `useIDEStore.ts:687` içindeki `popoutToNativeWindow` fonksiyonu `/?popout=${view}` adresini açıyor; oysa `?popout=` dinleyicisi `src/app/page.tsx` (pazarlama ana sayfası) içinde yok, `src/app/terminal/pro/page.tsx:95-104` içinde bulunuyor.
   - `src/types/index.ts:73-105` içinde **32 `PanelView`** tanımlı, ancak `WorkspaceNavigation.tsx` yalnızca **14** tanesini 3 çalışma alanına dağıtıyor; kalan 16+ panel menülerin arkasına gömülü (`briefing` ve `sovereign-desk` `pro/page.tsx:163-234` switch bloğunda bile eksik, tıklandığında `CodeEditor`'e düşüyor).

2. **Düşük Donanım (`i5-7200U / Intel HD 620 / 3.7GB RAM`) Çökme Tuzakları:**
   - **VRAM Sızıntısı (`NurEarth3DGlobe.tsx:1318`):** Ana Three.js `useEffect` bağımlılık dizisinde `[viewportMode, autoRotate]` var. Kullanıcı küreyi her sürüklediğinde, ülke seçtiğinde veya sinyale tıkladığında `setAutoRotate(false)` çalışıp 400 satırlık sahneyi sıfırdan kuruyor; temizlik bloğu yalnızca `renderer.dispose()` çağırıp `195` ülke sınırını, `136` taktik birimi, radar dokusunu ve tüm geometrileri RAM/VRAM'de bırakıyor → `WEBGL_CONTEXT_LOST`.
   - **Sahte `pauseThreeRender` & 60Hz CPU Yanması (`NurEarth3DGlobe.tsx:1225-1228` & `GoogleEarth3DMapLibre.tsx`):** `requestAnimationFrame(animate)` satırı `if (pauseThreeRenderRef.current) return;` kontrolünden **önce** çağrılıyor; duraklatıldığında bile saniyede 60 kez boş döngü dönüyor. Üstelik `GoogleEarth3DMapLibre.tsx` zoom/pan sırasında `setPauseThreeRender` çağırmıyor.
   - **5 Saniyelik API Fırtınası (`GeopoliticsPanel.tsx:342` + `NurChart.tsx:120`):** Varsayılan açılış görünümündeki 5 saniyelik Auto-Director her turda `chartMarkers` referansını yeniliyor; `NurChart.tsx` içinde `JSON.stringify(markers)` `loadData` bağımlılığında olduğu için 20s/45s ayarı eziliyor ve **her 5 saniyede bir** `/api/market/ohlcv?limit=240` isteği atılıyor.
   - **Statik Bundle Şişmesi (`pro/page.tsx` & `free/page.tsx`):** Sadece `CodeEditor` `next/dynamic` ile yükleniyor; Three.js, MapLibre, Chart.js ve `lightweight-charts` kullanan 35+ panel başlangıçta tek pakette parse ediliyor. Ayrıca `DashboardPanel.tsx:105` 1 saniyelik saat state'i ile tüm dashboard ağacını her saniye yeniden render ediyor.

3. **Kırık Keyless Veri Bağlantıları & Sahte (`Mock`) Paneller:**
   - **`yahoo-finance.ts:3,29,60` 404 URL Hatası:** `YF_BASE = "https://query1.finance.yahoo.com/v8/finance"` üzerine tekrar `/finance/quote` ve `/finance/chart` eklendiği için `/v8/finance/finance/...` URL'sine 404 atılıyor; hata sessizce yutulup `/api/market-data`, `/api/global-markets` ve `/api/backtest` uçları `Math.sin` sahte verisine düşüyor.
   - **Yetim Bırakılmış Canlı RSS (`NewsFeedPanel.tsx:49`):** Panel ücretli anahtar isteyen `/api/news-feed` ucuna gidip `0` makale dönerken, halihazırda çalışan **$0 ücretsiz `/api/news/rss`** (8 canlı kaynak) hiç bağlanmamış.
   - **Sahte `LIVE` Etiketleri:** `Quantum2126Ticker.tsx:15-27` (`LIVE TICK` rozeti altında sabit array), `NURTerminalPanel.tsx:142-143,644-656` (`Math.random()` fiyat & `Math.sin` grafik), `/api/quant/backtest/route.ts` (sentetik dummy seri), `AIQuantCopilot.tsx:165-188` ve `VoiceQuantConcierge.tsx:202-227` (LLM yerine 600ms `setTimeout` + sabit `if/else` kalıpları).

4. **Acil Yasal & Regülasyon Kırmızı Çizgileri (`StGB §303a`, `BaFin KWG §32`, `MiFID II`, `MiCA`, `SPK`):**
   - Önceki Sprint 1A'da `6` mining dosyası başarıyla silinmiş olsa da terminal bileşenlerinde kritik kalıntılar duruyor:
     - `DownloadAppModal.tsx` (L111–115, 224, 355–357, 386–422): Hâlâ `RTX 4090: ~200 MH/s` madencilik tablosu ve `%100 hazine geliri` tanıtımı (`StGB §303a`).
     - `PricingPanel.tsx` & `src/app/api/billing/checkout/route.ts`: `DePIN PoUW`, `Direct Market Access (DMA)`, `AI trading signals` ve **`prop-25k..200k` Prop Challenges** (`BaFin §32 KWG / ESMA` riski).
     - `AIQuantCopilot.tsx:123-145` + `/api/trading/order` & `broker-gateway.ts`: Sohbetten 2-aşamalı KWG onay modalını atlayarak direkt emir POST etme ve sunucu `.env` Alpaca anahtarıyla canlı emir yönlendirme fallback'i (`§32 KWG`).
     - `/api/cyber-threats/route.ts`, `CyberThreatRadarPanel.tsx:187,208` (`"NUR-MacroGeo Tavsiyesi"` + OTM Put önerisi), `NuclearSeismicPanel.tsx:315` (`"ÖNERİLEN GÜVENLİ LİMAN KORUMA SEPETİ"`), `PortfolioIntelligenceBar.tsx:20`, `NURTerminalPanel.tsx:361-375`, `OptionsPanel.tsx` (türev kayıp uyarısı eksik).
     - `src/lib/depin/pouw-verifier.ts`, `src/app/api/quant/sovereign-v6/route.ts`, `SovereignV6TelemetryPanel.tsx` (Tab 6), `src/lib/ai/nur-ai-mesh.ts`, `AIDebateRoomPanel.tsx:198`, `videoRenderer.ts:448-450`, `wallet-gateway.ts:8,15` içindeki `$NUR` / `MH/s` / PoUW GPU madenciliği referansları.

---

## 1. Birleşik Terminal (`/terminal`) & 6 Kanonik Çalışma Alanı (Workspace UX)

### 1.1 Tek Sayfa & Tek Bileşen Konsolidasyonu
`NUR_WEBSITE_BLUEPRINT_V2.md` ile tam uyumlu olarak `/terminal/free` ve `/terminal/pro` ayrımı kaldırılır:

```text
/terminal/free  ──[next.config.ts 308]──> /terminal?tier=observer
/terminal/pro   ──[next.config.ts 308]──> /terminal?tier=pro
/terminal       ── Tek Birleşik Terminal (src/app/terminal/page.tsx + layout.tsx)
```

- `src/app/terminal/layout.tsx`: `h-screen overflow-hidden` yalnızca burada uygulanır (pazarlama sayfalarındaki scroll bug'ı kök `layout.tsx`'ten temizlenir).
- `src/app/terminal/page.tsx`: `?popout=<view>` parametresini destekler; `popoutToNativeWindow` `src/stores/useIDEStore.ts:687` içinde `/?popout=` yerine `/terminal?popout=${view}` adresine düzeltilir.
- `FloatingWindowManager.tsx` ana terminal kabuğuna mount edilir; `pro/page.tsx` (yeni `/terminal`) içindeki `renderPanelByView` switch'ine eksik `"briefing"` ve `"sovereign-desk"` eklenir; `ModuleLauncher.tsx:43` üzerindeki çift `geopolitics` kaydı silinir.

### 1.2 32 Panelin 6 Kanonik Çalışma Alanına Dağıtımı
Mevcut `WorkspaceNavigation.tsx` içindeki 3 sekme (`14` panel) yerine **32 `PanelView` kimliğinin tamamı** 6 anlaşılır çalışma alanına yerleştirilir:

| # | Workspace | Ana Panel | Alt Paneller (`PanelView` Kimlikleri) |
|---|---|---|---|
| **1** | **🌐 MARKETS & CHARTS** (`MARKETS`) | `charts` | `charts` (`ChartsPanel`), `global-markets`, `fundamentals`, `screener`, `options`, `economic-data` |
| **2** | **🌍 MACRO & 3D GEO** (`GEO_MACRO`) | `geopolitics` | `geopolitics`, `macro-risk`, `news-feed`, `briefing`, `sovereign-desk`, `news` |
| **3** | **🛡️ CYBER & HAZARD** (`DEFENSE_HAZARD`) | `cyber-radar` | `cyber-radar`, `nuclear-radar`, `forensic-quant` |
| **4** | **⚡ QUANT & CODE** (`QUANT_CODE`) | `backtest` | `backtest`, `editor`, `ai-tools`, `sovereign-v6`, `swarm`, `graphify` |
| **5** | **💼 PORTFOLIO & RISK** (`EXECUTION_RISK`) | `portfolio` | `portfolio`, `oms-ems` *(Strict Sandbox / BYOAPI)*, `dashboard`, `alerts`, `research`, `data-ingest` |
| **6** | **🤖 AI COUNCIL** (`AI_COUNCIL`) | `quant-copilot` | `quant-copilot`, `ai-debate`, `gen-ui`, `terminal` (`NURTerminalPanel`), `pricing` |

### 1.3 Komut Paleti (`⌘K`), `nur_terminal_sync_v5` & Mobil Fallback
- **Klavye & Omni-Engine:** `CommandPalette.tsx` ve `TopBar.tsx` Bloomberg F-tuşları (`F1–F12`), `Alt+1..6` workspace geçişi ve `THYAO GP + FA` split-screen komutunu (`secondarySplitView`) korur; `omni-engine.ts` üzerinde sadece canlı/çalışan aksiyonlara yönlendirme yapılır.
- **Ticker Senkronizasyonu (`nur_terminal_sync_v5`):** Watchlist, 3D Küre, Screener veya Haber akışından bir sembol seçildiğinde `geoFinancialBridge.ts` üzerinden normalize edilir (`BZ=F → BRENT`, `THYAO.IS → THYAO`) ve grafik + küre + haber + bilançoya aynı anda yansır.
- **Mobil & Tablet (`<768px`) Güvenliği:** Mobil cihazlarda WebGL Three.js/MapLibre küre otomatik unmount edilir, `GeopoliticsPanel.tsx:534-550` içindeki hafif **2D SVG `WorldHeatMap`** açılır; alt tarafta 48px sabit 5-butonlu mobil navigasyon (`Piyasa`, `Küre 2D`, `Haber`, `AI`, `Ara`) yer alır.

---

## 2. Donanım & WebGL Performans Kurtarma Planı (`i5-7200U / 3.7GB RAM`)

Terminal bu 4 düzeltme yapılmadan üretimde açılmamalıdır:

1. **Tüm Ağır Paneller İçin `next/dynamic ({ ssr: false })`:**
   `GeopoliticsPanel`, `ChartsPanel`, `BacktestPanel`, `EconomicDataPanel`, `SwarmTelemetryPanel`, `AIDebateRoomPanel`, `CyberThreatRadarPanel`, `NuclearSeismicPanel`, `SovereignV6TelemetryPanel`, `ForensicSupplyReplayPanel`, `OptionsPanel`, `FundamentalsPanel`, `ScreenerPanel` dinamik chunk'lara ayrılır. Başlangıç JS parse ve V8 RAM tüketimi dramatik biçimde düşürülür.
2. **`NurEarth3DGlobe.tsx` VRAM Sızıntısı & RAF Düzeltmesi:**
   - `useEffect` bağımlılık dizisi `[viewportMode, autoRotate]` → **`[viewportMode]`** yapılır (`autoRotateRef` kullanılır). Sürükleme/tıklamada 3D sahne bir daha asla yıkılıp kurulmaz.
   - `animate` döngüsü `if (pauseThreeRenderRef.current) { animFrameRef.current = 0; return; }` olarak düzeltilir; `GoogleEarth3DMapLibre.tsx` hareket/zoom olaylarıyla entegre edilir.
   - Unmount temizliğinde `scene.traverse` ile tüm Mesh/Line geometrileri, materyaller ve `tactical2D.texture` eksiksiz `dispose()` edilir.
3. **`GeopoliticsPanel.tsx` + `NurChart.tsx` 5 Saniyelik Fetch Fırtınasını Kesmek:**
   - `NurChart.tsx` içindeki `loadData` bağımlılık dizisinden `JSON.stringify(markers)` çıkarılır.
   - Marker güncellemeleri ayrı hafif bir `useEffect` ile doğrudan `engineRef.current.setMarkers(markers)` üzerinden Canvas'a basılır → 5 saniyelik Auto-Director artık tek bir HTTP isteği tetiklemez.
4. **Saat Timer İzolasyonu (`DashboardPanel.tsx:105`):**
   - Üst seviye `setTime(new Date())` state'i ayrı küçük bir `<ClockDisplay />` alt bileşenine izole edilerek dashboard'un her 1 saniyede tümüyle yeniden çizilmesi engellenir.

---

## 3. $0 Canlı Veri & AI Copilot Gerçeklik Mimarisi

### 3.1 Tek Satır / Tek Bağlantı ile Açılan Ücretsiz Canlı Veri
1. **`src/lib/market/yahoo-finance.ts` Onarımı (L3, L29, L60):**
   `YF_BASE` / `/finance/` çiftlemesi düzeltilir. Bu tek düzeltme `/api/market-data`, `/api/global-markets` ve `/api/backtest` uçlarının `Math.sin` sahtesine düşmesini durdurup gerçek Yahoo Chart v8 verisini geri getirir.
2. **`NewsFeedPanel.tsx` → `/api/news/rss` Bağlantısı:**
   `NewsFeedPanel.tsx:49` üzerindeki boş dönen `/api/news-feed` çağrısı mevcut çalışan `/api/news/rss` ucuna yönlendirilir (Reuters, Yahoo Finance, CNBC, FT, CoinDesk canlı akışı `$0` maliyetle gelir).
3. **`Quantum2126Ticker.tsx` & `NURTerminalPanel.tsx` Mock Tasfiyesi:**
   - `Quantum2126Ticker.tsx` statik array yerine 30sn'de bir `/api/market/keyless` verisini okur.
   - `NURTerminalPanel.tsx` (`Math.random()` `QT` komutu ve `Math.sin` grafik) gerçek `/api/market/keyless`, `/api/market/ohlcv` ve `/api/news/rss` akışına bağlanır; sahte `LIVE` rozetleri kaldırılır.
   - Tüm paneller için tek standart durum göstergesi: **`Canlı • {ms}` · `Gecikmeli` · `Yenileniyor` · `Çevrimdışı (Referans)`**.

### 3.2 Bağlam-Farkında (Context-Injected) AI Copilot ($0 Bütçe)
- `AIQuantCopilot.tsx` (L165–188) ve `VoiceQuantConcierge.tsx` (L202–227) içindeki sahte 600ms `setTimeout` + `if/else` kalıpları kaldırılır.
- `useIDEStore` içinde aktif sembolün son fiyatı + `NurChart` göstergeleri (RSI14, EMA20/50) + `/api/market/keyless` makro özeti + top 2 RSS başlığı **≤300 token'lık** bir bağlam paketinde birleştirilir.
- Yönlendirme sırası (`src/lib/ai/openrouter.ts` mevcut altyapısı):
  1. Yerel Ollama (`localhost:11434`, varsa)
  2. OpenRouter `:free` modeller (`deepseek/deepseek-chat-v3.1:free`, `meta-llama/llama-3.3-70b-instruct:free`, `qwen/qwen-2.5-72b-instruct:free`)
  3. Çevrimdışı kalırsa uydurma metin değil deterministik Kelly / RSI / volatilite hesabı + net uyarı.
- Sesli özet ve brifing (`NurAudioBriefing` & `/api/ai/briefing`): `briefing-generator.ts` statik `REGIONAL_DESKS` rakamları yerine `fetchKeylessGlobalPulse()` verisini kullanır; sıfır maliyetli `msedge-tts` korunur.

---

## 4. Hukuk & Regülasyon Kalkanı (Kodlama Sırası Öncesi Zorunlu Temizlik)

| Dosya & Satır | İhlal Riski | Zorunlu Düzeltme |
|---|---|---|
| `DownloadAppModal.tsx` L111–115, 224, 355–357, 386–422 | **StGB §303a** (GPU mining tablosu & `%100` gelir vaadi) | Tüm `gpuSpecs` (`RTX 4090 ~200 MH/s`) ve DePIN mining metinleri silinir → "Çoklu Monitör & Yerel Önbellek" teknik matrisi konur. |
| `PricingPanel.tsx` L7, 109, 407–410, 596–598 & `checkout/route.ts` | **BaFin §32 KWG / MiCA / ESMA** (`prop-25k..200k`, `DePIN PoUW`, `DMA`) | `prop-*` arayüzden kaldırılır & `checkout/route.ts` içinde karantinaya alınıp (`410`) sonraki adımda silinir; `"DePIN PoUW"` → `"Ön Ödemeli Bulut Kredisi (PSD2 Art. 3(k))"`, `"DMA"` → `"Non-Custodial BYOAPI Gateway"` yapılır. |
| `AIQuantCopilot.tsx` L24–25, 123–145 & `api/trading/order` + `broker-gateway.ts` | **KWG §32** (2-aşamalı onay bypass & sunucu `.env` Alpaca key fallback) | AI sohbetinden asla direkt POST atılmaz; `OMSEMSPanel` 2-aşamalı onay modalına yönlendirilir. Canlı modda kullanıcı BYOAPI anahtarı yoksa sunucu `.env` anahtarı kullanılmaz, **HTTP 403** ile bloklanır (`Sandbox` hariç). `ENTER_NOW` sinyali → `TECHNICAL_SETUP_DETECTED`. |
| `api/cyber-threats/route.ts`, `CyberThreatRadarPanel.tsx` L187, 208, `NuclearSeismicPanel.tsx` L315, `PortfolioIntelligenceBar.tsx` L20, `NURTerminalPanel.tsx` L361–375 | **MiFID II Art. 24 / SPK Md. 106–107** (Yatırım tavsiyesi) | `"NUR-MacroGeo Tavsiyesi"` / OTM Put önerisi / `"ÖNERİLEN GÜVENLİ LİMAN"` / `"consider rotation"` metinleri → tarafsız `"Tarihsel Korelasyon & Stres Senaryosu (Yatırım Tavsiyesi Değildir)"` diline çevrilir. |
| `OptionsPanel.tsx` (üst şerit) | **MiFID II Art. 25(4)** | Kalıcı türev/kaldıraç yüksek kayıp riski uyarısı banner'ı eklenir. |
| `pouw-verifier.ts`, `sovereign-v6/route.ts`, `SovereignV6TelemetryPanel.tsx` Tab 6, `nur-ai-mesh.ts`, `AIDebateRoomPanel.tsx` L198, `videoRenderer.ts` L448–450, `wallet-gateway.ts` L8, 15 | **StGB §303a / MiCA** (`$NUR` / `MH/s` / DePIN PoUW kalıntıları) | `clusterThroughputGFLOPS`, kapalı-devre `nccPoints` / bulut benchmark'ı ile değiştirilir; `$NUR` ödül ve hash-rate referansları tamamen silinir. |

---

## 5. Aşamalı Erişim (Progressive Access) & Yetki Matrisi (`V2` Web ile Tam Uyum)

`NUR_WEBSITE_BLUEPRINT_V2.md` mutabakatına göre terminalde sert login duvarı yoktur; ziyaretçi **Observer (€0)** olarak 8 çekirdek panelde serbest gezinir:

| Katman | Aylık Fiyat | Kapsam Özeti | Ödeme / Yetki Kontrolü |
|---|---|---|---|
| **Observer** | **€0** | `geopolitics` (temel), `charts` (15m/1H/1D, EMA/RSI), `global-markets` (keyless), `news-feed` (RSS), `cyber-radar` (özet), `nuclear-radar` (özet), `ai-debate` (önizleme), `quant-copilot` (günlük sınırlı) | Kayıtsız açık. Kaydetme / Alarm / 4.+ AI sorusu / Sandbox emirde `AccountAuthModal` açılır. |
| **Pro** | **€49 / ay** | Tüm `charts` zaman dilimleri + VWAP/BB + split ekran, `screener`, `fundamentals`, `options`, `economic-data`, `macro-risk`, `oms-ems` (Sandbox/BYOAPI), `terminal` | Supabase Auth + Stripe `pro` |
| **Professional** | **€199 / ay** | `backtest` (DSR/CPCV), `editor`, `ai-tools` (HRP), `forensic-quant` (Beneish M-Score & TMS 29), `gen-ui`, `sovereign-v6` | Supabase Auth + Stripe `professional` |
| **Institutional** | **€499 / ay** | `swarm`, `data-ingest`, `graphify`, `briefing`, `sovereign-desk`, `dashboard`, `portfolio`, `research`, `alerts` + çoklu monitör (`BroadcastChannel`) | Supabase Auth + Stripe `institutional` |
| **Sovereign** | **Özel** | Hava yalıtımlı kurumsal dağıtım & özel kaynaklar | `sovereign` HMAC davet doğrulaması (`checkout/route.ts` non-custodial beyanlı) |

**Dönüşüm Mekanizması:**
- Kilitli gösterge (ör. BB/VWAP) tıklanınca donma yok → grafiğin üstünde kapatılabilir **Soft Nudge şeridi**.
- Kilitli panele geçilince arka planda veri/önizleme görünür → üzerinde `TierGateOverlay` (**bulanık cam kart + Stripe Checkout CTA + tek tık `Observer` panellerine dönüş**).
- `useIDEStore.ts` içindeki eski `"NUR_FINANCE_R"` / `"NUR_FINANCE_B"` katman adları ve `prop-*` SKU'ları temizlenir.

---

## 6. Gerçekçi Terminal Sprint Yol Haritası (`T0 → T3`)

- **Sprint T0 — Acil Hukuk, Kablo & Keyless Veri Onarımı (Öncelik 1):**
  - `DownloadAppModal.tsx` mining bloku silinmesi; `AIQuantCopilot.tsx` 2-aşama emir yönlendirmesi + `broker-gateway.ts` sunucu-anahtarı `403` bloklaması; `cyber-threats` / `NuclearSeismic` / `PortfolioIntelligenceBar` / `NURTerminalPanel` / `OptionsPanel` yasal metin düzeltmeleri; `PricingPanel.tsx` & `checkout/route.ts` `prop-*` karantinası.
  - `yahoo-finance.ts` çift `/finance/` URL bug'ı fixi; `NewsFeedPanel` → `/api/news/rss` bağlantısı; `popoutToNativeWindow` → `/terminal?popout=...` düzeltmesi; `FloatingWindowManager` mount + eksik `briefing`/`sovereign-desk` switch eklemesi.
- **Sprint T1 — WebGL/CPU Kurtarma & Tek `/terminal` Birleşimi (Öncelik 2):**
  - `NurEarth3DGlobe.tsx` `[viewportMode]` leak + RAF pause + tam `scene.traverse` disposal; `GoogleEarth3DMapLibre.tsx` `pauseThreeRender` senkronizasyonu; `NurChart.tsx` 5sn API fırtınasının kesilmesi; `DashboardPanel` `<ClockDisplay />` izolasyonu; tüm ağır panellere `next/dynamic ({ ssr: false })`.
  - `src/app/terminal/page.tsx` + `src/app/terminal/layout.tsx` oluşturulması; `next.config.ts` `/terminal/free` & `/terminal/pro` → `/terminal` `308` redirect; `useIDEStore.ts` `userTier` & `TierGateOverlay` bileşeni + Zero-PII telemetri olayları.
- **Sprint T2 — 6-Workspace UX & Bağlamlı AI Copilot (Öncelik 3):**
  - `WorkspaceNavigation.tsx` 6 kanonik workspace (32/32 `PanelView` tam kapsama); `ModuleLauncher.tsx:43` çift kayıt temizliği.
  - `Quantum2126Ticker` & `NURTerminalPanel` sahte veri/sine-wave temizliği + tek standart `Canlı/Gecikmeli` durum rozeti.
  - `AIQuantCopilot` & `VoiceQuantConcierge` OpenRouter/Ollama + `NurChart` canlı fiyat/RSI bağlam enjeksiyonu; `briefing-generator.ts` `fetchKeylessGlobalPulse()` bağlantısı.
- **Sprint T3 — Kalan PoUW/Crypto Kalıntı Temizliği & Mobil/Çoklu Monitör (Öncelik 4):**
  - `pouw-verifier.ts`, `sovereign-v6/route.ts`, `SovereignV6TelemetryPanel.tsx`, `nur-ai-mesh.ts`, `AIDebateRoomPanel.tsx`, `videoRenderer.ts`, `wallet-gateway.ts` son `$NUR`/PoUW temizliği; `prop-*` SKU'ların koddan tamamen silinmesi.
  - `<768px` mobil 2D SVG `WorldHeatMap` + alt dock doğrulaması; `nur_terminal_sync_v5` çoklu pencere senkronizasyonu.

---

> **Onay Durumu:** Terminal yol haritası üzerindeki kararların onaylanmasıyla birlikte **Web Sprint 0 + Terminal Sprint T0** acil temizlik ve onarım kodlamasına geçilebilir.

