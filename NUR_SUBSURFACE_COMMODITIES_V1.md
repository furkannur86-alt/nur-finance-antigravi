# NUR GEO-FINANCIAL INTELLIGENCE — 3D SUBSURFACE & SATELLITE COMMODITY RESERVES GLOBE (v1.0)

**Yazar Heyet:** PhD Applied Geophysics, Economic Geology, Petroleum Reservoir Engineering & Commodity Quant Panel  
**Tarih:** 11 Kasım 2026 | **Hedef Faz:** Tier 2/3 Emtia Tüccarları + Tier 4/5 Maden/Petrol Süpermajörleri & Egemen Bakanlıklar  
**Bağımlı Kod Modülleri:** `src/lib/geo/mineralResources.ts`, `src/lib/geo/deepEarthExplorationEngine.ts`, `src/components/geopolitics/NurEarth3DGlobe.tsx`, `src/components/geopolitics/GoogleEarth3DMapLibre.tsx`, `src/components/chart/NurChart.tsx`

---

## BÖLÜM 0 — YÖNETİCİ ÖZETİ & JEOLOJİ-FİNANS KÖPRÜSÜ

Emtia piyasaları (`HG=F`, `CL=F`, `BZ=F`, `GC=F`, `LIT`, `CCJ`, `MP`, `BHP`, `RIO`, `FCX`, `ALB`, `PBR`, `XOM`) yalnızca vadeli emir defteriyle değil, yerkabuğunun ilk **6.000 metresindeki jeolojik gerçeklikle** fiyatlanır. Bu şartname; mevcut `STRATEGIC_MINERAL_RESERVES` (`mineralResources.ts`) ve şu an `NurEarth3DGlobe.tsx` satır 59'da stub edilmiş olan `SOVEREIGN_EXPLORATION_DEPOSITS` (`deepEarthExplorationEngine.ts`) veri yapılarını kurumsal bir **3D Yeraltı & Uydu Emtia Rezerv Küresi**ne dönüştürür.

---

## BÖLÜM 1 — LITE GERÇEKÇİ MİMARİ (TARAYICI BÜTÇESİNE UYGUN JEOFİZİK & UYDU)

> [!IMPORTANT]
> **Donanım & Teknik Kısıt Düzeltmesi (Nihai Sentez Kurulu):** Sentinel-2 çoklu-bant ham uydu görüntüleri ve InSAR interferogramları **asla istemci/Next.js tarayıcısında işlenmez**. Tüm ağır jeofizik/uydu raster işlemleri **`quark19` Windows iş istasyonunda haftalık/gecelik batch** olarak üretilip statik PNG overlay + hafif **GeoJSON pin** olarak sunulur.

1. **Gravite Anomalisi (Statik USGS GeoJSON Katmanı):** Bouguer $\Delta g_B$ değerleri (ör. Olympic Dam $+17\ \text{mGal}$, Santos pre-salt $-18.5\ \text{mGal}$) önceden işlenmiş statik GeoJSON poligon/pin özniteliği olarak yüklenir; tarayıcıda canlı hesaplama yapılmaz.
2. **Çoklu Spektral Uydu Alterasyonu (Batch PNG Overlay):** `quark19` node'unda haftalık üretilen önceden işlenmiş Sentinel-2 SWIR / ASTER alterasyon ısı haritası (`.png` + bounding box), MapLibre uydu zoom'unda hafif overlay katmanı olarak bindirilir.
3. **InSAR Şev Stabilitesi & Uyarı Özeti (Önceden İşlenmiş Metrik):** Canlı faz interferogramı yerine USGS/ESA tabanlı periyodik deformasyon özeti ($mm/\text{yıl}$ özniteliği) ve risk bayrağı gösterilir.
4. **Sondaj Karotları & Rezerv Standartları (Hafif Metin/Tablo Kartı — 3D WebGL Karot Yok):**
   - WebGL bütçesini (`Intel HD 620`) korumak için 3D yeraltı silindir render yerine net yapısal **karot bilgi kartı** (`Derinlik: 0–600m`, `Tenör: 1.28% Cu`, `JORC 2012 / NI 43-101 / SEC S-K 1300 / SPE-PRMS 1P-2P-3P`) gösterilir.
5. **USGS MRDS Maden Lokasyonları + EIA & IEA Grafikleri (`$0` MVP):** Kürede **USGS MRDS GeoJSON pinleri** + sağ panelde **EIA petrol üretim trendi (`NurChart`)** ve **IEA kritik mineral arz/talep tablosu** doğrudan Sprint 5'te canlı açılır.

---

## BÖLÜM 2 — ÜCRETSİZ KURUMSAL JEOLOJİK VERİ BESLEMELERİ ($0 KAMU API)

| Kaynak | Veri Katmanı | Format | Terminal Rolü |
|---|---|---|---|
| **USGS (MCS & MRDS)** | Küresel maden sahaları & rezerv payları | REST JSON / GeoJSON | Ülke/havza bazlı maden konsantrasyonu & üretim payı |
| **ESA Copernicus Hub** | Sentinel-2 MSI (10m) + Sentinel-1 InSAR | STAC / OData API | Maden alterasyon haritası & şev/baraj deformasyon vektörü |
| **NASA Earthdata (ASTER / SRTM)** | SWIR/TIR alterasyon & 30m DEM arazi | COG / HDF | Açık ocak 3D derinlik rölyefi & mineral parmak izi |
| **EIA Petroleum Open API v2** | Petrol rezervleri & kuyu verimliliği (DPR) | JSON API v2 | Permian / Bakken DUC envanteri & `CL=F` arz korelasyonu |
| **IEA Critical Minerals & BGS/ISA** | Lityum, Kobalt, Bakır, NTE & CCZ deniz tabanı | JSON / GeoJSON | 2030–2050 arz açığı katsayısı & denizaltı nodül sahaları |

---

## BÖLÜM 3 — KANONİK TYPESCRIPT VERİ MODELİ (`CommodityReserveDeposit`)

`src/lib/geo/mineralResources.ts` ve `src/lib/geo/deepEarthExplorationEngine.ts` üzerine inşa edilecek genişletme:
- `regulatoryClassification`: `JORC_2012 | NI_43_101 | SEC_SK_1300 | SPE_PRMS` + `measuredMt / provenMt` veya `proved1P_Mmboe / probable2P_Mmboe`.
- `subsurfaceProfile`: `PORPHYRY | LCT_PEGMATITE | PRE_SALT_CARBONATE | UNCONVENTIONAL_SHALE`, `depthRangeMeters`, `structuralFaultControls`, `groundwaterHydrologyRisk`.
- `spectralSignature`: `sensorSatellite`, `dominantAlterationZone`, `bandMathFormula`, `inSarPitDisplacementRateMmPerYear`, `pitSlopeStabilityRisk`.
- `representativeDrillHoles[]`: `holeId`, `totalDepthMeters`, `azimuthDegrees`, `dipDegrees`, `primaryAssayGrade`, `lithologyIntercepted`.
- `financialMapping`: `primaryFuturesTicker` (`HG=F`, `CL=F`, `BZ=F`, `GC=F`, `LIT`, `CCJ`), `primaryMiningEquities` (`BHP`, `RIO`, `FCX`, `ALB`, `SQM`, `PBR`, `XOM` + `equityBetaToCommodity`), `geopoliticalChokepointDependency`.

---

## BÖLÜM 4 — 3D KÜRE + UYDU ZOOM + SAĞ CHART ENTEGRASYON AKIŞI

1. Üst Varlık Şeridinde **`COMMODITIES`** seçildiğinde küre renk kodlu maden/havza katmanını açar (Bakır `#F59E0B`, Lityum `#06B6D4`, Uranyum `#10B981`, Altın `#EAB308`, Petrol `#3B82F6`, NTE `#8B5CF6`).
2. Auto-Director (`T+2.5s`) seçili ocak/havzaya (Escondida, Salar de Atacama, Santos Búzios, Beylikova) **MapLibre uydu zoom'u (`zoom: 14.5, pitch: 45°`)** açar ve yarı saydam Bouguer gravite / ASTER alterasyon katmanını gösterir.
3. Sağ taraftaki **`NurChart`** (Canvas2D) anında ilgili emtia kontratını (`HG=F`, `LIT`, `BZ=F`, `GC=F`) ve üretici süpermajör korelasyon butonlarını yükler; InSAR şev riski veya sondaj/ihracat kısıtı anını grafikte **Event Shock Marker** olarak işaretler (`historicalCorrelation: "TYPICALLY_UP" | "TYPICALLY_DOWN" | "VOLATILE"` — §32 KWG uyumlu).

