# NUR FINANCE — NİHAİ MEDYA STRATEJİSİ v1.0

**Tarih:** 11 Kasım 2026  
**Yazan:** Claude AI Agent Heyeti (3 Uzman Ajan + Sentez)  
**Hedef:** Antigravity'ye medya mimarisi talimatı  
**Durum:** ÖNCEKİ /tv SAYFASI YANLIŞ ANLAŞILMIŞ — BU BELGE DEĞİŞTİRİR

---

## BÖLÜM 0 — ÖNCEKİ HATALARIMIZ

### Hata 1: Medya = YouTube Değil
Biz medyayı "YouTube Shorts üret, yükle, bitti" diye planlamışız. Video bir kere üretiliyor — neden tek platforma yüklensin? Aynı video 20+ platforma dağıtılmalı.

### Hata 2: /tv Sayfası Mutfağı Müşteriye Gösteriyor
Şu anki `/tv` sayfasında pipeline detayları, edge-tts motor isimleri, quark19 komutları, "CRON READY" badge'leri, "PHASE 0 BOOTSTRAP" yazıları var. Bunlar dahili mutfak. Müşteri bunları görmemeli.

### Hata 3: Dönüşüm Mekanizması Yok
"Video açıklamasına nurfinance.com yaz, bekle" çok zayıf. Video → ücretsiz günlük rapor indirme → site → terminal → Pro dönüşüm zinciri kurulmalı.

### Hata 4: Bloomberg Kalitesi Hedeflenmemiş
Statik veri kartı üstüne ses koymak yeterli değil. Video içinde NUR'un kendi ürünleri görünmeli: Mathematica quant görselleri, 3D küre ekran görüntüsü, terminal chart'ları. Saniye saniye profesyonel haber prodüksiyonu.

### Hata 5: Kültürel Derinlik Sıfır
"Türkçe ses koy, yükle" demişiz. Her pazarın kendine özgü kültürel hassasiyetleri, siyasi sınırları, yerel varlıkları ve tercih ettiği platformları var.

---

## BÖLÜM 1 — VİDEO PRODÜKSÜYON: BLOOMBERG KALİTESİ

### 1.1. Video Yapısı — Saniye Saniye (Shorts 45-55sn)

| Saniye | Sahne | Görsel | Ses |
|--------|-------|--------|-----|
| 0-3 | **HOOK** | Tam ekran veri kartı: En çarpıcı tek rakam büyük fontla. NUR logosu sol üst, tarih sağ üst. | Kısa alert jingle (0.8sn) + hook cümlesi |
| 3-12 | **GLOBAL PULSE** | Split screen: Sol 3D Küre screenshot (ilgili bölgeye zoom), sağ piyasa özet tablosu. Lower-third: "NUR FINANCE • GLOBAL MARKET PULSE" | Endeksler, döviz, kripto özeti |
| 12-22 | **CHART ANALİZ** | Terminal screenshot: NurChart mum grafik + EMA + volume. Pillow ile ok/daire annotation. Mini VIX göstergesi sağ alt. | Teknik tablo yorumu |
| 22-32 | **QUANT PANEL** | Mathematica görseli tam ekran: Monte Carlo veya korelasyon matrisi. "Wolfram Mathematica 13.2 • NUR Quant Engine" badge. | Quant sinyal açıklaması |
| 32-42 | **KÜRE + JEOPOLİTİK** | 3D Küre: Belirli bölgeye zoom + olay etiketi. Yan panelde ilgili emtia/hisse mini chart. | Jeopolitik olay ve piyasa etkisi |
| 42-48 | **RAPOR CTA** | Sol rapor kapağı mockup, sağ QR kod + URL | "Bugünkü tam raporu ücretsiz indir: nurfinance.com/reports" |
| 48-53 | **TERMİNAL CTA** | Terminal tam ekran screenshot (tüm paneller canlı). Alt banner: "Ücretsiz Başla" | "Kurumsal seviye quant terminali tamamen ücretsiz" |
| 53-55 | **KAPANIŞ** | NUR logosu + kartal arması merkez, siyah arka plan | Kapanış jingle (1.2sn) |

### 1.2. Görsel Kompozisyon Katmanları

```
[Katman 0] Arka plan: B-roll haber masası klibi veya gradient
[Katman 1] Ana içerik: Chart / küre / quant screenshot (sahneye göre)
[Katman 2] Lower-third: Bloomberg tarzı — sol yeşil dikey çizgi + konu + tarih
[Katman 3] Ticker bar: Sürekli akan fiyat çubuğu (üstte veya altta)
[Katman 4] Logo + tarih badge: Sol üst + sağ üst
[Katman 5] Altyazı: SRT burned-in
```

Tüm katmanlar Pillow ile PNG olarak render edilir, FFmpeg `filter_complex` ile birleştirilir.

### 1.3. 3 Format Üretimi

| Format | Boyut | Platform |
|--------|-------|----------|
| Shorts (dikey) | 1080×1920 | YouTube Shorts, TikTok, Instagram Reels, Snapchat Spotlight |
| Landscape (yatay) | 1920×1080 | YouTube normal, LinkedIn, X/Twitter |
| Kare | 1080×1080 | Instagram feed, LinkedIn feed |

### 1.4. Sahne İçerikleri — NUR Ürün Demosu Olarak

Her video aynı zamanda **ürün demosu**. İzleyici hem haberi alıyor hem terminali görüyor:
- Mathematica Monte Carlo grafiği → "Bu hesaplamayı sen de ücretsiz terminalde gör"
- 3D Küre jeopolitik olay → "Bu küreyi nurfinance.com'da canlı döndür"
- NurChart mum grafik → "25 teknik göstergeyle kendi analizini yap"

### 1.5. Ses Kalitesi — Kademeli Yükseltme

| Faz | Motor | Maliyet | Kalite |
|-----|-------|---------|--------|
| Faz 0 (şimdi) | edge-tts | $0/ay | 7/10 — YouTube Shorts için yeterli |
| Faz 1 ($500+ MRR) | ElevenLabs Creator | $22/ay | 9.5/10 — gerçek insandan ayırt edilemez |
| Faz 2 ($2K+ MRR) | ElevenLabs + dil bazlı özel profil | $99/ay | 10/10 — her dilde tutarlı anchor sesi |

**Rakam okuma düzeltmesi:** `humanize_numbers()` fonksiyonu: "5985.2" → "beş bin dokuz yüz seksen beş" (her dilde).

### 1.6. Müzik ve Ses Tasarımı

- **Alert jingle:** 0.8sn metalik veri sesi — her video aynı sesle başlar (marka tanınırlığı)
- **Arka plan:** -18dB ambient drone (Pixabay royalty-free "news" kategorisi)
- **Ses dengesi:** Voice -3dB (ana), Music -18dB (alt), Alert -6dB (kısa vurgu)
- **Kapanış jingle:** 1.2sn — her video aynı sesle biter

---

## BÖLÜM 2 — 8 PAZAR KÜLTÜREL STRATEJİ

### 2.1. Türkiye

**Kültür:** Altın gram fiyatı günlük sohbet konusu. Döviz mevduatı korkusu. Borsa yeni — 2020 sonrası perakende patlama.

**Ton:** Güvenilir ağabey. Ne Wall Street jargonu ne sokak dili. "Dolar 34.35'ten işlem görüyor, BIST 9.847 seviyesinde" — düz, net, sakin.

**DOKUNMA:** TCMB siyasi yorumu, TÜİK eleştirisi, "dolar alın" tavsiyesi, kripto abartısı. SPK hassas.

**Varlıklar:** BIST 100, USD/TRY, EUR/TRY, altın gram TL, TCMB faiz, eurobond CDS.

**Platformlar:** YouTube TR, TikTok, Instagram, X/Twitter (#borsa her gün trend).

**CTA:** "Günün raporunu ücretsiz indir → nurfinance.com/rapor"

### 2.2. ABD / Global İngilizce

**Kültür:** WSB/meme kültürü + Bogle-head pasif yatırımcı. Hedef: ikisinin ortası — "smart money data, retail-friendly delivery."

**Ton:** Bloomberg Terminal kullanıcısı gibi. Punchy, veri ağırlıklı. "SPX just tagged 6,000 — here's the Monte Carlo."

**DOKUNMA:** Spesifik "al" tavsiyesi (SEC), "guaranteed returns", siyasi kutuplaşma.

**Varlıklar:** S&P 500, Nasdaq 100, Mag 7, BTC, ETH, US 10Y, VIX, DXY.

**Platformlar:** YouTube, TikTok (FinTok), LinkedIn, X (Fintwit), Reddit (trafik kaynağı).

### 2.3. Almanya / AB

**Kültür:** Riskten kaçınan, ETF seven, Sparplan kültürü. Detay ve kaynak ister. Abartı = güven kaybı.

**Ton:** Profesör tonu. Sakin, analitik. "Der DAX 40 notiert bei 19.420 Punkten..."

**DOKUNMA:** Abartılı vaat, emoji bolluğu, agresif satış. BaFin sıkı. GDPR double opt-in zorunlu.

**Varlıklar:** DAX 40, EuroStoxx 50, EUR/USD, Bund, ECB faiz.

**Platformlar:** YouTube DE, LinkedIn (kurumsal), X, Instagram.

### 2.4. Çin (Mandarin)

**Kültür:** Devlet yönlendirmeli piyasa. Property kriz sonrası borsaya temkinli ilgi. A-shares vs H-shares ayrımı.

**Ton:** Eğitici, veri odaklı, apolitik. Sade ve bilgi merkezli.

**DOKUNMA:** Hükümet eleştirisi KESİNLİKLE YOK. Xi, CPC, Tayvan yorumu YOK. Kripto teşviki yok (Çin'de yasak). Sermaye çıkışı ima eden hiçbir şey yok.

**Varlıklar:** CSI 300, SSE Composite, Hang Seng, USD/CNY.

**Platformlar:** Douyin (700M+ kullanıcı), Bilibili (eğitimsel), WeChat Channels (profesyonel), Xiaohongshu (genç kadın yatırımcı).

### 2.5. Hindistan

**Kültür:** Perakende devrim — Zerodha/Groww nesli. Diwali muhurat trading geleneği. Dünyanın en hızlı büyüyen büyük ekonomisi — gurur kaynağı.

**Ton:** Hinglish (Hindi + İngilizce karışımı). Finans terimleri İngilizce, anlatım Hindi. "Nifty 50 ne aaj 22,000 ka level tod diya!"

**DOKUNMA:** Pakistan karşılaştırması, kast/din hassasiyetleri, SEBI'ye aykırı tavsiye.

**Varlıklar:** Nifty 50, Sensex, Bank Nifty, Reliance, TCS, INR, altın.

**Platformlar:** YouTube (Hindistan YouTube'un en büyük pazarı), Instagram Reels, ShareChat/Moj, WhatsApp Channels.

**Ses:** Hindi eklenecek — edge-tts: hi-IN-MadhurNeural.

### 2.6. Japonya

**Kültür:** Mrs. Watanabe forex fenomeni. BOJ normalleşme. NISA genişlemesiyle yeni yatırımcı akını. Buffett'ın Japon hisseleri alması ilgi çekti.

**Ton:** Keigo (saygı dili). Sakinlik, güvenilirlik, detay. Abartı = güvensizlik.

**DOKUNMA:** Agresif satış, abartılı vaat, "kayıp on yıllar" çerçevelemesi, nükleer hassasiyetler.

**Varlıklar:** Nikkei 225, TOPIX, USD/JPY, JGB, Softbank, Toyota.

**Platformlar:** YouTube JP, LINE VOOM, X/Twitter (çok aktif), Niconico.

### 2.7. Arap / Körfez

**Kültür:** İslami finans merkezi. Sharia uyumlu yatırım kritik. Sovereign wealth fund gururu. Vision 2030.

**Ton:** Saygılı, profesyonel (Al Jazeera / Al Arabiya standardı). RTL düzen zorunlu.

**DOKUNMA:** Faiz teşviki ("riba" hassasiyeti), haram sektör promosyonu, İsrail/Filistin yorumu, ülkeler arası siyasi yorum.

**Varlıklar:** Tadawul (TASI), QE, ADX, Brent petrol, altın, AED/USD.

**Platformlar:** TikTok (Körfez'de dev), Snapchat Spotlight (KSA/UAE dünya 1.'si), YouTube, Instagram.

### 2.8. Latin Amerika (İspanyolca)

**Kültür:** Hiperenflasyon travması (Arjantin, Venezuela). Dolarizasyon arzusu. Kripto adoption yüksek. Tema: "Paramın değerini nasıl korurum?"

**Ton:** Sıcak, enerjik ama güvenilir. "¡El S&P 500 acaba de romper los 6,000 puntos!"

**DOKUNMA:** Ülkeler arası aşağılayıcı karşılaştırma, siyasi kutuplaşma (Milei/AMLO/Lula taraf tutma).

**Varlıklar:** Bovespa, IPC, S&P 500 (herkes izliyor), BTC, MXN, BRL.

**Platformlar:** YouTube, TikTok, Instagram Reels, WhatsApp.

---

## BÖLÜM 3 — /tv SAYFASI TAM YENİDEN TASARIM

### 3.1. Şu Anki Sayfa (SİLİNECEK)

Pipeline detayları, edge-tts isimleri, CRON badge'ler, "PHASE 0 BOOTSTRAP" yazıları, quark19 komutları. **Bunların HİÇBİRİ müşteriye gösterilmeyecek.**

### 3.2. Yeni Sayfa: `/media` veya `/watch`

**Müşterinin göreceği:**
- Temiz video galerisi (Netflix/Bloomberg tarzı)
- Üstte: Dil filtresi (EN, TR, DE, ES, AR, JA, ZH, HI)
- Konu filtresi: "Piyasa Özeti" | "Quant Analiz" | "Araştırma" | "Jeopolitik"
- Video kartları: Küçük resim + başlık + tarih + süre
- Video embed: YouTube iframe veya en hızlı çözüm
- Her videonun yanında: **"Bugünkü Raporu İndir (PDF)"** butonu
- Alt kısımda: "Pro Terminal'de canlı verilerle izle →" CTA
- Rapor arşivi linki: nurfinance.com/reports

**Terminal içinde:** Aynı temiz galeri. Pipeline bilgisi yok.

### 3.3. Pipeline Detayları Nerede Olacak?

- `/admin/media-pipeline` — dahili admin sayfası (auth korumalı)
- Veya sadece quark19 konsolunda
- Müşterinin erişeceği hiçbir yerde DEĞİL

---

## BÖLÜM 4 — GÜNLÜK ÜCRETSİZ PDF RAPOR SİSTEMİ

### 4.1. Rapor Yapısı

**5 sayfalık günlük rapor, her dilde:**

| Sayfa | İçerik | Erişim |
|-------|--------|--------|
| 1 | Piyasa özeti: Endeksler, döviz, kripto, tahvil | ÜCRETSİZ |
| 2 | Öne çıkan 5 varlık + mini chart | ÜCRETSİZ |
| 3 | VIX Durum Göstergesi + hafta takvimi (FOMC, ECB, TCMB) | ÜCRETSİZ |
| 4 | Quant sinyaller: Monte Carlo hedefleri, korelasyon, yield curve | E-POSTA İLE |
| 5 | Sektör rotasyonu haritası + teknik analiz | E-POSTA İLE |

**İlk 3 sayfa açık, son 2 sayfa e-posta ile.** Tamamen kilitli = kimse indirmez. Tamamen açık = e-posta toplanmaz.

### 4.2. Rapor İçinde Olması Gerekenler

- **Sabah açılış tahmini:** "BIST 100 bugün 9.870-9.920 bandında açılması bekleniyor" (historicalCorrelation bazlı, tavsiye DEĞİL)
- **Dünkü en iyi/en kötü 5 hisse** (her pazarda)
- **VIX Durum: Yeşil/Sarı/Kırmızı** — tek bakışta risk algısı
- **"Bu hafta dikkat edilecek 3 olay"** — merkez bankası toplantıları, istihdam verisi, enflasyon
- **Mini Monte Carlo grafiği** — 30 gün sonra %90 olasılık aralığı
- **Her varlık adı tıklanabilir link:** "AAPL → nurfinance.com/chart/AAPL" (web versiyonunda)
- **Disclaimer:** "NUR Finance araştırma aracı sağlar — yatırım tavsiyesi değildir"

### 4.3. Rapor Üretim Pipeline'ı

```
quark19 her sabah 05:00 UTC:
1. fetch_public_market_data() → JSON
2. Mathematica batch → Monte Carlo, korelasyon, yield curve PNG'ler
3. reportlab/weasyprint → 8 dilde PDF
4. SCP → laptop veya doğrudan Supabase Storage'a upload
5. nurfinance.com/reports sayfası otomatik güncellenir
```

**Maliyet: $0/ay.** quark19 zaten bu verileri çekiyor.

### 4.4. Ek Rapor Türleri

| Tür | Sıklık | Erişim | Açıklama |
|-----|--------|--------|----------|
| Günlük piyasa özeti | Her gün | Free (3 sayfa) + e-posta (2 sayfa) | Ana lead magnet |
| Haftalık derinlemesine | Pazartesi | Pro (€49/ay dahil) veya ayrı €19/ay | 15 sayfa: sektör analizi, makro, quant |
| Tematik özel rapor | Ayda 2 | Professional (€199/ay dahil) | "Bitcoin Halving Analizi", "AI Hisseleri" |
| White label rapor | İsteğe bağlı | $1K-5K/ay/müşteri | Müşterinin markasıyla NUR verisi |

---

## BÖLÜM 5 — ÇOKLU PLATFORM DAĞITIM

### 5.1. Platform Haritası

| Platform | Format | Pazar | Öncelik |
|----------|--------|-------|---------|
| YouTube Shorts + Normal | Dikey + Yatay | Tüm | ★★★★★ |
| TikTok | Dikey | Tüm (Çin hariç → Douyin) | ★★★★★ |
| Instagram Reels + Feed | Dikey + Kare | Tüm | ★★★★ |
| LinkedIn Video + Newsletter | Yatay + Kare | ABD, AB, Japonya | ★★★★ (kurumsal) |
| X/Twitter Video | Yatay | ABD, Türkiye, Japonya | ★★★★ |
| Douyin | Dikey | Çin | ★★★★ |
| Bilibili | Yatay | Çin | ★★★ |
| WeChat Channels | Dikey | Çin | ★★★ |
| Snapchat Spotlight | Dikey | Körfez (KSA, UAE) | ★★★★ |
| LINE VOOM | Dikey | Japonya | ★★★ |
| ShareChat / Moj | Dikey | Hindistan | ★★★ |
| WhatsApp Channels | Metin + Link | Türkiye, Hindistan, LatAm | ★★★★ |
| Telegram | Metin + Link + PDF | Tüm (özellikle kripto kitle) | ★★★★★ |

### 5.2. Dağıtım Yöntemi

**Faz 0:** Video üretilir, manuel olarak platformlara yüklenir. Önce YouTube + TikTok + LinkedIn.

**Faz 1 ($500+ MRR):** YouTube Data API + TikTok Content Posting API ile otomatik yükleme scripti.

**Faz 2 ($2K+ MRR):** Tüm platformlara otomatik dağıtım. Buffer veya Hootsuite benzeri kendi scriptimiz.

---

## BÖLÜM 6 — MONETİZASYON STRATEJİSİ

### 6.1. Lead Magnet Funnel

```
Video (20+ platform) → "Tam raporu indir" CTA
    ↓
nurfinance.com/reports → İlk 3 sayfa açık
    ↓
"Son 2 sayfa için e-posta gir" → e-posta listesi
    ↓
7 günlük drip kampanya:
  Gün 1: Hoşgeldin + bugünün raporu
  Gün 3: "En popüler raporumuz: [link]"
  Gün 5: "Pro kullanıcılar şunu da görüyor: [quant sinyal önizleme]"
  Gün 7: "14 gün Pro ücretsiz dene"
    ↓
Pro deneme → %15-20 ödemeye geçer
```

### 6.2. WhatsApp / Telegram Morning Bot

Her sabah 06:30 (yerel saat): "Günaydın! BIST 100 bugün 9.870, VIX 15.2. Tam rapor: [link]"

- WhatsApp Business: $0.005/mesaj (~$15/ay 3K kullanıcıya)
- Telegram: Tamamen ücretsiz
- Açma oranı: E-posta %20 vs WhatsApp %98

### 6.3. Gelir Kaynakları Detay

| Kaynak | Açıklama | Tahmini Ay 12 | Tahmini Ay 18 |
|--------|----------|--------------|--------------|
| YouTube AdSense | Finans niche CPM $15-40 | $3.000 | $8.000 |
| TikTok Creator Rewards | Hacim oyunu | $500 | $1.500 |
| Broker Affiliate | IB + Binance + eToro (ömür boyu komisyon payı) | $3.000 | $6.000 |
| Sponsorluk | Fintech/broker video sponsoru | $2.000 | $5.000 |
| Pro Rapor Abonelik | €19/ay (sadece rapor) veya terminal dahil | $2.280 | $5.700 |
| White Label Rapor | Müşteri markasıyla NUR verisi | $2.000 | $10.000 |
| NCC Mikro-ödeme | 1 rapor = 5 NCC = €0.50 | $200 | $1.000 |
| Trend Data API | Anonim aggregate arama verisi | $0 | $2.000 |
| Rapor İçi "Sponsored Insight" | PDF/web raporda sponsorlu kutu | $500 | $2.000 |
| **TOPLAM MEDYA GELİRİ** | | **$13.480** | **$41.200** |

### 6.4. Acil Yapılacak 3 Hamle (Sıfır Bekleme)

**Hamle 1:** Binance + Interactive Brokers affiliate programına ŞİMDİ başvur. Başvuru 1-2 hafta. Kabul → her video ve rapora link. Kurulum: 2 saat. Potansiyel: $1K-5K/ay (6 ay sonra).

**Hamle 2:** Rapor pipeline'ını Sprint 3 Hafta 1'de aç. Terminal mükemmel değilken bile rapor üret. E-posta listesi büyümesi zaman alıyor — erken başla.

**Hamle 3:** LinkedIn Newsletter "NUR Quant Weekly" aç. Kurumsal müşteri pipeline: 1 Institutional ($499/ay) müşteri = 12 ay YouTube geliri.

### 6.5. Viral Mekanizmalar

- **Referral:** "3 arkadaşını davet et → 1 hafta Pro rapor bedava"
- **Tahmin Ligi:** Haftalık S&P 500 / BIST kapanış tahmini. Top 10 → Pro rapor. Leaderboard paylaşılabilir.
- **Sosyal kanıt:** "Son 1 saatte 847 kişi bu raporu indirdi" → FOMO etkisi
- **Rapor altı:** "Bu raporu [Ahmet] sayesinde okuyorsunuz — siz de davet edin"

### 6.6. Premium Katmanlar

| Katman | İçerik | Fiyat |
|--------|--------|-------|
| FREE | Günlük 3 sayfa + video + temel PDF | $0 |
| PRO RAPOR | 5+ sayfa/gün + haftalık 15 sayfa + alarm | €19/ay (ayrı) veya €49/ay (terminal dahil) |
| QUANT DESK | Özel rapor talebi + Mathematica model çıktıları + API | €199/ay dahil |
| WHITE LABEL | Müşteri markasıyla rapor | $1K-5K/ay/müşteri |

---

## BÖLÜM 7 — GÜNCELLENMİŞ ÜRETİM PIPELINE'I

### 7.1. Yeni daily_shorts.py Adımları

```
1.  VERI_CEK       → fetch_public_market_data()
2.  SENARYO_YAZ    → build_script() + humanize_numbers()
3.  SCREENSHOT_AL  → Laptop Playwright → terminal/küre/chart PNG → SCP quark19
4.  QUANT_RENDER   → Mathematica PNG export (Monte Carlo, korelasyon, yield curve)
5.  SAHNE_COMPOSE  → Her sahne için Pillow composite (8 sahne PNG)
6.  LOWER_THIRD    → Bloomberg tarzı bar + ticker bar overlay
7.  SES_URET       → edge-tts (Faz 0) veya ElevenLabs (Faz 1+)
8.  MUZIK_MIKSA    → FFmpeg: voice + bg ambient + alert jingle
9.  VIDEO_BIRLES   → FFmpeg concat 8 sahne + xfade geçişler + ses
10. FORMAT_URET    → Dikey (9:16) + Yatay (16:9) + Kare (1:1)
11. PDF_RAPOR      → reportlab/weasyprint → 8 dilde PDF
12. SEO_META       → Platform-spesifik metadata (YouTube, TikTok, LinkedIn, vs.)
13. DAGIT          → Manuel (Faz 0) → Otomatik API (Faz 1+)
```

### 7.2. Render Süresi Tahmini (quark19)

| Adım | Süre |
|------|------|
| Veri çekimi | ~5sn |
| Senaryo (DeepSeek veya şablon) | ~8sn |
| 8 sahne PNG Pillow render | ~15sn |
| edge-tts ses | ~20sn |
| FFmpeg ses miksajı | ~5sn |
| FFmpeg video (3 format) | ~120sn |
| PDF rapor | ~10sn |
| **TOPLAM (1 dil, 3 format + PDF)** | **~3 dakika** |

8 dil × 3 dakika = **24 dakika/gün**. quark19 için uygun.

---

## BÖLÜM 8 — FLYWHEEL: TÜM DÖNGÜ

```
quark19 ($0 maliyet)
    ↓
Video (8 dil × 3 format = 24 video/gün) + PDF (8 dil = 8 rapor/gün)
    ↓
20+ platforma dağıt (YouTube, TikTok, LinkedIn, Instagram, X, Douyin, Bilibili, Telegram, WhatsApp, Snapchat, LINE, ShareChat)
    ↓
Her videoda CTA: "Tam raporu ücretsiz indir → nurfinance.com/reports"
    ↓
Kullanıcı siteye gelir → 3 sayfa ücretsiz okur → son 2 sayfa için e-posta verir
    ↓
E-posta listesi büyür → 7 gün drip → "14 gün Pro dene" → %15-20 ödemeye geçer
    ↓
Aynı anda: Affiliate (Binance/IB) + AdSense + Sponsorluk + White Label
    ↓
Gelir büyür → ElevenLabs ses + daha çok dil + daha çok platform
    ↓
Daha kaliteli içerik → daha çok izleyici → daha çok rapor indirme → döngü hızlanır
```

---

## BÖLÜM 9 — ANTİGRAVİTY'YE TALİMATLAR

### 9.1. /tv Sayfası → Tamamen Yeniden Yaz

Mevcut `src/app/tv/page.tsx` 676 satır pipeline detayı gösteriyor. Bu sayfayı tamamen yeniden yaz:
- Temiz video galerisi (YouTube Data API veya statik JSON'dan)
- Dil filtresi + konu filtresi
- Her videonun yanında "Raporu İndir" butonu
- Pipeline detayları `/admin/media-pipeline`'a taşı (auth korumalı)

### 9.2. /reports Sayfası — Yeni

- Günlük PDF rapor galerisi
- Dil filtresi
- İlk 3 sayfa önizleme (web'de render)
- Son 2 sayfa → "E-posta gir" formu → PDF indir
- Rapor arşivi (tüm geçmiş raporlar, SEO altın madeni)

### 9.3. daily_shorts.py Güncelleme

- Tek sahne → 8 sahne composite video
- Bloomberg tarzı lower-third + ticker bar katmanları
- `humanize_numbers()` eklenmeli
- 3 format çıktı (dikey + yatay + kare)
- PDF rapor render adımı eklenmeli
- Platform-spesifik SEO metadata

### 9.4. Terminal Video Paneli

- MediaPanel bileşeni: Temiz video galerisi
- Pipeline bilgisi YOK
- YouTube embed veya en hızlı çözüm

---

## BÖLÜM 10 — YASAL SINIRLAR (DEĞİŞMEZ)

1. **Disclaimer her yerde:** "NUR Finance araştırma aracı ve yazılım sağlar — yatırım tavsiyesi ve varlık yönetimi değildir."
2. **"Al/sat" tavsiyesi ASLA.** Sadece: "Bu varlığı NUR Terminal'de analiz et."
3. **Affiliate linkler şeffaf:** "Bu link affiliate bağlantısıdır" notu.
4. **Kullanıcı verisi satışı:** Yalnızca anonim aggregate — bireysel veri asla.
5. **White label raporda da disclaimer zorunlu.**
6. **Çin:** Hükümet eleştirisi yok, kripto teşviki yok, sermaye çıkışı iması yok.
7. **Körfez:** Faiz teşviki dikkatli, haram sektör promosyonu yok, İsrail/Filistin yorumu yok.
8. **GDPR (AB):** E-posta toplama = double opt-in zorunlu.

---

*Claude AI Agent Heyeti — Medya Stratejisi Birinci Tur*  
*Bu belge Antigravity'ye iletilmek üzere hazırlanmıştır.*  
*Antigravity'nin ikinci turunda revizyon ve uygulama planı beklenmektedir.*
