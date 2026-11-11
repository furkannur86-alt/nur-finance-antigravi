# NUR GEO-FINANCIAL INTELLIGENCE — 3D SUBSURFACE & SATELLITE COMMODITY RESERVES GLOBE (v1.0)

**Yazar Heyet:** PhD Applied Geophysics, Economic Geology, Petroleum Reservoir Engineering & Commodity Quant Panel  
**Tarih:** 11 Kasım 2026 | **Hedef Faz:** Tier 2/3 Emtia Tüccarları + Tier 4/5 Maden/Petrol Süpermajörleri & Egemen Bakanlıklar  
**Bağımlı Kod Modülleri:** `src/lib/geo/mineralResources.ts`, `src/lib/geo/deepEarthExplorationEngine.ts`, `src/components/geopolitics/NurEarth3DGlobe.tsx`, `src/components/geopolitics/GoogleEarth3DMapLibre.tsx`, `src/components/chart/NurChart.tsx`

---

## BÖLÜM 0 — YÖNETİCİ ÖZETİ & JEOLOJİ-FİNANS KÖPRÜSÜ

Emtia piyasaları (`HG=F`, `CL=F`, `BZ=F`, `GC=F`, `LIT`, `CCJ`, `MP`, `BHP`, `RIO`, `FCX`, `ALB`, `PBR`, `XOM`) yalnızca vadeli emir defteriyle değil, yerkabuğunun ilk **6.000 metresindeki jeolojik gerçeklikle** fiyatlanır. Bu şartname; mevcut `STRATEGIC_MINERAL_RESERVES` (`mineralResources.ts`) ve şu an `NurEarth3DGlobe.tsx` satır 59'da stub edilmiş olan `SOVEREIGN_EXPLORATION_DEPOSITS` (`deepEarthExplorationEngine.ts`) veri yapılarını kurumsal bir **3D Yeraltı & Uydu Emtia Rezerv Küresi**ne dönüştürür.

---

## BÖLÜM 1 — JEOFİZİK, ÇOKLU SPEKTRAL UYDU & SONDAJ TELEMETRİ KATMANLARI

1. **Gravite Anomalisi (Bouguer $\Delta g_B$ in mGal & Full Tensor Gradiometry - FTG):**
   - Pozitif anomaliler ($> +4.0\ \text{mGal}$): Masif IOCG bakır-altın breşleri (Olympic Dam $+17\ \text{mGal}$), karbonatit NTE kütleleri (Bayan Obo) ve mafik sülfit intrüzyonları.
   - Negatif anomaliler ($< -6.0\ \text{mGal}$): Spodümen pegmatit intrüzyonları ve Santos Baseni pre-salt halit tuz örtüleri ($-18.5\ \text{mGal}$).
2. **Aeromanyetik RTP (Reduced to Pole, nT) & Analitik Sinyal ($\text{AS}$):**
   - Porfiri sokulum sınırları (Escondida Domeyko Fayı), manyetit/potasik alterasyon zonları ve BIF demir şapkaları.
3. **Çoklu Spektral & Hiperspektal Uydu Alterasyonu (Sentinel-2 & ASTER):**
   - *Lityum Pegmatit İndeksi:* $\text{ASTER (Band 5 + Band 7) / Band 6}$ ($2.20\ \mu\text{m}$ spodümen/lepidolit soğurması).
   - *Porfiri Bakır Phyllic/Serisit Zonlaması:* Sentinel-2 $(\text{B11} \times \text{B12}) / \text{B8A}$.
   - *Tuzla / Salar Evaporit Brine NDSI:* $(\text{B11} - \text{B12}) / (\text{B11} + \text{B12})$ (Atacama, Uyuni).
4. **Sentinel-1 InSAR Açık Ocak Şev Stabilitesi & Atık Barajı İzleme ($mm/\text{yıl}$):**
   - Escondida, Grasberg vb. dev açık ocaklarda $d > 15\ mm/\text{ay}$ şev hareketi veya atık baraj gerinim artışı yakalandığında anında arz kesintisi alarmı & emtia oynaklık sinyali üretilir.
5. **3D Subsurface Sondaj Karotları & Rezerv Standartları:**
   - **0m – -6.000m TVDSS Düşey Kesit:** Azimut, dip açısı, kesme tenörü (cutoff), karot tenör kesişimi (`240m @ 1.28% Cu`), rezervuar porozite/geçirgenlik (mD) ve akışkan kontakları (`GOC` / `OWC`).
   - **Resmi Sınıflandırma:** Madencilikte **CRIRSCO / JORC 2012 / NI 43-101 / SEC S-K 1300** (*Measured / Indicated / Inferred* + *Proven / Probable*); petrol/gazda **SPE-PRMS** (*1P / 2P / 3P* + *API gravity* + *GOR*).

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

