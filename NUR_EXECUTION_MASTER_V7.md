# NUR FINANCE — REALİSTİK İCRA & MÜHENDİSLİK ANAYASASI (EXECUTION MASTER v7.0)

**Versiyon:** 7.0 — Nihai Uygulama Planı (Claude Nihai Sentez Kurulu `c5e52cb2` + Antigravity Gerçekçi Mühendislik Mimarisi)  
**Tarih:** 11 Kasım 2026  
**Temel İlke:** Sıfır fantezi API, sıfır yasal risk (§32 KWG / §303a StGB / MiFID II), donanım bütçesine (`Intel HD 620`, 16 GB RAM, `$0` başlangıç veri bütçesi) uygun gerçek çalışan kod.

---

## 0. NİHAİ MİMARİ UZLAŞISI (v6.0 → v7.0 DELTA)

[`NUR_FINAL_SYNTHESIS_BOARD_V1.md`](./NUR_FINAL_SYNTHESIS_BOARD_V1.md) kararları doğrultusunda `Holistic v6.0` ve 3 dikey spesifikasyondaki tüm gerçek dışı maddeler temizlenmiş; yerine **daha düşük maliyetli, daha hızlı nakde dönen ve teknik olarak 5-6 haftada tek geliştirici + AI sürüsü ile bitirilebilen** pratik mühendislik tasarımı konmuştur:

1. **Çift WebGL Kuralı (`pauseThreeRender` + Mobil 2D Fallback):** Aynı anda iki ağır WebGL bağlamı (`Three.js 3D Küre` + `MapLibre 3D Uydu`) Intel HD 620 GPU'da context loss yaratır. MapLibre uydu yakınlaştırması açıldığında Three.js döngüsü **`visibility: hidden` + animasyon dondurma** ile askıya alınır; dar ekran/mobilde (`< 768px`) Three.js hiç başlatılmaz, doğrudan hafif **2D Küre/Harita özeti** sunulur.
2. **Saf TypeScript & `$0` Kamu Verisi Önceliği:** İlk 3 ayda pahalı ticari API (`ACLED`, `MarineTraffic Commercial`, `Recorded Future`) yerine **%100 ücretsiz/keyless** kaynaklar (`Yahoo v8 OHLCV`, `Binance Public`, `Frankfurter FX`, `OpenSky ADS-B`, `GDELT v2`, `CISA KEV`, `USGS MRDS/Earthquakes`, `EIA`, `RSS BaFin/SEC/ESMA/SPK`) + **`quark19` gece batch (Mathematica / Python)** kullanılır.
3. **10 Yeni Dikeyin İlk 3 Hızlı Kazancı (Pure-TS + AI Özet):**
   - **#2 NUR Vergi Hesaplayıcısı (Free + €9.90/ay Pro Export):** FIFO / LIFO / Ortalama maliyet vergi simülasyonu — sıfır dış API, %100 istemci tarafı saf TypeScript (`taxCalculatorEngine.ts`) + Google/SEO için dev organik giriş kapısı.
   - **#5 NUR Emeklilik & Bileşik Getiri Planlayıcısı (Free Lead Magnet):** Enflasyon düzeltmeli Monte Carlo projeksiyonu (1.000 yol Box-Muller/GBM) + slider — zero server cost, `"simülasyon/eğitim"` etiketiyle sıfır yasal risk.
   - **#4 NUR Regülasyon Radarı (RegTech Alert — Sprint 4):** BaFin, SEC, ESMA, SPK, CFTC resmi RSS/Atom akışlarını periyodik çekip OpenRouter (`~$0.001/özet`) ile etiketleyen modül.
4. **Perakende Siber Shield (Yüksek Dönüşüm Hunisi):** Kurumsal MDR (`$3.5K–$9.5K/ay`) yanında bireysel trader'a **ücretsiz/hemen çalışan** 3 araç:
   - *Borsa API & Hesap Güvenlik Skoru* (2FA, çekim izni bayrağı, IP whitelist puanı),
   - *Phishing URL & Homoglyph Tarayıcısı* (typosquatting / Punycode tespiti — saf algoritma + bilindik borsa domain listesi),
   - *Portföy Borsa Yoğunlaşma İfşa Raporu* (tek borsa risk analizi).
5. **Ödeme & Şirket Gerçekçiliği:** Sprint 3'te yalnızca **Stripe Checkout + Idempotent Webhook Defteri** (`stripe_events` benzersiz key) açılır; çoklu zincir `USDC/USDT` ödemeleri ve fiat-bağımsız `NurToken.sol` ayrımı Sprint 5'e bırakılır.
6. **$NUR Token Konumlandırması (MiCA Uyumlu):** `"PoUW mining"` ve `"staking getirisi"` ifadeleri tamamen kaldırılır. Yerine: (a) platform içi ön ödemeli hesap kredisi olarak **NCC (PSD2 Art. 3(k) kapalı devre)**, (b) Sprint 5+ için sadece **"cüzdan bakiyesi doğrulama ile SaaS abonelik indirimi (`$NUR Holding Tier Discount`)"** uygulanır.

---

## 1. GERÇEKÇİ MÜHENDİSLİK MİMARİSİ VE PERFORMANS BÜTÇESİ

| Bileşen | Donanım / Ağ Bütçesi | Mühendislik Çözümü |
|---|---|---|
| **Ana Chart (`NurChart`)** | `< 16ms` kare süresi (60fps), `45KB` gzip | `lightweight-charts@4.2.2` Canvas2D + `@/lib/quant/chart-indicators.ts` gerçek EMA/Wilder RSI/MACD/BB/VIX Guard + `Yahoo v8 / Binance / Frankfurter` önbellekli `/api/market/ohlcv` |
| **3D Küre (`NurEarth3DGlobe`)** | Maks. 1 aktif WebGL bağlamı, `<= 30fps` idle güç tasarrufu | Üst `AssetCategory` filtresi + 5sn idle Auto-Director + `GeoFinancialSignal` (`historicalCorrelation` — zero advice) + `pauseThreeRender()` MapLibre geçişi + mobil `<768px` 2D fallback |
| **Medya & Büyüme (`/tv`, `quark19`)** | Sıfır ek bulut GPU maliyeti | Sabah OpenRouter + `Morning Thesis SHA-256` + Akşam `Closing Receipt` karşılaştırması; YouTube Shorts (TR + EN) ile `/terminal/free` ve `/tools/tax-calculator` akışı |
| **Siber & RegTech (`/cyber-defense`)** | `$0` kamu threat feed + saf TS analizörler | CISA KEV + BGP RPKI statik/public kontrol + FIX 4.4 tag parser + DORA 2025 4s/72s JSON/Markdown ihbar üretici + Perakende Phishing & Exchange Security Scanner |
| **OSINT Tier I & Commodities Lite** | Sıfır canlı uydu piksel işleme | `SovereignAirTrack` (OpenSky/ADS-B) + `GDELT` ($0) + 7-Sütun `InstitutionalRiskPulse` + `USGS MRDS` maden GeoJSON pinleri + `EIA/IEA` chart |

---

## 2. SPRİNT 1–5 UYGULAMA PLANI (KODLAMA DİSİPLİNİ)

- **Sprint 1A (Hemen — Zorunlu Hukuki & Etik Kod Temizliği):**
  - **6 Dosya Tam Silme:** `electron/gpu-worker.ts`, `public/miners/fleet-worker.js`, `src/app/api/mining/pool/route.ts`, `src/app/api/mining/rewards/route.ts`, `src/lib/sovereign/fleetMiningState.ts`, `src/app/api/wallet/fiat-settlement/route.ts` (+ kırılan `cron/vault-sweep`, `api/fleet/mining`, `api/umay/bridge` importlarının temizlenmesi).
  - **15+ Dosyada Yasal Düzenleme:** `electron/main.ts`, `electron/preload.ts`, `src/lib/electron/bridge.ts`, `vaultBridgeState.ts`, `SwarmTelemetryPanel.tsx`, `api/health/swarm/route.ts`, `scripts/youtube-streamer.ts`, `PricingPanel.tsx` (`Managed Portfolios` → `Prop Challenges`), `contracts/NurCoin.sol` (`FiatRequest` kaldırımı), `test/NurCoin.test.ts`, `Quantum2126Ticker.tsx`, `src/app/page.tsx`, `DownloadAppModal.tsx`, `videoRenderer.ts`, `unCountryData.ts`, `agb/page.tsx`, `ComputeAndWalletDock.tsx`.
- **Sprint 1B (Canvas2D Chart Tam Migrasyonu):**
  - `ChartsPanel.tsx` içindeki SVG + `Math.random()` tamamen kaldırılıp gerçek `<NurChart />` + `/api/market/ohlcv` + EMA/RSI/MACD/BB/VWAP/VIX Guard + crosshair + volume histogram + `historicalCorrelation` olay işaretçileri bağlanır.
- **Sprint 2 (Dinamik 3D Küre + Auto-Director + MapLibre `pauseThreeRender` + Chart Sync):**
  - `useIDEStore.ts` içine `globeAssetFilter`, `autopilotPaused`, `activeGeoEvent`, `pauseThreeRender` eklenir.
  - `geoFinancialBridge.ts` + `NurEarth3DGlobe.tsx` + `GeopoliticsPanel.tsx` (`tier="FREE" | "PRO"` tek bileşen mimarisi) birbirine bağlanır; tıklanan veya Auto-Director'un seçtiği jeopolitik/siber/emtia olayı sağda `NurChart` grafiğini ve olay şok işaretçisini anlık günceller.
- **Sprint 3 (Gelir Motoru + Düşük Maliyetli Ücretsiz Dikeyler):**
  - Stripe Pro (€49/ay) + Professional (€199/ay) + Prop Challenge ($179–$1,089) + idempotent webhook defteri.
  - Pure-TS **Vergi Hesaplayıcısı (#2)** ve **Emeklilik Monte Carlo Planlayıcısı (#5)** ücretsiz büyüme araçları.
- **Sprint 4 (Hibrit NUR-FCDS Siber + RegTech + Copilot/Alarm):**
  - `/cyber-defense` kurumsal iniş sayfası + terminal gömülü Borsa Hesap Güvenlik Skoru / Phishing URL Tarayıcısı / DORA 2025 Raporlayıcı / FIX 4.4 IDS + BaFin/SEC/SPK RegTech Radarı.
- **Sprint 5 (Ölçekleme):**
  - Commodities Lite (USGS + EIA/IEA), Sovereign OSINT Tier I, Multi-Chain USDC/USDT (MiCA uyumlu), `NurToken.sol` temiz Holding Discount ayrımı, Signal API & Electron dual-monitor.

---

## 3. TELEMETRİ & DÖNÜŞÜM ÖLÇÜMÜ (REALİSTİK KPI)

- Her Free → Pro kilidinde (`25+ gösterge`, `Auto-Director tam otomasyon`, `DORA tam ihbar dışa aktarım`, `Pro Vergi CSV/PDF export`) tek tip `UpgradeTriggerModal` açılır ve `conversionSource` kaydedilir.
- İlk 90 gün tek başarı metriği: **Hatasız Build + `0` yasal risk + İlk 10 ödeyen Stripe/Prop müşterisi (`> €1.500 MRR/nakit akışı`)**.

*© 2026 NUR Finance — Execution Master v7.0 (Claude Nihai Sentez Kurulu + Antigravity Mühendislik Uzlaşısı)*
