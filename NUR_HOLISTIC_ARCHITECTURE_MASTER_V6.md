# 🏛️ NUR FINANCE — HOLISTIC UNIFIED ARCHITECTURE MASTER (v6.0 SPEC LOCK)

**Hazırlayan:** Chief Enterprise Systems Architect, Regulatory Counsel & Holistic Capital Strategist Board (10 Uzman PhD/Principal AI Heyeti Sentezi)  
**Tarih:** 11 Kasım 2026 | **Hedef:** Claude Final Cross-Check & Doğrudan Sprint 1–5 Kodlama Anayasası  
**Birleştirilen Kaynak Şartnameler (7+1 Modüler Sistem):**
1. [`NUR_FINANCE_MASTER.md`](./NUR_FINANCE_MASTER.md) — Ana Anayasa v5.0+
2. [`NUR_CHART_PROFESSIONALIZATION_V1.md`](./NUR_CHART_PROFESSIONALIZATION_V1.md) — MetaTrader 4 / TradingView Canvas2D `lightweight-charts` v4.2.2 Motoru & 25+ Gösterge
3. [`NUR_DYNAMIC_3D_GEO_FINANCIAL_V1.md`](./NUR_DYNAMIC_3D_GEO_FINANCIAL_V1.md) — 5sn Idle Auto-Director, Üst Varlık Şeridi & Canlı Sağ Chart Senkronizasyonu
4. [`NUR_UNIFIED_PHD_REVENUE_STRATEGY_V1.md`](./NUR_UNIFIED_PHD_REVENUE_STRATEGY_V1.md) — 10 Yasal Gelir Kanalı, Prop Evaluation Challenges, Non-Custodial Mirror, USDC/USDT Checkout & Üçlü Şirket Yapısı
5. [`NUR_SUBSURFACE_COMMODITIES_V1.md`](./NUR_SUBSURFACE_COMMODITIES_V1.md) — PhD Jeofizik, Bouguer Gravite, ASTER/Sentinel-2 SWIR, InSAR Şev Stabilitesi, JORC/PRMS & Emtia Türev Bağlantısı
6. [`NUR_FINANCIAL_CYBER_DEFENSE_V1.md`](./NUR_FINANCIAL_CYBER_DEFENSE_V1.md) — Banka/Borsa BGP RPKI, FIX 4.4 / SWIFT IDS, DORA 2025 4s İhbar, Quant AI Firewall & $3.5K–$25K/ay MDR Retainer
7. [`NUR_SOVEREIGN_OSINT_SUITE_V1.md`](./NUR_SOVEREIGN_OSINT_SUITE_V1.md) — $25K–$100K/yıl Açık Kaynak ADS-B Hava, CelesTrak SGP4 / SAR Dark-Ship, 6 Boğaz AIS & Merkez Bankası CDS Stres Testi

---

## 1. BÜTÜNCÜL ÇÖZÜM: BELGELER ARASI ÇELİŞKİLERİN KESİN MUTABAKATI

| Çakışma Alanı | Önceki Çift/Dağınık Durum | Kesinleşmiş v6.0 Nihai Karar |
|---|---|---|
| **Çift Para Birimi & Fiyatlandırma Çakışması** | `MASTER.md` Euro (€), `CYBER` ve `SOVEREIGN` USD ($) kullanıyor; kurumsal retainer'lar ana tabloyla çakışıyordu. | **İki Sütunlu Tek Fiyat Matrisi:** **Sütun I (Perakende & Quant SaaS + Prop, EUR/USD):** Free €0 → Pro €49–99/ay → Professional €199–299/ay → Prop Challenge $179–$1,089 (tek sefer) + Mirror SaaS €99–€299/ay. **Sütun II (Kurumsal Cyber & Sovereign OSINT Kontratları, USD):** Tier I $25K–$42K/yıl → Tier II Vanguard $50K–$114K/yıl → Tier III Sovereign Air-Gapped Fortress $100K–$300K/yıl. |
| **§32 KWG Fon Yönetimi Tuzağı** | `PricingPanel.tsx` satır 198 & 529'da hâlâ `"Managed Portfolios"` ve `"Start Investing via Crypto"` butonu canlı duruyor. | **Acil Temizlik (Sprint 1):** `"Managed Portfolios"` tamamen silinir. Yerine **Prop Değerlendirme Challenge'ları** (`PAPER_SIMULATOR`) ve **Non-Custodial AI Strategy Mirror SaaS** konur; müşteri parasına dokunulmaz. |
| **Cryptojacking & EMT/MiCA Riski** | `clientMiningWorker.ts`, `electron/gpu-worker.ts`, `agb/page.tsx` §6, `DownloadAppModal.tsx` coin mining içeriyor; `NurCoin.sol` + `fiat-settlement` doğrudan banka havalesi vadediyor. | **Kesin Ayrım:** Gizli/arka plan tarayıcı mining tamamen imha edilir. **Off-chain `NCC`** yalnızca PSD2 Madde 3(k) kapsamında açık rızalı, 72°C termal & %40 batarya korumalı PoUW (`MONTE_CARLO_10K_SIM`, `MARKET_ORACLE_CONSENSUS`) ile abonelik indirimi sağlar. **On-chain `$NUR`** (54,751,113 max arz) fiat geri alım fonksiyonundan arındırılır; `NurToken.sol` + `NurStakingVault.sol` (%20–%50 SaaS/API stake indirimi) olarak çalışır. |
| **3D Küre Stub & Katman Çakışması** | `NurEarth3DGlobe.tsx` satır 59–60'ta `SOVEREIGN_EXPLORATION_DEPOSITS` ve `DOSSIERS` boş `[]`; `AssetCategory` vs `CommandIntelligenceLayer` vs `SensorMode` ayrımı belirsiz. | **3 Eksende Net Katman Kontrolü:** (1) Üst Şerit = `AssetCategory` (`ALL \| EQUITIES \| COMMODITIES \| CRYPTO \| FX \| CYBER`), (2) Floating HUD Alt Sekme = `CommandIntelligenceLayer` (`FINANCIAL_MATRIX \| COMMODITIES_SUBSURFACE \| CYBER_WARFARE \| SOVEREIGN_OSINT`), (3) Görsel Shader = `SensorMode` (`TRUE_COLOR \| FLIR_THERMAL \| CYBER_NIGHT \| DEFCON_WAR_ROOM`). |
| **Düşük Donanımda WebGL Çökme Riski** | Three.js Küre + MapLibre 3D Arazi + Canvas2D Chart aynı anda çalışınca Intel HD 620 / 8GB RAM'de WebGL context kaybedebilir. | **Akıllı WebGL Devir Teslimi:** Ana bağlam Three.js Küre + Canvas2D `NurChart` olarak kalır; MapLibre uydu zoom penceresi (`zoom: 13.5–15`) yalnızca `riskScore >= 80` veya kullanıcı zoom istediğinde on-demand açılır ve açıkken Three.js animasyon döngüsü duraklatılır (`pauseThreeRender()`). |
| **Danışmanlık İfadesi Riski** | Geo-Financial şemada `expectedDirection: "UP" \| "DOWN"` kullanılmıştı. | Tüm sinyaller istisnasız **`historicalCorrelation: "TYPICALLY_UP" \| "TYPICALLY_DOWN" \| "VOLATILE"`** formatını ve standart BaFin "Araştırma aracıdır, yatırım tavsiyesi değildir" rozetini kullanır. |

---

## 2. BİLEŞİK 7-MOTORLU BÜYÜME ÇARKI (COMPOUNDING FLYWHEEL)

```
 [1] quark19 Mathematica 13.2 Gece Batch (IASAM, Monte Carlo, Nelson-Siegel, InSAR)
        │  JSON + PNG -> Cloudflare R2 (<50ms CDN)
        ▼
 [2] Viral Medya Fabrikası (Sabah Tezi SHA-256 -> Kapanış Faturası Scorecard Shorts)
        │  Google Flow haber masaları + 7 dil -> YouTube / TikTok / X -> /terminal/free?symbol=...
        ▼
 [3] Free Terminal + Dinamik 3D Küre (Auto-Director 5s Idle -> Uydu Zoom)
        │  Key'siz $0 Veri (Binance WS, Yahoo v8, Frankfurter, USGS, CelesTrak, /api/cyber-threats)
        ▼
 [4] Senkronize Canvas2D NurChart (lightweight-charts v4.2.2 + Event Shock Marker + 25+ Gösterge)
        │  Kullanıcı olayın borsadaki canlı etkisini gördüğü anda dönüşüm başlar
        ▼
 [5] Prop Evaluation Challenge ($179-$1,089) + Non-Custodial Mirror (€99-€299/ay) + Pro SaaS (€49-€199)
        │  Ödemeler: Stripe EUR + Multi-Chain USDC/USDT (Solana, Base, Arbitrum, Tron)
        ▼
 [6] Web3 $NUR Stake İndirimi + PSD2 3(k) Opt-In PoUW NCC Kredileri
        │  Gelirin %20'si -> $NUR Ekosistem / Compute Altyapı Geri Dönüşümü
        ▼
 [7] Kurumsal Cyber Savunma ($3.5K-$25K/ay MDR) & Sovereign OSINT ($25K-$100K/yıl Air-Gapped VPC)
        │  Yüksek marjlı kurumsal bütçe yeni uydu/SAR & veri akışlarını sübvanse eder ──► (1)'e döner
```

---

## 3. UÇTAN UCA KODLAMA YOL HARİTASI (SPRINT 1 → SPRINT 5)

> **Not:** Sprint 1'in temel teknik çekirdeği (`lightweight-charts@4.2.2` kurulumu, `src/lib/quant/chart-indicators.ts`, `chart-indicators.test.ts`, `src/app/api/market/ohlcv/route.ts`, `src/components/chart/NurChartEngine.ts`, `src/components/chart/NurChart.tsx`) halihazırda oluşturulmuş ve `tsc` tarafından doğrulanmıştır. Aşağıdaki plan doğrudan kalan entegrasyonlardan devam eder:

### Sprint 1 — Hukuki Temizlik & Canvas2D Chart Tam Migrasyonu
1. **`src/components/pricing/PricingPanel.tsx`**: `"Managed Portfolios"` sekmesi, `managedTiers` ve `"Start Investing via Crypto"` butonunun kaldırılması; BaFin non-custodial bildiriminin yerleştirilmesi.
2. **Mining Temizliği (`src/app/agb/page.tsx`, `src/components/layout/DownloadAppModal.tsx`, `src/components/compute/ComputeAndWalletDock.tsx`, `src/lib/mining/clientMiningWorker.ts`, `electron/gpu-worker.ts`, `public/miners/*`)**: Cryptojacking ibarelerinin imhası; yalnız açık rızalı & termal/batarya korumalı `PoUW` + `NCC` metinlerine geçiş.
3. **`src/components/dashboard/ChartsPanel.tsx`**: Eski SVG ve `Math.random()` yapısının tamamen `<NurChart />` Canvas2D bileşeni, gerçek `/api/market/ohlcv` verisi, `EMA(20/50)`, gerçek Wilder `RSI(14)`, `MACD`, `Bollinger`, `VWAP`, `VIX Guard` katmanlarıyla değiştirilmesi.
4. **`src/components/layout/FloatingWindowManager.tsx` & `src/app/terminal/pro/page.tsx`**: `cyber-radar` kaydının eklenmesi ve `<FloatingWindowManager />` bileşeninin Pro terminale bağlanması.

### Sprint 2 — Dinamik 3D Küre Auto-Director & Sağ Chart Senkronizasyonu
1. **`src/lib/geo/geoFinancialBridge.ts`** (Yeni): OSINT, Boğazlar, Maden/Emtia, Merkez Bankaları ve `/api/cyber-threats` akışlarını `GeoFinancialSignal[]` formatında (`historicalCorrelation`) birleştiren modül + Vitest testleri.
2. **`src/stores/useIDEStore.ts`**: `globeAssetFilter`, `globeAutopilotPaused`, `activeGeoEvent`, `autoDirectorHoldSeconds` ve `commandIntelligenceLayer` alanlarının eklenmesi.
3. **`src/components/geopolitics/NurEarth3DGlobe.tsx` & `GoogleEarth3DMapLibre.tsx`**: 5sn idle Auto-Director kamera uçuşu, `riskScore >= 80` on-demand MapLibre uydu zoom'u (Three.js duraklatmalı WebGL koruması) ve üst `AssetCategory` filtresi.
4. **`src/components/geopolitics/GeopoliticsPanel.tsx` & `src/app/terminal/free/page.tsx`**: Free + Pro kullanıcıların tamamına açık üst Asset Şeridi + sağ tarafta canlı `<NurChart />` + Event Shock Marker + 1-tık enstrüman matrisi.

### Sprint 3 — Yeraltı Emtia Rezerv Küresi & Egemen OSINT Paketi
1. **`src/lib/geo/deepEarthExplorationEngine.ts` & `mineralResources.ts`**: `CommodityReserveDeposit` (Bouguer mGal, ASTER/Sentinel-2 SWIR, InSAR şev hızı, JORC/PRMS, sondaj karot vektörleri) ile genişletilmesi ve `NurEarth3DGlobe.tsx` satır 59–60 stub'larının gerçek veri motorlarına bağlanması.
2. **`src/types/sovereignIntelligence.ts` & `src/lib/geo/sovereignEnterpriseSuite.ts`**: `SovereignAirTrack`, `OrbitalReconAsset` ve `InstitutionalRiskPulse` (Merkez Bankası CDS/rezerv stres testi) sentezleyicisi.

### Sprint 4 — Finansal Siber Savunma (NUR-FCDS) & Prop Challenge Motoru
1. **`src/lib/security/`** altına `swift-fix-ids.ts`, `dora-compliance-engine.ts`, `ai-copilot-firewall.ts`, `bgp-rpki-monitor.ts`, `wallet-drainer-shield.ts` modüllerinin ve testlerinin eklenmesi.
2. **`src/components/geopolitics/CyberThreatRadarPanel.tsx` & `/api/cyber-threats`**: Dikey savunma sekmeleri (`BANK_SWIFT | HEDGE_AI | DORA_REPORT | CONCIERGE`) ve interaktif DORA 2025 4s/72s JSON/XBRL ihbar jeneratörü.
3. **`src/lib/prop/challenge-engine.ts` & `src/lib/prop/mirror-marketplace.ts`**: Mevcut `PAPER_SIMULATOR`, `SmartOrderRouter` ve `validatePreTradeRisk` ile $179–$1,089 değerlendirme challenge'ları + HWM yazılım telifi hesaplayıcısı.

### Sprint 5 — Viral Medya Çift-Döngü, Multi-Chain Ödeme & `$NUR` Sözleşme Ayrımı
1. **`scripts/quark19-media/daily_shorts.py` & `/tv`**: `--mode morning | closing`, SHA-256 scorecard manifesti + `/terminal/free?symbol=...&event=...` derin link üretimi.
2. **`src/app/api/billing/checkout/route.ts` & `src/lib/verification/onchain.ts`**: Stripe + Multi-Chain USDC/USDT (`Solana/Base/Arbitrum/Tron`) checkout oturumları.
3. **`contracts/`**: Fiat geri alımsız `NurToken.sol` + `NurStakingVault.sol` + `NurComputePoolEscrow.sol` temiz ayrımı ve `wallet-settlement` route'unun non-custodial DEX rehberine çevrilmesi.

---

## 4. CLAUDE'A SON CROSS-CHECK İÇİN 4 KRİTİK KARAR SORUSU

Claude tüm bu birleşik mimariyi incelerken şu 4 kilit tasarım kararını onaylamalı veya son düzeltmesini eklemelidir:
1. **Free Terminal (`free/page.tsx`) vs Pro Terminal (`pro/page.tsx`) 3D Küre Kapsamı:** Free kullanıcıda doğrudan `GeopoliticsPanel` (Yeni Asset Şeridi + Sağ `<NurChart />` + Auto-Director) varsayılan ekran yapılsın mı, yoksa daha sade bir `FreeGeoChartShell` mi kullanılsın? *(Heyet önerisi: Aynı birleşik bileşeni `tier="FREE"` / `tier="PRO"` prop'u ile tek kod tabanında yönetmek kod tekrarını sıfırlar.)*
2. **Düşük Donanım WebGL Koruması:** MapLibre uydu zoom'u açılırken Three.js WebGL context'ini durdurup gizlemek (`visibility: hidden` + paused `requestAnimationFrame`) Intel HD 620 kullanıcılarında yeterli midir, yoksa MapLibre'yi ayrı bir modal/picture-in-picture olarak mı açmalıyız?
3. **Prop Challenge & Mirror SaaS Gelir Önceliği:** İlk ödeme entegrasyonunda Stripe Pro (€49/ay) ile birlikte **Multi-Chain USDC/USDT** (`crypto_web3`) mi ilk hafta açılsın, yoksa önce yalnız Prop Challenge + Stripe mı devreye alınsın?
4. **DORA 2025 / FIX 4.4 Siber Savunma Konumlandırması:** Banka/Hedge Fon hedefi için `NUR-FCDS` ayrı bir landing alt rotasında (`/cyber-defense`) mı vitrine çıkarılsın, yoksa doğrudan `/terminal/pro` & `/` üzerinden mi konumlandırılsın?

---
*© 2026 NUR Finance — Holistic Unified Architecture Master v6.0 Spec Lock (`nurfinans.com` / `nurfinance.com`)*

