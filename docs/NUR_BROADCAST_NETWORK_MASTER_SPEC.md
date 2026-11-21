# 🌐 NUR FINANCE GLOBAL BROADCAST NETWORK — MASTER PRODUCTION SPECIFICATION (v2.0)
> **Doküman Kodu:** `NUR-SPEC-MEDIA-2026-V2`  
> **Statü:** Onaylanmış Ana Şartname & Mühendislik-Prodüksiyon Çerçevesi  
> **Kapsam:** HeyGen Pro 1500 (€64/ay) + ElevenLabs Creator ($22/ay) + 3D Earth Globe + G29 Digital Twin + 24/7 Lo-Fi Ambient & Sonar Alarmı  
> **Yasal Dayanak:** AB Yapay Zeka Yasası (EU AI Act Madde 50 / C2PA 2.1), Alman Bankacılık Kanunu (§32 KWG / BaFin), SEC, ESMA  

---

## 1. YÖNETİCİ ÖZETİ & DÜZELTİLMİŞ FİNANSAL TABLO

Önceki taslaklardaki **$51/ay maliyet hatası düzeltilmiştir**:
* **HeyGen Pro 1500:** Aylık **€64** (~$69) — 1.500 video kredisi, 1080p, Streaming Avatar API, Video Translation.
* **ElevenLabs Creator:** Aylık **$22** (~€20) — 100.000 karakter, 1 adet özel ses klonu, 2.000 dubbing kredisi, ticari lisans.
* **Net Toplam Aylık Bütçe:** **~€84/ay ($91/ay)**.

Bu bütçeyle aylık **~500 video**, 8 dilde yayın ve 24/7 kesintisiz finans televizyonu operasyonu yönetilir.

---

## 2. KENDİ DOKÜMANLARIMIZDA TESPİT EDİLEN 6 KRİTİK HATA VE ÇÖZÜMLERİ

Önceki iki taslağın derinlemesine denetiminde (audit) tespit edilen 6 yapısal kör nokta ve getirilen mühendislik çözümleri:

```
┌────────────────────────────────────────────────────────────────────────────┐
│                  TESPİT EDİLEN EKSİKLER VE MÜHENDİSLİK ÇÖZÜMÜ              │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  1. Fiyatlandırma Yanılgısı: HeyGen Pro 1500 $29 değil, €64/aydır.        │
│     ➜ Çözüm: Bütçe ve kredi tahsisleri gerçek €84/ay üzerinden revize edildi│
│                                                                            │
│  2. Canlı Yayın Geçiş Takılması (Seamless Buffer Switch):                   │
│     HeyGen MP4 videosu bittiğinde canlı yayında siyah ekran/çıtırtı riski. │
│     ➜ Çözüm: Double-Buffering & Cross-Fade Video Switcher mimarisi eklendi. │
│                                                                            │
│  3. Dil-Zaman Tutarsızlığı (Pacing & Syllable Mismatch):                    │
│     Almanca aynı metinde İngilizceye göre %25 daha uzun sürer (45sn taşar).│
│     ➜ Çözüm: Dil bazlı kelime/hece kota algoritması (PPM Kalibrasyonu).    │
│                                                                            │
│  4. HeyGen Gecikmesi ve 429 Hata Riski (Fail-Safe Protocol):               │
│     Flaş haberde HeyGen render'ı 3 dakika sürerse kriz anı kaçar.          │
│     ➜ Çözüm: 3 Kademeli Hiyerarşik Yedekleme (Avatar ➜ 2.5D HUD ➜ 3D Globe).│
│                                                                            │
│  5. C2PA Kriptografik İmza Zamanlaması:                                    │
│     HeyGen CDN'den doğrudan yayınlanırsa C2PA meta verisi basılamaz.       │
│     ➜ Çözüm: Sunucu tarafı buffer indirme, yerel C2PA enjeksiyonu ve CDN. │
│                                                                            │
│  6. Hukuki & Yaptırım Kırmızı Çizgileri (Sanctions Lexicon Filter):         │
│     Ajan metinlerinde kontrolsüz jeopolitik iddiaların yaratacağı riskler.  │
│     ➜ Çözüm: TTS öncesi regex ve sözlük tabanlı regülasyon güvenlik filtresi│
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. OTOMATİK SCRİPT ➔ G29 DİGİTAL TWİN ENJEKSİYON KÖPRÜSÜ

`briefing-generator.ts` ile `worldModelEngine.ts`'deki `propagateShockBFS()` motoru doğrudan birbirine bağlanır.

### Enjeksiyon Mantığı (`warRoomBriefingEnhancer`):
Bir jeopolitik şok veya piyasa olayı tetiklendiğinde (FEF ≥ 75):
1. `propagateShockBFS()` çalışır ve derinlik 3 (Depth-3) seviyesinde şoku hesaplar.
2. En yüksek etki gören 3 egemen ekonomi, 2 emtia (örn: Brent, Altın) ve ilgili FX koridoru filtrelenir.
3. 45 saniyelik metnin **Bölüm 3 (Digital Twin Etkisi)** kısmına otomatik enjekte edilir:

```
[Bölüm 1 - Hook (0-8s)]: "Hürmüz Boğazı'nda yaşanan tanker gerilimi küresel enerji koridorlarını kilitledi."
[Bölüm 2 - Hard Facts (8-25s)]: "Brent petrol açılışta yüzde üç nokta sekiz yükselerek seksen yedi dolara tırmandı."
[Bölüm 3 - Digital Twin Enjeksiyonu (25-40s)]: 
  "NUR G29 Dijital İkiz simülasyonumuz, bu şokun Almanya sanayi sepetinde yüzde iki nokta sıfır beş daralma, 
   Türkiye cari dengesinde ise bir nokta iki milyar dolarlık ek baskı oluşturacağını hesaplıyor."
[Bölüm 4 - Outro (40-45s)]: "G29 canlı şok haritası NUR Terminalinde. Piyasalarla kalın."
```

---

## 4. 8 DİLLİ FONETİK SAYI-KELİME DÖNÜŞTÜRÜCÜSÜ (`numberToSpokenWord`)

ElevenLabs ses motorunun aksansız, robotik olmayan ve nefes aralıklarını doğru kullanan bir spiker gibi konuşması için metinler ham sayı veya sembolle **gönderilemez**.

### Fonetik Dönüşüm Tablosu:

| Girdi | Dil | Otomatik Dönüştürülen Metin (TTS Script) |
| :--- | :--- | :--- |
| `BIST %1.4 düştü` | 🇹🇷 TR | `Borsa İstanbul yüzde bir nokta dört geriledi.` |
| `Fed 25 bps hike` | 🇬🇧 EN | `The Federal Reserve raised interest rates by twenty-five basis points.` |
| `DAX -0.8%` | 🇩🇪 DE | `Der Deutsche Aktienindex verliert null Komma acht Prozent.` |
| `Brent $87.50` | 🇹🇷 TR | `Brent petrol seksen yedi dolar elli sent seviyesinde.` |
| `Nikkei +2.1%` | 🇯🇵 JA | `日経平均株価は、に てん いち パーセント 上昇しました。` |
| `Gold $2,745/oz` | 🇦🇪 AR | `بلغ الذهب ألفين وسبعمائة وخمسة وأربعين دولاراً للأونصة.` |

### Dil Bazlı Hece & Kelime Limiti (PPM Kalibrasyonu):
45 saniyelik video penceresine sığmak için dil bazlı katı kelime limitleri:
* **İngilizce (EN):** 110 - 120 kelime (hızlı ve akıcı)
* **Türkçe (TR):** 90 - 100 kelime (eklemeli dil yapısı)
* **Almanca (DE):** 80 - 90 kelime (uzun birleşik kelimeler nedeniyle)
* **İspanyolca (ES):** 105 - 115 kelime
* **Çince (ZH):** 180 - 200 karakter

---

## 5. 24/7 TELİFSİZ SES MİMARİSİ & PRE-ROLL SONAR ALARMI

Yayının telif riski olmadan 24 saat YouTube/Twitch üzerinde akabilmesi için ses katmanı 3 ayrı kanala ayrılmıştır:

```
┌────────────────────────────────────────────────────────────────────────────┐
│                         24/7 SES MİKSAJ MİMARİSİ                           │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  [KANAL 1] 24/7 Arka Plan Lo-Fi Ambient:                                   │
│  • Suno Ticari Mülkiyet Loopları + Web Audio Sentetik Sentezleyici         │
│  • Normal Seviye: -12 dB                                                   │
│  • Spiker Konuşurken (Auto-Ducking): -24 dB (Yumuşakça arkaya çekilir)    │
│                                                                            │
│  [KANAL 2] Kriz Sonar Logosu (Pre-Roll Jingle):                            │
│  • Frekans: 440 Hz ➔ 880 Hz Sub-Bass Darbesi + 3 Kere Yankılanan Sonar     │
│  • Süre: 3.5 saniye                                                        │
│  • Çalışma: Kanal 1 müziğini anında keser, ekrana kırmızı flaş barı getirir│
│                                                                            │
│  [KANAL 3] Spiker Diyalog Kanalı (ElevenLabs Studio HD):                   │
│  • Seviye: -1 dB (Tam netlik, broadcast standardı)                         │
│  • Filtre: 90 Hz High-Pass (oda uğultusunu keser)                          │
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘
```

### 15 Saniyelik Psikolojik Köprü (Flaş Haber Sayacı):
1. **00.00:** Lo-Fi müzik anında "mute" olur.
2. **00.50:** Derin Sonar darbesi çalar.
3. **01.50:** Ekranda yanıp sönen kırmızı bant:  
   **`🚨 CANLI BAĞLANTI HAZIRLANIYOR: İSTANBUL MASLAK STÜDYOLARI [00:12]`**
4. **04.00 - 15.00:** Arka planda hafif kalp atışı / saat tıkırtısı (Tension Builder) duyulur. İzleyici ekrana kilitlenir.
5. **15.00:** Spiker ekrana gelir ve ilk kelimeyle yayına başlar.

---

## 6. 3 KADEMELİ GECİKME & YEDEKLEME PROTOKOLÜ (FAIL-SAFE DEGRADATION)

HeyGen render süresi yoğun saatlerde 2-3 dakikayı bulabilir veya API 429 verebilir. Canlı yayında gecikmeyi sıfırlamak için 3 kademeli akıllı motor:

```
┌────────────────────────────────────────────────────────────────────────────┐
│                    3 KADEMELİ AKILLI YEDEKLEME SİSTEMİ                     │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  [Kademe 1 - İdeal Durum]: HeyGen 1080p Avatar Videosu                     │
│  • Render süresi < 60 saniye ise spiker video olarak yayına girer.         │
│                                                                            │
│  [Kademe 2 - Hızlı Kriz Modu (< 5 saniye)]: 2.5D Audio-Reactive HUD Spiker │
│  • HeyGen kuyruğu meşgulse beklemez! ElevenLabs sesi 3.5 saniyede üretilir.│
│  • Spikerin yüksek çözünürlüklü fotoğrafı ekrana gelir; Web Audio ses      │
│    frekansına göre portrenin etrafında holografik ses dalgaları titreşir.  │
│  • Arkada 3D küre olay yerine dalar. İzleyici sıfır gecikmeyle haberi alır!│
│                                                                            │
│  [Kademe 3 - Tam Arıza / Yedek Modu]: 3D Globe Telemetri & Ses             │
│  • Görüntü servisi tamamen çökse bile 3D Küre uçuşu + Edge TTS / ElevenLabs│
│    seslendirmesi kesintisiz yayına devam eder.                             │
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 7. OTOMATİK THUMBNAIL VE ÇOK PLATFORMLU METADATA MOTORU

Her video bittiğinde manuel hiçbir işe gerek kalmadan YouTube, TikTok, X ve LinkedIn için hazır paket üretilir.

### 7.1. Otomatik Split-Screen Thumbnail Tasarımı (1280×720):
* **Sol %50:** 3D Dünya Küresi'nin şok bölgesine yaptığı sinematik açının anlık ekran görüntüsü (Örn: Hürmüz Boğazı üzerinde kırmızı şok halkaları).
* **Sağ %50:** İlgili stüdyo spikerinin yüksek çözünürlüklü portresi (Selin Aydın veya Marcus Sterling).
* **Alt Şerit:** Sarı zemin üzerine siyah, kalın, yüksek kontrastlı başlık (Örn: `HÜRMÜZ KİLİTLENDİ: BRENT $87!`).

### 7.2. Otomatik Platform Metadata Formatları:
* **YouTube (16:9 + Shorts):**  
  - Başlık: `Hürmüz Boğazı Şoku: Petrol 87 Doları Aştı! | NUR Finance Flash`  
  - Açıklama: G29 analiz özeti + zaman damgaları (Chapters) + §32 KWG yasal uyarısı + C2PA doğrulama bağlantısı.
* **TikTok & Instagram Reels (9:16):**  
  - Açıklama: 120 karakterlik vurucu özet + 5 ana finans etiketi (`#bist100 #petrol #ekonomi #finans #nurfinance`).
* **X (Twitter):**  
  - 240 karakterlik özet + Ticker etiketleri (`$BRENT`, `$BIST`, `$USDTRY`) + direkt video kartı.
* **LinkedIn:**  
  - Kurumsal, makroekonomik yönetici özeti, tedarik zinciri etkileri ve veri grafiği.

---

## 8. KUSURSUZ YAYIN GEÇİŞİ (DOUBLE-BUFFERING VIDEO SWITCHER)

Canlı yayında (`/tv` sayfası veya OBS tarayıcı kaynağı), ambient 3D küre sahnesinden spiker videosuna geçerken ekranın kararmaması (black flash) için **Çift Katmanlı Switcher** kullanılır:

```
┌──────────────────────────────────────────────────────────┐
│              SEAMLESS BROADCAST SWITCHER                 │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  [Katman A - Arka Plan]: Canlı 3D WebGL Canvas (Sürekli) │
│  [Katman B - Ön Katman]: Gizli Video Öğesi (Pre-loaded)  │
│                                                          │
│  1. Video sunucudan hazır olduğunda arka planda yüklenir │
│     (canplaythrough olayı beklenir).                     │
│  2. Sonar alarmı çalar ve 15s sayaç başlar.              │
│  3. Sayaç bittiğinde Katman B opasitesi 300 ms içinde     │
│     0'dan 1'e çıkar (CSS cross-fade).                    │
│  4. Video bittiğinde opasite tekrar 0'a iner, kesinti    │
│     veya siyah ekran yaşanmaz.                           │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

---

## 8.2. RESMİ KARAKTER AĞI & 13 BİREYSEL KANAL MİMARİSİ
> Tam şartname ve prompt kütüphanesi için bkz: [NUR_CHARACTER_NETWORK_STRATEGY.md](file:///c:/Users/Windows%2011/Desktop/nur-finance-antigravi/docs/NUR_CHARACTER_NETWORK_STRATEGY.md)

1. **Umay Nur (Chief Anchor & Global Yüz):** NUR Finance'in TEK küresel yüzüdür — başka hiçbir karakter "Umay" adını taşımaz. Krem/fildişi bespoke takım, zümrüt yeşili gözler (#00C853), İsviçre sarı altın saat. (@NURUmayNur)
2. **Trading Desk Çekirdek Kadro (5 Kişi):**
   - **Umay Nur:** Chief Anchor & EM/FX Stratejist
   - **Victoria Ashworth:** Global Macro & Merkez Bankaları (@NURVictoria)
   - **Nadia Haddad:** Enerji & Emtia Stratejist (@NURNadia)
   - **Maya Rivera:** Teknoloji & Dijital Varlıklar Analisti (@NURMaya)
   - **Katharina Vogt:** Avrupa Sabit Gelir & EZB Stratejist (@NURKatharina)
3. **Bölgesel Moderatörler:** Defne Aras (TR - @NURDefne), Serena Blake (US - @NURSerena), Éloïse Dupont (FR - @NUREloïse), Misaki Tanaka (JA - @NURMisaki), Mingyu Li (ZH - @NURMingyu), Rania Al-Sayed (AR - @NURRania), Ananya Sen (HI), Lucia Fernandez (ES - @NURLucia).
4. **Algoritma Baskını (Flood the Algorithm):** 07:00 UTC'de 15 ana kanal eşzamanlı video ➔ 07:15'te 13 bireysel kanal ➔ 07:30'da 28 Shorts. 30 dakikada 56 video dağıtımı.

---

## 9. İMPLEMENTASYON DURUMU (Kasım 2026 — Güncel)

```
P0 — TEMEL ENTEGRASYON VE DOĞRULAMA: ✅ TAMAMLANDI
  ├─ ✅ HeyGen API Route (generate, status, translate, WebRTC stream)
  ├─ ✅ Spiker & Stüdyo Registry (heygenAvatarRegistry.ts — 13 aktif karakter)
  ├─ ✅ Fonetik Sayı-Kelime Çevirici (numberToSpokenWord.ts — 8 dil, 6/6 test)
  ├─ ✅ Dijital İkiz Script Köprüsü (warRoomBriefingEnhancer.ts — 3/3 test)
  └─ ✅ Briefing Generator (briefing-generator.ts — 4-model AI waterfall)

P1 — 24/7 SES & YAYIN MOTORU: ✅ TAMAMLANDI
  ├─ ✅ Ses Motoru & Sonar Alarmı (broadcastThemeEngine.ts — 5/5 test)
  ├─ ✅ Fail-Safe 2.5D Audio-Reactive HUD (AudioReactiveAnchor.tsx)
  ├─ ✅ Otomatik Thumbnail Motoru (thumbnailTemplates.ts — karakter bazlı)
  └─ ✅ Çok Platformlu Metadata (omnichannelCatalog.ts)

P2 — CANLI TV & STÜDYO: ✅ TAMAMLANDI
  ├─ ✅ 16:9 Stüdyo TV Bileşeni (BroadcastStudioView.tsx)
  ├─ ✅ Double-Buffering Video Switcher (sıfır siyah ekran)
  ├─ ✅ TradingDeskOverlay.tsx (5-kişilik panel görünümü)
  └─ ✅ WebGLStudioBackdrop.tsx (3D stüdyo arka planı)

P3 — MEDYA DAĞITIM ALTYAPISI: ✅ TAMAMLANDI
  ├─ ✅ channelNetworkConfig.ts (28 kanal konfigürasyonu)
  ├─ ✅ tradingDeskPipeline.ts (5-kişilik desk → dubbing → clip → dağıtım)
  ├─ ✅ syncScheduler.ts (07:00/07:15/07:30 üç dalga zamanlayıcı)
  ├─ ✅ youtubeDistributor.ts (YouTube Data API v3 çoklu kanal)
  ├─ ✅ crossPromoEngine.ts (otomatik cross-referans + end screen)
  ├─ ✅ elevenLabsDubbingClient.ts (çok dilli dubbing API)
  ├─ ✅ videoProductionOrchestrator.ts (uçtan uca prodüksiyon)
  └─ ✅ c2pa-injector.ts (EU AI Act Art. 50 kriptografik imza)

P4 — PRODÜKSIYON LANSMAN: SIRADA
  ├─ HeyGen dashboard'dan 13 avatar oluştur
  ├─ ElevenLabs'te 18 ses slotu konfigüre et
  ├─ İlk Trading Desk test oturumu
  ├─ 13 bireysel YouTube kanalı oluştur
  └─ nurfinance.com domain deploy
```

---

## 10. SONUÇ

Bu şartname, projedeki tüm teknik, görsel, sonik ve hukuki parçaları birbiriyle sıfır sürtünmeyle bağlayan **eksiksiz bir televizyon kanalı anayasasıdır**. Kodlamaya geçildiğinde neyin, nasıl ve hangi güvenlik sınırları içinde yapılacağı tartışmasız biçimde tanımlanmıştır.
