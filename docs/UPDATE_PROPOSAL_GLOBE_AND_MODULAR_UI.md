# NUR FINANCE — MASTER MD GÜNCELLEME ÖNERİSİ v8.2
## Modüler Sürükle-Bırak Terminal UI + İkili Küre Mimarisi (Medya & Finans)

> **Tarih:** 2026-11-12  
> **Yazar:** Furkan Nur  
> **Hedef:** MASTER.md §5 (Terminal OS), §6 (3D Küre), §7 (Medya İmparatorluğu) güncellemesi  
> **Öncelik:** Sprint 4–5 implementasyon kapsamı

---

## BÖLÜM A — MODÜLER SÜRÜKLE-BIRAK TERMİNAL UI

### A.1 Vizyon

Terminal OS'taki tüm paneller (küre, grafik, haber kartları, AI paneli, sipariş defteri, portföy görünümü, siber radar, vb.) **bağımsız modüler pencereler** olarak çalışacak. Kullanıcı her bir paneli:

- **Sürükleyebilecek** (drag): başlık çubuğundan tutup ekranda istediği yere taşıyabilecek
- **Boyutlandırabilecek** (resize): kenarlardan ve köşelerden çekerek büyütüp küçültebilecek
- **Ayırabilecek** (detach/pop-out): ayrı bir tarayıcı penceresine çıkarıp ikinci/üçüncü monitöre taşıyabilecek
- **Kapatabilecek** (close): geçici olarak gizleyebilecek, Omni-Command ile geri açabilecek
- **Sabitleyebilecek** (pin/snap): grid'e snap edip tiling layout oluşturabilecek
- **Kaydedebilecek** (save layout): kişisel workspace düzenini kaydedip sonra geri yükleyebilecek

### A.2 Teknik Mimari

```
┌─────────────────────────────────────────────────────────┐
│                  WindowManagerProvider                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │ ModPanel  │  │ ModPanel  │  │ ModPanel  │  ...        │
│  │ id:globe  │  │ id:chart  │  │ id:news   │             │
│  │ pos/size  │  │ pos/size  │  │ pos/size  │             │
│  │ z-index   │  │ z-index   │  │ z-index   │             │
│  │ detached? │  │ detached? │  │ detached? │             │
│  └──────────┘  └──────────┘  └──────────┘              │
│                                                          │
│  ┌─────────────────────────────────────────┐            │
│  │ LayoutEngine (snap grid + free float)   │            │
│  │ - 12-column grid snap modu              │            │
│  │ - Serbest float modu                    │            │
│  │ - BroadcastChannel multi-window sync    │            │
│  └─────────────────────────────────────────┘            │
│                                                          │
│  ┌─────────────────────────────────────────┐            │
│  │ LayoutPersistence (Zustand + localStorage)│           │
│  │ - Kayıtlı layout profilleri             │            │
│  │ - "Trading", "Research", "Media" preset │            │
│  └─────────────────────────────────────────┘            │
└─────────────────────────────────────────────────────────┘
```

### A.3 ModPanel Bileşeni Spesifikasyonu

Her modüler panel şu ortak yapıya sahip olacak:

```typescript
interface ModPanelProps {
  id: string;                    // Benzersiz panel kimliği
  title: string;                 // Başlık çubuğu metni
  icon?: string;                 // Panel ikonu
  defaultPosition: { x: number; y: number };
  defaultSize: { width: number; height: number };
  minSize?: { width: number; height: number };
  resizable?: boolean;           // Varsayılan: true
  draggable?: boolean;           // Varsayılan: true
  detachable?: boolean;          // Pop-out desteği, varsayılan: true
  closable?: boolean;            // Varsayılan: true
  children: React.ReactNode;     // Panel içeriği
}
```

**Başlık çubuğu kontrolleri:**
- Sürükleme tutamağı (sol taraf)
- Panel başlığı + ikon
- Minimize (panel küçülüp alt çubuğa iner)
- Maximize (tam ekran)
- Pop-out (ayrı pencereye çıkar — `window.open` + `BroadcastChannel` sync)
- Close (gizle, Omni-Command ile geri aç)

### A.4 Multi-Monitor Pop-Out Mekanizması

Kullanıcı bir paneli ayırdığında:
1. `window.open()` ile yeni tarayıcı penceresi açılır
2. Panel içeriği yeni pencereye render edilir
3. `BroadcastChannel("nur-terminal-sync")` üzerinden ana pencereyle veri senkronizasyonu sağlanır
4. Triple-Sync (küre + grafik + AI panel) multi-window'da da çalışır
5. Ayrılmış pencere kapatılırsa panel ana terminale geri döner

### A.5 Layout Preset Sistemi

Kullanıcıya hazır layout'lar sunulacak:
- **Trading Mode**: Grafik büyük, sipariş defteri sağda, portföy altta
- **Research Mode**: AI paneli geniş, küre sol, haber akışı sağ
- **Media Mode**: Küre tam ekran, haber kartları üstte float
- **Custom**: Kullanıcının kaydettiği kendi düzeni

Omni-Command: `LAYOUT TRADING`, `LAYOUT SAVE mysetup`, `LAYOUT LOAD mysetup`

---

## BÖLÜM B — İKİLİ KÜRE MİMARİSİ

### B.1 Temel Ayrım

NUR Finance'ın tek bir küresi değil, **iki farklı amaca hizmet eden iki ayrı küre modu** olacak:

| Özellik | MEDYA KÜRESİ | FİNANS KÜRESİ |
|---------|-------------|----------------|
| **Konum** | `/media`, NUR TV, video üretimi | `/terminal` içi |
| **Amaç** | Tüm dünya haberleri, sunucu ile anlatım | Yalnızca para fırsatı yaratan olaylar |
| **Filtre** | Filtresiz — her haber | Finansal etki skoru eşiği geçenler |
| **Görsel dil** | Haber renkleri, kategori rozetleri | Para akış ağı, borsa nabzı, ticaret yolları |
| **Hedef kitle** | İzleyici, abone, medya tüketicisi | Trader, analist, kurumsal kullanıcı |
| **Veri kaynağı** | AP, Reuters video, ACLED, GDELT, tüm RSS | Bloomberg, Reuters haber, WSJ, FT, Economist + piyasa verisi |
| **Nükleer santral** | EVET — her zaman haber değeri var | SADECE piyasayı etkiliyorsa (uranium ETF, enerji fiyatları) |
| **Ukrayna savaşı** | EVET — her gelişme | SADECE tahıl/enerji/savunma hisselerini etkiliyorsa |
| **Moda haftası** | EVET — kültür haberi | HAYIR — lüks sektör endeksini etkilemiyorsa |
| **Konser/spor** | EVET — eğlence haberi | HAYIR — bilet şirketleri hissesini etkilemiyorsa |

### B.2 MEDYA KÜRESİ — NUR Global Newsroom Globe

#### B.2.1 Konsept

Dünya üzerindeki **tüm olayları** coğrafi bağlamıyla gösteren bir haber küresi. Bir sunucu (AI TTS veya gerçek sunucu) bu küre üzerinden olayları anlatır. NUR TV'nin omurgası.

#### B.2.2 Haber Kategorileri

Medya küresinde aşağıdaki tüm kategoriler eşzamanlı gösterilir:

- 🔴 **ASKERİ / SAVAŞ**: Çatışma bölgeleri, askeri harekatlar, ateşkes ihlalleri
- ☢️ **NÜKLEER / CTBTO**: Nükleer tesisler, IAEA denetimleri, nükleer testler
- 🌍 **JEOPOLİTİK**: Diplomatik krizler, yaptırımlar, seçimler, darbeler
- 💻 **SİBER**: Hacker saldırıları, veri ihlalleri, siber savaş
- 🌪️ **DOĞAL AFET**: Deprem, tsunami, kasırga, sel, orman yangını
- ⚽ **SPOR**: Büyük turnuvalar, olimpiyatlar, transfer haberleri
- 🎵 **KÜLTÜR / EĞLENCE**: Konserler, festivaller, ödül törenleri
- 👗 **MODA / LİFESTYLE**: Moda haftaları, lüks marka haberleri
- 🔬 **BİLİM / TEKNOLOJİ**: Uzay misyonları, bilimsel keşifler, AI gelişmeleri
- 📊 **EKONOMİ / FİNANS**: Merkez bankası kararları, ekonomik veriler (bu zaten finans küresinde de var)
- 🏥 **SAĞLIK**: Salgınlar, ilaç onayları, sağlık krizleri
- ⚖️ **HUKUK / İNSAN HAKLARI**: Büyük davalar, insan hakları ihlalleri

#### B.2.3 Görsel Dil

```
Medya Küresi Görsel Katmanları:
├── Base Layer: Koyu dünya haritası (MapLibre Dark)
├── Haber Pinleri: Kategori renginde pulsing noktalar
│   ├── Boyut = Haber büyüklüğü (trending skoru)
│   ├── Renk = Kategori (askeri=kırmızı, spor=yeşil, vb.)
│   └── Pulse hızı = Ne kadar yeni (son 1 saat = hızlı)
├── Haber Akış Çizgileri: İlişkili haberler arası bağlantılar
├── Video Overlay: AP/Reuters video feed küçük pencereler
└── Sunucu Spotlight: Anlatılan haberin coğrafi zoom'u
```

#### B.2.4 Video Entegrasyonu

- **AP Video Hub / Reuters Connect**: Ücretsiz embed edilebilir haber videoları (lisans kapsamında)
- **NUR Video Generator**: Küre üzerinden otomatik oluşturulan haber klipleri
- **Sunucu Modu**: AI TTS sunucu küre üzerindeki olayları anlatırken, küre otomatik o bölgeye döner ve zoom yapar
- Kullanıcı canlı izlerken herhangi bir haber pinine tıklayarak detay kartını açabilir

#### B.2.5 Medya Küresi Veri Kaynakları

```
Ücretsiz/Açık Kaynaklar:
├── GDELT Project (küresel olay veritabanı, 15 dk güncelleme)
├── ACLED (çatışma verisi)
├── USGS Earthquake API (deprem)
├── NOAA (hava olayları)
├── RSS Agregasyon: AP, Reuters, BBC, Al Jazeera, Anadolu Ajansı
├── Wikipedia Current Events (yapılandırılmış güncel olaylar)
└── OpenAI/Ollama NLP: Haber → coğrafi konum + kategori çıkarımı
```

---

### B.3 FİNANS KÜRESİ — NUR Financial Neural Network Globe

#### B.3.1 Konsept

Dünya üzerindeki **paranın hareketini, finansal ağı ve piyasa fırsatlarını** gösteren bir nöronal finans küresi. Her şey "Bu haber/olay bana para kazandırır mı?" filtresinden geçer. Geçmeyenler kürede GÖRÜNMEZ.

#### B.3.2 Finansal Etki Filtresi (FEF)

Her haber/olay şu süzgeçten geçer:

```
Haber Geldi → NLP Analiz → Finansal Etki Skoru (0-100)
                              │
                              ├── Skor >= 60 → KÜREde GÖSTER
                              ├── Skor 30-59 → Yalnızca filtre açıksa göster
                              └── Skor < 30  → GÖSTERME (medya küresinde kalır)
                              
Finansal Etki Skoru Hesaplama:
├── Doğrudan etkilenen hisse/endeks var mı? (+30)
├── Sektörel etki (supply chain disruption)? (+20)
├── Merkez bankası / para politikası ilişkisi? (+25)
├── Emtia fiyat etkisi? (+20)
├── Bloomberg/Reuters/WSJ bunu haber yapıyor mu? (+15)
├── Hacim anomalisi tetikledi mi? (+20)
└── VIX / korku endeksi etkisi? (+10)
    Maksimum: 100
```

#### B.3.3 Para Zonları — Yaşayan Organizmalar

Küre üzerinde para birimleri **yaşayan organizmalar** olarak gösterilecek:

```
Para Zonları Katmanı:
├── 🇺🇸 DOLAR ZONU (Amerika kıtası + dolarize ekonomiler)
│   ├── Renk: Yeşil gradient (koyu=güçlü, açık=zayıf)
│   ├── Nabız: DXY endeksine göre pulsing
│   ├── Hacim: Fed bilançosu büyüklüğü = organizma boyutu
│   └── Tentacles: Dolar swap hatları → diğer merkez bankalarına
│
├── 🇪🇺 EURO ZONU (EU-27)
│   ├── Renk: Mavi gradient
│   ├── Nabız: EUR/USD paritesine göre
│   ├── Hacim: ECB bilançosu
│   └── Bağlantılar: Target2 bakiyeleri ülkeler arası
│
├── 🇨🇳 YUAN ZONU (Çin + Belt & Road ortakları)
│   ├── Renk: Kırmızı gradient
│   ├── Nabız: USD/CNY + PBOC müdahaleleri
│   ├── Hacim: Çin dış ticaret hacmi
│   └── Belt & Road: Altyapı yatırım hatları küre üzerinde
│
├── 🇯🇵 YEN ZONU
├── 🇬🇧 STERLİN ZONU
├── 🇹🇷 TL ZONU
└── 🇮🇳 RUPI ZONU
    ... (her para birimi bir organizma)
```

Her para zonunun **nefes alıp vermesi** (pulsing animasyon) o an piyasa verilerine göre değişir:
- Para birimi güçleniyorsa → organizma genişler, renk koyulaşır
- Zayıflıyorsa → organizma büzülür, renk solar
- Merkez bankası faiz kararı yaklaşıyorsa → organizma titrer (alert pulsing)

#### B.3.4 Ticaret Ağı — Finansal Nöral Network

Ülkeler/bölgeler arası ticaret akışları küre üzerinde **sinir ağı** gibi görselleştirilecek:

```
Ticaret Ağı Katmanları:
│
├── PETROL AKIŞI (turuncu ark çizgileri)
│   ├── Kalınlık = günlük varil hacmi
│   ├── Parlama = spot fiyat değişimi
│   ├── Orta Doğu → Avrupa, Asya, Amerika
│   ├── Rusya → Çin, Hindistan (yaptırım sonrası rota değişimleri)
│   └── Chokepoint'lar: Hürmüz, Süveyş, Malakka vurgulanır
│
├── DOĞALGAZ AKIŞI (mavi ark çizgileri)
│   ├── LNG tanker rotaları
│   ├── Boru hatları (Nord Stream, TurkStream, TAP)
│   └── Spot TTF/Henry Hub fiyat etkisi
│
├── TARIM / GIDA TİCARETİ (yeşil ark çizgileri)
│   ├── Tahıl koridorları (Ukrayna → Mısır, Türkiye)
│   ├── Soya (Brezilya → Çin)
│   └── Kahve, kakao, şeker rotaları
│
├── YARI İLETKEN / TEKNOLOJİ (mor ark çizgileri)
│   ├── TSMC (Tayvan) → Dünya
│   ├── ASML (Hollanda) → Tayvan, Güney Kore
│   ├── Nadir toprak elementleri (Çin → Dünya)
│   └── Supply chain kırılganlık noktaları
│
├── SERMAYE AKIŞI (altın ark çizgileri)
│   ├── FDI (Doğrudan Yabancı Yatırım) akışları
│   ├── Portföy yatırımı akışları (carry trade rotaları)
│   ├── Kripto akışları (büyük borsalar arası)
│   └── Merkez bankası altın alım/satım
│
└── SİBER / DİJİTAL TEHDİT AKIŞI (kırmızı kesikli çizgiler)
    ├── APT gruplarının hedef haritası
    ├── Ransomware saldırı rotaları
    └── BGP hijack noktaları
```

**Ark çizgisi animasyonu:** Ticaret yönünde akan parçacıklar (particle flow). Hacim arttıkça parçacıklar hızlanır ve çoğalır. Supply chain kesintisi olduğunda çizgi kırmızıya döner ve "kırık" animasyonu gösterir.

#### B.3.5 Borsa Nabzı — Canlı Piyasa Saatleri

Küre üzerinde dünya borsaları **canlı nabız noktaları** olarak görünecek:

```
Borsa Nabız Katmanı:
├── 🟢 AÇIK BORSALAR: Parlak pulsing daire
│   ├── Boyut = günlük işlem hacmi
│   ├── Renk = günlük performans (yeşil/kırmızı gradient)
│   └── Her borsa noktasının yanında: Endeks + % değişim
│
├── 🟡 AÇILIŞ/KAPANIS YAKIN (15 dk): Sarı yanıp sönen
│
├── ⚫ KAPALI BORSALAR: Soluk, statik daire
│
└── Borsa Saat Bandı: Kürenin etrafında dönen 24 saat zaman şeridi
    ├── Hangi zaman diliminde hangi borsalar açık
    ├── Overlap saatleri vurgulanır (en yüksek likidite)
    └── "Market never sleeps" görsel efekti
```

**Borsa açıldığında:** Küre otomatik olarak o bölgeye hafif döner, borsa noktası "açılış" animasyonu yapar. Opening bell sesi (opsiyonel, kullanıcı tercihine bağlı).

#### B.3.6 Haber → Finansal Etki Haritalama

Wall Street / Bloomberg / Reuters / WSJ / FT / Economist haberleri gerçek zamanlı taranır:

```
Haber İşleme Pipeline:
│
├── 1. KAYNAK TARAMA
│   ├── Bloomberg Terminal Headlines (RSS/API)
│   ├── Reuters Eikon Haber Akışı
│   ├── Wall Street Journal Breaking
│   ├── Financial Times
│   ├── The Economist
│   ├── Fortune / Forbes
│   ├── Investing.com
│   ├── MarketWatch
│   └── Benzinga / Seeking Alpha
│
├── 2. NLP FİNANSAL ETKİ ANALİZİ
│   ├── Hangi hisse/endeks/emtia etkileniyor?
│   ├── Etki yönü: Pozitif / Negatif / Nötr
│   ├── Etki büyüklüğü: 1-100 skor
│   ├── Coğrafi konum çıkarımı
│   └── Sektör/endüstri sınıflandırması
│
├── 3. KÜRE MAPPING
│   ├── Coğrafi noktaya pin yerleştir
│   ├── Etkilenen hisselere bağlantı çizgileri çiz
│   ├── İlgili sektör endeksini belirle
│   └── Fırsat skoru hesapla
│
└── 4. KULLANICI ETKİLEŞİMİ
    ├── Pin'e tıkla → Haber detay kartı açılır
    ├── Kart içinde: Etkilenen endeks + alt şirketler
    ├── Çoklu grafik görünümü (tek hisse değil, sektör basket)
    ├── Kartı ayır (detach) → Ayrı pencere olarak tut
    └── "İzleme Listesine Ekle" butonu
```

#### B.3.7 Haber Tıklandığında Açılan Sayfa

Bir finans haberi kürede tıklandığında, açılan kart şunları gösterecek:

```
┌─────────────────────────────────────────────────────────┐
│ 📰 HABER BAŞLIĞI                                    [X] │
│ Kaynak: Bloomberg • 14:32 UTC • Finansal Etki: 87/100  │
├─────────────────────────────────────────────────────────┤
│                                                          │
│ [Haber Özeti - 2-3 cümle]                               │
│                                                          │
│ ═══ ETKİLENEN ENDEKS ═══                                │
│ 📊 S&P 500 Information Technology (+1.2%)               │
│ [─────────── Mini Grafik ───────────]                   │
│                                                          │
│ ═══ ETKİLENEN ŞİRKETLER ═══                            │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐                 │
│ │ AAPL     │ │ MSFT     │ │ NVDA     │                 │
│ │ +2.3%    │ │ +1.8%    │ │ +3.1%    │                 │
│ │ [chart]  │ │ [chart]  │ │ [chart]  │                 │
│ └──────────┘ └──────────┘ └──────────┘                 │
│ ┌──────────┐ ┌──────────┐                               │
│ │ GOOGL    │ │ TSM      │                               │
│ │ +0.9%    │ │ +4.2%    │                               │
│ │ [chart]  │ │ [chart]  │                               │
│ └──────────┘ └──────────┘                               │
│                                                          │
│ ═══ İLİŞKİLİ EMTIALAR ═══                              │
│ 🛢️ WTI Crude: $78.50 (+0.5%)                           │
│ 🥇 Gold: $2,650 (-0.2%)                                │
│                                                          │
│ [🔗 Detaylı Analiz] [📌 İzleme Listesi] [📤 Ayır]     │
└─────────────────────────────────────────────────────────┘
```

**Kritik:** Bu kart da sürüklenebilir, boyutlandırılabilir ve ayrı pencereye çıkarılabilir. Kullanıcı birden fazla haber kartını yan yana açıp karşılaştırabilir.

#### B.3.8 "Piyasa Ne Konuşuyor?" Overlay

Finans küresinin üzerinde, o an dünya finans medyasının en çok konuştuğu konuların **kelime bulutu + sıcaklık haritası** overlay'i:

```
Sıcaklık Haritası Mantığı:
├── Son 1 saatte en çok bahsedilen şirket/sektör/ülke
├── Mention sayısı → renk yoğunluğu (soğuk mavi → sıcak kırmızı)
├── Küre üzerinde ilgili coğrafi bölge parlıyor
└── Trend yönü ok işaretleriyle gösterilir (↑ pozitif, ↓ negatif)
```

---

### B.4 İki Kürenin Teknik Ayrımı

```typescript
// Küre modu enum
type GlobeMode = "MEDIA_NEWSROOM" | "FINANCE_NEURAL";

// Ortak 3D altyapı (MapLibre + Three.js)
// Fark: data layer'lar ve filtreleme mantığı

interface GlobeConfig {
  mode: GlobeMode;
  
  // MEDIA modu — tüm haberler, filtresiz
  media?: {
    categories: MediaCategory[];    // Tümü aktif
    showVideoOverlay: boolean;      // AP/Reuters video embed
    presenterMode: boolean;         // Sunucu spotlight modu
    autoRotate: boolean;            // Habere göre döndür
  };
  
  // FINANCE modu — yalnızca para fırsatı
  finance?: {
    minImpactScore: number;         // Varsayılan: 60
    showCurrencyZones: boolean;     // Para organizmalar
    showTradeFlows: boolean;        // Ticaret ağı ark çizgileri
    showExchangePulse: boolean;     // Borsa nabız noktaları
    showSupplyChainLinks: boolean;  // Tedarik zinciri
    showMediaHeatmap: boolean;      // "Piyasa ne konuşuyor?"
    tradeFlowCategories: TradeFlowCategory[]; // Petrol, gaz, tarım, vb.
  };
}

type TradeFlowCategory = 
  | "OIL"           // Petrol akışı
  | "NATURAL_GAS"   // Doğalgaz
  | "AGRICULTURE"   // Tarım/gıda
  | "SEMICONDUCTOR" // Yarı iletken / teknoloji
  | "CAPITAL_FLOW"  // Sermaye akışı / FDI
  | "RARE_EARTH"    // Nadir toprak elementleri
  | "PRECIOUS_METAL"// Değerli metaller
  | "ARMS_DEFENSE"; // Savunma sanayi

type MediaCategory =
  | "MILITARY"      // Askeri / savaş
  | "NUCLEAR"       // Nükleer / CTBTO
  | "GEOPOLITICAL"  // Jeopolitik
  | "CYBER"         // Siber güvenlik
  | "NATURAL_DISASTER" // Doğal afet
  | "SPORTS"        // Spor
  | "CULTURE"       // Kültür / eğlence
  | "FASHION"       // Moda
  | "SCIENCE_TECH"  // Bilim / teknoloji
  | "ECONOMY"       // Ekonomi
  | "HEALTH"        // Sağlık
  | "LEGAL_HR";     // Hukuk / insan hakları
```

### B.5 Küre Geçişi

Kullanıcı `/terminal`'de finans küresini görür. `/media` veya NUR TV'de medya küresini görür. Terminal içinde de Omni-Command ile geçiş yapılabilir:

```
Omni-Command:
  GLOBE FINANCE  → Finans nöral ağ küresi
  GLOBE MEDIA    → Medya haber küresi
  GLOBE TRADE    → Finans küresinde yalnızca ticaret akışları
  GLOBE EXCHANGE → Finans küresinde yalnızca borsa nabızları
  GLOBE CURRENCY → Finans küresinde yalnızca para zonları
```

---

## BÖLÜM C — İMPLEMENTASYON SPRINT PLANI

### Sprint 4A — Modüler UI Altyapısı (Öncelik: YÜKSEK)
1. `WindowManagerProvider` context oluştur
2. `ModPanel` bileşeni: drag + resize + minimize + maximize
3. Pop-out mekanizması (`window.open` + `BroadcastChannel`)
4. Layout kayıt/yükleme sistemi (`localStorage`)
5. Mevcut panelleri `ModPanel` ile sar (geopolitics, chart, AI, news)

### Sprint 4B — Finans Küresi Nöral Ağ (Öncelik: YÜKSEK)
1. Para zonları görselleştirmesi (currency zone polygons + pulsing)
2. Ticaret akışı ark çizgileri (Three.js CubicBezier + particle flow)
3. Borsa nabız noktaları + saat bandı
4. Finansal etki filtresi (FEF) NLP pipeline
5. Haber → hisse/endeks mapping motoru

### Sprint 5A — Medya Küresi (Öncelik: ORTA)
1. Medya kategori pin sistemi (12 kategori, renk kodlu)
2. Video overlay entegrasyonu (AP/Reuters embed)
3. Sunucu modu (TTS + küre spotlight sync)
4. GDELT/ACLED/RSS veri akışı entegrasyonu

### Sprint 5B — Polish & Preset (Öncelik: ORTA)
1. Layout preset'leri (Trading, Research, Media)
2. Küre geçiş animasyonları
3. Multi-monitor test ve optimizasyon
4. Performance: WebGL instancing, LOD for trade flows

---

## BÖLÜM D — GÜVENLİK & UYUMLULUK NOTLARI

- **Pop-out pencereler**: `window.opener` referansı temizlenir (`noopener` güvenliği). BroadcastChannel yalnızca aynı origin'de çalışır.
- **Haber NLP**: Tüm haber analizi istemci tarafında veya Ollama local'de yapılır. OpenRouter'a haber metni gönderilirken PII temizlenir.
- **Finansal tavsiye değildir**: Haber → hisse mapping sonuçları her zaman disclaimer ile gösterilir: "Bu bilgi yalnızca araştırma amaçlıdır. Yatırım tavsiyesi değildir."
- **§32 KWG**: Sistem yalnızca bilgi sunar, alım/satım emri vermez, portföy yönetimi yapmaz.
- **VIX Kapısı**: VIX ≥ 30 → Finans küresinde tüm "fırsat" label'ları gizlenir, yalnızca risk uyarıları gösterilir.

---

> **Bu döküman NUR_FINANCE_MASTER.md v8.2 güncellemesi olarak §5, §6, §7 bölümlerine entegre edilecektir.**
> **Fiyatlama güncellemesi bu dökümanın kapsamı dışındadır — ayrıca yapılacaktır.**
