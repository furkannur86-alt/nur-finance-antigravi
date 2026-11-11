# NUR FINANCE WEB SİTESİ — TER TEMİZ TASLAK V1

> **Yazar:** Claude Opus 4.6  
> **Tarih:** 2026-11-11  
> **Felsefe:** Zuckerberg Walled Garden + Globe-as-Newsroom + Gerçek Araçlar  
> **Kural:** Fantezi YOK. Var olmayan özellik gösterilmez. §32 KWG ihlali YOK.

---

## TASARIM FELSEFESİ

Üç temel ilke:

1. **DÜRÜSTLÜK:** Sayfada gördüğün her şey gerçek çalışır. Sahte fiyat yok, sahte indirme linki yok, var olmayan özellik yok.
2. **WALLED GARDEN:** Kullanıcı siteye girdiğinde ihtiyacı olan her şeyi burada bulsun — haber, araç, rapor, analiz, topluluk. Dışarı çıkma sebebi kalmasın.
3. **DÖNÜŞÜM HUNİSİ:** Her sayfa bir sonraki adıma yönlendirir. Platform içeriği → Web sitesi → PDF rapor → Email capture → Free terminal → Pro üyelik.

---

## SAYFA HARİTASI (TEMİZ)

### KATMAN 1 — HERKES GÖRÜR (Giriş yapmadan)

```
nurfinance.com/                     → Ana sayfa (landing)
nurfinance.com/media                → Video galerisi (müşteri yüzü)
nurfinance.com/reports              → Günlük PDF raporlar (lead magnet)
nurfinance.com/reports/[market]     → Pazar bazlı rapor (TR, DE, US, JP...)
nurfinance.com/tools                → Ücretsiz araçlar (vergi, emeklilik)
nurfinance.com/tools/tax            → Vergi optimizasyonu hesaplayıcı
nurfinance.com/tools/retirement     → Emeklilik planlayıcı
nurfinance.com/cyber-defense        → Siber savunma (phishing tarayıcı)
nurfinance.com/earth                → NUR Earth 3D önizleme (küre demo)
nurfinance.com/pricing              → Fiyatlandırma sayfası (ayrı, temiz)
nurfinance.com/status               → Sistem sağlık durumu
nurfinance.com/about                → Hakkımızda (şirket, ekip, vizyon)
```

### KATMAN 2 — KAYIT GEREKTİRİR (Free tier)

```
nurfinance.com/terminal             → Free terminal (kayıt sonrası)
nurfinance.com/terminal/pro         → Pro terminal (ücretli)
nurfinance.com/auth/login           → Giriş
nurfinance.com/auth/register        → Kayıt
```

### KATMAN 3 — YASAL (Zorunlu, Almanca)

```
nurfinance.com/impressum            → Künye
nurfinance.com/datenschutz          → Gizlilik politikası
nurfinance.com/agb                  → Genel şartlar
nurfinance.com/widerruf             → İptal hakkı
```

### KATMAN 4 — DAHİLİ (Müşteri görmez)

```
nurfinance.com/admin/media-pipeline → Medya pipeline yönetimi
nurfinance.com/admin/reports        → Rapor yönetimi
```

### SİLİNECEKLER

| Eski Rota | Neden Silinecek | Yönlendirme |
|-----------|----------------|-------------|
| `/tv` | Pipeline internals gösteriyordu | → `/media` redirect |
| `/download` | Electron uygulaması yok, fantezi | → SİL (ileride gerçek app olunca geri gelir) |
| `/live-snapshot` | Gereksiz ayrı sayfa, terminal içine taşınmalı | → `/terminal` redirect |
| `/terminal/free` ve `/terminal/pro` ayrımı | Tek `/terminal` olmalı, içeride tier ayrımı | Birleştir |

---

## HER SAYFA DETAYLI TASARIM

### 1. ANA SAYFA — `/`

**Amaç:** İlk 10 saniyede "bu ne, bana ne faydası var" sorusuna cevap ver. Sonra terminal veya raporlara yönlendir.

**Yapı (yukarıdan aşağıya):**

```
┌─────────────────────────────────────────────────────┐
│ [ComplianceBanner — disclaimer, kapatılabilir]       │
│ [KeylessPulseStrip — CANLI fiyat şeridi, API'den]   │
├─────────────────────────────────────────────────────┤
│ HEADER                                               │
│ Logo + "NUR FINANCE" | Nav: Earth, Media, Reports,   │
│ Tools, Pricing | [Dil Seçici 7 dil] | [Giriş] [Kayıt]│
├─────────────────────────────────────────────────────┤
│ HERO BÖLÜMÜ                                          │
│ "Dünyanın En Güçlü Açık Finans Terminali."          │
│ "Sıfır kurulum. 7 dilde. Ücretsiz başla."           │
│ Altında: küçük NUR Earth 3D animasyonu veya          │
│ küre screenshot (statik ama gerçek)                  │
│                                                      │
│ [🌍 NUR Earth 3D'yi Dene] [🚀 Ücretsiz Terminale Gir]│
│ Kredi kartı gerekmez • 1 tıkla başla                │
├─────────────────────────────────────────────────────┤
│ BÖLÜM 2: "NE SAĞLAR?" — 4 KART                     │
│                                                      │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐│
│ │📊 Canlı  │ │🌍 3D     │ │🎬 Günlük │ │🧮 Ücretsiz││
│ │Borsa     │ │Jeopolitik│ │Video     │ │Araçlar   ││
│ │Terminali │ │Küre      │ │Haberler  │ │Vergi &   ││
│ │          │ │Radarı    │ │13 Dilde  │ │Emeklilik ││
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘│
│                                                      │
│ Her kart 3 cümle + "Dene →" linki                   │
├─────────────────────────────────────────────────────┤
│ BÖLÜM 3: CANLI DELİL (Canlı API'den gelen mini tablo)│
│                                                      │
│ "Şu an NUR terminalinde gördüğünüz veriler:"       │
│ 5-6 satır: SPX, BTC, BRENT, XAU, EUR/USD, BIST100  │
│ GERÇEK ZAMANLI — her 30 sn güncellenen SSR veya WS  │
│ Her satırda "Grafiği aç →" linki /terminal'e gider  │
│                                                      │
│ ❌ ESKİSİ: Hardcoded sahte fiyatlar                 │
│ ✅ YENİSİ: /api/market-snapshot SSR (Binance+Yahoo) │
├─────────────────────────────────────────────────────┤
│ BÖLÜM 4: SON VİDEO HABERLERİ (Globe-as-Newsroom)   │
│                                                      │
│ "NUR Haber Masası — Son 24 Saat"                    │
│ 3 video kartı (YouTube embed veya thumbnail + play)  │
│ Her kart: küre screenshot + başlık + süre           │
│ "Tüm videolar →" /media'ya gider                    │
│ "Story takip et →" ilgili story arc'a gider         │
│                                                      │
│ Bu bölüm /api/latest-videos SSR endpoint'inden gelir │
├─────────────────────────────────────────────────────┤
│ BÖLÜM 5: ÜCRETSİZ ARAÇLAR VİTRİNİ                 │
│                                                      │
│ ┌─────────────────┐ ┌─────────────────┐             │
│ │🧮 VERGİ         │ │📈 EMEKLİLİK     │             │
│ │OPTİMİZASYONU    │ │PLANLAYICI       │             │
│ │4 yargı alanı:   │ │Monte Carlo      │             │
│ │DE, US, TR, UK   │ │simülasyonu      │             │
│ │[Hemen Hesapla]  │ │[Planını Yap]    │             │
│ └─────────────────┘ └─────────────────┘             │
│                                                      │
│ ┌─────────────────┐ ┌─────────────────┐             │
│ │🛡️ SİBER SAVUNMA │ │📥 GÜNLÜK RAPOR  │             │
│ │Phishing tarayıcı│ │8 pazar, 13 dil  │             │
│ │Borsa güvenlik   │ │PDF ücretsiz     │             │
│ │skoru            │ │[Bugünkü raporu  │             │
│ │[Kontrol Et]     │ │ indir]          │             │
│ └─────────────────┘ └─────────────────┘             │
├─────────────────────────────────────────────────────┤
│ BÖLÜM 6: FİYATLANDIRMA ÖZETİ                       │
│                                                      │
│ 3 plan kartı (detay /pricing'de):                   │
│ ┌────────┐ ┌────────────┐ ┌──────────┐             │
│ │ FREE   │ │ PRO €49/ay │ │ KURUMSAL │             │
│ │ 0€     │ │ (önerilen) │ │ İletişim │             │
│ │ Canlı  │ │ + AI       │ │ + Özel   │             │
│ │ veri + │ │ + Alarm    │ │ sunucu + │             │
│ │ sınırlı│ │ + Tam      │ │ API +    │             │
│ │ araçlar│ │ terminal   │ │ destek   │             │
│ │[Başla] │ │[Pro Al]    │ │[İletişim]│             │
│ └────────┘ └────────────┘ └──────────┘             │
│                                                      │
│ ❌ ESKİSİ: VIP davet kodu (sahte doğrulama)        │
│ ✅ YENİSİ: Kurumsal için iletişim formu             │
│                                                      │
│ ❌ KALDIRILAN: NCC/DePIN madencilik sekmesi         │
│ (MiCA netleşene kadar siteden kaldırılır,           │
│ ileride ayrı sayfa olarak geri gelir)               │
├─────────────────────────────────────────────────────┤
│ BÖLÜM 7: NEDEN NUR? (Güven inşası)                 │
│                                                      │
│ • "Veri kaynakları: Yahoo Finance, Binance, ECB,    │
│    Frankfurter, World Bank — API anahtarsız, halka   │
│    açık veriler"                                     │
│ • "Matematiksel motor: Wolfram Mathematica 13.2"    │
│ • "Açık kaynak göstergeler: RSI, MACD, Bollinger"   │
│ • "7 yargı alanında yasal uyumluluk"               │
│ • "Bağımsız araştırma — portföy yönetimi DEĞİL"   │
│                                                      │
│ Kısa, dürüst, kanıtlanabilir.                      │
├─────────────────────────────────────────────────────┤
│ FOOTER                                               │
│ Logo | Hızlı Linkler | Yasal | Disclaimer           │
│                                                      │
│ ❌ ESKİSİ: "NUR Finance Holding & Sovereign Trust"  │
│ ✅ YENİSİ: Gerçek tüzel kişilik adı                │
│                                                      │
│ ❌ KALDIRILAN: "OMS/EMS Emir İletimi" referansı    │
│ (§32 KWG riski — biz emir iletmiyoruz)             │
│                                                      │
│ Disclaimer: "Nur Finance stellt Research und         │
│ Werkzeuge bereit — keine Anlageberatung und keine   │
│ Vermögensverwaltung."                                │
└─────────────────────────────────────────────────────┘
```

**Teknik değişiklik:** Statik tablo yerine Server Component ile SSR:
```
// /api/market-snapshot → Binance + Yahoo + Frankfurter
// Her 30 sn revalidate, gerçek fiyatlar
// Zaten /live-snapshot bunu yapıyor, kodu ana sayfaya taşı
```

---

### 2. MEDYA GALERİSİ — `/media`

**Amaç:** Tüm NUR videoları tek yerde. Müşteri /tv'deki pipeline detaylarını DEĞİL, sadece videoları görür.

**Yapı:**

```
┌─────────────────────────────────────────────────────┐
│ HEADER (site geneli aynı)                            │
├─────────────────────────────────────────────────────┤
│ "NUR Haber Masası"                                   │
│ "3D küremizden dünyaya — günlük finans haberleri"   │
│                                                      │
│ [Filtre: Tümü | Breaking | Günlük | Haftalık | Story]│
│ [Dil: EN | TR | DE | AR | JA | ZH | ES | HI]       │
├─────────────────────────────────────────────────────┤
│ AKTİF STORY ARC'LAR (en üstte, varsa)              │
│                                                      │
│ 🔴 Kızıldeniz Krizi — Gün 14 (5 video)             │
│ 🔴 FOMC Faiz Kararı — Gün 2 (3 video)              │
│ [Story'yi takip et → tüm videoları gör]             │
├─────────────────────────────────────────────────────┤
│ SON VİDEOLAR (grid, 3 sütun)                        │
│                                                      │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐             │
│ │ Thumbnail│ │ Thumbnail│ │ Thumbnail│             │
│ │ 🔴BREAK  │ │ 📊Günlük │ │ 📊Günlük │             │
│ │ "Tayvan  │ │ "Piyasa  │ │ "Market  │             │
│ │  Boğazı" │ │  Özeti"  │ │  Recap"  │             │
│ │ TR 0:28  │ │ TR 1:12  │ │ EN 1:08  │             │
│ │ 2 sa önce│ │ 5 sa önce│ │ 5 sa önce│             │
│ └──────────┘ └──────────┘ └──────────┘             │
│                                                      │
│ [Daha fazla yükle]                                   │
├─────────────────────────────────────────────────────┤
│ RAPOR CTA (lead magnet)                              │
│                                                      │
│ "Bu haberlerin detaylı PDF raporunu indirin"         │
│ [Email gir] [Ücretsiz İndir]                        │
│ → /reports sayfasına yönlendir                       │
└─────────────────────────────────────────────────────┘
```

**Nereden gelir:** CustomerMediaGallery.tsx zaten var, genişletilecek. Video verileri `/api/media/latest` SSR endpoint'inden veya statik JSON'dan.

---

### 3. RAPORLAR — `/reports`

**Mevcut hali zaten iyi.** Antigravity'nin eklediği yapı korunur:
- 8 pazar bölgesi seçimi (US, DE, TR, JP, CN, IN, MENA, BR)
- generateDailyReport() gerçek motor çalışıyor
- Email capture lead magnet (3 sayfa ücretsiz + 2 sayfa gated)
- `/reports/[market]/[date]` — tarihsel raporlar

**Eklenecek:** 
- Story Arc raporları: "/reports/stories/red-sea" gibi, takip edilen olayların kronolojik raporu
- "Bu raporu sosyal medyada paylaş" butonu (NUR linkiyle, walled garden)

---

### 4. ÜCRETSİZ ARAÇLAR — `/tools`

**Mevcut hali çok iyi, koruyoruz.**

**Mevcut araçlar (GERÇEK, çalışıyor):**
- Vergi optimizasyonu hesaplayıcı (DE, US, TR, UK yargı alanları)
- Emeklilik planlayıcı (Monte Carlo simülasyonu)

**Yol haritasında eklenebilecek araçlar (walled garden genişlemesi):**
- Portföy korelasyon matrisi (varlıklar arası korelasyon göster)
- Pozisyon boyutlandırma hesaplayıcı (risk bazlı lot hesabı)
- Ekonomik takvim (FOMC, ECB, TCMB tarihleri + alarmlar)
- Vergi takvimi (Almanya, Türkiye, ABD vergi beyanname tarihleri)
- Döviz çevirici (Frankfurter API, canlı)

Her araç kendi alt sayfasında: `/tools/tax`, `/tools/retirement`, `/tools/currency`, vb.

Her aracın altında: "Pro terminalde bu verileri canlı takip edin →" CTA.

---

### 5. SİBER SAVUNMA — `/cyber-defense`

**Mevcut hali iyi, koruyoruz.**
- Phishing URL tarayıcı (gerçek çalışıyor)
- Borsa güvenlik skoru (checklist bazlı)
- Portföy borsa maruziyeti denetimi

**Eklenecek (walled garden):**
- "Güvenlik skorum" badge'i — sosyal medyada paylaşılabilir
- "NUR Cyber Shield" sertifikası — kullanıcı güvenlik kontrolünü geçerse

---

### 6. NUR EARTH ÖNİZLEME — `/earth`

**YENİ SAYFA.** Ana sayfadaki küre demosunun bağımsız hali.

**Amaç:** Kayıt olmadan küreyi deneyimlesin, etkilensin, terminale geçsin.

```
┌─────────────────────────────────────────────────────┐
│ Tam ekran NUR Earth 3D (MapLibre)                    │
│ Otomatik flyTo (Auto-Director, 5 sn)                │
│ Aktif jeopolitik olaylar küre üzerinde               │
│                                                      │
│ Sol alt: "Bu küredeki her olay bir haber videosu     │
│ olur → /media'da izle"                               │
│                                                      │
│ Sağ alt: "Tam terminalde aç → daha fazla veri,      │
│ alarm, AI analiz"                                    │
│                                                      │
│ ❌ Kayıt olmadan: Küre döner, olayları görür        │
│ ✅ Kayıt sonrası: Alarm kurabilir, AI sorabilir     │
└─────────────────────────────────────────────────────┘
```

**Teknik:** Mevcut GoogleEarth3DMapLibre.tsx + NurEarth3DGlobe.tsx bileşenlerinin hafif versiyonu. Terminal dışında çalışacak şekilde sarmalayıcı (wrapper).

---

### 7. FİYATLANDIRMA — `/pricing`

**AYRI SAYFA.** Ana sayfadaki özetten ayrı, detaylı karşılaştırma.

```
┌─────────────────────────────────────────────────────┐
│ FİYATLANDIRMA                                        │
│                                                      │
│ ┌──────────┐ ┌──────────────┐ ┌────────────────┐   │
│ │ FREE     │ │ PRO          │ │ PROFESSIONAL   │   │
│ │ €0       │ │ €49/ay       │ │ €199/ay        │   │
│ │          │ │              │ │                │   │
│ │ Canlı    │ │ Free'deki    │ │ Pro'daki her   │   │
│ │ veri     │ │ her şey +    │ │ şey +          │   │
│ │ (gecikmeli)│ │ Tam terminal│ │ API erişimi   │   │
│ │ Günlük   │ │ AI Copilot  │ │ Çoklu monitör │   │
│ │ raporlar │ │ VIX Guard   │ │ Webhook alarm  │   │
│ │ (3 sayfa)│ │ Story Track  │ │ Öncelikli     │   │
│ │ 2 araç   │ │ Push alarm  │ │ destek        │   │
│ │          │ │ Tam raporlar │ │                │   │
│ │ [Başla]  │ │ [Pro Al]    │ │ [Pro Al]       │   │
│ └──────────┘ └──────────────┘ └────────────────┘   │
│                                                      │
│ KURUMSAL PLANLAR                                     │
│ Institutional €499/ay | Sovereign — İletişim         │
│ [Kurumsal satış ekibiyle görüşün]                   │
│                                                      │
│ "NCC (NUR Compute Credits) ile ödeme desteği        │
│  yakında" — DePIN detayı ayrı sayfa olarak          │
│  ileride açılacak                                    │
│                                                      │
│ SSS (Sıkça Sorulan Sorular)                         │
│ • NUR portföy yönetimi yapar mı? HAYIR. §32 KWG... │
│ • Verilerimi görür müsünüz? Hayır, non-custodial.  │
│ • İptal nasıl yapılır? Tek tıkla, /widerruf...     │
└─────────────────────────────────────────────────────┘
```

**Kaldırılanlar:**
- ❌ VIP davet kodu doğrulama (sahte)
- ❌ DePIN madencilik sekmesi (MiCA netleşene kadar)
- ❌ OMS/EMS emir iletimi referansı (§32 KWG)
- ❌ "33 panel" iddiası (gerçek sayıyı koy)

---

### 8. TERMİNAL — `/terminal`

**TEK SAYFA, İÇERİDE TİER AYRIMI.**

Eski `/terminal/free` ve `/terminal/pro` birleşir. Kullanıcı giriş yapmışsa tier'ına göre paneller açılır/kilitlenir.

```
┌─────────────────────────────────────────────────────┐
│ NUR FINANCE TERMINAL                                 │
│                                                      │
│ Free kullanıcı: Temel paneller açık,                │
│ Pro paneller kilitli (blur + "Pro'ya geç" CTA)      │
│                                                      │
│ Pro kullanıcı: Tüm paneller açık                    │
│                                                      │
│ İÇERİK (Walled Garden — hepsi terminalde):          │
│ • Chart paneli (NurChart Canvas2D, gerçek OHLCV)    │
│ • NUR Earth 3D küre                                 │
│ • AI Copilot (sesli soru-cevap)                     │
│ • Haber akışı (globe-newsroom videoları gömülü)     │
│ • Rapor paneli (günlük PDF terminalde okuma)         │
│ • Alarm paneli (VIX Guard, jeopolitik, fiyat)       │
│ • Vergi hesaplayıcı (tools motorundan)              │
│ • Ekonomik takvim                                    │
│ • Risk analizi                                       │
│ • Story Tracker (aktif story arc'lar)               │
│ • NUR Social (ileride: chart paylaşımı, predict)    │
│ • CLI komut satırı (Bloomberg tarzı)                │
│                                                      │
│ Kullanıcı terminaldeyken DIŞARI ÇIKMA SEBEBİ YOK.  │
│ Haber? Burada. Rapor? Burada. Araç? Burada.        │
│ Topluluk? Burada. Alarm? Burada.                    │
└─────────────────────────────────────────────────────┘
```

---

### 9. HAKKIMIZDA — `/about`

**YENİ SAYFA.** Güven inşası için kritik.

```
• NUR Finance nedir? (2 paragraf)
• Ekip (gerçek isimler veya "bağımsız araştırma ekibi")
• Veri kaynakları (halka açık API listesi)
• Teknoloji yığını (Next.js, Mathematica, MapLibre — teknik güven)
• Yasal statü (§32 KWG açıklaması, BaFin pozisyonu)
• İletişim (gerçek email, gerçek adres)
```

---

## GLOBAL HEADER & FOOTER TASARIMI

### Header (tüm sayfalarda aynı)

```
┌─────────────────────────────────────────────────────┐
│ [Logo] NUR FINANCE | Earth | Media | Reports |       │
│ Tools | Pricing | [🌐 7 Dil] | [Giriş] [Kayıt]     │
└─────────────────────────────────────────────────────┘
```

**Değişiklikler:**
- ❌ "Media & Shorts" → ✅ "Media" (shorts bizim iç terminolojimiz)
- ❌ "NUR Earth 3D" olarak fazla teknik → ✅ "Earth" kısa ve net
- ❌ "Free Tools" → ✅ "Tools" (ücretsiz olduğu sayfada belli)
- ❌ "Cyber Defense" nav'dan çıkar → Tools altında alt sayfa olur

### Footer (tüm sayfalarda aynı)

```
┌─────────────────────────────────────────────────────┐
│ [Logo] NUR FINANCE                                   │
│                                                      │
│ Ürünler          Kaynaklar        Yasal              │
│ • Terminal       • Sistem Durumu  • Künye             │
│ • Earth 3D       • Hakkımızda     • Gizlilik          │
│ • Media          • İletişim       • Şartlar           │
│ • Reports                         • İptal Hakkı       │
│ • Tools                                               │
│                                                      │
│ Disclaimer: "Nur Finance stellt Research und          │
│ Werkzeuge bereit — keine Anlageberatung und keine    │
│ Vermögensverwaltung."                                │
│                                                      │
│ © 2026 [GERÇEK TÜZEL KİŞİLİK ADI]. Tüm hakları     │
│ saklıdır.                                            │
└─────────────────────────────────────────────────────┘
```

---

## DÖNÜŞÜM HUNİSİ — TAM AKIŞ

```
35+ Platform (Twitter, StockTwits, Reddit, TikTok, Telegram...)
  │ Video/post görür, merak eder
  ↓
nurfinance.com/media — Video galerisi
  │ Videoyu izler, rapor CTA'sı görür
  ↓
nurfinance.com/reports — Günlük PDF rapor
  │ 3 sayfa ücretsiz okur, 2 sayfa için email girer
  ↓
Email capture → Drip serisi (5 gün NUR değer gösterimi)
  │ "Terminali denedin mi?" emaili gelir
  ↓
nurfinance.com/auth/register — Ücretsiz kayıt
  │ Free terminal açılır
  ↓
nurfinance.com/terminal — Free terminal
  │ Pro paneller kilitli (blur + CTA)
  │ VIX Guard alarmı gelir ama "Pro'ya geç" der
  │ AI Copilot sınırlı (günde 5 soru)
  ↓
  │ 3 ay kullanır, bağımlı olur
  ↓
nurfinance.com/pricing — Pro €49/ay satın alma
  │ Tüm paneller açılır
  │ Sınırsız AI, tam alarm, tam rapor
  ↓
  │ 6 ay sonra...
  ↓
Professional €199/ay (API + çoklu monitör)
  ↓
Institutional €499/ay (kurumsal API + destek)
```

---

## TEKNİK DÜZENLEME LİSTESİ

### Hemen yapılacaklar (Sprint 1)

| # | İş | Dosya | Açıklama |
|---|-----|-------|----------|
| 1 | Metadata düzelt | layout.tsx | "AntiGravi IDE" → "NUR Finance Terminal" |
| 2 | /tv → /media redirect | next.config.ts | redirects: [{source: '/tv', destination: '/media'}] |
| 3 | /download sil veya "yakında" yap | download/page.tsx | Sayfa kaldır veya "Masaüstü uygulaması geliştirme aşamasında" |
| 4 | Statik fiyatları kaldır | page.tsx | Hardcoded tablo → SSR veya KeylessPulseStrip genişlet |
| 5 | DePIN/madencilik sekmesi kaldır | page.tsx | 5. sekmeyi tamamen kaldır |
| 6 | OMS/EMS referansı kaldır | page.tsx | "Canlı Emir İletimi" kartını kaldır |
| 7 | Footer şirket adını düzelt | page.tsx | "Sovereign Trust" → gerçek tüzel kişilik |
| 8 | VIP davet kodu kaldır | page.tsx | Sahte doğrulama → "İletişim" formu |
| 9 | /about sayfası oluştur | about/page.tsx | Güven inşası sayfası |
| 10 | /pricing sayfası oluştur | pricing/page.tsx | Ana sayfadan fiyatlandırma ayrıştır |

### Sprint 2 (sonraki hafta)

| # | İş | Açıklama |
|---|-----|----------|
| 11 | /earth önizleme sayfası | Kayıtsız küre demo |
| 12 | /media video grid genişlet | Story Arc bölümü ekle |
| 13 | Terminal tek sayfa birleştirme | /terminal/free + /terminal/pro → /terminal |
| 14 | Canlı fiyat tablosu (SSR) | /live-snapshot kodunu ana sayfaya taşı |
| 15 | /tools alt sayfalar | /tools/tax, /tools/retirement ayrı rotalar |

### Sprint 3+ (sonraki aylar — Walled Garden)

| # | İş | Açıklama |
|---|-----|----------|
| 16 | NUR Social v0 | Terminal içi anonim chart paylaşımı |
| 17 | Push notification | PWA Service Worker + VIX Guard |
| 18 | Ekonomik takvim | Terminal paneli + /tools altında |
| 19 | NUR Predict | Haftalık tahmin ligi |
| 20 | Electron app | Gerçek masaüstü uygulaması (o zaman /download geri gelir) |

---

## METADATA & SEO

```typescript
// layout.tsx — YENİ
export const metadata: Metadata = {
  title: {
    default: "NUR Finance — Global Financial Intelligence Terminal",
    template: "%s | NUR Finance",
  },
  description: "Ücretsiz finans terminali: canlı borsa, 3D jeopolitik küre, günlük video haberler, vergi hesaplayıcı. 7 dilde. Sıfır kurulum.",
  metadataBase: new URL("https://nurfinance.com"),
  openGraph: {
    title: "NUR Finance — Global Financial Intelligence Terminal",
    description: "Real-time equities, crypto, FX across 7 regions. 3D geopolitical radar, AI research, daily video briefings.",
    type: "website",
    siteName: "NUR Finance",
  },
  // "AntiGravi" kelimesi HİÇBİR YERDE geçmez — dahili isim
};
```

---

## SONUÇ

Bu taslak **mevcut gerçek varlıklarımızı** (çalışan araçlar, gerçek API'ler, yasal altyapı) korurken **8 kritik sorunu** temizler ve **medya V3 stratejisini** (globe-newsroom, story arc, walled garden) web sitesine entegre eder.

Fantezi yok. Var olan çalışır, olmayan gösterilmez.

*Nur Finance stellt Research und Werkzeuge bereit — keine Anlageberatung und keine Vermögensverwaltung.*
