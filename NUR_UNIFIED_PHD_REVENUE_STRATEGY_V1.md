# NUR FINANCE — BİRLEŞİK PhD PANEL DEĞERLENDİRMESİ & GELİR MODELİ STRATEJİSİ

**Versiyon:** 1.0 | **Tarih:** 11 Kasım 2026  
**Kaynak MD'ler:** `NUR_CHART_PROFESSIONALIZATION_V1.md` + `NUR_DYNAMIC_3D_GEO_FINANCIAL_V1.md` + `NUR_FINANCE_MASTER.md v5.0`  
**Hedef:** Antigravity'ye teslim edilecek birleşik kodlama ve iş stratejisi

---

## BÖLÜM 0 — YÖNETİCİ ÖZETİ

Bu belge, 5 farklı PhD düzeyinde uzman grubunun Chart V1 + Dynamic 3D Geo-Financial V1 önerilerini inceleyerek birleşik bir **gelir modeli + kullanıcı deneyimi + teknik mimari** önerisi sunmaktadır.

### Uzman Grupları

| # | Grup | Odak | Perspektif |
|---|------|------|-----------|
| 1 | **Finans Medya PhD** | İçerik stratejisi, haber akışı, sosyal medya | Reuters/Bloomberg haber mimarisi |
| 2 | **Finans Quant PhD** | Algoritmik trading, sinyal kalitesi, backtest | López de Prado / Marcos akademik rigor |
| 3 | **Kapitalist Strateji** | Gelir modeli, fiyatlandırma, ölçekleme | SaaS unit economics, TAM/SAM/SOM |
| 4 | **UX/Erişilebilirlik PhD** | Mobil, masaüstü, düşük bant genişliği | "Annem kullanabilir mi?" testi |
| 5 | **Regülasyon & Hukuk PhD** | §32 KWG, MiCA, EU AI Act, GDPR | BaFin/SEC/ESMA uyum kesin sınırları |

---

## BÖLÜM 1 — GELİR MODELİ ANALİZİ: 12 KANAL

### 1.1. GELİR KANALI MATRİSİ

| # | Gelir Kanalı | Hukuki Durum | Teknik Zorluk | Gelir Potansiyeli | Öncelik |
|---|-------------|-------------|--------------|-------------------|---------|
| 1 | **SaaS Abonelik** (Free/Pro/Professional) | ✅ Yasal | Düşük (mevcut) | €49–€199/ay/kullanıcı | 🔴 P0 |
| 2 | **YouTube/Sosyal Medya** (AdSense + Sponsorluk) | ✅ Yasal | Orta | $500–$5K/ay (10K+ abone) | 🔴 P0 |
| 3 | **Quant Sinyal Raporu** (PDF/API) | ✅ Yasal ("araştırma" satışı) | Orta | €29–€99/rapor veya aylık | 🟠 P1 |
| 4 | **API Erişim Ücreti** (3. parti geliştiriciler) | ✅ Yasal | Yüksek | €99–€499/ay/geliştirici | 🟡 P2 |
| 5 | **Kurumsal Lisans** (Sovereign on-premise) | ✅ Yasal | Çok yüksek | €100K+ tek seferlik | 🟡 P2 |
| 6 | **Eğitim İçeriği** (Kurs/Sertifika) | ✅ Yasal | Orta | €49–€299/kurs | 🟠 P1 |
| 7 | **Broker Affiliate** (Alpaca/IBKR referans komisyonu) | ✅ Yasal (non-custodial) | Düşük | $2–$15/yönlendirme | 🟠 P1 |
| 8 | **White-Label Terminal** (bankalara/fintech'lere) | ✅ Yasal | Çok yüksek | €5K–€50K/ay/müşteri | 🟢 P3 |
| 9 | **NCC Compute Credits** (MiCA uyumlu) | ✅ Yasal (PSD2 3(k)) | Yüksek | Doğrudan gelir değil, churn azaltma | 🟡 P2 |
| 10 | **Veri Paketi Satışı** (tarihsel OHLCV + quant) | ✅ Yasal | Orta | €9.90–€49/dataset | 🟠 P1 |
| 11 | ~~Müşteri Parası Yönetimi~~ | ⛔ **YASADIŞI** | — | — | ❌ YASAK |
| 12 | ~~Kullanıcı Bilgisayarında Coin Mining~~ | ⛔ **ETİK İHLAL** | — | — | ❌ YASAK |

---

### 1.2. YASAL KIRMIZI ÇİZGİLER (PhD Hukuk Grubu Kesin Uyarısı)

#### ⛔ KANAL 11 — MÜŞTERİ PARASI YÖNETİMİ: KESİN YASAK

> **§32 KWG (Kreditwesengesetz):** Müşteri parasını havuzlayıp ücret karşılığı yönetmek = **lisanssız portföy yönetimi = CEZAİ SUÇTUR.** BaFin izni olmadan bu işi yapmak 5 yıla kadar hapis veya €5M para cezası gerektirir.

**Yasal Alternatif:** NUR Finance araştırma + araç + yazılım satar. Kullanıcı kendi Alpaca/IBKR hesabında kendi emrini verir. Biz **non-custodial emir hazırlama** yaparız (§32 KWG "Hilfsmittel" — yardımcı araç konumu). Parayı biz yönetmiyoruz, kullanıcı yönetiyor.

**Disclaimer (her zaman görünür):**
> *"Nur Finance stellt Research und Werkzeuge bereit — keine Anlageberatung und keine Vermögensverwaltung."*

#### ⛔ KANAL 12 — KULLANICI BİLGİSAYARINDA COİN MİNİNG: KESİN YASAK

**Neden yasak:**
1. **Hukuki:** Kullanıcı bilgisayarında onaysız veya gizli mining = **cryptojacking = bilişim suçu** (§303a StGB Almanya, Computer Misuse Act 1990 İngiltere, CFAA ABD).
2. **Teknik:** Intel HD 620 ve i5 işlemciler mining için verimsiz — elde edilen gelir elektrik maliyetini bile karşılamaz (günde <$0.01).
3. **İtibar:** Cryptojacking yapan bir finans terminali = **güvenilirlik sıfır**. Bir tane bile haber çıkarsa kurumsal müşteri portföyünün tamamı gider.
4. **"Açık izinle bile olsa":** GDPR Madde 7 gereği kullanıcı istediği an onayını geri çekebilir + BaFin "finans yazılımının madencilik yapması" konusunu sıkı takip eder.

**Yasal Alternatif:** NCC (NUR Compute Credits) — kullanıcılar **kendi NCC'lerini satın alarak** premium özelliklere erişir. MiCA uyumlu, PSD2 Madde 3(k) Sınırlı Ağ İstisnası kapsamında. Mining yerine **değer satışı**.

---

### 1.3. DETAYLI GELİR KANALI ANALİZLERİ

#### KANAL 1 — SaaS Abonelik (P0, Ana Gelir)

```
┌─────────────────────────────────────────────────────────────────┐
│                    NUR FINANCE 5 KATMANLI ABONELIK              │
├─────────────┬──────────────┬──────────────┬────────────────────┤
│ Free ($0)   │ Pro (€49/ay) │ Prof (€199)  │ Inst (€499)       │
│             │              │              │ Sovereign (€100K)  │
├─────────────┼──────────────┼──────────────┼────────────────────┤
│ 3D Küre ✅  │ + 25 gösterge│ + Quant sinyal│ + API erişim      │
│ Keyless veri│ + RT tick    │ + Rapor PDF   │ + On-premise      │
│ 2 gösterge  │ + VIX Guard  │ + Ichimoku    │ + Özel gösterge   │
│ 15dk OHLCV  │ + Alarm      │ + Backtest    │ + Dedicated destek│
│ 1 chart     │ + 4 chart    │ + API key     │ + SLA %99.9       │
│ YouTube vit.│ + Drawing    │ + Kelly Band  │ + Özel entegrasyon│
└─────────────┴──────────────┴──────────────┴────────────────────┘

Break-even: 4 Pro kullanıcı = sunucu maliyetleri karşılanır
Hedef Ay 6: 50 Pro + 5 Professional = €3.445/ay
Hedef Ay 12: 200 Pro + 20 Prof + 2 Inst = €14.798/ay
```

**PhD Kapitalist Grubu Notu:** Free tier **mutlaka** etkileyici olmalı. Bloomberg/TradingView'in free tier'ı sıkıcı ve kısıtlı. NUR'un free tier'ı 3D Globe + otonom reji + canlı chart ile "WOW" dedirtmeli ki dönüşüm oranı yükselsin. Free'den Pro'ya dönüşüm oranı hedefi: **%8-12** (sektör ortalaması %3-5).

---

#### KANAL 2 — YouTube & Sosyal Medya (P0, Müşteri Kazanım Motoru)

**PhD Medya Grubu Stratejisi:**

```
┌─────────────────────────────────────────────────────────────────┐
│              7 DİLLİ MEDYA GELİR PİRAMİDİ                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Katman 3: SPONSORLUK & İŞBİRLİĞİ (Ay 9+)                   │
│  └─ Broker sponsorluğu (Alpaca, IBKR, Trade Republic)          │
│  └─ Fintech işbirlikleri (eToro, Revolut)                      │
│  └─ Geleneksel finans markaları (ETF sağlayıcıları: Vanguard)  │
│  └─ Potansiyel: $2K–$10K/ay                                   │
│                                                                 │
│  Katman 2: YOUTUBE PARTNER PROGRAMI (Ay 4+, 1K abone + 4K saat)│
│  └─ EN kanalı: Finans nişi CPM $15–$35 (ABD/İngiltere)        │
│  └─ TR kanalı: Finans nişi CPM $3–$8 (Türkiye)                │
│  └─ DE kanalı: Finans nişi CPM $20–$40 (Almanya — en yüksek)  │
│  └─ Potansiyel: $500–$5K/ay (100K+ toplam abone)              │
│                                                                 │
│  Katman 1: ORGANİK BÜYÜME ($0, Ay 1-3)                       │
│  └─ Günlük 2-4 Shorts (EN+TR) quark19'dan                     │
│  └─ Haftalık Mathematica quant görselleri (fark yaratan)       │
│  └─ arXiv q-fin digest haftalık özet videosu                   │
│  └─ YouTube → nurfinance.com CTA dönüşümü                     │
│                                                                 │
│  TEMEL: quark19 otonom içerik fabrikası ($1.50/ay)             │
└─────────────────────────────────────────────────────────────────┘
```

**İçerik Türleri (Kullanıcı Segmentine Göre):**

| İçerik Tipi | Hedef Kitle | Platform | Örnek |
|-------------|-------------|----------|-------|
| **60s Piyasa Nabzı** | Cep telefonu trader, acele | YouTube Shorts, TikTok, IG Reels | "S&P 500 bugün neden %2 düştü? 45 saniyede anlat" |
| **5dk Teknik Analiz** | Orta seviye, grafik okuyan | YouTube normal | "NVDA: Ichimoku bulutu neyi gösteriyor?" |
| **15dk Quant Derinlik** | İleri seviye, formül isteyen | YouTube + Blog | "Monte Carlo ile SPX 30 günlük projeksiyon" |
| **Mathematica Görsel** | Akademik, quant trader | YouTube + arXiv + LinkedIn | "Nelson-Siegel verim eğrisi — haftalık güncelleme" |
| **Breaking News** | Herkes | YouTube Shorts + X/Twitter | "TCMB 250bp faiz indirdi — USD/TRY tepkisi" |
| **Haftanın Bilanço** | Temel analiz meraklısı | YouTube 5dk | "Apple Q4: Beneish M-Score ne diyor?" |

---

#### KANAL 3 — Quant Sinyal & Rapor Satışı (P1)

**PhD Quant Grubu Stratejisi:**

**ÜRÜN GAMASI:**

| Ürün | Fiyat | İçerik | Hedef Kitle | Teslim |
|------|-------|--------|-------------|--------|
| **NUR Daily Pulse** | Ücretsiz | 7 dilde 60s piyasa özeti | Herkes | YouTube + /tv |
| **NUR Weekly Quant Report** | €9.90/hafta veya €29/ay | Mathematica görselleri + 5 sinyal + risk matrisi | Pro trader | PDF + Email |
| **NUR Monthly Macro Review** | €49/ay | 30 sayfa makro analiz + Nelson-Siegel + IASAM rejim | Fund manager | PDF + API JSON |
| **NUR Backtest Toolkit** | €99 tek seferlik | 100K yol Monte Carlo + CPCV validasyon şablonu | Quant dev | Python notebook |
| **NUR Signal API** | €199/ay | Gerçek zamanlı JSON sinyal feed | Algotrader | REST + WebSocket |

**KRİTİK KURAL (PhD Hukuk Grubu):**
> Her raporda **ZORUNLU** disclaimer: "Bu rapor yatırım tavsiyesi değildir. Geçmiş performans gelecek sonuçları garanti etmez. NUR Finance portföy yönetimi yapmaz."
>
> **Filtre: |aylık getiri| > %50 → DIŞLA** (kırpma değil, tamamen kaldır). Sahte performans rakamı ekleme.

---

#### KANAL 6 — Eğitim İçeriği & Sertifika (P1)

**PhD Medya + Quant Birleşik Strateji:**

```
NUR FINANCE AKADEMİ (nurfinance.com/academy)

Seviye 1 — Ücretsiz (müşteri kazanımı)
├── "Piyasa Nasıl Okunur?" (5 ders, 30dk, EN+TR)
├── "İlk Grafiğini Oku" (chart temelleri, 3 ders)
├── "NUR Terminal Başlangıç Kılavuzu" (terminal turu)
└── Sertifika: "NUR Certified Viewer" (LinkedIn paylaşılabilir)

Seviye 2 — €49 (teknik analiz)
├── "20 Teknik Gösterge Masterclass" (10 ders, 2 saat)
├── "RSI, MACD, Bollinger ile Trade Stratejileri"
├── "Fibonacci Retracement Pratiği" (interaktif chart egzersizleri)
└── Sertifika: "NUR Certified Technical Analyst"

Seviye 3 — €149 (kantitatif finans)
├── "Monte Carlo Simülasyonu ile Portföy Projeksiyonu"
├── "Kelly Kriteri: Optimal Pozisyon Büyüklüğü"
├── "Bayesian Rejim Tespiti (IASAM) Temelleri"
├── "López de Prado CPCV Backtest Doğrulaması"
└── Sertifika: "NUR Certified Quant Analyst"

Seviye 4 — €299 (kurumsal, Sovereign müşterilere özel)
├── "NUR Terminal Kurumsal Entegrasyon"
├── "Özel Gösterge Geliştirme (TypeScript)"
├── "Risk Yönetimi: VIX Guard + Pre-Trade Guard"
└── Sertifika: "NUR Certified Institutional Operator"
```

**PhD Kapitalist Grubu Değerlendirmesi:** Eğitim içeriği **çifte silah**: hem gelir üretir, hem de terminal kullanımını öğreterek churn'ü azaltır. TradingView'in en büyük sorunu "insanlar terminali açıyor ama ne yapacağını bilmiyor". NUR Academy bu sorunu çözer.

---

#### KANAL 7 — Broker Affiliate Komisyonu (P1)

```
Kullanıcı NUR Terminal'de paper trade yapar
    ↓
"Gerçek hesapla dene" CTA butonu
    ↓
Alpaca / IBKR / Trade Republic affiliate linki
    ↓
Kullanıcı hesap açar → NUR'a $2–$15 komisyon
    ↓
Non-custodial: para kullanıcının hesabında, biz dokunmuyoruz
```

**Hedef:** 100 referans/ay × $10 ortalama = $1.000/ay pasif gelir
**Hukuki:** §32 KWG uyumlu — yalnızca yönlendirme, para yönetimi YOK

---

#### KANAL 10 — Veri Paketi Satışı (P1)

| Paket | İçerik | Fiyat | Format |
|-------|--------|-------|--------|
| **NUR OHLCV Tarihsel** | 5 yıl günlük ABD/TR/DE/JP hisse | €9.90/dataset | CSV/Parquet |
| **NUR Makro Serisi** | FRED + TCMB + ECB birleşik | €19.90/dataset | CSV + JSON |
| **NUR Quant Signals Arşiv** | Mathematica geçmiş sinyalleri | €29.90/ay | JSON API |
| **NUR Korelasyon Matrisi** | Haftalık 5×5 varlık korelasyonu | €4.90/hafta | PNG + JSON |

---

## BÖLÜM 2 — KULLANICI SEGMENTLERİ & UX STRATEJİSİ

### 2.1. PhD UX Grubu: 4 Kullanıcı Arketipi

**Finans dünyasındaki gerçek kullanıcı profilleri — her birinin teknik kapasitesi, beklentisi ve cüzdan büyüklüğü farklıdır:**

#### Arketip A: "Cep Telefonu Yatırımcısı" (Toplam pazarın %55'i)

```
Profil:
├── Cihaz: iPhone 13 veya Samsung Galaxy A54, %80 mobil kullanım
├── Teknik: Chart okumayı YouTube'dan öğrenmiş, RSI/MACD bilir ama formülünü bilmez
├── Bant genişliği: Değişken (3G/4G/WiFi), gecikmeye hassas
├── Beklenti: "30 saniyede bugün ne alınır söyle"
├── Cüzdan: €100–€5.000 portföy, €49/ay Pro ödeyebilir
├── Platform: Trade Republic, eToro, Binance mobil
└── Dil: TR, EN, AR (en büyük mobil trader nüfusu)

NUR UX Stratejisi:
├── ⚡ 1-tık piyasa özeti: Ana sayfa açılınca 3 saniyede durum
├── 📱 Mobil-first responsive chart (touch zoom/pan)
├── 🔔 Push bildirim: "VIX 30'u aştı — portföyünü kontrol et"
├── 📺 YouTube Shorts: 60s günlük brifing (işe giderken izler)
├── 💡 Basit dil: "RSI aşırı alımda" → "Fiyat çok hızlı yükseldi, dikkat"
└── 🎯 CTA: "Free dene → Pro'ya geç → Alpaca'da gerçek trade"
```

#### Arketip B: "Masaüstü Aktif Trader" (Toplam pazarın %25'i)

```
Profil:
├── Cihaz: i5/i7 laptop veya masaüstü, 2 monitör, %90 masaüstü
├── Teknik: MetaTrader 4/5 deneyimli, Ichimoku/Fibonacci çizer
├── Bant genişliği: Fiber/Ethernet, düşük gecikme bekler
├── Beklenti: "Bloomberg kalitesinde terminal ama bedava/ucuz"
├── Cüzdan: €5.000–€100.000 portföy, €199/ay Professional ödeyebilir
├── Platform: MetaTrader, TradingView Pro, Interactive Brokers
└── Dil: EN, DE, JP (gelişmiş piyasa trader'ları)

NUR UX Stratejisi:
├── 📊 4 panel aynı anda: EUR/USD + DAX + Altın + BTC
├── ✏️ Çizim araçları: Trend çizgisi, Fibonacci, kanal
├── ⌨️ Klavye kısayolları: Tab ile sembol geçişi, / ile komut
├── 🧮 25+ gerçek gösterge: Ichimoku, ADX, Keltner, VWAP
├── 📡 Gerçek zamanlı tick: Finnhub WS + Binance WS
├── 🌍 3D Küre Auto-Director: Arka planda olay radar
├── ⚡ OMS bağlantısı: Chart'tan 1-tık emir (Alpaca paper → canlı)
└── 🎯 CTA: "Pro dene → Professional'a geç → Kurumsal teklif iste"
```

#### Arketip C: "Quant Developer / Algo Trader" (Toplam pazarın %12'si)

```
Profil:
├── Cihaz: Linux/Mac, çoklu monitör, terminal ağırlıklı
├── Teknik: Python/R uzmanı, kendi göstergelerini yazar, API kullanır
├── Bant genişliği: Colocation veya düşük gecikmeli hat
├── Beklenti: "API + veri + backtest ortamı — kalanını kendim yaparım"
├── Cüzdan: €50.000–€5M portföy, €499/ay Institutional ödeyebilir
├── Platform: QuantConnect, Zipline, kendi sistemi
└── Dil: EN (ağırlıklı), ZH (Çinli quant'lar)

NUR UX Stratejisi:
├── 🔌 REST + WebSocket API: OHLCV, sinyal, quant gösterge
├── 📋 API dokümantasyonu: OpenAPI 3.0 spec
├── 🧪 Backtest ortamı: CPCV + DSR doğrulamalı
├── 📊 Mathematica sinyalleri JSON export
├── 🐍 Python SDK: `pip install nur-finance`
├── 📈 Özel gösterge geliştirme: TypeScript plugin API
└── 🎯 CTA: "Institutional dene → Sovereign teklif iste"
```

#### Arketip D: "Kurumsal Fund Manager / Family Office" (Toplam pazarın %3'ü, gelirin %40'ı)

```
Profil:
├── Cihaz: Bloomberg terminali olan masaüstü, çoklu ekran
├── Teknik: Kendi quant ekibi var, SLA ve güvenlik ister
├── Bant genişliği: Dedicated hat, %99.9 uptime zorunlu
├── Beklenti: "On-premise kurulum + özel entegrasyon + NDA"
├── Cüzdan: €10M+ AUM, €100K+/yıl Sovereign ödeyebilir
├── Platform: Bloomberg, Refinitiv, FactSet
└── Dil: EN, DE (Almanya/İsviçre family office)

NUR UX Stratejisi:
├── 🏰 Air-gapped on-premise kurulum
├── 📞 Dedicated account manager
├── 🔒 SOC 2 Type II compliance (hedef)
├── 📊 Özel dashboard ve rapor
├── 🔗 FIX 4.4 / SWIFT entegrasyon
├── 📋 Yıllık sözleşme + SLA
└── 🎯 Her bir Sovereign müşteri = ~200 Pro kullanıcı geliri
```

### 2.2. Cihaz Bazlı UX Adaptasyonu

```
┌─────────────────────────────────────────────────────────────────────┐
│                    RESPONSİVE UX PİRAMİDİ                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  📱 MOBİL (<768px) — "Annem bile kullanabilmeli"                   │
│  ├── Tek sütun layout, dikey scroll                                │
│  ├── 3D Küre: Basitleştirilmiş (2D harita fallback, düşük GPU)    │
│  ├── Chart: Tam ekran, touch zoom/pan, büyük butonlar             │
│  ├── Gösterge: Maksimum 3 aynı anda (EMA, RSI, Volume)           │
│  ├── Yazı boyutu: Minimum 14px (yaşlı gözler için)               │
│  ├── Veri tasarrufu modu: WebSocket yerine 30s polling             │
│  └── Bottom tab bar: [Piyasa] [Chart] [Haberler] [Profil]         │
│                                                                     │
│  📋 TABLET (768-1024px) — "iPad'de kahve içerken"                  │
│  ├── 2 sütun: Sol chart + Sağ watchlist                           │
│  ├── 3D Küre: Orta kalite, touch gesture                          │
│  ├── Gösterge: Maksimum 5 aynı anda                               │
│  └── Split view: Chart + Haber yan yana                            │
│                                                                     │
│  🖥️ MASAÜSTÜ (>1024px) — "Bloomberg rakibi"                       │
│  ├── Çoklu panel: 4 chart + 3D Küre + Watchlist + Haber           │
│  ├── 3D Küre: Tam kalite + otonom reji + uydu zoom                │
│  ├── Gösterge: 25+ sınırsız                                       │
│  ├── Çizim araçları: Trend, Fibonacci, kanal, metin               │
│  ├── Klavye kısayolları: ⌘K komut paleti                          │
│  └── Çoklu monitör: Electron pop-out pencere                      │
│                                                                     │
│  🖥️🖥️ DUAL MONITOR (Electron) — "Trading masası"                  │
│  ├── Ana monitör: 3D Küre + otonom reji                           │
│  ├── İkinci monitör: 4×2 chart grid + OMS                         │
│  └── Float window: Her bileşen bağımsız pencere                   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## BÖLÜM 3 — PhD FİNANS MEDYA GRUBU: İÇERİK & HABER STRATEJİSİ

### 3.1. "NUR News" Haber Motoru Mimarisi

**Mevcut sorun:** 3D Küre'deki haberler statik `LIVE_OSINT_DATABASE` array'inden geliyor. Gerçek haber akışı yok.

**Öneri: 4 Katmanlı Haber Toplama Mimarisi**

```
Katman 1: GERÇEK ZAMANLI YAPILANDIRMIŞI VERİ (Otomatik)
├── FRED Economic Calendar (ABD makro takvimi — key'siz RSS)
├── ECB Press Releases (RSS)
├── TCMB Duyuruları (RSS/Scrape)
├── SEC EDGAR 8-K filings (XBRL API — mevcut)
├── CISA KEV (siber saldırı veritabanı — JSON API)
├── BGP Stream (RIPE RIS / RouteViews — açık veri)
└── Maliyet: $0

Katman 2: HABER API'LERİ (Key'li ama ucuz/ücretsiz)
├── Finnhub News API (mevcut key ile, 60 haber/dk)
├── Alpha Vantage News (mevcut key ile)
├── NewsData.io (ücretsiz 200 istek/gün)
├── GNews.io (ücretsiz 100 istek/gün)
└── Maliyet: $0 (free tier yeterli)

Katman 3: SOSYAL MEDYA DUYGU ANALİZİ (Opsiyonel, Faz 2)
├── X/Twitter Financial Cashtags ($NVDA, $BTC)
├── Reddit r/wallstreetbets, r/investing sentiment
├── StockTwits API
└── Maliyet: $0–$50/ay

Katman 4: PREMIUM İSTİHBARAT (Faz 3, gelir gelince)
├── Refinitiv/Reuters real-time news feed
├── Bloomberg B-PIPE news
└── Maliyet: $500–$5K/ay
```

### 3.2. Haber → Finansal Etki Otomatik Eşleme

**PhD Medya Grubu'nun en önemli önerisi:** Her haber yalnızca "başlık" olarak gösterilmemeli, **otomatik olarak etkilenen varlıkla eşleştirilmelidir.**

```typescript
// Otomatik haber → varlık eşleme motoru
interface NewsFinancialMapping {
  keywords: string[];
  primaryAsset: string;
  direction: 'UP' | 'DOWN' | 'VOLATILE';
  confidence: number;
}

const MAPPING_RULES: NewsFinancialMapping[] = [
  // Merkez Bankası
  { keywords: ['fed', 'rate hike', 'rate cut', 'fomc', 'powell'],
    primaryAsset: 'DXY', direction: 'VOLATILE', confidence: 0.9 },
  { keywords: ['tcmb', 'faiz', 'enflasyon', 'merkez bankası'],
    primaryAsset: 'USDTRY=X', direction: 'VOLATILE', confidence: 0.85 },
  { keywords: ['ecb', 'lagarde', 'euro zone'],
    primaryAsset: 'EURUSD=X', direction: 'VOLATILE', confidence: 0.85 },

  // Emtia
  { keywords: ['hormuz', 'strait', 'tanker', 'iran', 'oil embargo'],
    primaryAsset: 'CL=F', direction: 'UP', confidence: 0.8 },
  { keywords: ['gold', 'safe haven', 'altın', 'güvenli liman'],
    primaryAsset: 'GC=F', direction: 'UP', confidence: 0.75 },

  // Siber
  { keywords: ['ransomware', 'cyber attack', 'data breach', '0day'],
    primaryAsset: 'CRWD', direction: 'UP', confidence: 0.7 },
  { keywords: ['bgp hijack', 'submarine cable', 'internet outage'],
    primaryAsset: 'BTCUSDT', direction: 'VOLATILE', confidence: 0.65 },

  // Kripto
  { keywords: ['sec crypto', 'bitcoin etf', 'btc halving'],
    primaryAsset: 'BTCUSDT', direction: 'UP', confidence: 0.7 },
  { keywords: ['exchange hack', 'defi exploit', 'rug pull'],
    primaryAsset: 'BTCUSDT', direction: 'DOWN', confidence: 0.75 },
];
```

### 3.3. "NUR Breaking" — Otomatik Breaking News Sistemi

```
Tetikleyici Koşullar (quark19 crontab 5dk aralıkla kontrol):
├── S&P 500 günlük değişim > %2 → "FLASH: S&P 500 sert düşüş"
├── BTC günlük değişim > %5 → "FLASH: Bitcoin %X hareket"
├── VIX > 30 → "UYARI: VIX 30 aşıldı — piyasa stresi"
├── USD/TRY günlük değişim > %3 → "FLASH: Dolar/TL sert hareket"
├── TCMB faiz kararı (takvimden) → "BREAKING: TCMB faiz kararı"
├── Fed/ECB toplantısı (takvimden) → "BREAKING: Fed faiz kararı"
└── CISA KEV yeni 0-day → "UYARI: Kritik siber açık"

Aksiyon:
1. quark19: 60s Shorts videosu oluştur (edge-tts + ffmpeg)
2. YouTube EN + TR'ye otomatik yükle
3. nurfinance.com /tv sayfasında "BREAKING" banner göster
4. Pro kullanıcılara push bildirim / email
```

---

## BÖLÜM 4 — PhD QUANT GRUBU: SİNYAL KALİTESİ & CHART DERİNLEŞTİRME

### 4.1. Chart V1 MD Değerlendirmesi

**Olumlu:**
- lightweight-charts seçimi doğru (Canvas2D, 45KB, TradingView motoru)
- EMA/RSI formül düzeltmeleri kritik ve acil
- Web Worker gösterge hesaplama performans için gerekli
- NUR VIX Guard farklılaştırıcı ve disiplin sağlayıcı

**Ek Öneriler:**

1. **Heatmap Modu (Treemap):** Piyasa genel görünümü için S&P 500 sektör ağırlıklı heatmap — TradingView'in en popüler özelliği, lightweight-charts ile ayrı bir modül olarak eklenebilir.

2. **Derinlik Grafiği (Depth Chart):** Binance/Alpaca emir defteri verisiyle bid/ask derinlik grafiği — kripto trader'lar için olmazsa olmaz.

3. **Korelasyon Isı Haritası:** Mathematica'dan gelen 5×5 korelasyon matrisini interaktif heatmap olarak chart yanına yerleştir.

4. **Multi-Timeframe Analiz (MTF):** Tek ekranda 4H + 1D + 1W görünümü — profesyonel trader'ların %80'i MTF kullanır.

### 4.2. Dynamic 3D Geo-Financial V1 MD Değerlendirmesi

**Olumlu:**
- Auto-Director kavramı benzersiz ve etkileyici
- GeoFinancialSignal tipi iyi yapılandırılmış
- Free-first strateji doğru (dönüşüm motoru)
- Siber-finans korelasyonu yenilikçi

**Dikkat Edilmesi Gerekenler:**

1. **riskScore hesaplaması:** `0.45 × riskScore + 0.30 × volatilityShock + 0.25 × recency` formülü akademik referans gerektiriyor. Bu bir "alpha ifşası" riski taşımaz mı? **Hayır** — geopolitik risk skoru alpha değil, public bilgiden türetilebilir. Ancak **backtestlenmeli**.

2. **"expectedDirection" tehlikesi:** GeoFinancialSignal'deki `expectedDirection: "UP" | "DOWN"` **yatırım tavsiyesi** olarak yorumlanabilir. **Çözüm:** "Historical Correlation" olarak etiketle, "Expected" kelimesini kaldır → `historicalCorrelation: "TYPICALLY_UP"`.

3. **Uydu zoom performansı:** MapLibre + Google 3D Tiles = Intel HD 620'de WebGL context kaybolabilir. **Çözüm:** 3 katmanlı LOD (Level of Detail): Uzakta → vektör, ortada → 2D uydu tile, yakında → 3D tile (sadece GPU yeterliyse).

### 4.3. Birleşik Chart + 3D Küre Sinerjisi — Yeni Öneriler

```
┌──────────────────────────────────────────────────────────────────────┐
│              BİRLEŞİK CHART + KÜRE: "FİNANSAL RADAR" MODU          │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌────────── SOL: 3D KÜRE ──────────┐ ┌─── SAĞ: CHART PANEL ────┐ │
│  │                                    │ │                          │ │
│  │  🌍 Otonom Reji aktif              │ │ 📊 NVDA — 15M Candle    │ │
│  │  Küre Hürmüz Boğazı'na döndü     │ │ ┌──────────────────────┐ │ │
│  │  Uydu zoom: Tanker trafiği        │ │ │ ▐▌▐▐▌▌▐▌▐▐▌ CL=F    │ │ │
│  │  Risk: 85/100                     │ │ │ ⚡ Event Marker        │ │ │
│  │                                    │ │ │    (Hürmüz gerilimi)  │ │ │
│  │  [EQUITIES][COMMODITIES ✓][CRYPTO]│ │ ├──────────────────────┤ │ │
│  │  [FX][CYBER]                      │ │ │ RSI(14): 72.3 AŞIRI  │ │ │
│  │                                    │ │ │ VIX Guard: NORMAL ✅  │ │ │
│  │  Etki Zinciri:                    │ │ ├──────────────────────┤ │ │
│  │  "Hürmüz → 18M varil/gün         │ │ │ İlgili: GC=F XOM     │ │ │
│  │   arz sıkışması → petrol ↑"      │ │ │ SHEL  BNO  USO       │ │ │
│  │                                    │ │ └──────────────────────┘ │ │
│  │  ▶ Otonom Turu Duraklat           │ │ [Pro'ya Geç → Tam Analiz]│ │
│  └────────────────────────────────────┘ └──────────────────────────┘ │
│                                                                      │
│  ┌──────────── ALT: HABER AKIŞI ─────────────────────────────────┐  │
│  │ 🔴 BREAKING: Hürmüz'da tanker alıkonuldu    [CL=F ↑3.2%]    │  │
│  │ 🟡 TCMB: Haftalık repo faizi %42.5'te sabit  [USD/TRY ↓0.8%]│  │
│  │ 🟢 Apple Q4 beklentiyi aştı: EPS $1.64      [AAPL ↑2.1%]    │  │
│  └────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────┘
```

---

## BÖLÜM 5 — PhD KAPİTALİST GRUBU: BÜYÜMESTRATEJİSİ & UNIT ECONOMICS

### 5.1. 18 Aylık Gelir Projeksiyonu

```
              Q1 (Ay 1-3)     Q2 (Ay 4-6)     Q3 (Ay 7-9)     Q4 (Ay 10-12)    Q5-Q6 (Ay 13-18)
SaaS          €0              €490            €3.445          €9.800            €14.798
              (launch)        (10 Pro)        (50P+5Prof)     (150P+15Prof)     (200P+20Prof+2Inst)

YouTube       $0              $100            $500            $2.000            $5.000
              (kanal kurulum) (1K abone)      (10K abone)     (50K abone)       (100K+ abone)

Rapor Satışı  €0              €0              €500            €2.000            €5.000
              —               (Mathematica    (NUR Weekly     (aylık abone     (Signal API
                               görselleri      Quant Report)   tabanı büyüyor)   devreye giriyor)
                               ücretsiz demo)

Eğitim        €0              €0              €200            €1.000            €3.000
              —               (ücretsiz       (Seviye 1-2     (Seviye 3         (tam akademi
                               içerik)         lansmanı)       + sertifika)      + kurumsal eğitim)

Affiliate     $0              $50             $200            $500              $1.000
              —               (ilk referanslar)(50 referans/ay)(100 ref/ay)      (düzenli akış)

Veri Paketi   €0              €0              €100            €500              €1.500
              —               —               (ilk dataset)   (aylık abone)     (API erişim)
─────────────────────────────────────────────────────────────────────────────────────────────
TOPLAM/AY     ~€0             ~€640           ~€4.945         ~€15.800          ~€30.298

Birikimli     €0              €1.920          €16.755         €64.155           €245.943
(kümülatif)
```

### 5.2. CAC (Müşteri Edinme Maliyeti) ve LTV

```
Kanal              CAC          LTV (12 ay)    LTV/CAC Oranı
─────────────────────────────────────────────────────────────
YouTube organik    ~$0.50       €588 (Pro)     1.176x ✅ Mükemmel
                   (video mal.) 
arXiv/LinkedIn     ~$2          €2.388 (Prof)  1.194x ✅ Mükemmel
organik
3D Küre vitrin     ~$0          €588 (Pro)     ∞x ✅ Free-first
(Free dönüşüm)
Google Ads         ~$15–$50     €588 (Pro)     12-39x ✅ İyi
(Faz 2, gelir ile)
Broker referans    ~$0          $120/yıl       ∞x ✅ Sıfır maliyet
(affiliate ters)

Hedef LTV/CAC > 3x → Organik kanallar mükemmel performans gösterir.
Ücretli reklam yalnızca gelir gelince (Faz 2) başlatılmalı.
```

### 5.3. Churn Azaltma Stratejileri

| # | Strateji | Churn Etkisi | Uygulama |
|---|----------|-------------|----------|
| 1 | **NUR Academy** (eğitim) | -%30 churn | Kullanıcı terminali öğrendikçe bağımlılık artar |
| 2 | **Kişiselleştirilmiş watchlist** | -%20 churn | "Senin portföyün bugün..." günlük özeti |
| 3 | **Chart template kaydetme** | -%15 churn | Kullanıcı kendi düzenini oluşturunca terk etmez |
| 4 | **Streak / gamification** | -%10 churn | "28 gün üst üste piyasa takibi — NUR Gold Rozeti" |
| 5 | **Komunite** (Discord/Telegram) | -%25 churn | Kullanıcılar birbirine bağlanınca platform terk zorlaşır |
| 6 | **NCC birikimi** | -%15 churn | Kullanım süresine göre NCC biriktir → premium özellik |

---

## BÖLÜM 6 — YENİLİKÇİ ÖZELLİKLER (HİÇBİR RAKİPTE OLMAYAN)

### 6.1. "NUR Copilot" — Chart Üzerinde AI Asistan

```
Kullanıcı chart'a sağ tıklar → "NUR Copilot'a Sor"
    ↓
"Bu chart'ta ne görüyorsun?"
    ↓
AI yanıtı (OpenRouter API, ~$0.001/istek):
"NVDA 15 dakikalık chart'ta EMA(20) EMA(50)'nin üzerinde,
RSI 68 ile aşırı alıma yaklaşıyor, MACD histogram
daralıyor — momentum zayıflıyor. Son 4 saatte hacim
ortalamanın %30 üzerinde. Dikkat: destek 122.40'ta."

[Bu yatırım tavsiyesi değildir. Araştırma amaçlıdır.]
```

**Neden yenilikçi:** TradingView ve MetaTrader'da böyle bir özellik YOK. Bloomberg'de ancak Terminal Pro ($24K/yıl) ile var.

### 6.2. "NUR Alarm" — Akıllı Bildirim Sistemi

```
Fiyat Alarmı:        "BTC $100K'yı aşarsa bildir" → Push + Email
Teknik Alarm:        "RSI 30'un altına düşerse bildir" → Push + Email
VIX Alarmı:          "VIX 30'u aşarsa bildir" (VIX Guard entegre) → Acil push
Jeopolitik Alarm:    "Hürmüz Boğazı risk > 80 olursa bildir" → Push + Shorts
Bilanço Alarmı:      "AAPL bilançosu geldiğinde bildir" → Push + Analiz
Makro Takvim:        "TCMB faiz kararından 15dk önce bildir" → Push
```

### 6.3. "NUR Social" — Anonim Trade Fikri Paylaşımı

```
Kullanıcı chart'ına çizim yapar (Fibonacci, trend çizgisi)
    ↓
"Bu analizi paylaş" butonu
    ↓
Anonim NUR Social'da yayınlanır
(kullanıcı adı yerine "NUR-7A3F" gibi hash)
    ↓
Diğer kullanıcılar beğenir, yorum yapar
    ↓
En çok beğenilen analizler "NUR Top Signals"a çıkar
```

**Neden yenilikçi:** TradingView'in sosyal ağı var ama karmaşık. NUR'unki **anonim, basit, chart-native** — doğrudan chart'tan 1 tıkla paylaş.

### 6.4. "NUR Time Machine" — Tarihsel Senaryo Simülasyonu

```
Kullanıcı tarihsel bir olayı seçer:
├── "2020 Mart COVID Çöküşü"
├── "2022 LUNA/UST Çöküşü"
├── "2023 SVB Banka Krizi"
├── "2024 Japon Carry Trade Çözülmesi"
└── Kendi tarihi: "15 Temmuz 2016 Türkiye"

3D Küre o tarihe döner + chart o günün verilerini gösterir
+ AI Copilot "O gün ne oldu ve neden?" açıklaması yapar

"Eğer o gün portföyün olsaydı ne olurdu?" simülasyonu
(Monte Carlo ile alternatif senaryolar)
```

### 6.5. "NUR Paper Trading Tournament" — Sanal Turnuva

```
Haftalık turnuva:
├── Herkes $100K sanal bakiyeyle başlar (Alpaca Paper Trading)
├── 5 gün boyunca trade yapar
├── En yüksek Sharpe Ratio kazanır (sadece getiri değil, risk-ayarlı)
├── Kazananlar: 1 ay ücretsiz Pro + "NUR Top Trader" rozeti
└── Liderlik tablosu nurfinance.com/tournament

Neden: 
├── Paper trading → gerçek trading dönüşümü %30+
├── Gamification → kullanıcı bağlılığı
├── Sosyal medya paylaşımı → organik büyüme
└── Alpaca affiliate → her dönüşümde komisyon
```

---

## BÖLÜM 7 — CHART V1 + 3D GEO V1 İÇİN DÜZELTMELER & EK ÖNERİLER

### 7.1. Chart V1 MD'ye Eklenecek Maddeler

| # | Düzeltme/Ek | Neden |
|---|------------|-------|
| 1 | **Mobil touch zoom/pan testi** zorunlu | Kullanıcıların %55'i mobil |
| 2 | **Heatmap modu** (sektör treemap) | TradingView'in en popüler özelliği |
| 3 | **Depth chart** (emir defteri) | Kripto trader'lar için olmazsa olmaz |
| 4 | **MTF (Multi-Timeframe)** 3-panel | Profesyonel trader'ların %80'i kullanır |
| 5 | **Chart screenshot + paylaşım** | Sosyal medya organik büyüme motoru |
| 6 | **"NUR Copilot" AI chart analizi** | Hiçbir rakipte yok |
| 7 | **PWA desteği** (install edilebilir web app) | Mobil app mağazası yerine, $0 |
| 8 | **Dark/Light tema** | Gündüz trader'ları light ister |
| 9 | **Renk körlüğü modu** | WCAG 2.1 AA gereği + %8 erkek nüfus |
| 10 | **Yükleme animasyonu** (skeleton) | 3G'de chart yüklenirken kullanıcı bekler |

### 7.2. 3D Geo-Financial V1 MD'ye Eklenecek Maddeler

| # | Düzeltme/Ek | Neden |
|---|------------|-------|
| 1 | `expectedDirection` → `historicalCorrelation` | Yatırım tavsiyesi riski |
| 2 | **Mobil fallback: 2D harita** (küre yerine) | Intel HD 620 bile zorlanıyor, mobilde GPU yok |
| 3 | **LOD (Level of Detail)** 3 katmanlı | WebGL context çökmesini önler |
| 4 | **Haber kaynağı rozeti** zorunlu | "KAYNAK: ACLED / CISA / BGP Stream" — güvenilirlik |
| 5 | **"Time Machine" modu** | Tarihsel olaylara geri dönebilme |
| 6 | **Offline modu** (son verileri cache) | Uçakta/metroda kullanım |
| 7 | **EU AI Act Madde 50 uyumu** | AI-Generated haber özeti → filigran zorunlu |
| 8 | **Haber doğrulama skoru** | Tek kaynak haber = %50 güven, 3+ kaynak = %90 |
| 9 | **Erişilebilirlik: ekran okuyucu** | Küre yerine tablo/liste alternatifi (görme engelli) |
| 10 | **Performans bütçesi:** `<3s FCP, <100ms interaction` | Core Web Vitals SEO etkisi |

---

## BÖLÜM 8 — BİRLEŞİK FAZLI YOL HARİTASI (ANTİGRAVİTY İÇİN)

### Faz 0 — Temel Düzeltmeler (Bu Hafta, 3-4 Gün)
1. `ChartsPanel.tsx`: `Math.random()` → `/api/market/ohlcv` (Yahoo v8 gerçek veri)
2. EMA formülü düzeltmesi (SMA → gerçek EMA)
3. RSI hesaplama (hardcoded 58.4 → Wilder's RSI)
4. `npm install lightweight-charts@4.2.2`
5. `NurChartEngine.ts` ilk versiyon (candlestick + volume + crosshair)

### Faz 1 — Chart Motoru & Gerçek Veri (Hafta 2-3)
1. `NurChart.tsx` React container (ResizeObserver, cleanup)
2. 8 temel gösterge: SMA, EMA, RSI, MACD, BB, ATR, VWAP, Stochastic
3. NUR VIX Guard overlay
4. Binance WS gerçek zamanlı kripto
5. IndexedDB mum önbelleği
6. Mobil responsive chart (touch zoom/pan)

### Faz 2 — 3D Küre Dinamik Entegrasyon (Hafta 3-4)
1. `GeoFinancialSignal` tip sistemi & haber→varlık eşleme motoru
2. Auto-Director otonom reji (5s idle → flyTo)
3. Asset category filter (EQUITIES/COMMODITIES/CRYPTO/FX/CYBER)
4. Sağ panel: NurChart + Event Shock Marker
5. Mobil fallback: 2D harita modu

### Faz 3 — Gelir Altyapısı (Hafta 5-6)
1. Stripe/LemonSqueezy Pro ödeme akışı canlı test
2. YouTube EN + TR kanal kurulumu + ilk 10 Shorts
3. NUR Academy Seviye 1 (ücretsiz, 5 ders)
4. Alpaca affiliate entegrasyonu
5. NUR Weekly Quant Report ilk sayı (PDF)

### Faz 4 — İleri Özellikler (Hafta 7-10)
1. Çizim araçları (trend, Fibonacci, kanal)
2. 4-panel chart grid (masaüstü)
3. NUR Copilot (AI chart analizi)
4. NUR Alarm sistemi
5. PWA (Progressive Web App) kurulumu
6. NUR Paper Trading Tournament ilk deneme

### Faz 5 — Ölçekleme (Ay 3+)
1. DE + AR YouTube kanalları
2. NUR Signal API (quant geliştiriciler için)
3. Electron masaüstü uygulaması
4. Kurumsal demo (Sovereign on-premise)
5. NUR Social (anonim analiz paylaşımı)
6. NUR Time Machine (tarihsel senaryo)

---

## BÖLÜM 9 — MASTER.md v5.0 İÇİN ÖNERİLEN TOPLU DEĞİŞİKLİKLER

### 9.1. Mevcut Tamamlanma Oranları Düzeltmesi

```diff
- Phase 1 — Çekirdek Platform (Tamamlanma: %100 ✅)
+ Phase 1 — Çekirdek Platform (Tamamlanma: %85 [~])
+   [~] Profesyonel Chart Altyapısı (lightweight-charts migrasyonu)

- Phase 4 — NUR Earth 3D Küre (Tamamlanma: %100 ✅)
+ Phase 4 — NUR Earth 3D Küre (Tamamlanma: %90 [~])
+   [~] Dinamik Geo-Financial Auto-Director ve Chart senkronizasyonu
```

### 9.2. Yeni Bölüm Önerileri

1. **Bölüm 4.7 — Chart & Veri Görselleştirme Standartları** (Chart V1 MD'den)
2. **Bölüm 4.8 — Dinamik 3D Jeo-Finansal Radar** (3D Geo V1 MD'den)
3. **Bölüm 12 — Gelir Modeli & Unit Economics** (bu belgeden)
4. **Bölüm 13 — Kullanıcı Segmentleri & Responsive UX Stratejisi** (bu belgeden)
5. **Bölüm 14 — NUR Academy Eğitim Programı** (bu belgeden)

### 9.3. Kaldırılması Gereken İfadeler

| İfade | Neden | Alternatif |
|-------|-------|-----------|
| "expectedDirection" (3D Geo V1) | Yatırım tavsiyesi riski | `historicalCorrelation: "TYPICALLY_UP"` |
| Phase'lerin tamamının `%100 ✅` | Güvenilirliği zedeliyor | Dürüst `[~]` WIP işaretleri |
| Coin mining referansları (varsa) | Hukuki ve etik ihlal | NCC Compute Credits |
| "Müşteri parası yönetimi" hint'leri | §32 KWG ihlali | Non-custodial araç satışı |

---

## BÖLÜM 10 — SONUÇ VE ANTİGRAVİTY'YE MESAJ

### Bu belgenin 3 temel mesajı:

**1. Chart kalitesi acil düzeltilmeli.**
Mevcut SVG + Math.random + sahte RSI → lightweight-charts + gerçek OHLCV + doğru formüller. Bu 1 haftada yapılabilir ve her şeyden önce gelmelidir. Çünkü kullanıcı chart'a bakıp 10 saniyede "bu profesyonel mi yoksa oyuncak mı?" kararını verir.

**2. 3D Küre + Chart senkronizasyonu = NUR'un "WOW faktörü".**
Auto-Director otonom reji + haber→varlık eşleme + Event Shock Marker = Hiçbir ücretsiz terminalde olmayan deneyim. Bu, Free kullanıcıları Pro'ya çevirecek ana dönüşüm motoru.

**3. Gelir 12 kanaldan gelebilir ama 2 tanesi YASAK.**
Müşteri parası yönetimi ve kullanıcı bilgisayarında mining kesinlikle yapılamaz. Geri kalan 10 kanalın (SaaS, YouTube, rapor, eğitim, affiliate, API, data, white-label, NCC, sovereign) her biri meşru, ölçeklenebilir ve NUR'un mevcut altyapısıyla uyumludur.

### Öncelik Sırası (Antigravity için):

```
🔴 BUGÜN:     lightweight-charts kur + Math.random kaldır + EMA/RSI düzelt
🟠 BU HAFTA:  NurChartEngine + gerçek Yahoo v8 OHLCV + 8 gösterge
🟡 HAFTA 2:   3D Küre Auto-Director + GeoFinancialSignal + chart sync
🟢 HAFTA 3:   YouTube ilk Shorts + Stripe Pro + NUR Academy Seviye 1
🔵 AY 2:      Çizim araçları + NUR Copilot + NUR Alarm
⚪ AY 3+:     Signal API + Electron + Tournament + NUR Social
```

---

## BÖLÜM 11 — 10-HEYETLİ NİHAİ MİMARİ KARARLAR & KOD TEMİZLİK PROTOKOLÜ (FINAL SPEC LOCK)

11 Kasım 2026 tarihli 10 bağımsız PhD/Principal AI Ajan İncelemesi sonucunda aşağıdaki **kesin mimari kararlar** alınmıştır:

### 11.1. Kapitalist Fintech & Kurumsal Hiper-Monetizasyon Sütunları (§32 KWG Tam Uyumlu)
1. **Prop-Firm Değerlendirme Meydan Okumaları (`src/lib/prop/challenge-engine.ts`):** Mevcut `PAPER_SIMULATOR`, `SmartOrderRouter.checkCircuitBreaker` ve `validatePreTradeRisk` altyapısı kullanılarak $179–$1,089 giriş ücretli FTMO/Topstep modeli simülasyon challenge'ları (Günlük Max %5 DD, Trailing %10 DD, %8 Kâr Hedefi, %80/20 kâr paylaşımı). Müşteri mevduatı toplanmaz.
2. **Non-Custodial Copy-Trade & AI Strateji Aynası (`mirror-marketplace.ts`):** Kullanıcı kendi Alpaca/Binance/IBKR API anahtarını bağlar, risk çarpanını (`0.5x–5x`) seçer; NUR yalnızca aylık SaaS (€99–€299/ay) + High-Water Mark yazılım telif faturası keser.
3. **Küresel Multi-Chain USDC/USDT Ödeme Hattı (`/api/billing/checkout` + `onchain.ts`):** Solana, Base, Arbitrum ve Tron üzerinde 12+ blok doğrulamalı kripto tahsilatı (`EUR/USD` anlık kur çevrimiyle).
4. **Üçlü Yetki Alanı Ayrımı (Tricameral Corporate Separation):** Operating SaaS (`DE/IE GmbH`) • Quant IP Holding (`Zug, CH`) • Prop/Web3 Vakfı (`ADGM/Cayman`).
5. **B2B Kurumsal Yatırım & Aile Ofisi White-Label:** $25K–$150K kurulum + $3.5K–$10K/ay FIX 4.4 / Air-Gapped lisanslama.

### 11.2. Web3 `$NUR` vs. PSD2 Art. 3(k) `NCC` Ayrımı ve Kripto-Madencilik / §32 KWG Temizliği
* **Zorunlu Kod Temizliği (Kırmızı Çizgi):**
  - `src/components/pricing/PricingPanel.tsx`: "Managed Portfolios" sekmesi ve `"Start Investing via Crypto"` butonu (§32 KWG riski) tamamen kaldırılır.
  - `src/app/agb/page.tsx`, `DownloadAppModal.tsx`, `clientMiningWorker.ts`, `electron/gpu-worker.ts`, `public/miners/*`: Arka planda gizli/şüpheli tarayıcı veya masaüstü coin madenciliği kalıntıları (cryptojacking §303a StGB riski) tamamen temizlenir.
  - `contracts/NurCoin.sol` (`54,751,113 NUR`) & `/api/wallet/fiat-settlement`: Doğrudan şirket banka transferi (EMT/MiCA riski) yerine DEX/3. parti rampalara yönlendirilir; on-chain sözleşme `NurToken.sol` + `NurStakingVault.sol` (1.000 / 5.000 / 25.000 `$NUR` stake ile %20–%50 SaaS/API indirimi) + `NurComputePoolEscrow.sol` olarak ayrıştırılır.
  - **Off-Chain NCC:** Yalnızca açık rızalı, 72°C termal & %40 batarya korumalı faydalı PoUW (`MONTE_CARLO_10K_SIM`, `MARKET_ORACLE_CONSENSUS`) ile kazanılır ve yalnız platform içi abonelik indiriminde (`10 NCC = €1`) kullanılır.

### 11.3. Uzmanlaşmış 3 Yeni MD Şartnamesi & Viral Medya Entegrasyonu
* **Jeofizik & Yeraltı Emtia Rezerv Küresi ([`NUR_SUBSURFACE_COMMODITIES_V1.md`](./NUR_SUBSURFACE_COMMODITIES_V1.md)):** Bouguer gravite (mGal), Aeromanyetik RTP, ASTER/Sentinel-2 SWIR alterasyonu, Sentinel-1 InSAR şev/baraj deformasyonu, JORC/NI 43-101/SPE-PRMS ve `HG=F`, `CL=F`, `GC=F`, `LIT`, `CCJ` canlı grafik bağlantısı.
* **Finansal Siber Savunma Paketi ([`NUR_FINANCIAL_CYBER_DEFENSE_V1.md`](./NUR_FINANCIAL_CYBER_DEFENSE_V1.md)):** Bankalar/Borsalar (BGP RPKI, FIX 4.4/SWIFT IDS, kablo gecikme probu, DORA 2025 4s ihbar), Hedge Fonlar (ZK API Vault, Quant AI Prompt/DLP Firewall, Pre-8K dark-web uyarısı) ve UHNW Concierge ($3.5K–$25K/ay MDR Retainer).
* **Egemen & Kurumsal 3D OSINT Paketi ([`NUR_SOVEREIGN_OSINT_SUITE_V1.md`](./NUR_SOVEREIGN_OSINT_SUITE_V1.md)):** Açık kaynak ADS-B/OpenSky hava izleme, CelesTrak SGP4 + Sentinel-1 SAR dark-ship, 6 boğaz AIS yoğunluğu ve 7-sütunlu Merkez Bankası CDS stres testini ($25K–$100K/yıl, Air-Gapped VPC seçeneğiyle) `NurEarth3DGlobe` içine bağlar.
* **Viral Medya Çift-Döngü (`daily_shorts.py`):** *"Sabah Tezi (SHA-256 Audit Manifest) ➡️ Kapanış Faturası (Scorecard)"* akışı + Google Flow haber masaları + `/terminal/free?symbol=...&event=...` derin link dönüşüm hunisi.

---

*© 2026 NUR Finance — Birleşik PhD Panel Değerlendirmesi & Gelir Modeli Stratejisi v1.0*
*5 Uzman Grubu: Finans Medya PhD + Quant PhD + Kapitalist Strateji + UX/Erişilebilirlik PhD + Regülasyon & Hukuk PhD*
*Referans: NUR_CHART_PROFESSIONALIZATION_V1.md + NUR_DYNAMIC_3D_GEO_FINANCIAL_V1.md + NUR_FINANCE_MASTER.md v5.0*
