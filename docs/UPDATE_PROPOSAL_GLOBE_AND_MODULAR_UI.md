# NUR FINANCE — MASTER MD GÜNCELLEME ÖNERİSİ v8.3
## Digital Twin Küre Ontolojisi + Event War-Room + Modüler Terminal UI

> **Tarih:** 2026-11-12 (v8.2 → v8.3 revizyonu)  
> **Yazar:** Furkan Nur  
> **Hedef:** MASTER.md §5 (Terminal OS), §6 (3D Küre), §7 (Medya İmparatorluğu) güncellemesi  
> **Öncelik:** Sprint 4–5–6 implementasyon kapsamı  
> **Revizyon notu:** v8.2 pin/harita yaklaşımı → v8.3 Ülke-Olarak-Obje (Digital Twin) ontolojisine, tek haber kartı → Çoklu Ekran Olay Savaş Odası'na, flat maliyet varsayımı → 3 Fazlı Gerçekçilik Kovasına yükseltildi.

---

## BÖLÜM A — MODÜLER SÜRÜKLE-BIRAK TERMİNAL UI

### A.1 Vizyon

Terminal OS'taki tüm paneller (küre, grafik, haber kartları, AI paneli, sipariş defteri, portföy görünümü, siber radar, war-room modülleri vb.) **bağımsız modüler pencereler** olarak çalışacak. Kullanıcı her bir paneli:

- **Sürükleyebilecek** (drag): başlık çubuğundan tutup ekranda istediği yere taşıyabilecek
- **Boyutlandırabilecek** (resize): kenarlardan ve köşelerden çekerek büyütüp küçültebilecek
- **Ayırabilecek** (detach/pop-out): ayrı bir tarayıcı penceresine çıkarıp ikinci/üçüncü monitöre taşıyabilecek
- **Kapatabilecek** (close): geçici olarak gizleyebilecek, Omni-Command ile geri açabilecek
- **Sabitleyebilecek** (pin/snap): grid'e snap edip tiling layout oluşturabilecek
- **Kaydedebilecek** (save layout): kişisel workspace düzenini kaydedip sonra geri yükleyebilecek

### A.2 Mevcut Kodla Entegrasyon

Sistem sıfırdan yazılmayacak. Mevcut altyapı üzerine kurulacak:

- **`useIDEStore.ts`**: Zaten `FloatingWindowConfig` tipi, `floatingWindows` state dizisi ve `popoutToNativeWindow` aksiyonu mevcut. Bunlar genişletilecek.
- **`FloatingWindowManager.tsx`**: Mevcut floating window bileşeni ModPanel'in temeli olacak.
- **`BroadcastChannel("nur_terminal_sync_v5")`**: Mevcut multi-window sync altyapısı korunacak, War-Room mesaj tipleri eklenecek.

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
- Pop-out (ayrı pencereye çıkar)
- Close (gizle, Omni-Command ile geri aç)

### A.4 Multi-Monitor Pop-Out Mekanizması

**Güvenlik:** `popoutToNativeWindow` içinde `noopener` kullanıldığında `window.opener` referansı yoktur. Bu nedenle tamamen `BroadcastChannel("nur_terminal_sync_v5")` heartbeat mekanizması kullanılacak:

```typescript
// Pop-out lifecycle mesajları
type PopoutMessage =
  | { type: "POPOUT_OPENED"; panelId: string; windowId: string }
  | { type: "POPOUT_CLOSED"; panelId: string }
  | { type: "POPOUT_HEARTBEAT"; windowId: string; timestamp: number }
  | { type: "TRIPLE_SYNC"; arcId: string; coords: [number, number]; tickers: string[] }
  | { type: "WAR_ROOM_ENTER"; eventId: string; eventType: string }
  | { type: "EDITORIAL_VIDEO_PUSH"; eventId: string; videoUrl: string };
```

Akış:
1. `window.open(url, '_blank', 'noopener')` ile yeni pencere açılır
2. Yeni pencere `POPOUT_OPENED` mesajı yayınlar
3. Ana pencere `POPOUT_HEARTBEAT` dinler — 10 saniye sessizlik = pencere kapanmış sayılır
4. Triple-Sync, War-Room ve Editorial push mesajları tüm açık pencerelere iletilir
5. Ayrılmış pencere kapatılırsa panel ana terminale geri döner

### A.5 Layout Preset Sistemi

Kullanıcıya hazır layout'lar sunulacak:
- **Trading Mode**: Grafik büyük, sipariş defteri sağda, portföy altta
- **Research Mode**: AI paneli geniş, küre sol, haber akışı sağ
- **Media Mode**: Küre tam ekran, haber kartları üstte float
- **War-Room Mode**: Olay odaklı 4 modül düzeni (bkz. Bölüm C)
- **Custom**: Kullanıcının kaydettiği kendi düzeni

Omni-Command: `LAYOUT TRADING`, `LAYOUT WARROOM`, `LAYOUT SAVE mysetup`, `LAYOUT LOAD mysetup`

Kayıt: `localStorage` + Zustand persist. Her profil `{ panels: ModPanelState[], gridSnap: boolean, name: string }`.

---

## BÖLÜM B — DİGİTAL TWİN KÜRE ONTOLOJİSİ (Ülke-Olarak-Obje)

### B.1 Temel Prensip

v8.2'deki pin/harita yaklaşımı yerine, küre üzerinde **her ülke bir yaşayan dijital ikiz obje** olacak. Hiyerarşi:

```
CountryObject (Ülke Digital Twin)
├── Merkez bankası politikası (faiz, bilanço, FX müdahale rejimi)
├── Makro göstergeler (TÜFE, GSYİH, işsizlik, 10Y tahvil getirisi)
├── Para birimi organizma (pulsing nabız, güç/zayıflık)
├── Ticaret anlaşmaları (FTA/BTA bağlantıları)
├── Ticaret ortakları (ikili hacimler, arz/talep)
│
├── SectorObject[] (Ülke içi sektörler)
│   ├── Enerji / Petrol & Gaz
│   ├── Yarı İletken / Teknoloji
│   ├── Savunma Sanayi
│   ├── Bankacılık / Finans
│   ├── Tarım / Gıda
│   ├── Madencilik / Hammadde
│   ├── Sağlık / İlaç
│   └── ... (GICS L1 sektörleri)
│   │
│   └── CompanyObject[] (Sektör içi şirketler)
│       ├── Hisse sembolü + borsa
│       ├── Fabrika/varlık coğrafi koordinatları
│       ├── Tedarik zinciri bağımlılıkları
│       ├── Son fiyat + %Δ
│       └── Sektör ağırlığı
│
└── SupplyChainEdge[] (Dış bağlantılar)
    ├── Hedef ülke/şirket
    ├── Akış tipi (petrol, gaz, tarım, yarı iletken, sermaye, silah)
    ├── Günlük/aylık hacim
    └── Kırılganlık skoru (chokepoint geçiş oranı)
```

### B.2 Kademeli Coğrafi Kapsam (Phased Rollout)

| Faz | Kapsam | Veri Kaynakları | Maliyet |
|-----|--------|----------------|---------|
| **Faz 1 (Şimdi)** | ABD, Çin, AB/Eurozone, İngiltere, Japonya, Kanada, Türkiye = **G7+TR** | FRED, ECB SDW, TCMB EVDS, SEC EDGAR, KAP, GDELT, USGS, Yahoo/Keyless OHLCV | **$0 — Tamamı ücretsiz/açık kaynak** |
| **Faz 2 (Büyüme)** | G20 + Stratejik Gelişen Piyasalar = **G29** | UN Comtrade ikili ticaret, ACLED, AIS denizcilik, Polygon/TwelveData | Pro abone geliriyle karşılanır |
| **Faz 3 (Ölçek)** | **195+ Ülke Tam Kapsam** | CEPII BACI, kurumsal tedarik zinciri matrisleri, lisanslı Reuters/AP/DJ, SAR uydu | Kurumsal gelirle karşılanır |

### B.3 Canlı Simülasyon + Tarihsel Arşiv

Her 5 dakikada bir + büyük olay anlarında `world_state_tick` yazılır:

```typescript
interface WorldStateTick {
  tickId: string;
  timestampUtc: string;
  trigger: "PERIODIC_5M" | "EVENT_DRIVEN";
  eventId?: string;
  countries: CountrySnapshot[];   // Aktif ülkelerin o anki durumu
  supplyChainEdges: EdgeSnapshot[]; // Ticaret akışları o anki durumu
  exchangeStates: ExchangeSnapshot[]; // Borsa açık/kapalı + hacim
}
```

**Amaçlar:**
- **Replay modu**: Kullanıcı geçmişe dönüp "Hürmüz krizi başladığında dünya neye benziyordu?" diye bakabilir
- **Neuro-Graph eğitimi**: Uzun vadede olay → piyasa tepkisi paternlerini öğrenen bir sinir ağı beslenir
- **Arşivleme**: 30 günden eski tick'ler Parquet formatında sıkıştırılıp cold storage'a taşınır

### B.4 Şok Yayılım Mekanizması (BFS Propagation)

Bir olay gerçekleştiğinde (örn. Hürmüz Boğazı kapanması):

```
Olay: "HORMUZ_STRAIT_BLOCKADE"
  │
  ├── SupplyChainEdge (Petrol: Orta Doğu → Avrupa) → KESİNTİ
  │   ├── SectorObject (AB Enerji) → ETKİ SKORU: 95
  │   │   ├── CompanyObject (Shell, TotalEnergies, BP) → KRİTİK
  │   │   └── CompanyObject (Lufthansa, Air France) → YÜKSEK (jet yakıtı)
  │   ├── SectorObject (AB Ulaşım) → ETKİ SKORU: 70
  │   └── CountryObject (Almanya, Fransa) → Makro baskı
  │
  ├── SupplyChainEdge (Petrol: Orta Doğu → Çin) → KESİNTİ
  │   ├── SectorObject (Çin Petrokimya) → ETKİ SKORU: 85
  │   └── SectorObject (Çin Ulaşım) → ETKİ SKORU: 60
  │
  ├── CompanyObject (Saudi Aramco, ADNOC) → Üretim tıkanıklığı
  │
  └── Dolaylı Etki:
      ├── Emtia: WTI/Brent spike, Doğalgaz (alternatif enerji) spike
      ├── FX: USD güçlenme (safe haven), TRY zayıflama (enerji ithalatçısı)
      ├── Savunma: Lockheed, Raytheon, BAE Systems → YÜKSELİŞ
      └── Sigorta: Maritime war-risk premium spike
```

Bu BFS yayılımı kürede **dalga animasyonu** olarak görselleştirilir: olay noktasından itibaren kırmızı halkalar genişler, etkilenen ülkelere ve sektörlere ulaştıkça renk değiştirir (kırmızı = zarar, yeşil = fayda).

---

## BÖLÜM B+ — KALICI KÜRE KATMANLARI (Her İki Kürede Daima Aktif)

> Bu katmanlar hem Medya Küresinde hem Finans Küresinde **kalıcı olarak** görünür. Olay bazlı değildir, kürenin temel görsel kimliğidir.

### B+.1 Fiziki Ülke Sınırları — Choropleth Harita

Her ülke **kendine özgü renkle** diğerinden ayrılacak. Düz bir dünya haritası değil, her ülkenin fiziki varlığının hissedildiği renkli sınır katmanı:

```
Fiziki Ülke Katmanı (THREE.Group: countryBordersGroup):
│
├── Veri Kaynağı: Natural Earth GeoJSON (110m veya 50m çözünürlük, ücretsiz)
├── Renklendirme Mantığı:
│   ├── Her ülke benzersiz pastel/koyu ton (komşu ülkeler farklı renk — 4-renk teoremi)
│   ├── Finans Küresinde: Renk tonu = Para birimi zonuna göre
│   │   ├── Dolar zonu ülkeleri: Yeşil tonları
│   │   ├── Euro zonu: Mavi tonları
│   │   ├── Yuan zonu: Kırmızı tonları
│   │   ├── Sterlin: Mor tonları
│   │   ├── Yen: Turuncu tonları
│   │   ├── TL: Turkuaz
│   │   └── Diğer: Gri tonları
│   └── Medya Küresinde: Renk tonu = Kıta bazlı (Avrupa=mavi, Asya=kırmızı, vb.)
│
├── Sınır Çizgisi: İnce parlak çizgi (glow effect) — ülke sınırları belirgin
├── Hover Efekti: Ülke üzerine gelince hafif parlama + ülke adı tooltip
├── Tıklama: CountryObject detay paneli açılır (Finans) veya o ülke haberleri (Medya)
│
└── THREE.js Implementasyon:
    ├── GeoJSON → THREE.ShapeGeometry (her ülke ayrı mesh)
    ├── MeshBasicMaterial + opacity: 0.3 (yarı saydam, küre altı görünsün)
    ├── Sınırlar: THREE.LineSegments (EdgesGeometry)
    └── GPU instancing ile 195 ülke performanslı render
```

### B+.2 Dünya Borsaları — Kalıcı Finansal Simge Pinleri

Her ülkenin ana borsası küre üzerinde **kalıcı simge pini** olarak konumlandırılır:

```
Borsa Pinleri (THREE.Group: exchangePinsGroup):
│
├── 🇺🇸 ABD
│   ├── 📍 NYSE — New York (40.7069°N, 74.0089°W) — 🗽 Liberty Bell ikonu
│   ├── 📍 NASDAQ — New York (40.7569°N, 73.9861°W) — 💻 Tech ikonu
│   └── 📍 CME — Chicago (41.8819°N, 87.6324°W) — 🌾 Emtia ikonu
│
├── 🇬🇧 İngiltere
│   └── 📍 LSE — Londra (51.5144°N, 0.0987°W) — 🏛️ Royal Exchange ikonu
│
├── 🇩🇪 Almanya
│   └── 📍 XETRA/Deutsche Börse — Frankfurt (50.1109°N, 8.6821°E) — 🦅 Kartal ikonu
│
├── 🇨🇭 İsviçre
│   └── 📍 SIX — Zürich (47.3769°N, 8.5417°E) — ⛰️ Alpler ikonu
│
├── 🇦🇹 Avusturya
│   └── 📍 Wiener Börse — Viyana (48.2082°N, 16.3738°E) — 🎵 Müzik ikonu
│
├── 🇫🇷 Fransa
│   └── 📍 Euronext Paris (48.8698°N, 2.3412°E) — 🗼 Eyfel ikonu
│
├── 🇯🇵 Japonya
│   └── 📍 TSE — Tokyo (35.6809°N, 139.7731°E) — ⛩️ Torii ikonu
│
├── 🇨🇳 Çin
│   ├── 📍 SSE — Şanghay (31.2331°N, 121.4694°E) — 🐉 Ejderha ikonu
│   └── 📍 SZSE — Shenzhen (22.5374°N, 114.0545°E) — 🏗️ Tech hub ikonu
│
├── 🇭🇰 Hong Kong
│   └── 📍 HKEX (22.2832°N, 114.1588°E) — 🏮 Fener ikonu
│
├── 🇮🇳 Hindistan
│   ├── 📍 NSE — Mumbai (18.9268°N, 72.8331°E) — 🕌 Taj ikonu
│   └── 📍 BSE — Mumbai (18.9295°N, 72.8330°E) — 🐘 Fil ikonu
│
├── 🇹🇷 Türkiye
│   └── 📍 Borsa İstanbul — İstanbul (41.0405°N, 28.9868°E) — 🌙 Hilal ikonu
│
├── 🇸🇦 Suudi Arabistan
│   └── 📍 Tadawul — Riyad (24.7136°N, 46.6753°E) — 🛢️ Petrol ikonu
│
├── 🇧🇷 Brezilya
│   └── 📍 B3 — São Paulo (23.5489°S, 46.6388°W) — ☕ Kahve ikonu
│
├── 🇰🇷 Güney Kore
│   └── 📍 KRX — Seul (37.5221°N, 126.9264°E) — 📱 Chip ikonu
│
├── 🇦🇺 Avustralya
│   └── 📍 ASX — Sidney (33.8688°S, 151.2093°E) — 🦘 Kanguru ikonu
│
├── 🇿🇦 Güney Afrika
│   └── 📍 JSE — Johannesburg (26.2041°S, 28.0473°E) — 💎 Elmas ikonu
│
├── 🇲🇽 Meksika
│   └── 📍 BMV — Mexico City (19.4326°N, 99.1332°W) — 🌮 Aztek ikonu
│
├── 🇸🇬 Singapur
│   └── 📍 SGX (1.2821°N, 103.8483°E) — 🦁 Merlion ikonu
│
└── ... (G29 kapsamında genişler)

Pin Görsel Spesifikasyonu:
├── Boyut: Borsa piyasa değerine orantılı (NYSE büyük, Wiener Börse küçük)
├── 3D sprite veya extruded ikon (THREE.Sprite + TextureLoader)
├── Altında: Borsa kodu + anlık endeks değeri + %Δ (opsiyonel, zoom seviyesine göre)
├── Pulsing: Borsa açıkken nabız atar, kapalıyken statik
└── Tıklama: O borsanın endeks grafiği + işlem gören büyük şirketler paneli açılır
```

### B+.3 NUR Finance Sanal Ofis Lokasyonları — Yayın Stüdyoları

Her dil kapasitemiz için o dilin ana finans merkezlerinde **NUR Finance sanal ofisi** konumlandırılır. Yayınlar "buradan veriliyor" gibi kürede zoom-in yapılır.

```
NUR Finance Sanal Ofis Ağı (THREE.Group: nurOfficesGroup):
│
├── 🇬🇧 İNGİLİZCE (EN) — 3 Ofis
│   ├── 📡 NUR London Bureau — Canary Wharf / LSE bölgesi
│   │   └── (51.5054°N, 0.0235°W) — Londra finans merkezi
│   ├── 📡 NUR New York Bureau — Wall Street / NYSE bölgesi
│   │   └── (40.7069°N, 74.0089°W) — ABD finans kalbi
│   └── 📡 NUR Chicago Bureau — CME / CBOT bölgesi
│       └── (41.8819°N, 87.6324°W) — Emtia merkezi
│
├── 🇩🇪 ALMANCA (DE) — 3 Ofis
│   ├── 📡 NUR Frankfurt Büro — Bankenviertel / Deutsche Börse
│   │   └── (50.1109°N, 8.6821°E) — Alman finans başkenti
│   ├── 📡 NUR Zürich Büro — Paradeplatz / SIX bölgesi
│   │   └── (47.3698°N, 8.5388°E) — İsviçre bankacılık merkezi
│   └── 📡 NUR Wien Büro — Wiener Börse bölgesi
│       └── (48.2082°N, 16.3738°E) — Avusturya finans
│
├── 🇹🇷 TÜRKÇE (TR) — 1 Ofis
│   └── 📡 NUR İstanbul Merkez — Borsa İstanbul / Maslak
│       └── (41.1087°N, 29.0197°E) — Türkiye finans merkezi
│
├── 🇨🇳 ÇİNCE (ZH) — 2 Ofis
│   ├── 📡 NUR Shanghai Bureau — Lujiazui / SSE bölgesi
│   │   └── (31.2400°N, 121.5000°E) — Çin finans merkezi
│   └── 📡 NUR Hong Kong Bureau — Central / HKEX
│       └── (22.2832°N, 114.1588°E) — Asya finans hub'ı
│
├── 🇯🇵 JAPONCA (JA) — 1 Ofis
│   └── 📡 NUR Tokyo Bureau — Nihonbashi / TSE bölgesi
│       └── (35.6809°N, 139.7731°E) — Japon finans merkezi
│
├── 🇮🇳 HİNTÇE (HI) — 1 Ofis
│   └── 📡 NUR Mumbai Bureau — Dalal Street / NSE bölgesi
│       └── (18.9268°N, 72.8331°E) — Hindistan finans merkezi
│
├── 🇸🇦 ARAPÇA (AR) — 2 Ofis
│   ├── 📡 NUR Dubai Bureau — DIFC / DFM bölgesi
│   │   └── (25.2100°N, 55.2783°E) — Körfez finans hub'ı
│   └── 📡 NUR Riyadh Bureau — King Abdullah Financial District
│       └── (24.7650°N, 46.6863°E) — Suudi finans merkezi
│
└── 🇪🇸 İSPANYOLCA (ES) — 3 Ofis
    ├── 📡 NUR Madrid Bureau — Palacio de la Bolsa
    │   └── (40.4168°N, 3.7038°W) — İspanya finans merkezi
    ├── 📡 NUR São Paulo Bureau — B3 / Faria Lima
    │   └── (23.5748°S, 46.6859°W) — Latin Amerika finans kalbi
    └── 📡 NUR Mexico City Bureau — BMV / Paseo de la Reforma
        └── (19.4284°N, 99.1677°W) — Meksika finans merkezi

TOPLAM: 8 Dil × 17 Sanal Ofis

Ofis Pin Görsel Spesifikasyonu:
├── İkon: NUR Finance logosu (altın hilal + kalkan) — 3D extruded
├── Boyut: Ana ofisler (İstanbul, NY, Londra) büyük; bölgesel ofisler orta
├── Renk: Altın/amber glow — diğer pinlerden ayırt edici
├── Pulse: 7/24 aktif nabız (yayın merkezleri hiç kapanmaz)
├── Label: "NUR [Şehir] • [Dil Kodu]" (ör. "NUR Frankfurt • DE")
├── Hover: Ofis detayı — dil, kapsam bölgesi, son yayın
│
├── YAYIN MODU (Broadcast Zoom):
│   ├── Yayın başladığında küre o ofise flyTo + smooth zoom-in
│   ├── Ofis pininin etrafında parlayan halka animasyonu
│   ├── "CANLI YAYIN" (LIVE) rozeti pin üzerinde
│   ├── Zoom seviyesi: Şehir seviyesine kadar iner
│   └── Sunucu TTS başladığında ofisten dünyaya "dalga" yayılır
│
└── NUR TV Entegrasyonu:
    ├── Video intro: Küre döner → ilgili ofise zoom → yayın başlar
    ├── Multi-ofis geçişi: "Şimdi Londra büromuzdan..." → flyTo Londra
    └── Stüdyo arka plan: Küre üzerinde o ofisin çevresi (şehir manzarası efekti)
```

### B+.4 Kültürel & Finansal Simge Detayları

Her ülkenin küre üzerinde o kültürü/ekonomiyi temsil eden ikonik simgesi:

```
Kültürel Simge Katmanı (zoom seviyesine göre görünür):
│
├── 🇺🇸 ABD: 🗽 Özgürlük Heykeli (Wall St), 🦅 Kartal (federal), 💵 Dolar işareti
├── 🇬🇧 İngiltere: 🏛️ Bank of England, 👑 Taç, 🎩 City of London
├── 🇩🇪 Almanya: 🦅 Federal Kartal, 🏭 Sanayi (Ruhr), 🍺 Bavyera
├── 🇨🇭 İsviçre: ⛰️ Alpler, 🏦 Banka kasası, ⌚ Saat
├── 🇫🇷 Fransa: 🗼 Eyfel, 🍷 Şarap (tarım), ✈️ Airbus (Toulouse)
├── 🇯🇵 Japonya: ⛩️ Torii, 🌸 Sakura, 🤖 Robot (teknoloji)
├── 🇨🇳 Çin: 🐉 Ejderha, 🏗️ Şanghay silüeti, 🍵 Çay yolu
├── 🇮🇳 Hindistan: 🕌 Taj Mahal, 🐘 Fil, 💻 Bangalore tech
├── 🇹🇷 Türkiye: 🌙 Hilal, 🕌 Ayasofya, 🌉 Boğaz Köprüsü
├── 🇸🇦 Suudi: 🛢️ Petrol kulesi, 🕋 Kabe, 🏜️ Çöl
├── 🇧🇷 Brezilya: ☕ Kahve, ⚽ Futbol, 🌴 Amazon
├── 🇰🇷 G.Kore: 📱 Samsung/SK Hynix, 🎶 K-pop, ☯️ Taegeuk
├── 🇦🇺 Avustralya: 🦘 Kanguru, ⛏️ Madencilik, 🏖️ Opera House
├── 🇿🇦 G.Afrika: 💎 Elmas, 🦁 Aslan, ⛏️ Altın madeni
├── 🇲🇽 Meksika: 🌮 Aztek takvimi, 🛢️ Pemex, 🏭 Maquiladora
├── 🇸🇬 Singapur: 🦁 Merlion, 🏙️ Marina Bay, 📦 Konteyner limanı
└── ... (her ülke eklendikçe genişler)

Görsel Kurallar:
├── Simgeler sadece yeterli zoom seviyesinde görünür (cluttering önleme)
├── Uzaktan: Yalnızca ülke rengi + borsa pini
├── Orta zoom: Kültürel simgeler belirir
├── Yakın zoom: Şirket/fabrika noktaları + detaylı etiketler
└── Level of Detail (LOD): THREE.LOD ile 3 seviye
```

---

### C.1 Konsept

v8.2'deki tek "etkilenen şirketler kartı" yerine, büyük bir olay tetiklendiğinde kullanıcı **4 modüllü çoklu monitör savaş odası düzenine** geçebilecek. Her modül bağımsız bir ModPanel — sürüklenebilir, boyutlandırılabilir, ayrı ekrana çıkarılabilir.

### C.2 War-Room Modülleri

```
┌─────────────────────────────────────────────────────────────────────────┐
│                                                                          │
│  EKRAN 1: KÜRE & CANLI OLAY RADARI              EKRAN 2A: ▲ ARTANLAR   │
│  ┌──────────────────────────────────┐            ┌──────────────────┐   │
│  │                                  │            │ Tailwinds        │   │
│  │   🌍 Küre — Hürmüz Boğazı      │            │                  │   │
│  │      odaklı zoom + bağlı        │            │ 🟢 Savunma +4.2% │   │
│  │      tiyatrolar                  │            │ 🟢 Enerji +3.8%  │   │
│  │                                  │            │ 🟢 Altın +1.9%   │   │
│  │   Canlı AIS/OSINT/uydu          │            │ 🟢 USD/TRY +0.8% │   │
│  │   güncelleme akışı               │            │                  │   │
│  │                                  │            │ [Nedensel ağırlık │   │
│  └──────────────────────────────────┘            │  + canlı %Δ]     │   │
│                                                   └──────────────────┘   │
│  EKRAN 2B: ▼ DÜŞENLER               EKRAN 3: EDİTORYAL VİDEO          │
│  ┌──────────────────┐               ┌──────────────────────────┐       │
│  │ Headwinds        │               │                          │       │
│  │                  │               │ NUR Merkez Masası        │       │
│  │ 🔴 Havayolu -5.1% │              │ Video Analiz Push        │       │
│  │ 🔴 Denizcilik -3.7%│             │                          │       │
│  │ 🔴 Petrokimya -2.9%│             │ [EDITORIAL_VIDEO_PUSH]   │       │
│  │ 🔴 EUR/USD -0.6% │               │ Trader işlemi bırakmadan│       │
│  │                  │               │ analizi izler            │       │
│  │ [Kırılganlık skoru│              │                          │       │
│  │  + canlı %Δ]     │               └──────────────────────────┘       │
│  └──────────────────┘                                                    │
│                                                                          │
│  EKRAN 4 (Laptop): Kullanıcının kendi broker'ı — Terminal dokunmaz     │
└─────────────────────────────────────────────────────────────────────────┘
```

### C.3 War-Room Tetikleme

```typescript
// Omni-Command veya otomatik tetikleme
type WarRoomTrigger =
  | { source: "OMNI_COMMAND"; command: "WARROOM HORMUZ" }
  | { source: "AUTO_FEF"; eventId: string; impactScore: number }; // FEF >= 80

// Tetiklendiğinde BroadcastChannel mesajı
{ type: "WAR_ROOM_ENTER", eventId: "hormuz-2026-11", eventType: "SUPPLY_CHAIN_DISRUPTION" }
```

War-Room modülleri:
- **`warroom-globe`**: Küre otomatik olay bölgesine flyTo + bağlı chokepoint'ları vurgular
- **`warroom-gainers`**: BFS yayılımından çıkan pozitif etki alan varlıklar (endeks, sektör, hisse, ülke) — canlı `%Δ` + nedensel ağırlık (causal impact score)
- **`warroom-losers`**: BFS yayılımından çıkan negatif etki alan varlıklar — kırılganlık skoru (vulnerability score)
- **`warroom-editorial`**: NUR merkez masasından video/analiz push — `EDITORIAL_VIDEO_PUSH` mesajıyla trader'ın açık çalışma alanında otomatik belirir

### C.4 §32 KWG & VIX Kalkanı

**KRİTİK GÜVENLİK KURALI:**
- War-Room modüllerinde **ASLA** "Al", "Sat", "Fırsat", "Buy", "Sell" etiketi yer ALMAZ
- Yalnızca **Causal Impact Score** ve **Vulnerability Score** gösterilir
- **VIX ≥ 30 olduğunda**: Tüm pozitif momentum etiketleri (`▲ Artanlar`) gizlenir, yalnızca likidite/risk uyarısı gösterilir
- Her modülde sabit disclaimer: *"Nur Finance stellt Research und Werkzeuge bereit — keine Anlageberatung und keine Vermögensverwaltung."*

---

## BÖLÜM D — İKİLİ KÜRE: MEDYA KÜRESİ vs. FİNANS KÜRESİ

### D.1 Temel Ayrım

| Özellik | MEDYA KÜRESİ | FİNANS KÜRESİ |
|---------|-------------|----------------|
| **Konum** | `/media`, NUR TV, sosyal medya çekim hunisi | `/terminal` içi |
| **Amaç** | Tüm dünya haberleri — üst huni müşteri çekimi | Yalnızca para fırsatı yaratan olaylar — alt huni dönüşüm |
| **Filtre** | Filtresiz — her haber | Finansal Etki Filtresi (FEF) ≥ 60 |
| **Ontoloji** | Pin/kategori bazlı (12 kategori) | Digital Twin (CountryObject → SectorObject → CompanyObject) |
| **Nükleer santral** | EVET — her zaman haber değeri var | SADECE uranium ETF / enerji fiyatını etkiliyorsa |
| **Ukrayna savaşı** | EVET — her gelişme | SADECE tahıl/enerji/savunma hisselerini hareket ettiriyorsa |
| **Konser/spor** | EVET — kültür haberi | HAYIR — bilet/lüks/havayolu endeksini etkilemiyorsa |
| **Hedef kitle** | İzleyici, abone, merak eden herkes | Trader, analist, kurumsal kullanıcı |

### D.2 MEDYA KÜRESİ — FT Weekend / WSJ Tarzı Üst Huni

#### D.2.1 Konsept

Medya küresi yalnızca bir haber haritası değil, **NUR Finance ekosistemine müşteri çeken üst huni (Top-of-Funnel)**. FT Weekend veya WSJ Magazine tarzında — finansla ilgilenmeyen kitleyi bile çekip, yavaşça terminale yönlendiren bir köprü.

#### D.2.2 Haber Kategorileri (12 Kategori)

- 🔴 **ASKERİ / SAVAŞ**: Çatışma bölgeleri, askeri harekatlar, ateşkes
- ☢️ **NÜKLEER / CTBTO**: Nükleer tesisler, IAEA, nükleer testler
- 🌍 **JEOPOLİTİK**: Diplomatik krizler, yaptırımlar, seçimler
- 💻 **SİBER**: Hacker saldırıları, veri ihlalleri, siber savaş
- 🌪️ **DOĞAL AFET**: Deprem, tsunami, kasırga, sel, yangın
- ⚽ **SPOR**: Büyük turnuvalar, olimpiyatlar, transfer haberleri
- 🎵 **KÜLTÜR / EĞLENCE**: Konserler, festivaller, ödül törenleri
- 👗 **MODA / LİFESTYLE**: Moda haftaları, lüks marka haberleri
- 🔬 **BİLİM / TEKNOLOJİ**: Uzay, keşifler, AI gelişmeleri
- 📊 **EKONOMİ**: Merkez bankası kararları, ekonomik veriler
- 🏥 **SAĞLIK**: Salgınlar, ilaç onayları, sağlık krizleri
- ⚖️ **HUKUK / İNSAN HAKLARI**: Büyük davalar, insan hakları

#### D.2.3 "Economic Footprint" Köprüsü

Her medya haberinin altında yumuşak bir finansal köprü:

```
📰 "Taylor Swift Eras Tour — İstanbul Konseri, 85.000 bilet tükendi"
    🏟️ Konum: Atatürk Olimpiyat Stadyumu, İstanbul
    
    💡 Economic Footprint:
    ├── 🏨 İstanbul turizm geliri tahmini: +€12M
    ├── ✈️ THY İstanbul seferleri: doluluk %94 (normalde %78)
    ├── 🎫 Live Nation (LYV): +2.1% haftalık
    └── 🔗 "Bu etkileri terminalde detaylı analiz et →"
```

Bu köprü, medya izleyicisini `/terminal`'e dönüştürme mekanizması.

#### D.2.4 İçerik Genişletmeleri

`omnichannelCatalog.ts` ve `CustomerMediaGallery.tsx` içine yeni şablonlar:
- **`WEEKEND_GUIDE`**: Hafta sonu küresel etkinlik rehberi (FT Weekend tarzı)
- **`GLOBAL_EVENTS`**: "Bu hafta dünyada neler oluyor?" 3D küre uçuş videoları
- **`PHOTO_ESSAY`**: Fotoğraf hikayesi formatında haber (National Geographic tarzı)

#### D.2.5 Video Entegrasyonu

- **NUR Video Generator**: Küre üzerinden otomatik haber klipleri (FFmpeg + TTS — Faz 1'de kendi üretimimiz)
- **Sunucu Modu**: AI TTS sunucu küre üzerindeki olayları anlatır, küre otomatik flyTo + zoom yapar
- **⚠️ AP Video Hub / Reuters Connect**: Lisanslı — **Faz 3'e ertelenmiştir**. Faz 1'de yalnızca kendi ürettiğimiz 3D küre medya videoları kullanılır.

#### D.2.6 Medya Küresi Veri Kaynakları (Faz 1 — Ücretsiz)

```
Faz 1 Ücretsiz Kaynaklar:
├── GDELT Project (küresel olay veritabanı, 15 dk güncelleme)
├── ACLED (çatışma verisi — Faz 1'de yalnızca G7+TR bölgesi)
├── USGS Earthquake API (deprem)
├── NOAA (hava olayları)
├── Kamu RSS Başlık+Link: AP, Reuters, BBC, Al Jazeera, Anadolu Ajansı
├── Wikipedia Current Events (yapılandırılmış güncel olaylar)
└── Ollama Local NLP: Haber → coğrafi konum + kategori çıkarımı
```

---

### D.3 FİNANS KÜRESİ — Digital Twin Nöral Ağ

#### D.3.1 Para Zonları — Yaşayan Organizmalar

Küre üzerinde her para birimi alanı **nefes alan bir organizma**:

```
Para Zonları Katmanı (THREE.Group: currencyZonesGroup):
│
├── 🇺🇸 DOLAR ZONU
│   ├── Polygon: Amerika kıtası + dolarize ekonomiler
│   ├── Renk: Yeşil gradient (koyu=güçlü, açık=zayıf) — DXY'ye bağlı
│   ├── Nabız: Fed bilanço büyüklüğü = organizma boyutu
│   ├── Nefes: DXY yükseliyor → genişle, düşüyor → büzül
│   └── Tentacles: Dolar swap hatları → diğer merkez bankalarına ark çizgisi
│
├── 🇪🇺 EURO ZONU
│   ├── Polygon: EU-27
│   ├── Renk: Mavi gradient — EUR/USD'ye bağlı
│   ├── Nabız: ECB bilançosu
│   └── İç bağlantılar: Target2 bakiyeleri ülkeler arası
│
├── 🇨🇳 YUAN ZONU
│   ├── Polygon: Çin + Belt & Road ortakları
│   ├── Renk: Kırmızı gradient — USD/CNY + PBOC müdahaleleri
│   └── Belt & Road: Altyapı yatırım hatları küre üzerinde
│
├── 🇯🇵 YEN ZONU  │  🇬🇧 STERLİN ZONU  │  🇹🇷 TL ZONU  │  🇮🇳 RUPİ ZONU
└── ... (her para birimi CountryObject'ten türetilir)
```

**Animasyon:**
- Para birimi güçleniyorsa → organizma genişler, renk koyulaşır
- Zayıflıyorsa → organizma büzülür, renk solar
- Merkez bankası faiz kararı yaklaşıyorsa → organizma titrer (alert pulse)

#### D.3.2 Ticaret Ağı — Nöral Network (SupplyChainEdge Görselleştirmesi)

```
Ticaret Ağı Katmanları (THREE.Group: supplyChainArcsGroup):
│
├── PETROL AKIŞI (turuncu ark + parçacık akışı)
│   ├── Kalınlık = günlük varil hacmi (SupplyChainEdge.dailyVolume)
│   ├── Parçacık hızı = spot fiyat değişimi
│   ├── Chokepoint vurgusu: Hürmüz, Süveyş, Malakka, Babülmendep
│   └── KESİNTİ: Çizgi kırmızıya döner + "kırık" animasyonu
│
├── DOĞALGAZ AKIŞI (mavi ark)
│   ├── LNG tanker rotaları
│   └── Boru hatları (Nord Stream, TurkStream, TAP)
│
├── TARIM / GIDA TİCARETİ (yeşil ark)
│   ├── Tahıl koridorları (Ukrayna → Mısır, Türkiye)
│   └── Soya, kahve, kakao rotaları
│
├── YARI İLETKEN / TEKNOLOJİ (mor ark)
│   ├── TSMC (Tayvan) → Dünya
│   ├── ASML (Hollanda) → Tayvan, Güney Kore
│   └── Nadir toprak (Çin → Dünya)
│
├── SERMAYE AKIŞI (altın ark)
│   ├── FDI akışları
│   ├── Carry trade rotaları
│   └── Merkez bankası altın alım/satım
│
└── SİBER TEHDİT AKIŞI (kırmızı kesikli)
    ├── APT hedef haritası
    └── Ransomware rotaları
```

**Parçacık animasyonu:** `THREE.Points` ile ticaret yönünde akan parçacıklar. Hacim arttıkça parçacık sayısı ve hızı artar. Supply chain kesintisi olduğunda çizgi kırmızıya dönüp "kırılma" animasyonu gösterir.

#### D.3.3 Borsa Nabzı — Canlı Piyasa Saatleri

```
Borsa Nabız Katmanı (THREE.Group: boursePulseGroup):
│
├── 🟢 AÇIK BORSALAR: Parlak pulsing daire
│   ├── Boyut = günlük işlem hacmi
│   ├── Renk = günlük performans (yeşil/kırmızı gradient)
│   └── Yanında: Endeks sembolü + % değişim
│
├── 🟡 AÇILIŞ/KAPANIS YAKIN (15 dk): Sarı yanıp sönen
│
├── ⚫ KAPALI BORSALAR: Soluk, statik daire
│
└── 24 Saat Zaman Bandı: Kürenin ekvatorunda dönen şerit
    ├── Overlap saatleri vurgulanır (Londra-NY: en yüksek likidite)
    └── Borsa açıldığında flyTo + açılış animasyonu
```

#### D.3.4 Finansal Etki Filtresi (FEF)

Her haber/olay şu süzgeçten geçer:

```
Haber → NLP Analiz → Finansal Etki Skoru (FEF: 0-100)
│
├── FEF >= 80 → WAR-ROOM OTOMATİK TETİKLENİR
├── FEF >= 60 → KÜREde GÖSTER (pin + BFS yayılım)
├── FEF 30-59 → Yalnızca filtre açıksa göster (dim pin)
└── FEF < 30  → GÖSTERME (yalnızca medya küresinde kalır)

FEF Bileşenleri:
├── Doğrudan etkilenen hisse/endeks var mı? (+30)
├── Sektörel/supply chain etkisi? (+20)
├── Merkez bankası / para politikası? (+25)
├── Emtia fiyat etkisi? (+20)
├── Bloomberg/Reuters/WSJ haber yapıyor mu? (+15)
├── Hacim anomalisi tetikledi mi? (+20)
└── VIX / korku endeksi etkisi? (+10)
```

#### D.3.5 "Piyasa Ne Konuşuyor?" Sıcaklık Haritası

Finans medyasının (Bloomberg, Reuters, WSJ, FT, Economist, Fortune, Investing.com, MarketWatch) son 1 saatte en çok konuştuğu konuların küre üzerinde sıcaklık haritası overlay'i:
- Mention sayısı → renk yoğunluğu (soğuk mavi → sıcak kırmızı)
- İlgili coğrafi bölge parlar
- Trend yönü ok işaretleriyle (↑↓)

**⚠️ Maliyet notu:** Bloomberg Terminal, Reuters Eikon, WSJ, FT, Economist tam metin erişimi **lisanslı ve ücretlidir**. Faz 1'de yalnızca kamu RSS başlık+link taranır. Tam metin NLP analizi Faz 3'e ertelenir.

#### D.3.6 Mevcut Kodla Entegrasyon

Mevcut `geoFinancialBridge.ts` ve `NurEarth3DGlobe.tsx` içindeki 16 katman korunur. Üç yeni eklemeli `THREE.Group` eklenir:

```typescript
// NurEarth3DGlobe.tsx içine ekleme
const currencyZonesGroup = new THREE.Group();   // Para organizmalar
const supplyChainArcsGroup = new THREE.Group();  // Ticaret ağı arkları
const boursePulseGroup = new THREE.Group();      // Borsa nabız noktaları

scene.add(currencyZonesGroup);
scene.add(supplyChainArcsGroup);
scene.add(boursePulseGroup);
```

#### D.3.7 Küre Modu Geçişi

```
Omni-Command:
  GLOBE FINANCE   → Finans Digital Twin küresi (varsayılan terminalde)
  GLOBE MEDIA     → Medya haber küresi
  GLOBE TRADE     → Finans küresinde yalnızca ticaret arkları
  GLOBE EXCHANGE  → Finans küresinde yalnızca borsa nabızları
  GLOBE CURRENCY  → Finans küresinde yalnızca para zonları
  GLOBE WARROOM   → War-Room moduna gir (son büyük olaya odaklan)
```

---

## BÖLÜM E — YOĞUNLUK ODAKLI DİNAMİK BÜTÇE DÖNGÜSÜ (EventAttentionTelemetry)

### E.1 Konsept (v8.2'de yoktu)

Her olayda kullanıcı etkileşim telemetrisi toplanır:

```typescript
interface EventAttentionTelemetry {
  eventId: string;
  activeViewers: number;           // Kaç kullanıcı bu olaya bakıyor
  concurrentPopouts: number;       // Kaç pop-out pencere açık
  avgDwellSeconds: number;         // Ortalama bakma süresi
  watchlistAttachments: number;    // Kaç kişi izleme listesine ekledi
  traderTierWeight: number;        // Bakan kullanıcıların tier ağırlığı (pro > observer)
}

// Hesaplama
TraderDensityScore = (activeViewers * 0.3) + (watchlistAttachments * 0.4) + (traderTierWeight * 0.3)
```

### E.2 Bütçe Yönlendirme

| TraderDensityScore | Aksiyon |
|--------------------|---------|
| **≥ Yüksek Eşik** | AI/OSINT/quant araştırma bütçesi artır: çok kaynaklı doğrulama, supply chain alt şirket kırılımı, sık güncelleme (her 30 sn) |
| **Orta** | Standart güncelleme döngüsü (5 dk), tek kaynak |
| **≤ Düşük Eşik** | Pahalı gerçek zamanlı araştırma kısılır → olay Sosyal Medya İçerik Motoru'na yönlendirilir (medya küresi + video üretimi için) |

**İSTİSNASIZ KURAL:** Trader yoğunluğu ne olursa olsun, her olayın yapısal özeti (`eventId`, koordinat, etkilenen varlıklar, T0/T+24h fiyat etkisi) **Globe Map Neuro-Graph arşivine** loglanır. Hiçbir olay kaybolmaz.

---

## BÖLÜM F — 3 FAZLI GERÇEKÇİLİK KOVASI

### Faz 1 — $0 / Açık Kaynak (ŞİMDİ KODLANABİLİR)

| Modül | Detay |
|-------|-------|
| **ModPanel + WindowManager** | Sürükle-bırak, resize, pop-out (`BroadcastChannel`) |
| **War-Room 4 modül** | `warroom-globe`, `warroom-gainers`, `warroom-losers`, `warroom-editorial` |
| **G7+TR CountryObject** | FRED, ECB SDW, TCMB EVDS, SEC EDGAR, KAP |
| **Para zonları organizma** | DXY/EUR/CNY/JPY/GBP/TRY FX feed → pulsing polygon |
| **Borsa nabız noktaları** | Borsa açık/kapalı saatleri (hardcoded UTC), hacim yahoo/keyless |
| **Ticaret ağı temel arklar** | FRED ikili ticaret verisi (yıllık), statik rota + canlı emtia fiyat rengi |
| **FEF (Finansal Etki Filtresi)** | Ollama local NLP → haber-hisse mapping |
| **Medya küresi 12 kategori** | GDELT, USGS, NOAA, kamu RSS başlık+link |
| **Video üretimi** | FFmpeg + msedge-tts ile kendi 3D küre medya videoları |
| **EventAttentionTelemetry** | Client-side sayaçlar + localStorage |
| **Neuro-Graph loglama** | world_state_ticks → Supabase / JSON dosya arşivi |
| **Layout preset'leri** | Trading, Research, Media, War-Room, Custom |

### Faz 2 — Pro Abone Geliriyle (BÜYÜME DÖNEMİ)

| Modül | Detay |
|-------|-------|
| **G29 ülke genişlemesi** | UN Comtrade ikili ticaret ağları |
| **Canlı AIS denizcilik** | Gemi/tanker takibi (MarineTraffic API veya AIS açık veri) |
| **Ücretli piyasa verisi** | Polygon.io veya TwelveData (gerçek zamanlı borsa nabzı) |
| **Otomatik bulut compute** | Yüksek yoğunlukta sunucu ölçekleme |
| **Gelişmiş BFS simülasyon** | Gerçek zamanlı supply chain şok yayılımı |
| **Replay modu** | Geçmiş world_state_ticks'i 3D kürede oynat |

### Faz 3 — Kurumsal Ölçek (TAM KAPSAM)

| Modül | Detay |
|-------|-------|
| **195+ ülke tam kapsam** | CEPII BACI, kurumsal tedarik zinciri matrisleri |
| **Lisanslı haber kaynakları** | Reuters, AP, Dow Jones, FT tam metin + video embed |
| **SAR uydu görüntüleme** | Ticari uydu verisi entegrasyonu |
| **GPU Neuro-Graph eğitimi** | GNN (Graph Neural Network) ile olay → piyasa tahmin modeli |
| **Kurumsal FCDS entegrasyonu** | B2B müşteriler için özel küre instance'ları |

---

## BÖLÜM F+ — 3D KÜRE GEÇİŞ OPTİMİZASYONU (Kritik UX Sorunu)

> **Mevcut Problem:** Haberden habere geçişlerde küre "piksel piksel teleport" yapıyor — bir noktadan diğerine anlık atlar, dünya üzerinde seyahat hissi vermiyor. Kullanıcı dünyayı uçarak gezdığını hissetmeli, ışınlanmayı değil.

### F+.1 Teşhis — Mevcut Kodda 3 Kritik Sorun

**Sorun 1: İki ayrı küre, iki ayrı kamera sistemi, senkronizasyon yok**

Projede iki ayrı 3D küre bileşeni var ve ikisinin kamera geçiş mantığı tamamen farklı:

- **`NurEarth3DGlobe.tsx`** (Three.js küresi): `targetCamRef` + frame-başına lerp
  ```typescript
  // Satır 1335 — exponential lerp, sabit hız faktörü
  const camLerp = 1 - Math.exp(-1.8 * dt);
  rot.yaw += (targetCamRef.current.yaw - rot.yaw) * camLerp;
  ```
  **Problem:** `1.8` hız faktörü mesafeden bağımsız. İstanbul → Londra (2.500 km) ile İstanbul → Tokyo (8.500 km) aynı sürede geçiyor. Kısa mesafe çok hızlı, uzun mesafe çok yavaş.

- **`GoogleEarth3DMapLibre.tsx`** (MapLibre küresi): `mapRef.current.flyTo()`
  ```typescript
  // Satır 373 — MapLibre built-in flyTo, sabit 3800ms duration
  mapRef.current.flyTo({
    center: [t.lon, t.lat],
    zoom: t.zoom,
    pitch: t.pitch,
    bearing: 20,
    duration: 3800,
    essential: true,
  });
  ```
  **Problem:** 3800ms sabit süre. Yakın noktalar gereksiz yavaş, uzak noktalar çok hızlı geçiyor.

**Sorun 2: Auto-Director 25 saniye sabit interval — akıllı kuyruk yok**

```typescript
// NurEarth3DGlobe.tsx satır 786-791
const interval = setInterval(() => {
  const nextHotspot = strategicHotspots[currentIndex % strategicHotspots.length];
  currentIndex++;
  flyToEntity(nextHotspot);  // Önceki geçiş bitmeden yeni geçiş tetiklenebilir!
}, 25000);
```

**Problemler:**
- Bir geçiş tamamlanmadan sonraki geçiş tetiklenebilir → kamera titrer
- İlk haber her zaman nükleer/CRITICAL çünkü `strategicHotspots` filtresi sadece yüksek riskli olayları alıyor, sıralama akıllı değil
- 25 saniye sabit — uzak geçişte yetersiz, yakın geçişte gereksiz uzun bekleme

**Sorun 3: Uydu tile preloading yok**

```typescript
// NurEarth3DGlobe.tsx satır 720
updateSatelliteTile(entity.lat, entity.lon, satelliteZoomLevel);
```
Uydu tile'ı geçiş başladıktan SONRA yükleniyor. Kamera hedefe vardığında tile henüz download olmamış olabilir → pikselleşmiş/boş görüntü.

### F+.2 Çözüm — Sinematik Geçiş Motoru

#### F+.2.1 Mesafeye Bağlı Adaptif Süre

```typescript
interface CinematicFlyConfig {
  startCoords: [number, number];     // [lat, lon]
  endCoords: [number, number];       // [lat, lon]
  distanceKm: number;                // Haversine mesafe
  duration: number;                  // Hesaplanmış süre (ms)
  maxAltitude: number;               // Uçuş tavanı (uzak = daha yüksek)
  easing: "easeInOutCubic";          // Doğal uçuş hissi
  tilePreloadRadius: number;         // Hedef çevresinde önceden yüklenecek tile yarıçapı
}

function calculateFlightParams(from: [number, number], to: [number, number]): CinematicFlyConfig {
  const distanceKm = haversineDistance(from, to);
  
  // Mesafeye bağlı adaptif süre:
  // < 500 km:    2.000 ms (hızlı, yakın)
  // 500-2000 km: 3.000 ms (orta)
  // 2000-5000:   4.500 ms (uzun yolculuk hissi)
  // 5000-10000:  6.000 ms (kıtalar arası)
  // > 10000:     7.500 ms (dünya turu)
  const duration = Math.min(7500, Math.max(2000, 2000 + distanceKm * 0.55));
  
  // Uzak uçuşlarda kamera yukarı çıkar (yay eğrisi), dünyanın küreselliğini gösterir
  const maxAltitude = distanceKm > 3000 ? 3.5 : distanceKm > 1000 ? 2.8 : 2.2;
  
  return {
    startCoords: from,
    endCoords: to,
    distanceKm,
    duration,
    maxAltitude,
    easing: "easeInOutCubic",
    tilePreloadRadius: distanceKm > 3000 ? 4 : 2,
  };
}
```

#### F+.2.2 Yay Eğrisi Uçuş Yolu (Arc Flight Path)

Kamera düz çizgide değil, **yay eğrisi** üzerinde hareket edecek — tıpkı bir uçak gibi:

```
Yakın mesafe (İstanbul → Ankara):
Kamera: ── hafif yukarı ──▷ hedef
Yükseklik:    ╱‾‾╲
             ╱    ╲
        ────╱      ╲────

Uzak mesafe (İstanbul → Tokyo):
Kamera:           yüksek yay
Yükseklik:       ╱‾‾‾‾‾‾‾╲
                ╱          ╲
           ────╱            ╲────
Dünya eğrisi görünür, kıtalar aşılır
```

```typescript
// Animate loop içinde (NurEarth3DGlobe.tsx satır ~1334)
if (flightInProgress) {
  const t = clamp01((now - flightStartTime) / flight.duration);
  const eased = easeInOutCubic(t);
  
  // Yaw ve Pitch: spherical lerp (SLERP) — dünya yüzeyinde doğal geçiş
  rot.yaw = slerp(flight.startYaw, flight.endYaw, eased);
  rot.pitch = slerp(flight.startPitch, flight.endPitch, eased);
  
  // Zoom: Yay eğrisi — ortada yukarı çık, iniş/kalkış doğal
  const arcHeight = Math.sin(eased * Math.PI) * flight.arcAmplitude;
  curZoom = lerp(flight.startZoom, flight.endZoom, eased) - arcHeight;
  
  if (t >= 1.0) {
    flightInProgress = false;
    onFlightComplete(); // Kuyruktan sonraki uçuşu tetikle
  }
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
```

#### F+.2.3 Akıllı Uçuş Kuyruğu (Flight Queue)

Auto-Director artık sabit interval değil, **kuyruk tabanlı** çalışacak:

```typescript
interface FlightQueue {
  queue: QueuedFlight[];
  currentFlight: ActiveFlight | null;
  dwellTimeMs: number;  // Hedefe vardıktan sonra bekleme süresi (haber okuma)
}

interface QueuedFlight {
  entity: GeoEntity;
  priority: number;       // Yüksek priority = önce uç
  scheduledAt: number;
  preloadStarted: boolean; // Tile preload başladı mı?
}

// Auto-Director Akışı:
// 1. Mevcut uçuş tamamlanır
// 2. dwellTimeMs (varsayılan 8-15 sn) kadar hedefe bakar (haber okuma süresi)
// 3. Bekleme süresinin SON 3 saniyesinde sonraki hedefin tile'larını preload et
// 4. Bekleme bitince sonraki hedefe sinematik uçuş başlat
// 5. Tekrar 1'e dön

// İlk haber seçimi — artık hep nükleer değil:
function selectInitialEntity(entities: GeoEntity[]): GeoEntity {
  // En yüksek riskli olay DEĞİL — en "güncel" olay
  // Sıralama: son 1 saatteki olaylar > son 6 saat > eski
  // İçlerinde: OSINT_EVENT > CONFLICT > NUCLEAR > CHOKEPOINT
  // Aynı puanlılardan rastgele seç (her açılışta farklı başla)
  const scored = entities.map(e => ({
    entity: e,
    score: recencyScore(e) * 0.6 + diversityScore(e) * 0.4
  }));
  scored.sort((a, b) => b.score - a.score);
  // Top-3'ten rastgele → her açılışta farklı giriş
  const topN = scored.slice(0, 3);
  return topN[Math.floor(Math.random() * topN.length)].entity;
}
```

#### F+.2.4 Tile Preloading — Hedef Bölge Önceden Yüklensin

```typescript
// Sonraki hedefe uçuş başlamadan ÖNCE tile'ları preload et
function preloadTargetTiles(lat: number, lon: number, zoomLevel: number, radius: number) {
  // Hedef koordinatın çevresindeki tile URL'lerini hesapla
  const tileCoords = calculateSurroundingTiles(lat, lon, zoomLevel, radius);
  
  // Image preload — browser cache'e al
  for (const tc of tileCoords) {
    const url = buildSatelliteTileUrl(tc.x, tc.y, tc.z);
    const img = new Image();
    img.src = url; // Browser otomatik cache'ler
  }
}

// Preload zamanlaması:
// - Auto-Director: Mevcut haberdeki bekleme süresinin son 3 saniyesinde
// - Kullanıcı tıklaması: Hemen (tıklama anında preload başla, uçuş paralel)
// - War-Room: WAR_ROOM_ENTER mesajıyla birlikte olay bölgesi tile'ları toplu preload
```

#### F+.2.5 GoogleEarth3DMapLibre.tsx Düzeltmesi

MapLibre küresinde de sabit 3800ms yerine adaptif süre:

```typescript
// Eski (sabit süre):
mapRef.current.flyTo({ center: [t.lon, t.lat], duration: 3800 });

// Yeni (mesafeye bağlı):
const prevCenter = mapRef.current.getCenter();
const distKm = haversineDistance(
  [prevCenter.lat, prevCenter.lng],
  [t.lat, t.lon]
);
const duration = Math.min(7500, Math.max(2000, 2000 + distKm * 0.55));

mapRef.current.flyTo({
  center: [t.lon, t.lat],
  zoom: t.zoom,
  pitch: t.pitch,
  bearing: t.bearing ?? 20,
  duration,
  essential: true,
  // MapLibre'ın kendi curve parametresi — yay yüksekliğini kontrol eder
  curve: distKm > 3000 ? 1.8 : 1.42,
  // Easing fonksiyonu
  easing: (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
});
```

### F+.3 Performans Bütçesi

| Metrik | Hedef | Mevcut |
|--------|-------|--------|
| Geçiş sırasında FPS | ≥ 30 fps (i5-7200U'da) | Değişken, düşüşler oluyor |
| Tile yükleme | Hedef bölge varışta hazır | Varıştan SONRA yükleniyor |
| Geçiş süresi | 2-7.5 sn (mesafeye bağlı) | 3.8 sn sabit |
| Geçiş hissi | Uçak gibi yay eğrisi | Düz çizgi teleport |
| İlk haber | Güncelliğe göre, rastgele | Her zaman nükleer/CRITICAL |
| Art arda geçiş | Kuyruk, önceki bitmeden sonraki başlamaz | Üst üste binebilir |

### F+.4 Etkilenen Dosyalar

1. **`src/components/geopolitics/NurEarth3DGlobe.tsx`**:
   - `flyToEntity()` → `cinematicFlyTo()` ile değiştir
   - `animate()` loop: exponential lerp → arc flight + easeInOutCubic
   - `setInterval(25000)` → FlightQueue sistemi
   - `selectInitialEntity()` fonksiyonu ekle (rastgele güncel seçim)
   - Tile preload mekanizması ekle

2. **`src/components/geopolitics/GoogleEarth3DMapLibre.tsx`**:
   - `flyToTarget()`: sabit `duration: 3800` → `calculateFlightParams()` adaptif süre
   - `curve` parametresi: mesafeye bağlı yay yüksekliği
   - Easing fonksiyonu ekle

3. **Yeni dosya: `src/lib/geo/cinematicFlight.ts`**:
   - `haversineDistance()` — iki nokta arası km
   - `calculateFlightParams()` — adaptif süre/yay hesaplama
   - `FlightQueue` class — akıllı geçiş kuyruğu
   - `preloadTargetTiles()` — önceden tile yükleme
   - `easeInOutCubic()`, `slerp()` — easing/interpolasyon fonksiyonları
   - `selectInitialEntity()` — akıllı ilk haber seçimi

---

## BÖLÜM G — GÜVENLİK & UYUMLULUK

- **Pop-out pencereler**: `noopener` + `BroadcastChannel` heartbeat. `window.opener` referansı ASLA kullanılmaz.
- **Haber NLP**: Tüm analiz Ollama local'de yapılır. OpenRouter'a gönderilirken PII temizlenir.
- **§32 KWG**: War-Room dahil hiçbir yerde "Al/Sat/Fırsat" etiketi kullanılmaz. Yalnızca Causal Impact / Vulnerability Score.
- **VIX ≥ 30 Kalkanı**: Tüm pozitif momentum etiketleri gizlenir, yalnızca risk/likidite uyarısı.
- **Disclaimer her zaman görünür**: *"Nur Finance stellt Research und Werkzeuge bereit — keine Anlageberatung und keine Vermögensverwaltung."*
- **Filtre**: |aylık getiri| > %50 → DIŞLA
- **Telemetri**: EventAttentionTelemetry yalnızca aggregate sayaçlar toplar, bireysel kullanıcı davranışı izlemez (GDPR uyumlu).
- **Arşiv**: world_state_ticks kişisel veri içermez, yalnızca piyasa/coğrafi durum anlık görüntüsü.

---

> **Bu döküman NUR_FINANCE_MASTER.md v8.3 güncellemesi olarak §5, §6, §7 bölümlerine entegre edilecektir.**  
> **Fiyatlama güncellemesi bu dökümanın kapsamı dışındadır — kullanıcı tarafından ayrıca yapılacaktır.**  
> **v8.2 → v8.3 farkı:** Pin haritası → Digital Twin ontolojisi, tek kart → War-Room 4 modül, flat maliyet → 3 fazlı kova, yeni: EventAttentionTelemetry + Neuro-Graph arşiv + Medya üst huni stratejisi.
