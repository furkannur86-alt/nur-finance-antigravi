# NUR SOVEREIGN & ENTERPRISE 3D INTELLIGENCE SUITE ($25,000–$100,000/YR SPEC v1.0)

**Yazar Heyet:** PhD Sovereign Intelligence, Aerospace OSINT, Maritime AIS, Satellite SAR & Institutional Macro Panel  
**Tarih:** 11 Kasım 2026 | **Hedef Müşteri:** Merkez Bankaları, Bankalar, Savunma/Lojistik Kurumları, Politika/Makro Araştırma Masaları & Egemen Varlık Fonları  
**Temel Mevcut Modüller:** `src/components/geopolitics/NurEarth3DGlobe.tsx`, `src/components/geopolitics/GoogleEarth3DMapLibre.tsx`, `src/lib/geo/orbitalIntelligenceFeeds.ts`, `src/lib/geo/institutionalIntelligenceEngine.ts`, `src/lib/geo/maritime-ais.ts`, `src/lib/geo/issTracker.ts`

---

## BÖLÜM 0 — KONUMLANDIRMA & YASAL ÇERÇEVE

Bu paket, NUR Finance'in kurumsal istihbarat katmanıdır (**Tier I: $25,000 / yıl** ilk lansman). Tüm hava, deniz, makro ve politika verileri **%100 yasal, doğrulanabilir kamuya açık/partner OSINT (OpenSky/ADS-B, GDELT ücretsiz olay akışı, ITU/MarineTraffic AIS, merkez bankası/seçim modelleri)** ile çalışır ve askeri gizli ağlardan tamamen bağımsızdır. Yörünge/SAR (`Tier II`) +6. ayda; Air-Gapped On-Premise VPC (`Tier III: $100,000 / yıl`) ise kurumsal gelir ve ortaklık sonrasında devreye alınır.

---

## BÖLÜM 1 — 4 DİSİPLİN ÜZERİNDE ÇOK-KATMANLI 3D İSTİHBARAT MİMARİSİ

1. **Hava & Lojistik OSINT (`SovereignAirTrack`):**
   - OpenSky / ADS-B Exchange (1090 MHz Extended Squitter) üzerinden 24-bit ICAO adres eşleştirmesi (`LIVE_MILITARY_FLIGHT_TRACKS` — örn. USAF RQ-4B `AE5420`, HvKK E-7T Peace Eagle `4B8211`, USAF RC-135V `AE01D5`, USN P-8A `AE6891`).
   - Çıkış parametreleri: Uçuş seviyesi (`FL`), hız (knots), rota, acil squawk kodları (`7700/7600/7500/7400`), ADIZ yaklaşım mesafesi (km) ve GNSS/GPS karıştırma endeksi (`0–100`).
2. **Yörünge Keşif & Uydu SAR/Termal (`OrbitalReconAsset`):**
   - CelesTrak SGP4 iki satırlı yörünge elemanları (TLE) ile Sentinel-1A (`5.405 GHz` SAR), ICEYE (`X-Band`), WorldView/GÖKTÜRK-2 ve Suomi-NPP VIIRS (`3.74 µm` FIRMS termal) kapsama ayak izleri (`ORBITAL_SATELLITE_FLEET` + `issTracker.ts` küresel yayılımı).
   - Kullanım: AIS sinyalini kapatan "dark-ship" büyük tankerlerin gece/bulut altında RCS tespiti + rafineri/trafo termal anormallikleri.
3. **Denizcilik Boğazları & Sigorta Şokları (`STRATEGIC_CHOKEPOINTS`):**
   - 6 kritik boğaz (Hürmüz 21 Mbpd, Babülmendep, Türk Boğazları, Malakka 16 Mbpd, Süveyş, Tayvan): Tanker yoğunluğu, bekleme süreleri ve Lloyd's JWC savaş riski sigorta primi (`insuranceWarRiskPremiumPct`).
4. **Egemen Devlet 7-Sütunlu Risk Dosyası & Politika/Merkez Bankası Stres Testi (`InstitutionalRiskPulse`):**
   - `NurEarth3DGlobe.tsx` satır 60'da stub edilmiş olan `const SOVEREIGN_INSTITUTIONAL_DOSSIERS: any[] = [];` yerine doğrudan `institutionalIntelligenceEngine.ts` (`SOVEREIGN_INSTITUTIONAL_DOSSIERS`, `simulateElectoralTrajectory`, `calculateCentralBankStressTest`) bağlanır.
   - 7 Sütun: Demografi, Seçim/Politika Öngörülebilirliği (Monte Carlo), Biyogüvenlik, Merkez Bankası Rezerv & CDS Dayanıklılığı ($\Delta \text{CDS}_{5Y}$), Kritik Tedarik Zinciri, Savunma Lojistiği ve Siber Dayanıklılık.

---

## BÖLÜM 2 — KURUMSAL PAKETLEME & DAĞITIM MODELLERİ

| Katman | Yıllık Lisans | Aşama & Kapsam |
|---|---|---|
| **Tier I: Defense Supply & Logistics (İLK LANSMAN)** | **$25,000 / yıl** | **Sprint 5 MVP:** ADS-B hava koridorları, AIS boğaz yoğunluğu, liman sıkışıklığı, GDELT ($0) çatışma akışı, 7-Sütun Sovereign & CDS stres testi, MapLibre 3D |
| **Tier II: Orbital & Macro Pro (+6 Ay)** | **$50,000 / yıl** | **Gelir Sonrası (+6 Ay):** Tier I + MarineTraffic ticari AIS API, CelesTrak SGP4 yörünge + VIIRS FIRMS termal batch uydu akışı, çoklu varlık hedge beta |
| **Tier III: Sovereign Flagship (Gelir Sonrası / 1+ Yıl)** | **$100,000 / yıl** | **Gelecek Faz (En Az 1 Yıl Sonra):** Sentinel-1 SAR dark-ship işleme, kurumsal donanım + Zero-Outbound lokal PostGIS/SQLite air-gapped VPC |

---

## BÖLÜM 3 — KOD TABANI BAĞLANTI PLANI (`NurEarth3DGlobe.tsx`)

1. `src/types/sovereignIntelligence.ts` altında `SovereignAirTrack`, `OrbitalReconAsset` ve `InstitutionalRiskPulse` tipleri tanımlanır.
2. `NurEarth3DGlobe.tsx` satır 59–60'taki boş diziler silinip gerçek `SOVEREIGN_EXPLORATION_DEPOSITS` ve `SOVEREIGN_INSTITUTIONAL_DOSSIERS` importları aktif edilir; `CommandIntelligenceLayer` (`"PHYSICAL_DEFENSE" | "FINANCIAL_MATRIX" | "CYBER_WARFARE" | "SOVEREIGN_INSTITUTIONAL"`) seçicisi UI başlığına bağlanır.
3. Three.js `movingPlanesGroup`, `satellitesGroup` ve `maritimeGroup` grupları `airTrackToGeoEntity`, `orbitalAssetToGeoEntity` ve `riskPulseToGeoEntity` adaptörleriyle canlı beslenir; herhangi bir varlığa tıklandığında `focusedCoordinates` üzerinden `GoogleEarth3DMapLibre` 60 FPS uydu arazi zoom'una (`zoom: 14.5, pitch: 65°`) geçiş yapar.

