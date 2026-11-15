# NUR Finance — Bloomberg & Profesyonel Terminal Derin Analiz Raporu

> **Doküman Kodu:** `NUR-BLOOMBERG-DEEP-2026`  
> **Tarih:** 15 Kasım 2026  
> **Amaç:** Bloomberg, Reuters/Refinitiv, FactSet, Capital IQ, Koyfin, TradingView ve OpenBB terminallerinin tam özellik haritalarını çıkarmak, NUR Terminal ile gap analizi yapmak ve uygulanabilir genişletme önerileri sunmak.

---

## 1. Bloomberg Terminal Tam Özellik Haritası

Bloomberg Terminal yıllık ~$32.000/kullanıcı fiyatıyla finansal veri endüstrisinin referans noktasıdır. 325.000+ aktif kullanıcısı ile hem veri hem de ağ etkisi yaratır.

### 1.1 Piyasa Verileri & Fiyatlama

| Fonksiyon | Kod | Açıklama |
|---|---|---|
| Gerçek Zamanlı Fiyat | `ALLQ`, `QM` | Tüm varlık sınıflarında canlı fiyat akışı |
| Endeks Monitörü | `WEI` | World Equity Indices — küresel endeks tablosu |
| İntraday Market Map | `IMAP` | Sektör bazlı gerçek zamanlı ısı haritası |
| Grafik | `GP` | Teknik analiz + 100+ indikatör + karşılaştırma |
| Historik Veri | `HP`, `BDH` | 40+ yıllık günlük/intraday tarihsel veri |
| FX Matris | `FXC`, `FXIP` | Çapraz kur matrisi + forward/spot spread |
| Emtia | `GLCO`, `CPF` | Global commodity fiyatları + tahmin |
| Kripto | `VCCY` | Kripto varlık fiyatlama ve analiz |

**NUR'da Mevcut:** `charts` (lightweight-charts v4.2.2 + OHLCV), `global-markets` (canlı endeks tablosu), `economic-data` (makro göstergeler), `macro-risk` (sovereign yield takibi). Gerçek zamanlı veri için WebSocket altyapısı kodlanmış ama canlı veri kaynağı henüz bağlanmamış.

**NUR'da Eksik:** 40 yıllık tarihsel veri derinliği, FX forward matrisi, emtia vadeli fiyat eğrileri, kripto ayrı modülü.

### 1.2 Haber & Araştırma

| Fonksiyon | Kod | Açıklama |
|---|---|---|
| First Word | `FIRST` | Editöryal haber bültenleri ve öne çıkan haberler |
| Top News | `TOP` | Ana haberler |
| Company News | `CN` | Şirkete özel haberler |
| Bloomberg Intelligence | `BI` | Sektör araştırma raporları |
| Analist Önerileri | `ANR` | Konsensüs hedef fiyat ve tavsiyeler |
| Earning Estimates | `EE` | Kazanç tahminleri ve sürpriz analizi |
| Research | `BRC` | Broker araştırma raporları |
| AlphaSeek NLP | Terminal AI | Doğal dil ile kazanç çağrılarını sorgulama |

**NUR'da Mevcut:** `news-feed` (haber akışı paneli), `briefing` (sabah brifingleri), `research` (araştırma paneli), `quant-copilot` (4-Agent adversarial AI).

**NUR'da Eksik:** BI (Bloomberg Intelligence) kalitesinde derinlemesine sektör raporları, broker araştırma entegrasyonu, AI ile kazanç çağrıları sorgulama (NLP), analist konsensüs veritabanı.

### 1.3 Portföy & Risk Yönetimi (PORT, MARS)

| Fonksiyon | Kod | Açıklama |
|---|---|---|
| Portföy Analizi | `PORT` | Performans atıflandırma, risk ayrıştırması, benchmark karşılaştırma |
| Çok Varlıklı Risk | `MARS` | Monte Carlo VaR, stres testi, senaryo analizi |
| Faktör Modelleme | `MAC3` | Çok varlık sınıfı risk faktör modeli |
| Varlık Tahsisi | `AAA` | Optimum portföy dağılımı |
| Teminat Yönetimi | `MARS Collateral` | OTC türev teminat optimizasyonu |
| Karşı Taraf Riski | `MARS XVA` | CVA/DVA/FVA hesaplamaları |

**NUR'da Mevcut:** `portfolio` (PnL & margin risk guard), `backtest` (backtest motoru), `macro-risk` (sovereign risk radar), G29 Digital Twin şok simülasyonu (BFS yayılım).

**NUR'da Eksik:** PORT seviyesinde performans atıflandırması (Brinson modeli), MARS kalitesinde Monte Carlo VaR, faktör risk modeli (Barra/Axioma benzeri), XVA hesaplamaları, varlık tahsis optimizasyonu (Markowitz/Black-Litterman).

### 1.4 Sabit Gelir & Türev Analizi

| Fonksiyon | Kod | Açıklama |
|---|---|---|
| Verim Eğrisi | `GC`, `YCRV` | Sovereign + kurumsal getiri eğrileri |
| Swap Fiyatlama | `SWPM` | IRS, CDS, swaption fiyatlama |
| Tahvil Fiyatlama | `BVAL` | 600+ eğri ile değerleme servisi |
| İntraday Fiyatlama | `IBVAL` | Gün içi otomatik fiyatlama |
| Yield & Spread | `YASQ`, `CRVF` | Getiri analizi ve kredi spread eğrisi bulucusu |
| Opsiyonlar | `OVME`, `OV` | Opsiyon değerleme (Black-Scholes, Heston vb.) |
| Volatilite | `VOLC` | Volatilite yüzeyi ve gülümseme eğrisi |

**NUR'da Mevcut:** `options` (opsiyon paneli, temel analiz), `charts` (temel teknik analiz).

**NUR'da Eksik:** Sovereign/kurumsal getiri eğrisi oluşturma aracı, swap fiyatlama motoru, BVAL tarzı değerleme servisi, volatilite yüzeyi 3D görselleştirme, CDS spread takibi.

### 1.5 Tedarik Zinciri Analizi (SPLC)

| Fonksiyon | Kod | Açıklama |
|---|---|---|
| Tedarik Zinciri Haritası | `SPLC` | Tedarikçi ve müşteri ağını haritalama |
| Gelir Maruziyeti | `SPLC Rev%` | Tedarikçinin hedefteki gelir yüzdesi |
| Maliyet Payı | `SPLC Cost%` | Hedef şirketin tedarikçiden maliyet yüzdesi |
| Coğrafi Konsantrasyon | `SPLC Geo` | Ülke bazlı tedarik yoğunlaşma analizi |
| Risk Görünümü | `SPLC Risk` | Temerrüt riski, yaptırım maruziyeti, konsensüs büyüme |
| ESG Maruziyeti | `SPLC ESG` | Tedarik zinciri ESG risk haritası |

**Kapsam:** 200.000+ nicelleştirilmiş tedarik zinciri. Veri kaynakları: SEC dosyalamaları, şirket raporları, kazanç çağrıları transkriptleri.

**NUR'da Mevcut:** `forensic-quant` (ForensicSupplyReplayPanel — tedarik zinciri replay), G29 Digital Twin'de ülke → sektör → şirket ontolojisi, BFS şok yayılım motoru (3-hop derinlik).

**NUR'da Eksik:** Şirket bazlı tedarikçi/müşteri listesi veri kaynağı, gelir/maliyet yüzdesi hesaplaması, coğrafi konsantrasyon haritası, SPLC tarzı interaktif UI. **ANCAK** NUR'un Digital Twin motoru bu veriye sahip olduğunda Bloomberg SPLC'den ÜSTün bir görselleştirme sunabilir (3D küre üzerinde tedarik zinciri animasyonu).

### 1.6 ESG & Sürdürülebilirlik

| Fonksiyon | Kod | Açıklama |
|---|---|---|
| ESG Skoru | `ESG` | Bloomberg ESG skoru + Sustainalytics entegrasyonu |
| Karbon Emisyonu | `ESG Carbon` | Scope 1/2/3 emisyon verileri |
| Sürdürülebilir Borç | `ESG Debt` | Yeşil tahvil / sürdürülebilir tahvil takibi |
| Geçiş Analizi | `BNEF` | 100.000+ şirket için temiz enerji / fosil gelir maruziyeti |
| Doğa Riski | `ESG Nature` | 35.000 şirket için coğrafi-doğa riski |
| İklim Senaryosu | `ESG Climate` | Paris Anlaşması senaryoları altında stres testi |

**NUR'da Mevcut:** Yok (doğrudan ESG modülü yok).

**NUR'da Eksik:** ESG skorlama altyapısı, karbon emisyon takibi, yeşil tahvil filtresi. **Öneri:** Açık kaynak ESG veri setleri (CDP, TCFD raporları) ile temel bir ESG modülü oluşturulabilir.

### 1.7 Alternatif Veri & Yapay Zeka

| Fonksiyon | Kod | Açıklama |
|---|---|---|
| BQuant | `BQNT` | Jupyter tabanlı Python araştırma ortamı, 17.000+ veri öğesi |
| BQuant Enterprise | Bulut | Kubernetes konteyner, ölçeklenebilir quant araştırma |
| BQuant Assistant | AI | LLM tabanlı Python kodu ve BQL sorgu üretimi |
| BQL | `BQL` | Bloomberg Query Language — yapılandırılmış veri sorgusu |
| Excel Add-in | `BDP`, `BDH` | Excel'e Bloomberg verisi çekme fonksiyonları |
| MSG | `MSG` | Bloomberg mesajlaşma ağı (325.000+ kullanıcı) |
| IB | `IB` | Instant Bloomberg chat — sektör ağ etkisi |

**NUR'da Mevcut:** `quant-copilot` (4-Agent adversarial AI brain), `gen-ui` (GenerativeUI paneli), `graphify` (bilgi grafı paneli), `ai-debate` (AI tartışma odası), `ai-tools` (AI araçları).

**NUR'da Eksik:** BQuant benzeri entegre Python ortamı, Excel add-in, Bloomberg IB benzeri sektör mesajlaşma ağı, BQL benzeri yapılandırılmış sorgu dili.

---

## 2. Reuters/Refinitiv (LSEG Workspace) Özellik Haritası

LSEG Workspace, 30 Haziran 2025'te Refinitiv Eikon'un yerini aldı. ~$22.000/kullanıcı/yıl.

| Kategori | Özellikler | NUR Karşılığı |
|---|---|---|
| **Gerçek Zamanlı Veri** | Tüm varlık sınıfları + 400+ borsa | `charts`, `global-markets` (kısmi) |
| **Reuters Haberler** | Reuters haber ağı (en güçlü yanı) | `news-feed` (RSS/API tabanlı) |
| **Excel Add-in** | Datastream eklentisi + API | Yok |
| **Tarihsel Veri** | Datastream: 70+ yıllık tarihsel veri | Yok (bu derinlikte) |
| **ESG** | Refinitiv ESG skorları | Yok |
| **Deals & M&A** | SDC Platinum entegrasyonu | Yok |
| **Chat & İşbirliği** | Microsoft Teams entegrasyonu | Yok |
| **Açık Platform** | API, Python SDK, App Studio | `quant-copilot` (kısmi) |

**NUR'un Workspace'e Karşı Avantajları:**
- 3D Digital Twin küre (Workspace'te yok)
- AI-native terminal (4-agent adversarial, debate room)
- 8 dilli otonom medya yayını (Workspace'te yok)
- Çok daha düşük fiyat noktası

**NUR'un Dezavantajları:**
- Veri derinliği (70 yıl vs ~5 yıl)
- Reuters haber ağı erişimi yok
- Excel add-in yok
- Sektör mesajlaşma ağı yok

---

## 3. FactSet, Capital IQ, Koyfin, TradingView, OpenBB Karşılaştırma

| Terminal | Yıllık Fiyat | En Güçlü Yanı | NUR'a Öğrettiği |
|---|---|---|---|
| **FactSet** | ~$12-15K | Portföy analizi, performans atıflandırma, temiz veri akışı | PORT benzeri atıflandırma modülü |
| **S&P Capital IQ** | ~$24-175K | M&A, özel şirket verileri (60M+), kredi analizi | Özel şirket tarama, M&A veritabanı |
| **Koyfin** | $374-1188 | 10 yıllık finansallar, 5.900+ tarama kriteri, modern UI | Modern dashboard tasarımı, gelişmiş screener |
| **TradingView** | Ücretsiz-$720 | 400+ indikatör, 100K+ topluluk scripti, sosyal ağ | Topluluk + scripting ekosistemi |
| **OpenBB** | Ücretsiz (açık kaynak) | Python CLI, API erişimi, modüler veri kaynakları | Açık kaynak plugin mimarisi, Python entegrasyonu |

### Koyfin'den Öğrenilecekler (NUR'un doğrudan rakibi):
- **Screener derinliği:** 5.900+ kriter ile tarama. NUR'un `screener` paneli mevcut ama kriter sayısı genişletilmeli.
- **Dashboard kişiselleştirme:** Sürükle-bırak widget'lar. NUR'un ModPanel'i bunu yapıyor — avantaj.
- **ETF analizi:** ETF tarama, akış analizi, overlap analizi. NUR'da eksik.
- **Korelasyon matrisi:** Varlıklar arası korelasyon ısı haritası. NUR'da `macro-risk`'te kısmi.

### TradingView'den Öğrenilecekler:
- **Topluluk scripti ekosistemi:** Pine Script ile 100.000+ kullanıcı göstergesi. NUR için "NUR Script" veya "NUR Plugin" konsepti düşünülebilir.
- **Sosyal özellikler:** Fikir paylaşımı, takip, yorum. NUR medya ağına entegre edilebilir.
- **Widget gömme:** TradingView widget'ları web sitelerine gömülebilir. NUR widget'ları da gömülebilir olmalı.

### OpenBB'den Öğrenilecekler:
- **Plugin mimarisi:** Veri kaynakları plugin olarak eklenir. NUR için `DataSourcePlugin` arayüzü tasarlanabilir.
- **Jupyter notebook entegrasyonu:** OpenBB verilerini notebook'ta analiz etme. NUR için BQuant benzeri ortam.
- **CLI arayüzü:** Terminal komut satırı. NUR'un `terminal` paneli bunu kısmen yapıyor.

---

## 4. NUR Terminal Gap Matrisi

| # | Özellik | Bloomberg | Reuters | FactSet | NUR Mevcut | Uygulanabilirlik | Öncelik |
|---|---|---|---|---|---|---|---|
| 1 | Gerçek zamanlı piyasa verisi | ✅ Full | ✅ Full | ✅ Full | ⚠️ Mock/Kısmi | Polygon.io veya Twelve Data API | **P0** |
| 2 | Tarihsel veri (10+ yıl) | ✅ 40yr | ✅ 70yr | ✅ 30yr | ❌ Yok | Yahoo Finance + Alpha Vantage ücretsiz API | **P0** |
| 3 | Haber akışı (canlı) | ✅ BN | ✅ Reuters | ⚠️ 3rd party | ⚠️ RSS tabanlı | NewsAPI + Finnhub | **P1** |
| 4 | Tedarik zinciri haritası (SPLC) | ✅ 200K+ | ⚠️ Kısmi | ⚠️ Kısmi | ⚠️ Digital Twin var | SEC EDGAR + OpenCorporates + mevcut BFS motoru | **P1** |
| 5 | Portföy performans atıflandırma | ✅ PORT | ✅ | ✅ Best | ⚠️ Basit PnL | Brinson modeli implementasyonu | **P1** |
| 6 | Getiri eğrisi aracı | ✅ GC/YCRV | ✅ | ✅ | ❌ Yok | FRED API + özel interpolasyon | **P1** |
| 7 | Screener (5000+ kriter) | ✅ EQS | ✅ | ✅ | ⚠️ Temel | Koyfin benzeri kriter genişletme | **P1** |
| 8 | ESG skorlama | ✅ ESG | ✅ | ✅ | ❌ Yok | CDP/TCFD açık veri + basit skor modeli | **P2** |
| 9 | Excel add-in / API | ✅ BDP/BDH | ✅ | ✅ | ❌ Yok | REST API + Google Sheets eklentisi | **P2** |
| 10 | Opsiyon volatilite yüzeyi | ✅ OVME | ✅ | ⚠️ | ⚠️ Temel | CBOE veri + 3D yüzey çizimi | **P2** |
| 11 | Swap / CDS fiyatlama | ✅ SWPM | ✅ | ❌ | ❌ Yok | QuantLib açık kaynak kütüphane | **P2** |
| 12 | Python araştırma ortamı | ✅ BQuant | ⚠️ | ❌ | ❌ Yok | Pyodide (tarayıcı içi Python) veya JupyterLite | **P2** |
| 13 | M&A veritabanı | ⚠️ MA | ✅ SDC | ✅ Best | ❌ Yok | Açık kaynak M&A veri setleri | **P3** |
| 14 | Sektör mesajlaşma | ✅ IB/MSG | ✅ Teams | ❌ | ❌ Yok | WebSocket chat (uzun vade) | **P3** |
| 15 | Mobil uygulama | ✅ | ✅ | ✅ | ❌ Yok | PWA + responsive terminal | **P1** |
| 16 | ETF analiz & akış | ✅ | ✅ | ✅ | ❌ Yok | ETF.com API + akış verisi | **P2** |
| 17 | AI doğal dil sorgu | ✅ BQuant AI | ⚠️ | ❌ | ✅ Quant Copilot | Mevcut — genişletilmeli | **P1** |
| 18 | 3D Digital Twin küre | ❌ | ❌ | ❌ | ✅ Best-in-class | **NUR avantajı** | — |
| 19 | 8 dilli otonom medya | ❌ | ❌ | ❌ | ✅ Unique | **NUR avantajı** | — |
| 20 | Modüler sürükle-bırak UI | ❌ | ⚠️ | ❌ | ✅ ModPanel | **NUR avantajı** | — |
| 21 | AI tartışma odası (4-agent) | ❌ | ❌ | ❌ | ✅ Unique | **NUR avantajı** | — |
| 22 | Jeopolitik risk radar | ❌ | ⚠️ | ❌ | ✅ Full suite | **NUR avantajı** | — |

---

## 5. Tedarik Zinciri Analiz Modülü Tasarım Önerisi

NUR'un mevcut altyapısı (Digital Twin G29 motoru, BFS şok yayılımı, 3D küre) Bloomberg SPLC'den potansiyel olarak daha güçlü bir tedarik zinciri görselleştirmesi sunabilir.

### 5.1 Veri Kaynakları

| Kaynak | Tür | Kapsam | Maliyet |
|---|---|---|---|
| **SEC EDGAR** | Şirket dosyalamaları | ABD halka açık şirketler, 10-K/10-Q | Ücretsiz |
| **OpenCorporates** | Şirket kayıtları | 200M+ şirket, sahiplik yapıları | Ücretsiz API (kısıtlı) |
| **FactSet Supply Chain** | Tedarik zinciri ilişkileri | Ücretli API | $$$ |
| **Yahoo Finance** | Temel finansallar | Küresel kapsam | Ücretsiz |
| **UN Comtrade** | Ülkeler arası ticaret verileri | 200+ ülke, HS kodları | Ücretsiz |
| **KAP (Türkiye)** | Borsa İstanbul şirket dosyalamaları | BIST şirketleri | Ücretsiz |

### 5.2 NUR Digital Twin Entegrasyonu

```
Mevcut Altyapı:
  CountryObject (29 ülke) → SectorObject (sektörler) → CompanyObject (şirketler)
  ↓
  BFS Shock Propagation Engine (3-hop derinlik)

Yeni Katman:
  CompanyObject → SupplierLink[] + CustomerLink[]
  ↓
  Her SupplierLink: { companyId, revenuePct, costPct, country, sector, riskScore }
  ↓
  3D Küre Üzerinde Görselleştirme:
    - Arc'lar: tedarikçi → şirket → müşteri akışları
    - Renk: risk seviyesine göre (yeşil → sarı → kırmızı)
    - Kalınlık: gelir/maliyet payına göre
    - Animasyon: şok yayılım simülasyonu
```

### 5.3 UI/UX Tasarımı

Önerilen panel: `SupplyChainExplorerPanel`

```
┌─────────────────────────────────────────────────────────┐
│  SUPPLY CHAIN EXPLORER                    [AAPL ▼] [🔍] │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────────────┐  ┌──────────────────────────┐ │
│  │                      │  │  SUPPLIERS (47)           │ │
│  │   3D KÜRE            │  │  ├ TSMC    Rev: 23%  🟢  │ │
│  │   Tedarik Zinciri    │  │  ├ Samsung Rev: 12%  🟡  │ │
│  │   Haritası            │  │  ├ SK Hynix Rev: 8%  🟢  │ │
│  │                      │  │  └ Foxconn Rev: 31% 🔴  │ │
│  │   [Arc animasyonları] │  │                          │ │
│  │                      │  │  CUSTOMERS (23)           │ │
│  │                      │  │  ├ Best Buy Cost: 4%  🟢  │ │
│  │                      │  │  ├ Amazon   Cost: 7%  🟢  │ │
│  └──────────────────────┘  │  └ AT&T     Cost: 3%  🟡  │ │
│                             └──────────────────────────┘ │
│  ┌──────────────────────────────────────────────────────┐│
│  │ GEO CONCENTRATION: 🇹🇼 Taiwan 34% │ 🇨🇳 China 22% │ │
│  │ RISK SCORE: 67/100    SANCTIONS EXPOSURE: LOW       ││
│  └──────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────┘
```

### 5.4 Uygulama Adımları

1. **Veri modeli genişletme:** `worldModelSeed.ts`'teki `CompanyObject`'e `suppliers[]` ve `customers[]` ekle
2. **Veri çekme servisi:** SEC EDGAR XBRL API ile ABD şirketlerinin tedarikçi bilgilerini çekme
3. **Risk skorlama:** Coğrafi konsantrasyon + temerrüt riski + jeopolitik risk bileşik skoru
4. **3D görselleştirme:** MapLibre arc katmanı ile tedarik zinciri bağlantılarını küre üzerinde gösterme
5. **Şok simülasyonu:** Mevcut BFS motorunu tedarik zinciri bağlantılarına da uygulama

---

## 6. NUR'a Eklenecek Yeni Modüller (Öncelik Sıralı)

### P0 — Kritik (Terminal lansmanı için gerekli)

| # | Modül | Açıklama | Tahmini Süre |
|---|---|---|---|
| 1 | **Canlı Veri Bağlantısı** | Polygon.io veya Twelve Data WebSocket entegrasyonu — gerçek zamanlı hisse, FX, kripto | 1-2 hafta |
| 2 | **Tarihsel Veri Derinliği** | Yahoo Finance + Alpha Vantage ile 10+ yıllık veri | 1 hafta |
| 3 | **Gelişmiş Grafik Motoru** | lightweight-charts'a 50+ teknik indikatör ekleme (RSI, MACD, Bollinger, Ichimoku vb.) | 1-2 hafta |

### P1 — Önemli (Lansman sonrası 1. ay)

| # | Modül | Açıklama | Tahmini Süre |
|---|---|---|---|
| 4 | **Tedarik Zinciri Explorer** | SPLC benzeri — Digital Twin + 3D küre entegrasyonu | 2-3 hafta |
| 5 | **Getiri Eğrisi Aracı** | FRED API + Nelson-Siegel interpolasyon + sovereign/kurumsal eğriler | 1-2 hafta |
| 6 | **Portföy Atıflandırma** | Brinson-Fachler modeli + sektör/ülke/stil atıflandırma | 2 hafta |
| 7 | **Mobil Responsive** | PWA + terminal'in mobil uyumlu versiyonu (lite mod) | 2-3 hafta |
| 8 | **Screener Genişletme** | Koyfin benzeri 2000+ kriter, ETF tarama, sektör karşılaştırma | 1-2 hafta |
| 9 | **AI Doğal Dil Geliştirme** | Quant Copilot'a "En çok yükselen Alman hisseleri?" sorulabilir hale getirme | 1-2 hafta |
| 10 | **Canlı Haber Entegrasyonu** | Finnhub + NewsAPI + RSS — filtrelenebilir, aranabilir haber akışı | 1 hafta |

### P2 — Değerli (2-3. ay)

| # | Modül | Açıklama | Tahmini Süre |
|---|---|---|---|
| 11 | **ESG Modülü** | CDP/TCFD açık veri + basit ESG skor + karbon ayak izi | 2-3 hafta |
| 12 | **ETF Analiz Paneli** | ETF akış, overlap analizi, sektör dağılımı | 1-2 hafta |
| 13 | **Volatilite Yüzeyi** | CBOE veri + 3D volatilite yüzeyi (Three.js) | 1-2 hafta |
| 14 | **REST API / Widget Gömme** | Dış kullanıcılar için NUR widget'ları gömme API'si | 2 hafta |
| 15 | **Python Notebook** | Pyodide ile tarayıcı içi Python ortamı (BQuant lite) | 3-4 hafta |
| 16 | **Excel/Google Sheets Eklenti** | NUR verilerini spreadsheet'e çekme | 2-3 hafta |

### P3 — Uzun Vade (6+ ay)

| # | Modül | Açıklama |
|---|---|---|
| 17 | **Topluluk & Sosyal** | TradingView benzeri fikir paylaşımı, yorum, takip sistemi |
| 18 | **NUR Script** | Pine Script benzeri kullanıcı indikatör dili |
| 19 | **Sektör Chat** | Bloomberg IB benzeri profesyonel mesajlaşma ağı |
| 20 | **M&A Veritabanı** | Birleşme/devralma tarihi verileri ve tarama |
| 21 | **Swap/CDS Fiyatlama** | QuantLib entegrasyonu ile türev fiyatlama motoru |

---

## 7. Teknik Uygulama Önerileri

### 7.1 Veri Mimarisi

```
KATMAN 1 — Ücretsiz Veri Kaynakları (Hemen):
├── Yahoo Finance API (hisse, FX, kripto fiyatları)
├── FRED API (makro göstergeler, getiri eğrileri, enflasyon)
├── Alpha Vantage (tarihsel veri, teknik indikatörler)
├── SEC EDGAR XBRL (ABD şirket finansalları)
├── KAP API (Türkiye borsa verileri)
├── UN Comtrade (uluslararası ticaret verileri)
├── ECB SDW (Avrupa merkez bankası verileri)
└── NewsAPI / Finnhub (haberler)

KATMAN 2 — Ücretli API (Ölçeklendirme):
├── Polygon.io ($199/ay — ABD real-time + tarihsel)
├── Twelve Data ($79/ay — global real-time)
├── IEX Cloud ($19/ay — ABD fundamentals)
├── Quandl/Nasdaq Data Link (emtia, alternatif veri)
└── OpenBB Hub (birleştirilmiş veri erişimi)

KATMAN 3 — Premium (Kurumsal):
├── Refinitiv/LSEG API
├── FactSet API
└── Bloomberg B-PIPE
```

### 7.2 Performans & Ölçeklenebilirlik

| Konu | Mevcut | Hedef | Çözüm |
|---|---|---|---|
| Veri akışı | REST polling | WebSocket real-time | Socket.io + Redis pub/sub |
| Önbellekleme | Yok | <100ms yanıt | Redis + SWR (stale-while-revalidate) |
| Grafik performansı | lightweight-charts | 60fps 10K mum | Canvas2D + WebGL fallback |
| Küre performansı | MapLibre + Three.js | 60fps mobilde | LOD (Level of Detail) + instancing |
| Arama | Yok | <50ms full-text | Algolia veya MeiliSearch |

### 7.3 Güvenlik & Uyumluluk

| Konu | Gereksinim |
|---|---|
| API Key Yönetimi | Tüm anahtarlar server-side, .env + Vercel/Railway secrets |
| Veri Lisansı | Yahoo Finance ToS (kişisel kullanım), Polygon.io (ticari) |
| GDPR | Kullanıcı verileri EU sunucuda, silme hakkı |
| §32 KWG | Yatırım tavsiyesi vermeme disclaimer'ı her yerde |
| EU AI Act | C2PA metadata + "AI GENERATED" badge (zaten mevcut) |

### 7.4 nurfinance.com Deployment Yol Haritası

```
HAFTA 1:
├── Vercel proje oluştur + GitHub entegrasyonu
├── nurfinance.com DNS bağlantısı + SSL
├── Environment variables konfigürasyonu
├── Lighthouse performance audit + optimize
└── Gate: nurfinance.com'da terminal canlı ✓

HAFTA 2:
├── Yahoo Finance + FRED API bağlantısı (ücretsiz veri)
├── Polygon.io WebSocket entegrasyonu (real-time)
├── Finnhub haber akışı bağlantısı
└── Gate: Canlı veri akıyor ✓

HAFTA 3-4:
├── Tarihsel veri pipeline (10+ yıl)
├── Gelişmiş teknik indikatörler (50+)
├── Mobil responsive düzenleme
├── Screener kriter genişletme
└── Gate: Pro kullanıcı test edilebilir ✓
```

---

## 8. NUR Finance Benzersiz Rekabet Avantajları

Bloomberg'ün en büyük avantajı 40 yıllık veri birikimi ve 325.000 kullanıcılık ağ etkisidir. NUR bu iki alanda kısa vadede yarışamaz. **Ancak** NUR'un Bloomberg'de OLMAYAN benzersiz avantajları var:

| NUR Avantajı | Bloomberg'de Var mı? | Açıklama |
|---|---|---|
| **3D Digital Twin Küre** | ❌ | G29 ülke, 18 merkez bankası, 18 FX koridoru, şok simülasyonu |
| **BFS Şok Yayılım Motoru** | ❌ | 3-hop derinlikte tedarik zinciri şok propagasyonu |
| **AI 4-Agent Adversarial Brain** | ❌ | Boğa/Ayı/Hakem/Sentez ajanları ile çelişmeli analiz |
| **8 Dilli Otonom Medya Ağı** | ❌ | HeyGen + ElevenLabs ile 28 kanalda otonom yayın |
| **Modüler Sürükle-Bırak UI** | ❌ | Bloomberg arayüzü sabit, NUR tamamen kişiselleştirilebilir |
| **Jeopolitik Risk Radar Suite** | ❌ | Siber tehdit, nükleer/sismik, chokepoint, war-room |
| **Fiyat** | $32.000/yıl | NUR: €0 (Free) — €49.90/ay (Enterprise) |
| **Açık Platform** | Kapalı | NUR: Modüler, genişletilebilir, plugin mimarisi potansiyeli |

**Strateji:** Bloomberg'le "veri derinliği"nde değil, "akıllı analiz + görselleştirme + erişilebilirlik"de rekabet et. NUR, Bloomberg'ün $32.000'lık verisinin %80'ini ücretsiz kaynaklardan sağlayıp, %20'sini benzersiz AI ve görselleştirme ile tamamlayan bir "akıllı terminal" olmalı.

---

> **Kaynaklar:**
> - [Bloomberg Terminal Functions & Shortcuts](https://corporatefinanceinstitute.com/resources/equities/bloomberg-functions-shortcuts-list/)
> - [Bloomberg Terminal Essentials: Equities](https://www.bloomberg.com/professional/insights/technology/bloomberg-terminal-essentials-best-equities-functions/)
> - [Bloomberg SPLC Supply Chain](https://libraries.emory.edu/sites/default/files/migrated-documents/db-pages/bloomberg-splc.pdf)
> - [Bloomberg MARS Front Office](https://data.bloomberglp.com/professional/sites/10/MARS-Front-Office-Brochure.pdf)
> - [Bloomberg Sustainable Finance](https://professional.bloomberg.com/products/bloomberg-terminal/sustainable-finance/natural-climate-solutions/)
> - [Bloomberg BQuant](https://www.bloomberg.com/company/press/bloombergs-bquant-enterprise-accelerates-financial-services-firms-time-to-market-for-generating-quantitative-investment-strategies)
> - [LSEG Workspace (Eikon replacement)](https://en.wikipedia.org/wiki/Eikon)
> - [Bloomberg vs FactSet Comparison](https://pro.stockalarm.io/blog/best-financial-terminals-comparison)
> - [Bloomberg Alternatives Ranked](https://marketintelligencetools.com/compare/bloomberg-alternatives/)
> - [Koyfin vs TradingView](https://traderhq.com/koyfin-vs-tradingview/)
> - [OpenBB vs TradingView](https://www.quantlabsnet.com/post/openbb-vs-tradingview-a-duel-of-the-trading-titans)
> - [AI Transforming Trading Terminals](https://godeldiscount.com/blog/ai-transforming-trading-terminals)
> - [Supply Chain Mapping Tools 2026](https://tradeverifyd.com/blog/best-supply-chain-mapping-software)
> - [Cranfield University: Bloomberg Supply Chain](https://blogs.cranfield.ac.uk/library/supply-chain-bloomberg-workspace/)
