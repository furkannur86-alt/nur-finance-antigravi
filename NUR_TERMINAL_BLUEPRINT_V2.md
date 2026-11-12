# NUR_TERMINAL_BLUEPRINT_V2.md
**Nihai Terminal Mimarisi — 6-PhD Kod Denetimi + Bloomberg-Killer Walled Garden Sentezi**

> **Tarih:** 2026-11-11  
> **Durum:** Nihai Strateji & Mühendislik Blueprint'i (**Uygulama kodu henüz değiştirilmedi**)  
> **Kaynaklar:** `NUR_TERMINAL_BLUEPRINT_V1.md` (Antigravity 6-PhD Adli Kod Denetimi) + `NUR_TERMINAL_BLUEPRINT_CLAUDE_V1.md` (`501f1f6c`) + `NUR_WEBSITE_BLUEPRINT_V2.md`  
> **Yasal İlke:** *NUR Finance araştırma, görselleştirme ve yazılım araçları sunar (`Hilfsmittel`); yatırım danışmanlığı, portföy yönetimi, emir aracılığı (`§32 KWG`) veya vergi danışmanlığı (`§2 StBerG`) yapmaz.*

---

## 0. Çapraz Kod Doğrulaması & İki Belgenin Mutabakatı

### 0.1 Koddan Doğrulanan Teknik Gerçekler (Tahmin Yok, Satır Kanıtı Var)
`NUR_TERMINAL_BLUEPRINT_CLAUDE_V1.md` Antigravity V1'deki Yahoo URL hatasını ve `NurEarth3DGlobe` VRAM sızıntısını doğrulamış; ancak **"5sn API fırtınası"** ve **"/terminal 404"** maddelerini *"kısmen abartılmış"* diye işaretlemiştir. Birebir dosya okumasıyla netleştiriyoruz:

| Konu | Kesin Kod Gerçeği | Kanıt |
|---|---|---|
| **5 Saniyelik API Fırtınası** | **TAM DOĞRU (Abartı değil)** | `GeopoliticsPanel.tsx:340-355` içindeki Auto-Director her `5000ms`'de `setActiveGeoEvent(next)` çalıştırıp hem `chartSymbol` hem `chartMarkers` referansını değiştirir. `NurChart.tsx:120-124` ise `loadData` bağımlılığında `symbol` ve `JSON.stringify(markers)` tuttuğu için `useEffect([loadData])` **her 5 saniyede bir** (20–45s intervalini sıfırlayarak) `/api/market/ohlcv` isteği atar. |
| **`/terminal` Rotası** | **Kısmen (Kök 404 Gerçek)** | `/terminal/free` ve `/terminal/pro` ayrı sayfalar olarak çalışır; ancak `NUR_WEBSITE_BLUEPRINT_V2` hedefi olan kanonik `/terminal` (`src/app/terminal/page.tsx`) mevcut değildir ve **404** döner. |
| **Ses Motoru Kapsamı** | **Claude Haklı (13 Dil / 26 Ses)** | `src/app/api/ai/tts/route.ts:20-47` içindeki `NEURAL_VOICE_MAP` gerçekten `13` dilde `26` `msedge-tts` ses profili içerir (15KB maliyetle $0 yayın sesi). |

### 0.2 Claude `V1`'den Alınan 5 Güçlü Boyut & Düzeltilen 4 Çelişki

**Eklenen Güçlü Boyutlar:**
1. **Rekabet Analizi:** Bloomberg (`$31,980/yıl`, 2 yıl kontrat, IB Chat ağ etkisi) ve LSEG/Reuters Eikon (`$3,600–$22,000/yıl`, ucuz ama ağ etkisi yok) dersleri; TradingView paylaşım dinamiği.
2. **Walled Garden Stratejisi ("Çıkma Maliyeti"):** Sabah brifingi, VIX Rejim Uyarısı, Jeopolitik Etki Kartı, Context-Aware AI Copilot, Sektör Isı Haritası, Kişisel Paper Sandbox, İşlem Günlüğü.
3. **Globe-Newsroom Üçlü Senkronizasyonu (#1 Farkımız):** Story Arc (`ACTIVE / COOLING / CLOSED`) tıklandığında eşzamanlı `MapLibre flyTo` + `GeoFinancialSignal` → `NurChart` ticker yüklemesi + Video/RSS haber açılması.
4. **"Always Open" Tarayıcı Varlığı:** Canlı `document.title` fiyat/değişim bandı, dinamik 16×16 Canvas favicon oku, kritik olaylarda `msedge-tts` ses uyarısı ve PWA hazır olduğunda Web Push bildirimi.
5. **Gerçekçi 7 Haftalık Takvim:** `T0 (1 hafta) → T1 (1 hafta) → T2 (2 hafta) → T3 (2 hafta) → T4 (1 hafta)`.

**`NUR_TERMINAL_BLUEPRINT_CLAUDE_V1.md` İçinde Düzeltilen 4 Hata/Risk:**
1. **Klavye Kısayol Çakışması Düzeltildi:** Claude §6.3'te kod tabanından habersiz yeni F-tuşları uydurmuş (`F2` Chart, `F3` Haber, `F8` Copilot, `F10` Portföy, `Ctrl+Space` GO). Oysa `src/components/layout/TopBar.tsx:84-150` içinde çalışan Bloomberg kısayolları **zaten kodlanmıştır** (`F1` veya `/` Odakla, `F2 CURVE`, `F3 CREDIT`, `F4 EMSX`, `F5 GEO`, `F6 ECO`, `F7 CYBER`, `F8 GP`, `F9 CHOKE`, `F10 WEI`, `F12 DEBATE`, `Cmd/Ctrl+K` Komut Paleti, `Ctrl+B` Sidebar, `` ` `` ModuleLauncher). Mevcut çalışan tuşlar **bozulmaz**; yalnızca `Alt+1..6` workspace geçişi eklenir.
2. **Paper Trading Ligi Zamanlama Çelişkisi Düzeltildi:** Web mutabakatında sosyal/üyeler-arası özellikler **Faz 3 (`1.000+` aktif kullanıcı)** sonrasına ertelenmişti. Claude T2/T4'te çok-kullanıcılı lig tablosunu tekrar öne çekmiş. **Çözüm:** Faz 1/T4'te yalnızca **Kişisel Paper Sandbox & Risk Günlüğü** (`OMSEMSPanel` / yerel store) sunulur; çok-kullanıcılı **Anonim Sharpe Ligi** `1.000+` kullanıcı eşiğinde Web Faz 3 ile açılır.
3. **Vergi Takibi (`§2 StBerG`) & VIX Copy (`MiFID II`) Yumuşatıldı:**
   - *"Alman §20 EStG vergi takibi"* ifadesi Almanya'da izinsiz vergi danışmanlığı (`StBerG`) riski taşır → **"Kişisel İşlem & PnL Özeti (CSV Dışa Aktarım — Vergi Danışmanlığı Değildir)"** olarak çerçevelenir.
   - `VIX ≥ 30` uyarısında *"TÜM POZİSYONLARI GÖZDEN GEÇİRİN / NAKİT KORUMA AKTİF"* gibi yönlendirici emirler yerine objektif rejim uyarısı kullanılır: **`🔴 VIX ≥ 30 YÜKSEK VOLATİLİTE REJİMİ — Tarihsel Stres Eşiği Aşıldı`**.
4. **Cross-Blueprint Bağımlılığı Netleştirildi:** T3'teki `NewsStreamPanel` ve Story Arc (`ACTIVE/COOLING/CLOSED`) özelliği, Media Pipeline'daki video/story veri kaynağının (`/api/media/pipeline` veya DB `story_arcs`) canlı olmasına bağlıdır.

---

## 1. Rekabet Konumlaması: Bloomberg vs. LSEG vs. NUR

| Kriter | Bloomberg Terminal | LSEG / Reuters | **NUR Finance Terminal (V2 Hedef)** |
|---|---|---|---|
| **Giriş / Yıllık Maliyet** | `$31,980/yıl` (2 yıl kilit) | `$3,600–$22,000/yıl` | **`€0` Observer → `€49/ay` Pro → `€499/ay` Inst.** (aylık esnek) |
| **Jeopolitik & Mekânsal Zekâ** | Statik metin / düz harita | Sınırlı harita | **3D MapLibre + Three.js Küre + 136 Birim + Story Arc Üçlü Senkron** |
| **Haber ↔ Grafik Bağlantısı** | Ayrı pencereler, manuel arama | Ayrı pencereler | **Story Arc tıkla → Küre `flyTo` + `NurChart` ticker + Video/RSS eşzamanlı** |
| **AI Copilot** | Kapalı & pahalı | Sınırlı özet | **Bağlam-farkında LLM (`Ollama / OpenRouter :free`) + `historicalCorrelation`** |
| **Video Haber** | Ayrı Bloomberg TV | Ayrı Reuters TV | **Gömülü Globe-Newsroom 8-sahne brifing akışı + `msedge-tts` ses (13 dil)** |
| **Emir İletimi** | Yerleşik EMSX | Kısıtlı ortaklık | **❌ YOK (`§32 KWG` — Yalnızca Eğitim/Sandbox & BYOAPI Köprüsü)** |
| **İletişim Ağı** | IB Chat (Wall Street standardı) | Zayıf Messenger | *Faz 3 (`1.000+` kullanıcı): Aboneler arası doğrulamalı ağ* |

---

## 2. Birleşik Terminal (`/terminal`), Kırık Kablolar & 6 Kanonik Workspace

### 2.1 Tek Sayfa & Rota Konsolidasyonu
```text
/terminal/free  ──[next.config.ts 308]──> /terminal?tier=observer
/terminal/pro   ──[next.config.ts 308]──> /terminal?tier=pro
/terminal       ── Tek Birleşik Terminal (`src/app/terminal/page.tsx` + `layout.tsx`)
```
- `src/app/terminal/layout.tsx`: `h-screen overflow-hidden` yalnızca buraya konur (pazarlama sayfalarındaki scroll bug'ı kök `src/app/layout.tsx`'ten çıkarılır).
- `FloatingWindowManager.tsx` ana terminal kabuğuna **mount edilir** (`TopBar.tsx` `"Sesli Brifing"` & `"7 Egemen Piyasa Masası"` butonları gerçek pencere açar).
- `popoutToNativeWindow` (`src/stores/useIDEStore.ts:687`): `/?popout=${view}` → `/terminal?popout=${view}` düzeltilir; `renderPanelByView` içine eksik `"briefing"` ve `"sovereign-desk"` eklenir; `ModuleLauncher.tsx:43` çift `geopolitics` kaydı silinir.

### 2.2 32 `PanelView` → 6 Kanonik Workspace Haritası

| # | Workspace | Kısayol | Ana Panel | Alt Paneller (Tam Kapsama: 32 + 2 Yeni Planlanan) |
|---|---|---|---|---|
| **1** | **🌐 MARKETS & CHARTS** | `Alt+1` | `charts` (`F8 GP`) | `charts`, `global-markets` (`F10 WEI`), `fundamentals`, `screener`, `options`, `economic-data` (`F6 ECO`) |
| **2** | **🌍 GEO & MACRO** | `Alt+2` | `geopolitics` (`F5 GEO`) | `geopolitics`, `macro-risk` (`F2 CURVE`), `news-feed`, `briefing`, `sovereign-desk`, `news`, *(T3: `news-stream`)* |
| **3** | **🛡️ CYBER & HAZARD** | `Alt+3` | `cyber-radar` (`F7 CYBER`) | `cyber-radar`, `nuclear-radar`, `forensic-quant` |
| **4** | **⚡ QUANT & CODE** | `Alt+4` | `backtest` | `backtest`, `editor`, `ai-tools`, `sovereign-v6`, `swarm`, `graphify` |
| **5** | **💼 PORTFOLIO & RISK** | `Alt+5` | `portfolio` (`F3 CREDIT`) | `portfolio`, `oms-ems` (`F4 EMSX`, Sandbox/BYOAPI), `dashboard`, `alerts`, `research`, `data-ingest`, *(T4: PnL/İşlem Özeti)* |
| **6** | **🤖 AI COUNCIL** | `Alt+6` | `quant-copilot` | `quant-copilot`, `ai-debate` (`F12`), `gen-ui`, `terminal`, `pricing` |

*(Not: Tüm mevcut `TopBar.tsx` `F1–F12`, `Cmd/Ctrl+K`, `Ctrl+B` ve `` ` `` kısayolları eksiksiz korunur; üzerine yalnızca `Alt+1..6` workspace geçişi eklenir.)*

---

## 3. Walled Garden ("Always-Open") & Globe-Newsroom Entegrasyonu

### 3.1 7 Psikolojik Tutundurma Kancası (Regülasyon-Temiz Haliyle)
1. **TopBar VIX Rejim Monitörü:** `VIX ≥ 30` olduğunda sabit üst şerit kırmızı **"BEAST MODE: YÜKSEK VOLATİLİTE REJİMİ"** + sesli uyarı (`msedge-tts`) verir (*alım/satım direktifi vermez*).
2. **Jeopolitik Tarihsel Etki Kartı:** Kürede sıcak sinyal → `historicalCorrelation` (`TYPICALLY_UP/DOWN`) ile etkilenen varlık kümesini ve geçmiş pencere istatistiğini gösterir.
3. **07:00 CET Sesli Sabah Brifingi:** İzleme listesi + gece makroları + RSS özeti `msedge-tts` ile sesli sunulur (`fetchKeylessGlobalPulse()` beslemeli).
4. **Bağlam-Farkında AI Copilot:** Aktif sembolün gerçek fiyat/RSI/EMA bağlamıyla (`≤300 token`) tarihsel senaryo araştırması yapar.
5. **Sektör Isı Haritası:** Detaylı tescilli formül/alpha ifşa edilmeden sadece renk kodlu sektör momentum özeti.
6. **Kişisel Risk Sandbox & İşlem Günlüğü (T4):** Gerçek para ve kopya-trade yok; bireysel strateji disiplini & **CSV PnL günlüğü** (*Faz 3 `1.000+` kullanıcıda anonim Sharpe ligi eklenebilir*).
7. **Always-Open Tarayıcı Çengelleri:**
   - **Canlı Tab Başlığı (`2–5s` throttle, sayfa arka planda iken hafif):** `📈 THYAO 282.50 | NUR`
   - **Dinamik 16×16 Canvas Favicon:** Favori sembol yönüne göre yeşil/kırmızı ok (yalnızca fiyat yönü değişince yeniden çizilir — CPU sıfıra yakın)
   - **Ses Bildirimleri (`msedge-tts`)** & **Web Push Notification (T3, VAPID backend hazır olduğunda)**

### 3.2 Globe ↔ Chart ↔ Newsroom Üçlü Senkronizasyonu (T3)
```text
Story Arc Tıklama ("Tayvan Boğazı Krizi — ACTIVE")
  ├── 1. MapLibre 3D Küre → flyTo(lat, lng) + taktik/altyapı katman odaklama
  ├── 2. GeoFinancialSignal → historicalCorrelation ilişkili ticker listesi → NurChart (istemci SWR önbelleğinden anında çizim)
  └── 3. NewsStreamPanel → İlgili Globe-Newsroom videosu + canlı RSS haber kartı
```
- **Çakışma Önleme:** Kullanıcı bir Story Arc seçtiğinde 5 saniyelik Auto-Director otomatik duraklatılır (`autopilotPaused = true`); kullanıcı küreyi/grafiği özgürce inceler.

---

## 4. Donanım, WebGL & Keyless Veri Kurtarma (`i5-7200U / Intel HD 620 / ~3.7GB Boş RAM`)

1. **`NurEarth3DGlobe.tsx` VRAM Leak & Spinning RAF Fix:**
   - `useEffect` bağımlılık dizisi `[viewportMode, autoRotate]` → **`[viewportMode]`** (`autoRotateRef` ile yönetilir; tıklama/sürükleme sahneyi yeniden kurmaz).
   - `animate()` içinde **önce** `if (pauseThreeRenderRef.current) { animFrameRef.current = 0; return; }` kontrolü yapılır; `GoogleEarth3DMapLibre` hareket/zoom sırasında `setPauseThreeRender(true)` senkronize eder.
   - Unmount sırasında `scene.traverse()` ile tüm `Mesh`/`Line` geometry, material ve `tactical2D.texture` `dispose()` edilir.
2. **`NurChart.tsx` 5 Saniyelik Fetch Fırtınasını Durdurma:**
   - `loadData` bağımlılık dizisinden `JSON.stringify(markers)` çıkarılır; marker güncellemeleri ayrı hafif `useEffect` ile `engineRef.current.setMarkers(markers)` üzerinden çizilir.
   - `NurChart` içine **60s TTL istemci önbelleği + `AbortController`** eklenir; Auto-Director ticker döndürse bile `/api/market/ohlcv` uçlarına her 5sn'de sıfırdan ağ fırtınası gitmez.
3. **Code Splitting & Render İzolasyonu:**
   - 35+ ağır panel (`GeopoliticsPanel`, `ChartsPanel`, `BacktestPanel`, `OptionsPanel`, `SovereignV6TelemetryPanel` vb.) `next/dynamic({ ssr: false })` ile ayrılır.
   - `DashboardPanel.tsx:105` 1sn saat state'i `<ClockDisplay />` alt bileşenine izole edilir.
4. **Mobil (`<768px`) Güvenliği:**
   - WebGL Three.js / MapLibre otomatik unmount → `GeopoliticsPanel.tsx:534-550` içindeki hafif **2D SVG `WorldHeatMap`** + altta 5-butonlu (min `48px` yükseklik) dokunmatik dock.
5. **$0 Canlı Veri & AI Tasfiyesi:**
   - `src/lib/market/yahoo-finance.ts:3,29,60` çift `/finance/` URL bug'ı (`404`) düzeltilir → gerçek Yahoo Chart v8 akışı açılır.
   - `NewsFeedPanel.tsx:49` → `/api/news/rss` ucuna bağlanır (8 canlı RSS akışı `$0`).
   - `Quantum2126Ticker.tsx` (`/api/market/keyless`), `NURTerminalPanel.tsx` (`Math.random`/`Math.sin` yerine gerçek `/api/market/*`) ve `AIQuantCopilot.tsx` / `VoiceQuantConcierge.tsx` (`600ms setTimeout` yerine `openrouter.ts` Ollama → `:free` modeller → deterministik Kelly/RSI) gerçek veri hattına geçirilir.
   - Tüm panellerde tek standart durum etiketi: **`🟢 Canlı • {ms}` · `🟡 Gecikmeli (15dk)` · `🔵 Yenileniyor` · `🔴 Çevrimdışı`**.

---

## 5. Hukuk Kalkanı & Aşamalı Yetki Modeli (`V2` Web ile %100 Uyumlu)

- **Acil Temizlik Hedefleri (Detaylar `NUR_TERMINAL_BLUEPRINT_V1.md §4` ile mutabık):**
  - `DownloadAppModal.tsx` (`RTX 4090 ~200 MH/s` mining tablosu → Çoklu monitör & yerel önbellek).
  - `PricingPanel.tsx` & `checkout/route.ts` (`prop-25k..200k` önce gizleme/410 karantinası sonra silme; `DePIN PoUW` → `Ön Ödemeli Bulut Kredisi PSD2 Art. 3(k)`, `DMA` → `BYOAPI Gateway`).
  - `AIQuantCopilot.tsx` 2-aşama onay bypass'ı kaldırılır; `/api/trading/order` & `broker-gateway.ts` canlı modda sunucu `.env` anahtar fallback'ini **HTTP 403** ile kapatır.
  - `/api/cyber-threats`, `CyberThreatRadarPanel`, `NuclearSeismicPanel`, `PortfolioIntelligenceBar`, `NURTerminalPanel` tüm al/sat/koruma sepeti metinleri `historicalCorrelation` / stres senaryosuna çevrilir; `OptionsPanel`'e MiFID II türev uyarısı eklenir.
  - `pouw-verifier.ts`, `sovereign-v6/route.ts`, `SovereignV6TelemetryPanel` Tab 6, `nur-ai-mesh.ts`, `AIDebateRoomPanel:198`, `videoRenderer.ts`, `wallet-gateway.ts` son `$NUR`/`MH/s` temizliği yapılır.
- **5-Katmanlı Aşamalı Erişim (`Observer €0` sert duvarsız → `Pro €49` → `Professional €199` → `Institutional €499` → `Sovereign HMAC`):**
  - Kilitli göstergede **Soft Nudge şeridi**, kilitli panelde **Blurred `TierGateOverlay`**, kalıcı kaydetme/alarm/4.+ AI sorusunda `AccountAuthModal` tetiklenir.

---

## 6. Nihai 7 Haftalık Uygulama Yol Haritası (`T0 → T4`)

| Sprint | Süre | Kritik Teslimatlar | Doğrulama Kriteri |
|---|---|---|---|
| **T0 — Acil Hukuk, Veri & Kablo Kurtarma** | **1 Hafta** | `DownloadAppModal` mining silme; `AIQuantCopilot`/`broker-gateway` `§32 KWG` kilidi; `Pricing/checkout` `prop-*` karantinası; `Cyber/Nuclear/Portfolio/Options` disclaimer; `yahoo-finance.ts` çift `/finance/` fix; `NewsFeedPanel` → `/api/news/rss`; `Quantum2126Ticker` & `NURTerminalPanel` mock temizliği; `FloatingWindowManager` mount + `popoutToNativeWindow` → `/terminal?popout=...` | `tsc`, `vitest`, sıfır mining/yatırım tavsiyesi bulgusu, Yahoo & RSS gerçek veri `200 OK` |
| **T1 — WebGL/CPU Kurtarma & Tek `/terminal`** | **1 Hafta** | `NurEarth3DGlobe` `[viewportMode]` leak + RAF pause + `scene.traverse` dispose; `GoogleEarth3DMapLibre` `pauseThreeRender`; `NurChart` marker decoupling + 60s SWR önbellek; `DashboardPanel` `<ClockDisplay />`; 35+ panele `next/dynamic`; `/terminal` `page.tsx` + `layout.tsx` + `308` redirect; `useIDEStore` `userTier` + `TierGateOverlay` | i5-7200U / Intel HD 620 üzerinde küre sürüklerken sabit VRAM, sıfır 5sn OHLCV fırtınası |
| **T2 — 6-Workspace UX & Bağlamlı AI Copilot** | **2 Hafta** | `WorkspaceNavigation` **6 kanonik workspace (32/32 panel)** + `Alt+1..6` (`TopBar` `F1–F12` korunarak); `AIQuantCopilot` & `VoiceQuantConcierge` OpenRouter/Ollama + `NurChart` canlı bağlam; `briefing-generator` gerçek veri bağlantısı; Canlı tab başlığı + dinamik 16×16 favicon | Tüm 32 panele tek navigasyondan erişim, $0 canlı LLM + TTS yanıtları |
| **T3 — Globe-Newsroom & Always-Open** | **2 Hafta** | *(Önkoşul: Media Pipeline `story_arcs` hazır)* `NewsStreamPanel` video akışı; Story Arc (`ACTIVE/COOLING/CLOSED`) **Üçlü Senkronizasyon** (tıkla → küre `flyTo` + Auto-Director pause + chart ticker + haber); TopBar `VIX ≥ 30` Rejim Monitörü; Portföy Pulse alt bar; PWA Service Worker Web Push (VAPID) | Tek tık Story Arc 3'lü tepki `< 1.5s`, mobil & masaüstü push testi |
| **T4 — Son PoUW Temizliği, Mobil & Sandbox** | **1 Hafta** | Kalan `$NUR`/`PoUW` dosyalarının (`pouw-verifier`, `sovereign-v6`, `videoRenderer`, `wallet-gateway`) temizliği; `prop-*` SKU'ların tamamen silinmesi; `<768px` mobil 2D SVG `WorldHeatMap` + alt dock; `nur_terminal_sync_v5` çoklu pencere testi; Kişisel Risk Sandbox & CSV PnL Günlüğü *(çoklu lig → Web Faz 3)* | Sıfır `$NUR`/PoUW kalıntısı, `<768px` WebGL'siz akıcı mobil deneyim |

---

> **Karar:** Hem Claude'un rekabet/Walled Garden/Globe-Newsroom/Always-Open vizyonunu hem Antigravity'nin 6-PhD adli kod, performans ve KWG/MiFID hukuk düzeltmelerini tek çatı altında birleştirdik. Onayınla birlikte **Web Sprint 0 + Terminal Sprint T0** uygulamasına geçmeye hazırız.

