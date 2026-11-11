# NUR MEDIA TOTAL DOMINANCE V3

> **Yazar:** Claude Opus 4.6 — 3 Uzman Ajan Sentezi  
> **Tarih:** 2026-11-11  
> **Statü:** Antigravity V2 üzerine kesin cevap  
> **Kapsam:** Globe-as-Newsroom + Zuckerberg Walled Garden + 35+ Platform Dağıtımı  

---

## BÖLÜM 0 — ANTIGRAVITY V2'NİN EKSİKLERİ VE BU DOKÜMANIN FARKI

Antigravity'nin `NUR_MEDIA_EMPIRE_BLUEPRINT_V2.md` güçlü bir teknik doküman: 10 PhD ajan, 5 katmanlı video kompozisyonu, C2PA provenance, OOM-safe quark19 mühendisliği. **Ama üç kritik noktayı kaçırdı:**

| Eksik | Antigravity V2 | Bu Doküman (V3) |
|-------|----------------|-----------------|
| **Küre = Haber Kamerası** | Küreyi "B-roll" olarak kullanıyor | Küre her olayı otomatik haber yapan NEWSROOM |
| **Zuckerberg Walled Garden** | Yok — dışarıya dağıtımı düşünmüş ama kullanıcıyı İÇERİDE tutmayı düşünmemiş | Kullanıcı NUR'dan ASLA çıkmasın, bizsiz trade edemez hale gelsin |
| **Finans-Spesifik Platformlar** | YouTube, TikTok, LinkedIn — genel medya | StockTwits, TradingView, Reddit r/wallstreetbets, Telegram, Discord, Xueqiu, Ekşi Sözlük + 25 platform daha |

**V3 = Antigravity'nin teknik altyapısı + bu 3 eksik katman.** Rakip değil, tamamlayıcı.

---

## BÖLÜM 1 — KÜRE-AS-NEWSROOM: HER OLAY = VİDEO HABERİ

### 1.1 Temel Felsefe

3D küre dekorasyon değil. Küre = NUR'un haber kamerası. `GeoFinancialSignal` tetiklendiğinde küre o bölgeye flyTo yapar, ekran görüntüsü alınır, ses verilir, video üretilir, platformlara dağıtılır. Her sinyal bir haber, her haber bir video.

### 1.2 Sinyal → Video Pipeline'ı (2-3 dakika/dil)

```
GeoFinancialSignal tetiklenir (severity ≥ 80)
  │
  ├─ 1. Koordinat belirlenir (signal.lat, signal.lon)
  │
  ├─ 2. Pillow Küre Mockup (0.5 sn)
  │     ├─ Dünya haritası outline (equirectangular, 300KB base PNG)
  │     ├─ Lat/lon → pixel: kategori renginde 30px pulse halka
  │     ├─ Etkilenen bölgeler arası ok çizgileri (trade route)
  │     ├─ "🔴 NUR BREAKING" kırmızı üst bant + zaman damgası
  │     ├─ Alt bant: signal.relatedTickers + değişim %
  │     └─ Lower-third: signal.title + signal.causalMechanism
  │
  ├─ 3. Script üretimi (DeepSeek veya template, 3-5 sn)
  │     └─ "{title}. {causalMechanism}. Etkilenen: {tickers}."
  │
  ├─ 4. edge-tts ses sentezi (4-6 sn/dil)
  │     └─ 7 ana dil sıralı (quark19 RAM kısıtı)
  │
  ├─ 5. FFmpeg composite (8-12 sn)
  │     └─ 15-30 sn breaking news videosu
  │
  └─ 6. 35+ platforma otomatik dağıtım
```

### 1.3 Breaking News vs Günlük Video

| | Breaking News | Günlük Piyasa Özeti |
|---|---|---|
| **Süre** | 15-30 saniye | 45-90 saniye |
| **Tetik** | severity ≥ 80 sinyal | Her gün sabit saat |
| **İçerik** | Tek olay odaklı | Tüm piyasa özeti |
| **Görsel** | 3 sahne: küre → veri → CTA | 8 sahne Bloomberg dizisi |
| **Urgency** | Kırmızı bant "BREAKING" | Normal mavi NUR çerçevesi |
| **Sıklık** | Günde max 3-4 (spam filtresi) | Günde 1 per dil |

### 1.4 Küre Görselleştirme — Kategori Bazlı Renk Dili

| Kategori | Küre Rengi | Pillow Renk | Örnek Olay |
|---|---|---|---|
| Jeopolitik kriz | Kırmızı pulse + etki çizgileri | Koyu kırmızı zemin | Kızıldeniz, Tayvan Boğazı |
| Merkez bankası | Altın/sarı pulse + faiz oku ↑↓ | Lacivert + altın aksan | FOMC, ECB, TCMB |
| Emtia şoku | Turuncu patlama + ticaret rotası | Turuncu zemin | Brent, Altın, Bakır |
| Kripto olay | Mor/neon cyan düğümler | Siyah + neon mor | BTC halving, ETF onayı |
| Doğal afet | Sarı tehlike + tedarik zinciri okları | Sarı uyarı bandı | Deprem (TSMC etkisi) |
| Teknoloji haberi | Mavi teknoloji çerçeve | Koyu mavi | AI çip yasağı |

### 1.5 Neden Playwright Değil, Pillow Mockup?

- quark19: 3.7GB RAM, headless Chrome ~500MB → OOM riski
- Pillow: 0.5 saniye, deterministik, Bloomberg tarzı koyu zemin + ince çizgiler
- Gelecek: Hetzner VPS (8GB+ RAM) alındığında gerçek Three.js/MapLibre screenshot'ları Playwright ile alınır, Pillow fallback olur

---

## BÖLÜM 2 — STORY ARC: HABER TAKİBİ SİSTEMİ

### 2.1 Felsefe

Tek seferlik haber değersiz. Kızıldeniz gerilimi başladığında Gün 1 videosu çekilir, sonra Gün 2, Gün 5, haftalık özet, kapanış özeti. Takipçi o story'yi baştan sona izler. **Bu tutarlılık güven inşa eder.**

### 2.2 Story Arc Dosya Yapısı

```
~/nur-media/stories/
  red-sea-2024-12/
    meta.json          # story_id, status, hashtag, tickers, start_date
    day-001.json       # "Kızıldeniz'de Husi saldırıları: Brent $78→$82"
    day-002.json       # "Gün 2: Maersk rotayı değiştirdi, navlun +%30"
    day-003.json       # "Güncelleme: Sigorta primleri 50bp arttı"
    day-014.json       # "✅ Kızıldeniz Özeti: Baştan Sona Ne Oldu?"
```

### 2.3 Story Yaşam Döngüsü

| Durum | Kural | Video Sıklığı |
|---|---|---|
| **ACTIVE** | severity ≥ 85 yeni bölge sinyali → yeni story açılır | Günlük |
| **COOLING** | 3 gün üst üste anlamlı değişim yok (<%1) | Haftalık |
| **CLOSED** | 7 gün hiç hareket yok VEYA ticker'lar olay öncesine döndü | Kapanış özet videosu |
| **REOPENED** | Kapalı story bölgesinde yeni sinyal → aynı story_id altında yeni arc | Günlük (yeniden) |

### 2.4 Video Başlık Tutarlılığı (Tüm Platformlarda Aynı)

```
Gün 1:  "🔴 BREAKING: Kızıldeniz Tedarik Zinciri Krizi | Brent $82"
Gün 2:  "Kızıldeniz Krizi — Gün 2: Navlun %30 Arttı"
Gün 5:  "📊 Kızıldeniz Haftalık: Sigorta, Navlun, Enerji Raporu"
Kapanış: "✅ Kızıldeniz Krizi Özeti: Baştan Sona Ne Oldu?"
```

### 2.5 Playlist & Hashtag

- **YouTube:** Her story = ayrı playlist ("Red Sea Crisis | NUR Finance")
- **TikTok/Instagram:** Hashtag serisi (#NURRedSea, #NURKizildeniz)
- **StockTwits:** Cashtag + story tag ($BRENT #NURRedSea)
- **Terminal içi:** Story kartı — kullanıcı tıklarsa tüm arc kronolojik görünür

---

## BÖLÜM 3 — ZUCKERBERG WALLED GARDEN: KULLANICI NUR'DAN ASLA ÇIKMASIN

### 3.1 Temel Felsefe

Mark Zuckerberg: "Platformunu kullananlar web browser'a ne kadar az girerse o kadar iyi."

NUR versiyonu: **Finans kullanıcısı bizden başka hiçbir yere ihtiyaç duymasın. Telefonunda, web browser'ında, bilgisayarında sürekli açık olsun. Bizsiz trade etmeye cesaret edemesin.**

Bu sahte urgency veya manipülasyon değil — GERÇEK veri, GERÇEK risk, GERÇEK performans. §32 KWG: Araç sağlıyoruz, tavsiye vermiyoruz.

### 3.2 NUR'u Bırakılamaz Yapan 10 Özellik

| # | Özellik | Bırakma Maliyeti |
|---|---------|------------------|
| 1 | **VIX Guard Canlı Alarm** — VIX ≥ 30 → "BEAST MODE: Nakit!" push notification | Büyük düşüşte habersiz yakalanırsın (Mart 2020: VIX 82, -%34) |
| 2 | **Jeopolitik Küre Alarmı** — "Bu olay TSMC, Shell pozisyonunu etkiliyor olabilir" | Tayvan haberi → TSMC -%8, habersiz kalırsın |
| 3 | **Anlık Portföy P&L** — Gerçek zamanlı kâr/zarar | Para kaybederken ekranı kapatmak psikolojik olarak imkânsız |
| 4 | **AI Copilot** — "historicalCorrelation: AAPL %70 olasılıkla 2 haftada +3%" | Körlemesine "his" ile trade edersin |
| 5 | **Story Tracking** — Takip ettiğin haberlerin güncellemesi | Haberin devamını kaçırır, yarım bilgiyle karar verirsin |
| 6 | **Sektör Rotasyonu Sinyali** — "Enerji→Sağlık rotasyonu güçleniyor" | Yanlış sektörde 6 ay geride kalırsın |
| 7 | **Topluluk Nabzı** — "%78 NUR kullanıcısı altın long" (anonim) | Sürü davranışını göremezsin |
| 8 | **Paper Trading Liderlik** — Haftalık sıralama + ego | Top 10'dan düşersin |
| 9 | **Sabah Brifing** — Portföyüne özel kişisel piyasa özeti | Güne hazırlıksız başlarsın |
| 10 | **Anlık Vergi Takibi** — Yıl boyunca gerçekleşen/gerçekleşmemiş kâr/zarar vergisi | Yılsonunda sürpriz vergi faturası |

### 3.3 "ALWAYS ON" — Her Cihazda Sürekli Açık

| Platform | Mekanizma | Always-On |
|----------|-----------|-----------|
| **Telefon** | PWA + Push Notification | Her alarm → NUR açılır. Widget: kilit ekranında SPX, BTC, EUR/USD |
| **Masaüstü** | Electron + System Tray | Arka planda çalışır, alarm → ön plan. Dual monitor pop-out |
| **Web** | Browser Tab | Başlıkta canlı fiyat: "📈 SPX 5,985 +0.65% — NUR" |
| **Cross-Device** | Sync | Telefonda baktığın haber masaüstünde aynı yerden devam |

### 3.4 Walled Garden İçerik Ekosistemi

**Kullanıcının NUR'dan çıkması gereken HİÇBİR sebep kalmamalı:**

| İhtiyaç | NUR İçi Çözüm | Öldürdüğü Rakip |
|---------|---------------|-----------------|
| Haber | NUR Media — video + rapor gömülü | Bloomberg, CNBC, Reuters |
| Topluluk | NUR Social — anonim chart/fikir paylaşımı | StockTwits, Reddit, TradingView |
| Eğitim | NUR Academy — interaktif dersler terminalde | Investopedia, Udemy |
| Araştırma | NUR Reports — günlük PDF + derinlemesine analiz | Seeking Alpha, Morningstar |
| Alarm | NUR Alerts — fiyat, VIX, jeopolitik, sektör | TradingView alerts |
| Vergi | NUR Tax — anlık vergi hesaplayıcı | Excel, muhasebeci |
| Ekonomik takvim | NUR Calendar — gömülü, alarm bağlantılı | Investing.com takvimi |
| Portföy analizi | NUR Analytics — Monte Carlo, risk, korelasyon | Portfolio Visualizer |
| Sosyal kanıt | NUR Leaderboard — paper trading sıralama | eToro CopyTrader |
| Tartışma | NUR Rooms — varlık bazlı sohbet odaları | Discord, Telegram grupları |

### 3.5 Bağımlılık Metrikleri

| Metrik | Hedef | Benchmark |
|--------|-------|-----------|
| DAU/MAU | ≥%65 | Facebook: %66, Instagram: %59 |
| Ort. oturum süresi | ≥45 dk | Bloomberg Terminal: 60+ dk |
| Bildirim açma oranı | ≥%40 | Finans uygulamaları ort: %25 |
| Geri dönme süresi | ≤15 dk | Kapatınca max 15 dk'da geri açılmalı |
| Aylık churn | ≤%3 | Bloomberg: <%2, Robinhood: %5 |
| Haftalık aktif gün | ≥5.5/7 | Her iş günü + hafta sonu yarım gün |

---

## BÖLÜM 4 — 35+ PLATFORM DAĞITIM MATRİSİ

### 4.1 TIER 1 — KRİTİK (Her gün aktif)

#### Twitter/X FinTwit ⭐⭐⭐⭐⭐
Finans dünyasının gerçek zamanlı nabzı. NUR "quant-native" bir ses olur: 3D küre screenshot + 2 cümle analiz + cashtag ($SPY, $EURUSD). Günde 5-8 tweet + haftada 2 thread. CTA: "Tam rapor nurfinance.com'da bedava PDF."

#### StockTwits ⭐⭐⭐⭐⭐
6M+ aktif trader, saf finans. Format: "$AAPL — NUR Quant: Çin-Tayvan tedarik zinciri korelasyonu %73'e çıktı 📊 Detay: nurfinance.com/report/aapl". Günde 10-15 post. Her post benzersiz (spam filtresi agresif).

#### Reddit ⭐⭐⭐⭐⭐
- **r/wallstreetbets:** Meme tonu, kısa analizler
- **r/investing, r/stocks:** Uzun-form 500-1000 kelime + Mathematica görselleri
- **r/cryptocurrency:** Kripto odaklı
- **r/Finanzen** (Almanya), **r/Bist** (Türkiye): Yerel
- Haftada 2-3 derin analiz. ASLA hard-sell yapma — şeffaf ol, NUR adına paylaştığını söyle.

#### TradingView ⭐⭐⭐⭐
50M+ kullanıcı. Haftalık 3-4 chart analizi + açık kaynak Pine Script göstergeleri. NUR sinyalleriyle işaretlenmiş chartlar. Bio'da "Gerçek zamanlı sinyal: nurfinance.com".

### 4.2 TIER 2 — YÜKSEK ETKİ (Haftada 3-5 kez)

| Platform | Yıldız | Format | Dönüşüm |
|----------|--------|--------|---------|
| **LinkedIn** | ⭐⭐⭐⭐ | Profesyonel ton, Almanca+İngilizce, kurumsal hedef | Institutional tier |
| **Telegram** | ⭐⭐⭐⭐ | "NUR Signals" kanalı, TR+EN+DE ayrı. Bot: /btc /vix /report | Pro sinyaller |
| **Discord** | ⭐⭐⭐⭐ | NUR sunucusu, #signals (bot), #analysis, dil kanalları | Özel kanallar Pro'ya |
| **Seeking Alpha** | ⭐⭐⭐ | Aylık 2-3 derin sektör analizi, contributing author | Tool referansı |

### 4.3 TIER 3 — NİŞ AMA DEĞERLİ (Haftada 1-2 kez)

| Platform | Yıldız | Pazar | Strateji |
|----------|--------|-------|----------|
| **Ekşi Sözlük** | ⭐⭐⭐ | Türkiye | "borsa", "dolar", "altın" başlıklarında bilgilendirici entry |
| **Investing.com** | ⭐⭐⭐ | Türkiye/Global | Haber altına veri-destekli kısa yorumlar |
| **Benzinga** | ⭐⭐ | ABD | Haber yorumları + SEO backlink |
| **Blind** | ⭐⭐ | Finans profesyonelleri | Organik referans hedefi |

### 4.4 BÖLGESEL FİNANS PLATFORMLARI

| Bölge | Platform | Strateji |
|-------|----------|----------|
| **Çin** | Xueqiu (雪球), WeChat, Weibo | Xueqiu finans-spesifik, Çince analiz |
| **Hindistan** | Moneycontrol, Zerodha Varsity | En büyük finans forumu, Hindi+EN |
| **Japonya** | Kabutan, Yahoo Finance JP | Hisse analiz platformu, Japonca |
| **Kore** | Naver Finance, KakaoTalk | Naver finans bölümü, Korece |
| **Almanya** | wallstreet-online.de, r/Finanzen | Almanya'nın en büyük finans forumu |
| **Brezilya** | InfoMoney, Clube FII | Ana portal, Portekizce |
| **MENA** | Argaam (أرقام), Mubasher | Arapça finans platformları |
| **Türkiye** | Ekşi + Investing.com TR + Telegram | Üçlü strateji |

### 4.5 OTOMATİK DAĞITIM MOTORU

quark19 bir rapor ürettiğinde `distribute.py`:

```
Ham rapor → 7 formata otomatik dönüşüm:
  ├─ Twitter:    280 karakter + küre screenshot + cashtag
  ├─ StockTwits: Cashtag + sinyal + sentiment tag
  ├─ Reddit:     500 kelime uzun-form + görsel
  ├─ Telegram:   Kısa sinyal + emoji + bot komutu
  ├─ Discord:    Embed mesaj + kanal-spesifik format
  ├─ LinkedIn:   Profesyonel ton + infografik
  └─ TradingView: Chart analizi + Pine Script referansı

API: Twitter API, StockTwits API, PRAW, Telegram Bot API, Discord Webhook
Zamanlama: Her pazarın açılış/kapanış saatine göre UTC bazlı
Hedef: 1 rapor → 15 platforma 5 dakikada dağıtım
```

---

## BÖLÜM 5 — NUR SOCIAL: TERMİNAL İÇİ SOSYAL KATMAN

### 5.1 Anonim Chart Paylaşımı
Kullanıcı NUR'daki herhangi bir chart'ı tek tıkla "NUR Chart ID" ile paylaşır. Link interaktif kalır → tıklayan NUR'a gelir. StockTwits/Twitter/TradingView'a embed edilebilir.

### 5.2 NUR Predict — Haftalık Tahmin Ligi
Kullanıcılar varlık yönü tahmin eder, leaderboard Pro badge'li. Top 10 her hafta sosyal medyada paylaşılır → viral potansiyeli. Paper trading sıralaması ego tutar, kullanıcıyı geri getirir.

### 5.3 NUR Pulse — Gerçek Zamanlı Sayaç
"3,247 trader şu an $SPY izliyor." Yalnız olmadığını hisset. Terminali kapatma motivasyonu.

### 5.4 Trend Varlıklar
"NUR kullanıcıları bu hafta en çok $BTC, $TSLA, EUR/USD izliyor." Bu veri kendi içinde içerik üretir ve FOMO yaratır.

### 5.5 NUR Rooms — Varlık Bazlı Sohbet
Anonim, varlık bazlı sohbet odaları. $SPY odası, $BTC odası, EUR/USD odası. Discord'a/Telegram'a gitmeye gerek yok.

---

## BÖLÜM 6 — 8 PAZAR KÜLTÜREL DERINLIK (V1'den devralınır + genişletilir)

| Pazar | Dil | Ses | Kültürel Anahtar | Platform Önceliği |
|-------|-----|-----|-------------------|-------------------|
| **ABD/UK** | EN | Profesyonel erkek, CNN tarzı | Fed odaklı, S&P 500, tech earnings | Twitter FinTwit, StockTwits, Reddit |
| **Almanya/AT/CH** | DE | Güvenilir kadın, ARD tarzı | DAX, ECB, Mittelstand + MiCA | LinkedIn, wallstreet-online, r/Finanzen |
| **Türkiye** | TR | Enerjik erkek, NTV tarzı | TCMB, altın kültürü, TL/USD, BIST | Ekşi, Telegram, Investing.com TR |
| **Japonya** | JA | Formal kadın, NHK tarzı | BOJ, JPY carry trade, Nikkei | Kabutan, Yahoo Finance JP |
| **Çin** | ZH | Otoriter erkek, CCTV tarzı | PBOC, A-shares, tech crackdown | Xueqiu, WeChat, Douyin |
| **Hindistan** | HI | Dinamik erkek, NDTV tarzı | RBI, Nifty 50, IT sektörü, altın | Moneycontrol, ShareChat |
| **MENA** | AR | Ciddi erkek, Al Jazeera tarzı | Petrol, sovereign fund, Islamic finance | Argaam, Mubasher |
| **Brezilya** | PT | Sıcak kadın, Globo tarzı | COPOM Selic, real/dolar, emtia | InfoMoney, Reddit r/investimentos |

---

## BÖLÜM 7 — GELİR MODELİ (Antigravity V2 üzerine genişletilmiş)

### 7.1 Dönüşüm Hunisi

```
35+ Platform İçeriği (ücretsiz)
  ↓  (%3-5 CTR)
nurfinance.com PDF Rapor (ücretsiz, 3 sayfa)
  ↓  (%15-20 email capture)
Drip Email Serisi (5 gün NUR değer gösterimi)
  ↓  (%8-12 conversion)
Free Tier Kayıt (terminal erişimi)
  ↓  (%5-8 upsell — 3 ay sonra)
Pro €49/ay (tam terminal + tüm sinyaller)
  ↓  (%2-3 upsell — 6 ay sonra)
Professional €199/ay (API + kurumsal özellikler)
```

### 7.2 Gelir Projeksiyonu (Antigravity V2 üzerine)

| Senaryo | Antigravity V2 | V3 (bu doküman) | Fark |
|---------|----------------|-----------------|------|
| **Bear** | €31K/ay | €42K/ay | +35% (StockTwits/Reddit dönüşümü) |
| **Base** | €58.5K/ay | €84K/ay | +44% (Walled Garden retention) |
| **Bull** | €96K/ay | €145K/ay | +51% (NUR Social viral + global platformlar) |

**Farkın kaynağı:**
- Antigravity dışarıya dağıtımı düşündü ama kullanıcıyı içeride tutmayı düşünmedi → churn yüksek
- V3'te walled garden churn'ü %3'e düşürür → LTV 3x artar
- 35+ platform (vs Antigravity'nin ~8'i) → top-of-funnel 4x genişler
- NUR Social (chart paylaşımı, predict ligi, pulse) → organic viral growth

### 7.3 Platform Bazlı Gelir Katkısı

| Platform Grubu | Aylık Funnel Girişi (Base) | Pro Dönüşüm | Aylık Gelir Katkısı |
|---|---|---|---|
| Twitter/X FinTwit | 15K ziyaretçi | %1.2 | €8.8K |
| StockTwits | 8K ziyaretçi | %1.5 | €5.9K |
| Reddit (tüm sub'lar) | 12K ziyaretçi | %0.8 | €4.7K |
| YouTube + TikTok + IG | 25K ziyaretçi | %0.6 | €7.4K |
| LinkedIn | 5K ziyaretçi | %2.0 | €4.9K |
| Telegram + Discord | 10K üye | %3.0 | €14.7K |
| Bölgesel (Xueqiu, Moneycontrol, vb.) | 20K ziyaretçi | %0.5 | €4.9K |
| TradingView | 6K ziyaretçi | %1.0 | €2.9K |
| NUR Social Viral | organik | %4.0 | €12.3K |
| PDF + Drip | 30K email | %2.5 | €17.5K |
| **TOPLAM** | | | **€84K/ay** |

---

## BÖLÜM 8 — TEKNİK UYGULAMA TAKVİMİ

### Sprint M1 (Ay 1): Breaking News Pipeline
- [ ] `render_breaking_news()` fonksiyonu → daily_shorts.py'ye eklenir
- [ ] Pillow küre mockup base image + kategori renk şablonları
- [ ] `check_active_stories()` → story arc meta.json sistemi
- [ ] Twitter API + StockTwits API entegrasyonu
- [ ] Telegram Bot (`/btc`, `/vix`, `/signal`)
- [ ] quark19 cron: 4 saatte bir breaking check

### Sprint M2 (Ay 2): Walled Garden Temeli
- [ ] Push notification altyapısı (PWA Service Worker)
- [ ] VIX Guard + Jeopolitik alarm sistemi
- [ ] Browser tab başlığında canlı fiyat
- [ ] Story tracking terminal paneli
- [ ] NUR Social v0: anonim chart paylaşım linki

### Sprint M3 (Ay 3): Platform Genişlemesi
- [ ] Reddit bot (PRAW) + Discord Webhook
- [ ] distribute.py: 1 rapor → 7 format → 15 platform
- [ ] PDF lead magnet: 3 sayfa ücretsiz + 2 sayfa gated
- [ ] Drip email serisi (5 gün)
- [ ] NUR Predict v0: haftalık tahmin ligi

### Sprint M4-6 (Ay 4-6): Derinleştirme
- [ ] NUR Rooms: varlık bazlı sohbet odaları
- [ ] NUR Academy: interaktif dersler terminalde
- [ ] Bölgesel platformlar: Xueqiu, Moneycontrol, Kabutan entegrasyonu
- [ ] Seeking Alpha contributing author başvurusu
- [ ] NUR Pulse: gerçek zamanlı izleyici sayacı
- [ ] Electron desktop app + system tray

---

## BÖLÜM 9 — QUARK19 CRON PROGRAMI

```bash
# Breaking news kontrolü (her 4 saatte)
0 */4 * * * python3 ~/nur-media/scripts/breaking_check.py

# Günlük video + story takibi (05:00 UTC — Avrupa sabahı)
0 5 * * * python3 ~/nur-media/scripts/daily_shorts.py --mode=daily --stories=check

# İkinci dalga (12:00 UTC — Asya kapanış, Avrupa öğle)
0 12 * * * python3 ~/nur-media/scripts/daily_shorts.py --mode=daily --lang=en,de,tr

# Otomatik dağıtım (video üretildikten 5 dk sonra)
*/5 * * * * python3 ~/nur-media/scripts/distribute.py --check-new

# Haftalık story arc özeti (Pazar 18:00 UTC)
0 18 * * 0 python3 ~/nur-media/scripts/weekly_story_recap.py
```

---

## BÖLÜM 10 — YASAL ÇERÇEVE

- **§32 KWG uyumu:** NUR araç sağlar, tavsiye vermez. "historicalCorrelation" her zaman tavsiye yerine kullanılır.
- **Disclaimer her platformda:** "Nur Finance stellt Research und Werkzeuge bereit — keine Anlageberatung und keine Vermögensverwaltung."
- **StockTwits/Reddit:** "Shill" algısından kaçınmak için şeffaf NUR markası, "bu NUR Finance'ın analiz aracından" beyanı.
- **Story Arc:** Haber takibi tavsiye değil, bilgi. "X oldu, Y etkilendi" formatı kullanılır, "X alın/satın" ASLA.
- **Walled Garden etik sınır:** Kullanıcı istediği zaman tüm bildirimleri kapatabilmeli. FOMO yaratan özellikler GERÇEK veriye dayanmalı, sahte urgency YASAK.
- **VIX kapısı ihlal edilmez:** VIX ≥ 30 → nakit sinyali her zaman gösterilir.
- **Filtre:** |aylık getiri| > %50 → DIŞLA.

---

## SONUÇ: V3 NEDEN ANTIGRAVITY V2'Yİ GEÇER

| Kriter | Antigravity V2 | Claude V3 |
|--------|----------------|-----------|
| Küre kullanımı | B-roll dekor | NEWSROOM — her sinyal = otomatik video |
| Platform sayısı | ~8 | 35+ (finans-spesifik dahil) |
| Kullanıcı tutma | Dışarıya dağıtım odaklı | Walled Garden — kullanıcı asla çıkmaz |
| Story tracking | Yok | Full arc: ACTIVE → COOLING → CLOSED |
| Sosyal katman | Yok | NUR Social: chart paylaşımı, predict ligi, pulse, rooms |
| Finans platformları | Yok | StockTwits, TradingView, Reddit finans, Xueqiu, Moneycontrol |
| Churn tahmini | ~%5-7/ay | ≤%3/ay (walled garden etkisi) |
| Base gelir | €58.5K/ay | €84K/ay (+44%) |

**Antigravity'nin teknik mükemmelliği (C2PA, Zero-Hallucination QA, OOM-safe) bu dokümanla birleştirilmelidir.** V2 = motor, V3 = strateji. İkisi birlikte = NUR Media Total Dominance.

---

*Bu doküman 3 uzman ajanın (Globe-Newsroom, Walled-Garden, Finance-Social) araştırmasının sentezini içerir. Antigravity'nin V2 teknik altyapısıyla birlikte uygulanması önerilir.*

*Nur Finance stellt Research und Werkzeuge bereit — keine Anlageberatung und keine Vermögensverwaltung.*
