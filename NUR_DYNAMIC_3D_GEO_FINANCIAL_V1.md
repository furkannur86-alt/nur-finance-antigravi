# NUR FINANCE — DYNAMIC 3D GEO-FINANCIAL GLOBE & REAL-TIME CHART SYNC SPEC (v1.0)

**Hazırlayan:** Antigravity (NUR Finance Engineering) — Kullanıcı + Claude Ortak Mimari Tasarımı İçin Son `.md` Önerisi
**Tarih:** 11 Kasım 2026 | **Hedef Faz:** Free & Pro Terminal (`NUR Earth 3D`)
**Bağımlılık:** `NUR_CHART_PROFESSIONALIZATION_V1.md` (`lightweight-charts` v4.x + Gerçek OHLCV)

---

## BÖLÜM 0 — YÖNETİCİ ÖZETİ: NEDEN BU MODÜL?

Mevcut NUR Earth 3D altyapısı (`NurEarth3DGlobe.tsx`, `GoogleEarth3DMapLibre.tsx`, `GeopoliticsPanel.tsx`, `CyberThreatRadarPanel.tsx`) teknik olarak çok zengin veri katmanlarına sahiptir (Borsalar, Boğazlar/Denizaltı Kabloları, Siber Saldırı Yayları, OSINT, Emtia Rezervleri).
Ancak şu an **Free kullanıcılar dahil son kullanıcı deneyimi** iki kritik eksiklik yüzünden kopuktur:

1. **Pasif Küre → Aktif "Otonom Reji" Eksikliği:** Kullanıcı fareye dokunmadığında küre olaylara otonom olarak odaklanıp uydu zoom'u yapmıyor ve olayın **borsa/emtia/kur/kripto üzerindeki nedensellik zincirini** canlı göstermiyor.
2. **Kategori-Bazlı Çift Yönlü Senkronizasyon Yokluğu:** Kullanıcı yukarıdan _"Hisse / Emtia / Bitcoin-Kripto / Para-Döviz / Siber Saldırı"_ seçtiğinde küre ve sağdaki profesyonel fiyat grafiği (`NurChart`) birbirine senkronize şekilde tek bir istihbarat ekranı gibi akmıyor.

**Hedef Deneyim:** Kullanıcı terminali açtığında (Free katmanda bile sınırsız vitrin gücüyle) **Bloombergi kıskandıran otonom bir jeo-finansal radar**:

- Küre arka planda **dünya olaylarına (savaş, merkez bankası kararı, liman tıkanıklığı, BGP/ransomware siber saldırı)** sırayla odaklanır, kritik noktalarda MapLibre yüksek çözünürlüklü uydu görüntüsüne zoom yapar,
- Sağ paneldeki gerçek **Canvas2D `lightweight-charts` grafiği** otomatik olarak o olaydan etkilenen hisseye, emtiaya, coine veya pariteye geçer ve olay zamanını grafik üzerinde **etki işareti (marker)** olarak gösterir.

---

## BÖLÜM 1 — MEVCUT KOD TABANI İLE TAM ENTEGRASYON HARİTASI

| Bileşen / Dosya                                                                           | Mevcut Rol                                                                                                    | Yeni Eklenecek Dinamik Davranış                                                                                                                      |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/geopolitics/NurEarth3DGlobe.tsx`                                          | Three.js 3D Dünya + katmanlar (`GLOBAL_BOURSES`, `ACTIVE_CYBER_ATTACK_ARCS`, `GEOFINANCIAL_COMMODITY_SHOCKS`) | `AssetCategoryFilter`, `autopilotMode` (5s idle timer), `flyToTarget(lat, lon, zoom)` slerp kamera motoru, seçili olayı sağ panel & store'a bildirme |
| `src/components/geopolitics/GoogleEarth3DMapLibre.tsx`                                    | Uydu karo (tile) zoom görünümü                                                                                | Kritik risk (`riskScore >= 80`) veya "UYDU ZOOM" tetiklendiğinde otomatik picture-in-picture veya seamless fade geçişi                               |
| `src/components/geopolitics/GeopoliticsPanel.tsx`                                         | Sol/Sağ paneller + conflict summary                                                                           | Sol/orta 3D Küre + **Üst Asset Seçici Bar** + **Sağ Canlı Finansal Etki & Chart Sidebar** düzeni                                                     |
| `src/app/api/cyber-threats/route.ts` & `CyberThreatRadarPanel.tsx`                        | `BGP_HIJACK`, `CISA_0DAY_KEV`, `RANSOMWARE_8K_EARLY`, `FIN_DDOS`, `SUBMARINE_CABLE`                           | Tüm siber saldırı akışlarının `assetCategory` + `impactedTickers[]` + `direction` meta verisi ile 3D Küre Auto-Director kuyruğuna akması             |
| `src/lib/market/keyless-feeds.ts`                                                         | $0 key'siz Frankfurter, Binance, Yahoo v8, World Bank, ECB verileri                                           | Free kullanıcılar dahil sağ grafik ve fiyat şeridinin API key gerektirmeden anlık beslenmesi                                                         |
| `src/components/chart/NurChart.tsx` _(Planlanan — `NUR_CHART_PROFESSIONALIZATION_V1.md`)_ | `lightweight-charts` Canvas2D motoru                                                                          | 3D Küre üzerinde odaklanılan olayın etkilediği **1. enstrüman grafiğini anlık çizme + olay saatine marker ekleme**                                   |
| `src/stores/useIDEStore.ts`                                                               | Global `activeSymbol`, omni komutlar                                                                          | Yeni state alanları: `globeAssetFilter`, `globeAutopilotPaused`, `activeGeoEvent`, `autoDirectorHoldSeconds`                                         |

---

## BÖLÜM 2 — 5 ÇEKİRDEK ÖZELLİK MİMARİSİ

### 2.1. Üst Varlık Sınıfı Seçici Çubuğu (Asset-Class Command Ribbon)

Ekranın üst kısmında tek tıkla çalışan 6 akıllı filtre bulunur (Free + Pro kullanıcıların tamamına açık):

| Sekme                    | Kod           | Kürede Filtrelenen Olay & Lokasyonlar                                                                                                                          | Sağ Panelde Açılan Canlı Grafik Evreni                                                            |
| ------------------------ | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| **Tümü (Canlı Akış)**    | `ALL`         | Tüm kritik jeopolitik, makro, emtia ve siber şoklar (risk skoruna göre öncelikli)                                                                              | En yüksek anlık korelasyonlu varlık (`S&P 500`, `BTC`, `Altın`, `USD/TRY`)                        |
| **Hisse Senedi**         | `EQUITIES`    | Borsalar (`GLOBAL_BOURSES`), yarı iletken hatları (TSMC/Tayvan), savunma tesisleri, şirketlere yönelik **SEC 8-K öncesi Ransomware / 0-Day siber saldırıları** | `NVDA`, `TSM`, `AAPL`, `LMT`, `CRWD`, `PANW`, `THYAO.IS`, `XU100.IS`                              |
| **Emtia & Enerji**       | `COMMODITIES` | Hürmüz, Babülmendep, Süveyş, Malakka boğazları; boru hatları, madenler (`STRATEGIC_MINERAL_RESERVES`), liman grevleri                                          | `CL=F` (Brent/WTI Petrol), `GC=F` (Altın), `NG=F` (Doğalgaz), `HG=F` (Bakır), `SI=F` (Gümüş)      |
| **Bitcoin & Kripto**     | `CRYPTO`      | Küresel borsa/SWIFT kesintileri, BGP route hijack olayları, büyük madencilik bölgeleri, DeFi/kripto borsa siber saldırıları, düzenleyici merkezler             | `BTCUSDT`, `ETHUSDT`, `SOLUSDT` (Binance Public WS canlı)                                         |
| **Para, Kur & Döviz**    | `FX`          | Merkez bankaları (Fed Washington, ECB Frankfurt, TCMB Ankara, BoJ Tokyo, BoE Londra), faiz/enflasyon şokları, cari açık/turizm/ticaret koridorları             | `EUR/USD`, `USD/TRY`, `USD/JPY`, `GBP/USD`, `DXY`                                                 |
| **Siber & Altyapı Şoku** | `CYBER`       | Denizaltı fiber kesintileri, SWIFT/Banka L7 DDoS, BGP ASN ele geçirmeleri, CISA KEV 0-day sömürüleri                                                           | Siber güvenlik hisseleri (`CRWD`, `FTNT`), Bitcoin güvenli liman akışı, EUR/USD likidite spread'i |

> **Davranış Kuralı:** Kullanıcı örneğin **Emtia**'ya bastığı anda:
>
> 1. Küre diğer gereksiz katmanları soluklaştırır, yalnız petrol/altın/boğaz/liman/maden noktalarını parlatır,
> 2. İlk kritik emtia olayına yumuşak kamera uçuşu (`flyTo`) yapar,
> 3. Sağ taraftaki chart otomatik `GC=F` veya `CL=F` açar ve altında o olayın fiyat mekanizmasını gösterir.

---

### 2.2. Otonom Reji Modu ("Auto-Director Autopilot") + Akıllı Uydu Zoom

Kullanıcı hiçbir şeye dokunmazsa (`mouse/touch idle >= 5 sn`) sistem **Otonom Reji Modu**nu başlatır:

1. **Öncelik Kuyruğu (Impact Priority Queue):**
   Aktif `AssetCategoryFilter` içindeki olaylar şu formülle sıralanır:
   $$\text{PriorityScore} = 0.45 \cdot \text{riskScore} + 0.30 \cdot \text{estimatedVolatilityShock} + 0.25 \cdot \text{recencyWeight}$$
2. **Sinematik Kamera Döngüsü (12–16 sn / Durak):**
   - **T+0s → T+2.5s (Yörünge Uçuşu):** Three.js 3D Küre slerp interpolasyonu ile hedef koordinata (`lat, lon`) döner ve alçak yörüngeye yaklaşır.
   - **T+2.5s → T+7.5s (Uydu Görüntüsü & Hedef Kilidi):** Eğer `riskScore >= 80` (veya boğaz/liman/borsa merkezi/veri merkezi saldırısı ise), uydu görüntü katmanı (`GoogleEarth3DMapLibre`) otomatik senkronize yakınlaştırma (`zoom: 12–15`, pitch `45°`) penceresi açarak gerçek uydu coğrafyasını gösterir; üzerinde canlı telemetri etiketi belirir.
   - **T+7.5s → T+14s (Finansal Yansıma Analizi):** Sağ panelde **etki zinciri + canlı grafik** highlight olur; olaydan en çok etkilenen 2–3 enstrüman arası tek tıkla geçiş butonları yanar.
3. **Anında Kullanıcı Kontrolü (Zero-Friction Override):**
   Kullanıcı küreyi sürüklediği, zoom yaptığı veya herhangi bir olaya/varlığa tıkladığı milisaniyede Auto-Director **duraklar** (`AUTOPILOT: PAUSED`), kontrol tamamen kullanıcıya geçer. 20 saniye hareketsizlikte veya kullanıcı `"▶ Otonom Turu Başlat"` butonuna bastığında kaldığı sıradan devam eder.

---

### 2.3. Olay → Finansal Nedensellik Motoru (Causal Transmission Graph)

Her coğrafi veya siber haber kartı **yalnızca haber başlığı göstermez**; mutlaka aşağıdaki yapılandırılmış finansal nesneye (`GeoFinancialSignal`) dönüştürülür:

```typescript
export type AssetCategory =
  | "ALL"
  | "EQUITIES"
  | "COMMODITIES"
  | "CRYPTO"
  | "FX"
  | "CYBER";

export interface GeoFinancialSignal {
  id: string;
  title: string;
  category: Exclude<AssetCategory, "ALL">;
  eventType:
    | "CONFLICT"
    | "CHOKEPOINT"
    | "CENTRAL_BANK"
    | "CYBER_ATTACK"
    | "MINERAL_SUPPLY"
    | "EXCHANGE_OUTAGE";
  locationName: string;
  countryCode: string;
  lat: number;
  lon: number;
  satelliteZoomRecommended: boolean;
  satelliteDefaultZoom?: number; // e.g. 13.5
  riskScore: number; // 0-100
  timestampUtc: string;
  transmissionChannel: string; // Örn: "Hürmüz tanker sigorta primi artışı → Günlük 18M varil arz sıkışması"
  primaryAsset: {
    symbol: string; // Sağdaki NurChart bu sembolü açar (ör. "CL=F", "CRWD", "BTCUSDT", "USDTRY=X")
    displayName: string;
    historicalCorrelation: "TYPICALLY_UP" | "TYPICALLY_DOWN" | "VOLATILE"; // §32 KWG uyumu
    intradayMoveHintPct?: number;
  };
  secondaryAssets: Array<{
    symbol: string;
    displayName: string;
    historicalCorrelation: "TYPICALLY_UP" | "TYPICALLY_DOWN" | "VOLATILE";
    rationale: string;
  }>;
}
```
> *Not:* Tüm uzman alt katmanlar bu çekirdeğe bağlanır — **Yeraltı & Uydu Emtia Rezervleri** ([`NUR_SUBSURFACE_COMMODITIES_V1.md`](./NUR_SUBSURFACE_COMMODITIES_V1.md)), **Egemen Hava/Yörünge SAR OSINT** ([`NUR_SOVEREIGN_OSINT_SUITE_V1.md`](./NUR_SOVEREIGN_OSINT_SUITE_V1.md)) ve **Finansal Siber Savunma** ([`NUR_FINANCIAL_CYBER_DEFENSE_V1.md`](./NUR_FINANCIAL_CYBER_DEFENSE_V1.md)) doğrudan bu küre akışını besler.

**Siber / Hacker Saldırısı Örnek Akışı (`/api/cyber-threats` → Küre + Sağ Chart):**

- **Olay:** Avrupa Takas / SWIFT DDoS + BGP Rota Anomalisi (Frankfurt / Londra hattı, `riskScore: 86`)
- **Küre Aksiyonu:** Frankfurt ↔ Londra kırmızı siber yay animasyonu + veri merkezi uydu görünümü zoom'u
- **Nedensellik Zinciri:** _Bankalararası mesajlaşma gecikmesi + kurumsal savunma bütçesi beklentisi_
- **Sağ Chart Otomatik Açılış:**
  - Birincil Grafik: **`CRWD` (CrowdStrike)** veya **`PANW`** (`UP` beklentisi — siber savunma talebi) + Grafik üzerinde `"⚡ BGP/SWIFT Anomalisi Tespit Edildi"` dikey marker'ı
  - Tek-tık alternatifler: **`EURUSD=X`** (likidite sıkışması), **`BTCUSDT`** (alternatif takas akışı)

---

### 2.4. Sağ Taraf Canlı Finansal Etki & Chart Sidebar'ı

3D Küre modunun sağ tarafında (`~360px–420px` masaüstü sabit panel, mobilde alt çekmece) **her iki kullanıcı tipi (Free & Pro) için** şu 4 blok yer alır:

1. **Aktif Olay & Uydu Brifing Kartı:** Olayın adı, risk skoru (`0–100`), kaynak rozeti (`ACLED / OSINT / CISA KEV / BGP / TCMB`) ve **2 cümlelik net "Borsayı Nasıl Etkiler?" açıklaması**.
2. **Canlı `NurChart` Gömülü Paneli (`lightweight-charts` Canvas2D):**
   - `NUR_CHART_PROFESSIONALIZATION_V1.md` kapsamında yapılacak Canvas2D candlestick/area motorunu doğrudan kullanır,
   - Free kullanıcı için **key'siz $0 kaynaklardan** (`Yahoo Chart v8`, `Binance Public WS`, `Frankfurter`) anlık yüklenir,
   - Olayın saatine grafikte canlı **Event Shock Marker** koyar,
   - Timeframe seçici (`15m`, `1H`, `4H`, `1D`) ve teknik gösterge ön-izlemesi (`EMA 20`, `RSI`, `Mathematica VIX Guard` bandı) içerir.
3. **Etkilenen Enstrüman Matrisi (1-Tık Grafik Değiştirici):** Birincil + 3 ikincil varlık; tıklanan sembol anında sağ grafiği değiştirir ve kürede ilgili borsaya/merkeze ince ışık yayı çizer.
4. **Hızlı Aksiyon / Dönüşüm Köprüsü:** Free kullanıcı grafiği & jeopolitik bağlantıyı tam canlı görür; `"Pro Terminalde Tam Analiz / Paper Trade Aç →"` butonu Pro/Alpaca dönüşüm hunisini tetikler (non-custodial, §32 KWG uyumlu).

---

### 2.5. Free vs. Pro Katman Sınırları ($0 Müşteri Kazanım Motoru)

| Özellik                                                           | Free Kullanıcı ($0)                               | Pro Kullanıcı                                         |
| ----------------------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------------- |
| 3D Küre + Asset Seçici (`Hisse / Emtia / Kripto / Döviz / Siber`) | ✅ Tam erişim                                     | ✅ Tam erişim                                         |
| Otonom Reji (Auto-Director) + MapLibre Uydu Zoom                  | ✅ Tam erişim                                     | ✅ Tam erişim + özel rota kaydetme                    |
| Sağ Taraf Canlı `NurChart` + Event Shock Marker                   | ✅ 15dk/1H/1D OHLCV (keyless + gecikmesiz kripto) | ✅ Tick-by-tick Finnhub WS + 25+ gösterge + VIX Guard |
| Hacker / BGP / Ransomware Siber-Piyasa Korelasyonu                | ✅ Canlı olay & birincil hisse etkisi             | ✅ Erken SEC 8-K uyarı alarmı + çoklu korelasyon      |
| İndirme / Webhook / Otomatik Alarm                                | ❌ (Upgrade CTA)                                  | ✅ Telegram/Email alarm + Quant sinyal export         |

---

## BÖLÜM 3 — UYGULAMA YOL HARİTASI (CHART V1 İLE PARALEL 2–3 HAFTA)

- **Adım 1 (Gün 1–3) — Veri & Siber-Finans Köprüsü:** `src/lib/geo/geoFinancialBridge.ts` modülü ile mevcut `LIVE_OSINT_DATABASE`, `STRATEGIC_CHOKEPOINTS`, `GEOFINANCIAL_COMMODITY_SHOCKS` ve `/api/cyber-threats` akışlarını tek `GeoFinancialSignal[]` tipinde birleştir + category filtreleme & öncelik skorlayıcı unit testlerini yaz.
- **Adım 2 (Gün 4–7) — 3D Küre Otonom Reji & Uydu Zoom:** `NurEarth3DGlobe.tsx` içine `autopilotMode` (5s idle timer, smooth slerp `flyTo`) ve kritik olaylarda `GoogleEarth3DMapLibre.tsx` senkronize uydu zoom penceresi ekle.
- **Adım 3 (Gün 8–12) — Üst Asset Seçici & Sağ Canlı `NurChart` Sidebar:** `GeopoliticsPanel.tsx` / `/terminal/free` ve `/terminal/pro` içindeki NUR Earth 3D görünümünü yeni layout'a taşı; sağ panele Claude'un `NUR_CHART_PROFESSIONALIZATION_V1.md` spec'indeki `NurChart.tsx` Canvas2D bileşenini bağla.
- **Adım 4 (Gün 13–15) — Doğrulama & Canlı Yayın:** `vitest` testleri, `tsc --noEmit`, Free/Pro viewport responsive kontrolleri ve `nurfinance.com` canlı yayını.

---

## BÖLÜM 4 — `NUR_FINANCE_MASTER.md` GÜNCELLEME ÖNERİSİ (TEK SAYFALIK EK)

Claude ile `.md` dosyaları birleştirilirken `NUR_FINANCE_MASTER.md` içerisine yalnızca şu iki net madde eklenmelidir:

1. **`NUR_CHART_PROFESSIONALIZATION_V1.md` (Bölüm 4.7):** `ChartsPanel.tsx` SVG placeholder → `lightweight-charts` v4 Canvas2D + 25+ hesaplanmış gösterge + gerçek OHLCV (`[~] %15 -> %100` hedefi).
2. **`NUR_DYNAMIC_3D_GEO_FINANCIAL_V1.md` (Bölüm 4.8):** `NurEarth3DGlobe` için üst Asset Seçici + 5sn hareketsizlikte çalışan **Auto-Director Uydu Zoom Rejisi** + Siber/Jeopolitik olayları doğrudan sağ taraftaki `NurChart` grafiğine bağlayan **Free-first Jeo-Finansal İstihbarat Motoru**.
