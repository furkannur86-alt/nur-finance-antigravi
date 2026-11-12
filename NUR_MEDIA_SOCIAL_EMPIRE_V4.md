# NUR FINANCE — SOVEREIGN PAID FINANCIAL SOCIAL NETWORK & MEDIA EMPIRE (`BLUEPRINT V4`)

> **Belge Kodu:** `NUR-SOCIAL-MEDIA-V4`  
> **Kurul:** Antigravity 8-Doktoralı (PhD) Turn-2 Sosyal Medya & V3 Çapraz Denetim Heyeti (+ Turn-1 10-PhD V2 Motoru)  
> **Durum:** Strateji & Teknik Anayasa Tamamlandı — **Kodlama İçin Kullanıcı Onayı Bekleniyor**  
> **Kapsam:** Claude Opus 4.6'nın `NUR_MEDIA_TOTAL_DOMINANCE_V3.md` (`7a7c0a09`) belgesinin kod tabanı gerçekliğine göre denetlenip onarılması **VE** kimlik doğrulamalı (`Email + Google + Apple/iPhone + Telefon SMS OTP`), EXIF-güvenli fotoğraf/chart paylaşımlı, üyeler arası DM & `@nur` finansal mail'li, **"X + Instagram + Substack Club" modelinde Ücretli Sosyal Medya Ekosistemi** mimarisi.

---

## BÖLÜM 0 — V2 vs CLAUDE V3 vs NUR SOCIAL EMPIRE V4 (GERÇEKÇİLİK DENETİMİ)

Claude V3 (`7a7c0a09`), *"Globe-as-Newsroom"*, *"Story Arc Lifecycle"* ve *"Walled Garden"* gibi üç güçlü fikir getirdi; ancak hem **sosyal medya vizyonunda** (*anonim sohbet* diyerek kimlikli/fotoğraflı/mesajlaşmalı/ücretli sosyal medya fırsatını tamamen kaçırdı) hem de **kod tabanı, platform kuralları, finans hukuku ve birim ekonomisi** açısından ciddi hatalar yaptı:

| Eksen | Antigravity V2 (Motor) | Claude V3 (`7a7c0a09`) | **NUR V4 (Kimlikli Ücretli Sosyal Medya + Medya Motoru)** |
|---|---|---|---|
| **Sosyal Kimlik & Giriş** | Dış medya hunisi | *"Anonim chart paylaşımı & anonim odalar"* (**fatal hata:** bot/scam çöplüğü) | **Email + Magic Link + Google OAuth + Sign in with Apple (iPhone) + Telefon SMS OTP + `linkIdentity`** tek UUID birleşik profil |
| **İçerik & Etkileşim** | Video + Günlük PDF | Anonim Ticker Odaları + Predict Ligi | **X + Instagram Finans Ağı:** EXIF/GPS-sıyırılmış masa/hayat/chart fotoğrafları, 10-slayt Carousel, **WORM Immutable `<NurChart />` & `<NurEarth3DGlobe />` Snapshot'ları**, 4 şeffaf akış |
| **Üyeler Arası İletişim** | Yok | Yalnızca genel oda sohbeti | **Gerçek Zamanlı 1:1 & Grup DM**, **@handle.nurfinans.com Finansal Memo/Mail**, HMAC Email Köprüsü & **`SuperDM` NCC Escrow Öncelikli Gelen Kutusu** |
| **Küre → Haber Motoru** | Live Terminal Stüdyo | `GeoFinancialSignal` tek-nokta `lat/lon` içerir ama `değişim %` ve rota oku alanı **yoktur**; `daily_shorts.py`'de `render_breaking_news()`, `hi` dili & CJK/Arapça fontları yoktur | [`src/lib/geo/geoFinancialBridge.ts`](src/lib/geo/geoFinancialBridge.ts) (`GeoFinancialSignal`) + [`globalConflictIntelligence.ts`](src/lib/geo/globalConflictIntelligence.ts) (`GeopoliticalConflictEvent`) + canlı OHLCV quorum birleşik snapshot API + Noto CJK/Arabic font paketi + pre-cached bölgesel küre radar |
| **Dağıtım Gerçekçiliği** | 8 bölge kurumsal | *"35+ platform / `distribute.py` her 5 dk"* (`breaking_check.py`/`distribute.py` kodda yok; `/report/aapl` 404; Ekşi/Xueqiu/Reddit ban riski; X Pay-Per-Use `$0.20/URL` bütçesiz) | **3-Katmanlı Dürüst Dağıtım:** (A) Tam API (YT/TikTok/IG/TG/Discord/SEO), (B) Bütçeli Kota (X Pay-Per-Use link-in-reply + LinkedIn + TradingView), (C) Editöryal Hazırlık Kuyruğu (`/admin/media-pipeline`) |
| **Hukuk & Uyumluluk** | 9 yargı disclaimer + C2PA | Tek Almanca disclaimer + *"bizsiz trade edemesin"* (**DSA Art. 25, MAR Art. 12/20, BaFin, Apple 1.2 ihlalleri**) | **MAR Art. 20 Çıkar Çatışması Kartı**, 4-Durumlu **Pump Velocity Circuit Breaker**, **DSA Art. 16/25/30 KYB + DAC7**, **GDPR Art. 17 Crypto-Shredding**, **Apple 1.2 + Web Reader Checkout** |
| **Gelir & Birim Ekonomisi** | `€58.5K/ay` Base | `€84K/ay` *(çifte sayım + 0 COGS + `30K×2.5%×€49` matematik hatası)* | **`€90,015/ay` Brüt / `€80,475/ay` Net Katkı** (`€9,540/ay` gerçekçi COGS düşülmüş, `€14` Social Verified + `€49/€199` + `%12.5` Creator Connect) |

---

## BÖLÜM 1 — ÇOK MODLU KİMLİK MİMARİSİ: EMAIL, GOOGLE, APPLE (iPHONE) & TELEFON OTP

### 1.1 Mevcut Kod Tabanındaki Kritik Açıklar ve Çakışmalar
Denetlenen dosyalarda ([`supabase-auth.ts`](src/lib/auth/supabase-auth.ts), [`login/page.tsx`](src/app/auth/login/page.tsx), [`register/page.tsx`](src/app/auth/register/page.tsx), [`AccountAuthModal.tsx`](src/components/auth/AccountAuthModal.tsx), [`20261108000002_profiles.sql`](supabase/migrations/20261108000002_profiles.sql)) şu acil kusurlar saptandı:
1. **4-Yönlü `tier` Şema Çakışması:** `auth-schema.sql` (`'NONE','NUR_FINANCE_R','NUR_FINANCE_B'`), `20261108000002_profiles.sql` (`'free','plus','B','R'`), `register/page.tsx` (`'FREE','REUTERS_R','BLOOMBERG_B'`) ve `billing/checkout/route.ts` (`'free','pro','professional','institutional','sovereign'`) birbiriyle uyumsuz; `updateMyTier("NUR_FINANCE_R")` aktif SQL CHECK kısıtında hata üretir.
2. **Kritik RLS Yetki Yükseltme Açığı:** `20261108000002_profiles.sql` üzerindeki `for update using (auth.uid() = id)` politikası kolon kilidi içermez; oturum açmış herhangi bir kullanıcı tarayıcı konsolundan kendi `tier` alanını doğrudan yükseltebilir.
3. **Mock/Stub Giriş Ekranları & Eksik SSR PKCE:** `login/page.tsx` yalnızca `setTimeout(1000)` çalıştıran sahte bir formdur; `@supabase/ssr` `package.json`'da bulunmasına rağmen `src/app/auth/callback/route.ts` ve `src/middleware.ts` henüz mevcut değildir.

### 1.2 Sıfır-Parçalanma (`Zero-Fragmentation`) Kimlik Politikası
**"Tek İnsan = Tek `auth.users.id` UUID = Tek `@handle`"** ilkesiyle 5 giriş yöntemi birleştirilir:
- **Email + Magic Link / Şifre:** `signInWithOtp` + `signInWithPassword`.
- **Google OAuth & One-Tap (`$0` Maliyet):** Masaüstü ve Android dönüşümleri için birincil giriş seçeneği; `flowType: 'pkce'`, `src/app/auth/callback/route.ts` üzerinden sunucu çerezi değişimi (`@supabase/ssr`).
- **Sign in with Apple (iPhone / Safari / Native iOS + Private Relay):** iOS cihazlarda Face ID ile tek dokunuş. `*@privaterelay.appleid.com` adresleri Apple Developer Portal e-posta doğrulamasıyla (SPF/DKIM) beyaz listeye alınır; ilk girişte yalnızca bir kez gönderilen `given_name`/`family_name` bilgisi `/auth/callback` içinde anında `profiles`'a mühürlenir.
- **Telefon SMS OTP (E.164 + iOS `one-time-code`):** Twilio Verify (`~$0.058` ABD, `~$0.080` TR, `~$0.162` DE — karma `~$0.11–$0.12`/doğrulama). **Anti-Pumping Kalkanı:** SMS öncesi zorunlu Cloudflare Turnstile, `60sn` bekleme, telefona `max 3 SMS/15dk`, IP'ye `max 5 SMS/24s`; günlük tüketim maliyetini kontrol altında tutmak için `$0` Google/Apple girişi önde sunulur.
- **Anti-Fragmentation Hesap Birleştirme (`linkIdentity`):** OAuth kullanıcısı Telefon eklerken **asla** `signInWithOtp` çağrılmaz (aksi halde ikinci hesap açılır); oturum içinden `updateUser({ phone })` → `verifyOtp({ type: 'phone_change' })` veya `linkIdentity({ provider: 'apple' | 'google' })` kullanılır. Son kimlik yönteminin silinmesi (`unlinkIdentity`) engellenir.
- **Entitlement Koruma Trigger'ı & Electron Loopback:** `BEFORE UPDATE` Postgres trigger'ı `authenticated` rolünün `tier`, `invitation_confirmed_at`, `email`, `phone` ve `linked_providers` alanlarını doğrudan değiştirmesini yasaklar (yalnızca `service_role` webhook/backend günceller). Electron masaüstü istemcisi için gömülü WebView yerine OS tarayıcısı + `nurfinance://auth/callback` deep linki kullanılır.

---

## BÖLÜM 2 — `NUR SOCIAL`: X + INSTAGRAM + CANLI TERMINAL FİNANS AĞI

`profiles` tablosundaki özel e-posta/telefon PII'ını sızdırmamak için genel profil ve akış tabloları tamamen izole **`public.social_*`** katmanında tutulur:

### 2.1 Çekirdek Veritabanı Mimarisi (`20261112_nur_social.sql`)
- **`social_profiles`**: `user_id`, benzersiz `^[a-z0-9_]{3,24}$` **`handle`**, `display_name`, `bio`, `avatar_asset_id`, `banner_asset_id`, `verification_badge` (`none | plus | blue_paid | gold_pro | institutional_elite | sovereign_anchor`), `broadcast_host_id`, sayaçlar (`followers_count`, `posts_count`).
- **`social_media_assets` & `social_storage_quotas`**: İçerik-adresli (`{owner_id}/{purpose}/{sha256}.{ext}`) fotoğraf varlıkları. Katman kotaları: `free: 0 MB (salt okunur)`, `social_verified: 250 MB`, `pro/B/R: 5 GB`, `sovereign_anchor: 25 GB`.
- **`social_snapshots` (WORM Değiştirilemez Kanıtlar)**: `<NurChart />` (dondurulmuş `candles`, indikatörler, RSI, EMA, işaretçiler) ve `<NurEarth3DGlobe />` (kamera açısı, sensör modu, aktif 16 katman, odak koordinatlar) JSON durumunun **SHA-256 mühürlü** anlık görüntüsü. `20261109_audit_logs.sql` örüntüsüyle `BEFORE UPDATE OR DELETE` trigger'ı sayesinde yayınlandıktan sonra asla tahrif edilemez.
- **`social_posts`, `social_post_media` (10 slaytlı Carousel), `social_post_tickers` (`$NVDA`, `$THYAO` cashtag indeksi), `social_story_arcs` & `social_story_arc_items`**.

### 2.2 2-Katmanlı iPhone GPS / EXIF Sıyırma Hattı (Zero Extra Package)
`package.json` içinde `sharp`/`exifr` gibi C++ bağımlılığı olmadan iPhone kullanıcılarının ev adresini/GPS koordinatını sızdırmamak için sıfır-güven (`zero-trust`) ikili hat kurulur:
1. **İstemci (Browser Canvas):** Yüklenen fotoğraf `createImageBitmap(..., { imageOrientation: "from-image" })` ile okunur, `OffscreenCanvas` üzerinde maks. `2048px` WebP'e (`toBlob`) yeniden kodlanır — bu adım **APP1 EXIF, GPS IFD (`0x8825`) ve XMP verisini cihazdan çıkmadan siler**.
2. **Sunucu (`POST /api/social/media/upload` + DB Gate):** Doğrudan client'ın ham dosyayı R2/Supabase'e yazmasına izin verilmez. Next.js API magic-byte doğrulaması yapar (`SVG` XSS riski nedeniyle yasaktır), saf TypeScript ikili (binary) RIFF/JPEG/PNG chunk sıyırıcı ile kalıntı `EXIF`/`XMP`/`eXIf` bloklarını temizler ve **Cloudflare R2** (+ `metadata=none` CDN dönüşümü) veya Supabase Storage'a yazar. DB şeması `CHECK (exif_stripped = true)` kısıtı taşır.

### 2.3 Şeffaf 4-Modlu Akış (`home`, `following`, `ticker`, `story_arc`)
**EU DSA Art. 27** uyumu için her önerilen gönderi açık bir `ranking_breakdown` sunar VE `following` modunda tamamen kronolojik (algoritmasız) akış zorunlu tutulur:
$$\text{Score}(p, u) = \frac{\big(E(p) + R_{\text{richness}}(p)\big) \cdot A(p.\text{author}) \cdot P(p, u)}{(T_{\text{hours}} + 2)^{1.35}}$$
- **Kalite Ödülü:** Kaydetme (`3.0 ln`) ve WORM Chart/Küre Snapshot incelemesi (`1.5 ln` + `+2.5` sabit çarpan) boş hype beğenisinden (`1.0 ln`) katbekat yüksek ağırlık alır; `<40` karakter + `≥3` cashtag içeren metinlere `-3.0` spam cezası uygulanır.

---

## BÖLÜM 3 — ÜYELER ARASI GERÇEK ZAMANLI DM, `@nur` FİNANSAL MAİL & `SuperDM`

Kullanıcıların Facebook/Instagram/X gibi birbirleriyle sohbet etmesi ve e-posta düzeninde resmi araştırma/portföy yazışmaları (`emailleşme`) yapması, dış açık-relay SMTP spam riskine girmeden tek bir güvenli motorla çözülmüştür:

1. **Gerçek Zamanlı 1:1 & Grup DM (`Supabase Realtime` + `social_threads`, `social_messages`):**
   - Mesaj tipleri: `TEXT`, etkileşimli mini **`CHART_CARD`** (sohbet baloncuğunun içinde canlı `lightweight-charts` sparkline + "Terminalde Aç"), **`VOICE_NOTE`** (64-bar dalga formu), `RESEARCH_MEMO`, `DIGEST_FORWARD`.
   - **Doğrudan DB `INSERT` yasaktır:** Tüm mesajlar önce `POST /api/social/messages` sunucu kapısından geçer.
2. **Kapalı Devre `@handle.nurfinans.com` Finansal Mail & Kontrollü Email Köprüsü:**
   - Her üyenin terminal içinde **Konu Satırı / TO / CC / Stance / Ticker Etiketi** içeren kurumsal **"Mail / Memo Görünümü"** bulunur (`thread_type = 'RESEARCH_MEMO'`). Günlük PDF/Web bültenleri tek tıkla arkadaşa veya ekip kanalına (`DIGEST_FORWARD`) iletilir.
   - Kullanıcı harici Gmail/Outlook/iCloud'a düşen bildirime yanıt verdiğinde **HMAC İmzalı Reply-Plus Adresi (`reply+<thread>.<user>.<hmac16>@reply.nurfinans.com`)** SPF + DMARC `PASS` doğrulaması yaparak yanıtı doğrudan uygulama içi mesaja geri işler — açık SMTP spam rölesi sıfırdır.
3. **Ücretli Anti-Spam & Öncelikli Gelen Kutusu (`SuperDM` — `ncc_credits` Escrow):**
   - Gelen kutusu **3 sekmeye** ayrılır: `PRIMARY` (takipleşilenler), `REQUESTS` (tanımadıklar — Free hesaplarda soğuk ilk mesajda dış link yasak, max 3 istek/24saat) ve **`PRIORITY_PAID` ("SuperDM")**.
   - Top analistler `dm_policy = 'PRIORITY_PAID'` seçerek tüm soğuk botları kapının dışında bırakır. Mesaj atmak isteyen kullanıcı analistin belirlediği ücreti (`örn. 50 NCC = €5.00`) kilitler: analist **72 saat** içinde yanıtlarsa **%70–%85'ini NCC/kredi** olarak alır (%15–%30 NUR platform payı); yanıtlamazsa **%100 otomatik iade** edilir; phishing atarsa bakiye yanar (`FORFEITED_SPAM`).
4. **Teslim Öncesi [`retailShield.ts`](src/lib/security/retailShield.ts) Zırhı (`scanDmMessageSecurity`):**
   - Mevcut `scanPhishingUrl` genişletilerek (`nurfinance.com`, `bit.ly` SSRF-safe yönlendirme çözücü, defanged `hxxps`, WalletConnect `wc:`, seed-phrase/blind-sign tuzakları, `t.me/`/`wa.me/` kaçış linkleri): `HIGH_PHISHING_RISK` anında `HTTP 422` ile teslim öncesi engellenir ve 3 darbede hesap otomatik askıya alınır.

---

## BÖLÜM 4 — ÜCRETLİ SOSYAL MEDYA İŞ MODELİ (`MODEL C`) & 18 AYLIK PROJEKSİYON

### 4.1 Neden Saf Ücretli veya Saf Ücretsiz Değil? (`Model C: Freemium Okuma + Ücretli Kimlik/Ses + Creator Clubs`)
- **Saf Ücretli (Pay-to-Read):** Dışarıdan gelen kimse okuyamazsa SEO, Google indeksi ve viral döngü ölür.
- **Saf Ücretsiz (StockTwits):** Kripto/hisse pompalama botları içeriği zehirler, €49'luk terminal katmanına geçiş uçurumu büyür.
- **V4 Kazanan Model (`Model C`):** Herkes okuyabilir (**Observer `€0`** — SEO, `/reports` PDF ve public profil büyür), ancak **sesini duyurmak, `$TICKER` odalarında yazmak, DM başlatmak, fotoğraf/chart yayınlamak ve gerçek zamanlı alarm almak** **`Social Verified (€14/ay)`** katmanından başlar!

### 4.2 Katmanlar (Mevcut [`src/app/api/billing/checkout/route.ts`](src/app/api/billing/checkout/route.ts) ile Tam Uyumlu)
1. **`Observer` (`free` — €0/ay):** Genel akışı okuma, `/reports` günlük PDF, günde 2 `/tools` kullanımı. (Gönderi, oda yazısı ve soğuk DM kapalı.)
2. **`Social Verified` (`social_verified` — €14/ay | €120/yıl | 140 NCC):** Mavi rozet, EXIF-sıyırılmış fotoğraf/Carousel + WORM `<NurChart />` gönderisi, `NUR Rooms` yazma hakkı, `NUR Predict` ligi, nesnel VIX/Küre push alarmları, ayda 50 NCC.
3. **`Pro Terminal + Social+` (`pro` — €49/ay | €468/yıl | 490 NCC):** Tam Terminal (`GoogleEarth3DMapLibre`, `AIDebateRoomPanel`, `mathematica_quant.wl`), sınırsız `/tools`, öncelikli DM yanıtı, ayda 200 NCC, **Creator Private Circle** açma yeterliliği.
4. **`Verified Elite Club` (`professional` — €199/ay | 1,990 NCC):** Kurumsal API, Sovereign OSINT katmanı, Elite makro odaları, Gold rozet (KYB/LEI), ayda 1,000 NCC.
5. **Creator Private Circles (`Stripe Connect Express` — %10–%15 Platform Komisyonu, ort. %12.5):** Doğrulanmış (KYC/KYB + BaFin/MAR filtreli) analistler €19–€149/ay arası kapalı araştırma kulüpleri kurar; **otomatik copy-trading kesinlikle yasaktır.**
6. **`SuperDM` & `Thesis Boost` (`ncc_credits`):** Oda sabitleme ve öncelikli mesaj gelirleri.
7. **Sabit Ücretli Marka Sponsorlukları (`€2.0K–€5.0K/ay`):** MiFID II CPA/kickback yasağına takılmayan veri/donanım cüzdanı yerleşimleri.

### 4.3 V2 vs Claude V3 vs V4 — 18. Ay Düzeltilmiş Gelir & Maliyet Tablosu (Çifte Sayımsız)
Claude V3'ün `€84K/ay` tablosunda `PDF+Drip (€17.5K)` kalemini aynı hunideki kanalların üstüne ikinci kez sayması (ve `30K × %2.5 × €49 = €36,750` uyumsuzluğu + €0 altyapı/moderasyon maliyeti) temizlenmiştir. Tek huni (`48,000` tekil aylık ziyaretçi Base → `%18` Observer kayıt → `%3.0` Social Verified → Pro/Elite yükseltme):

| Kalem (18. Ay Aylık) | Bear | **Base (Hedef)** | Bull |
|---|---|---|---|
| **Social Verified (`€14/ay`)** | 270 aktif → `€3,780` | **1,650 aktif → `€23,100`** | 4,500 aktif → `€63,000` |
| **Pro + Social+ (`€49/ay`)** | 160 aktif → `€7,840` | **580 aktif → `€28,420`** | 1,100 aktif → `€53,900` |
| **Verified Elite (`€199/ay`)** | 15 aktif → `€2,985` | **55 aktif → `€10,945`** | 110 aktif → `€21,890` |
| **Creator Circles (`%12.5` fee)** | 8 kulüp → `€1,015` | **35 kulüp → `€9,950`** | 80 kulüp → `€26,250` |
| **SuperDM + Thesis Boost (`NCC`)** | `€270` | **`€2,850`** | `€8,400` |
| **Video AdSense + Sponsorluklar** | `€2,950` | **`€14,750`** | `€36,500` |
| **TOPLAM BRÜT GELİR** | **`€18,840 / ay`** | **`€90,015 / ay`** | **`€209,940 / ay`** |
| **Açık COGS (Stripe, Quorum Data, GPU/R2, Twilio/SES, X Basic API, DSA Mod)** | `-€2,180` | **`-€9,540`** | `-€22,080` |
| **NET KATKI MARJI** | **`€16,660 / ay`** | **`€80,475 / ay` (%89.4)** | **`€187,860 / ay`** |

---

## BÖLÜM 5 — MOBİL (iPHONE) 8-SANİYELİK VİRAL DÖNGÜ & V3 DAĞITIM ONARIMI

### 5.1 8 Saniyede Videodan Fotoğraflı Sosyal Üyeye (ve iPhone Safari / WebView Kurtarması)
1. **`layout.tsx` & Alan Adı Kritik Onarımı:** Mevcut [`src/app/layout.tsx`](src/app/layout.tsx) kök `<body>` üzerinde `h-screen overflow-hidden` kilidi tuttuğu için iPhone Safari'de `/reports`, `/tv` ve `/@handle/post/[id]` sayfalarının doğal dikey kaydırmasını bozar; bu kilit yalnızca `/terminal/*` düzenine çekilir ve `nurfinance.com` / `nurfinans.com` bölünmesi (iOS Universal Links & Apple Relay için) tek kanonik alan adında (301 yönlendirmeyle) birleştirilir.
2. **`T=0s` (Video/Rapor Girişi):** Shorts/TikTok/IG Reels/X izleyicisi **UTM'li** bağlantıyla ISR-önbellekli [`/reports/[market]/[date]`](src/app/reports/%5Bmarket%5D/%5Bdate%5D/page.tsx) (ve dinamik `opengraph-image.tsx` + `twitter: summary_large_image`) sayfasına iner.
3. **`T=2s` (iOS In-App WebView & Alt Çekmece Kimlik Kancası):** TikTok/Instagram/X uygulama içi tarayıcıları (`WKWebView`) Google OAuth'u `403 disallowed_useragent` ile blokladığı için alt çekmece iOS'ta öncelikle ** Continue with Apple** + SMS **`autocomplete="one-time-code"`** (tepkime/tek dokunuş otomatik doldurma) gösterir; Chrome/Android'de **Google One-Tap** öne çıkar.
4. **`T=6s` (Otomatik Story-Arc Aboneliği & Flex Card):** Kullanıcı izlediği videonun `$TICKER` / Story Arc odasına abone edilir, dilerse `<input capture="environment" />` + canlı `<NurChart />` rozetli **4:5 / 9:16 Flex Card** paylaşır. WhatsApp, iMessage, X ve Telegram'a düşen her link (`nurfinance.com/@handle/post/[id]/opengraph-image.tsx`) dinamik `1200×630` kart açar; iOS `navigator.share()` ile doğrudan IG Stories'e aktarılır. Story Arc'a kaliteli saha katkısı veren üyelerin `@handle` ismi ertesi günün NUR yayın videosunda ekrana yansıtılır.

### 5.2 Claude V3'ün Dağıtım & Tutma Metriklerinin Gerçekçi Revizyonu
- **V3 `65% DAU/MAU` Yanılgısı:** Finansal sosyal ağlarda hafta sonu ve okur oranı (`90/9/1`) nedeniyle %65 karma ortalama gerçekçi değildir; V4 segmente edilmiş dürüst hedefleri kullanır: `Observer %14–18`, **`Social Verified %32–40` (k = `0.22`)**, `Pro+Elite %55–62` (hafta içi) → **Karma Ücretli Ort. `%38–44 DAU/MAU`, aylık churn `~%4.2–4.8`**.
- **V3 Electron & PWA Gerçeği:** `package.json`'da Electron 44 bulunsa da `electron-main.js` içinde `Tray` yok ve `http://localhost:3000/terminal/pro` hardcoded; ayrıca V3'ün iddia ettiği *"PWA kilit ekranı widget'ı"* iOS Web API'lerinde teknik olarak imkânsızdır. Ana kitle için **PWA Web Push (`public/sw.js`) + Tarayıcı Sekmesi Canlı Fiyat `<title>`**, Electron ise minimize edilince WebGL pencerelerini kapatan `<60 MB` hafif Pro masaüstü istemcisi olarak kurgulanır.
- **V3 `daily_shorts.py` & `Story Arc` Düzeltmesi:** V3'ün eklediği cron bayrakları (`--stories=check`, `breaking_check.py`, `distribute.py`) kodda yoktur ve `resolve_font_paths()` yalnızca Latin TTF içerdiği için `ZH/JA/HI/AR` videolarda tofu (`□□□`) basar; ayrıca `buildGeoFinancialSignals()` statik dizidir ve her 4 saatte aynı kırmızı alarma döner. V4'te SQLite outbox + 24 saatlik olay-hash kilidi + Noto CJK/Arabic font paketi + `youtube.force-ssl` playlist kapsamı uygulanır.

---

## BÖLÜM 6 — TRUST, SAFETY, KİMLİK KRİPTOGRAFİSİ & 4-SEVİYELİ PUMP DEVRE KESİCİSİ

1. **Sahte Ünlü/Analist Koruması (`src/lib/trust/impersonation-defense.ts`):**
   - `handle` (`^[a-z0-9_]{3,24}$`) ile `displayName` ayrılır; Görünmez BiDi/Zero-Width karakterler temizlenir ve **UTS #39 Confusable Skeleton** (Kiril `а`/`о` → ASCII, `rn→m`, `0→o`) ile korunan VIP/marka listesine karşı Levenshtein `≤2` engellenir.
   - **Kriptografik Mavi/Altın Rozet:** Salt boolean sütuna asla güvenilmez; Ed25519 imzalı **Identity Attestation** kullanılır. Rozetli kullanıcı `displayName` veya avatarını değiştirirse rozet otomatik askıya alınır; avatar `pHash` mesafesi `≤8` ise taklitçilik bloğu tetiklenir.
2. **Sahte P&L Ekran Görüntüsüne Karşı `NUR Verified Snapshot`:**
   - Photoshop'lu kâr görsellerini yasaklamak için harici resimlere zorunlu `"UNVERIFIED EXTERNAL SCREENSHOT"` şeridi basılır, gerçek flexing ise NUR içinden **C2PA + Ed25519 mühürlü `NUR Verified Snapshot`** ile ödüllendirilir.
3. **Ticker Odalarında 4-Durumlu Pump Circuit Breaker (`src/lib/trust/pump-circuit-breaker.ts`):**
   - `PVI (0–100)` indeksi (`1m/5m` mesaj hızı Z-skoru + 3-gram Sybil kopyala-yapıştır yoğunluğu + düşük likidite/haber uyumsuzluğu) eşik değerlerine göre odaları: `NORMAL (0–44)` → `ELEVATED_SLOWMODE (45–69: 1 msg/60s, dış link kapalı)` → `CIRCUIT_BREAKER_TRIPPED (70–89: 15-30dk yalnız doğrulanmış analist modu, NUR Pulse Trending dışı)` → `REGULATORY_LOCKDOWN (≥90: MAR Art. 16 STOR adli kanıt paketi)` durumuna geçirir.
4. **Kod Tabanı [`audit-logger.ts`](src/lib/compliance/audit-logger.ts) Sertleştirmesi:**
   - Serverless bellek (`latestBlockHash` / `memoryAuditChain`) sıfırlanması ve hardcoded HMAC fallback sırrı hatası düzeltilerek Postgres `pg_advisory_xact_lock` tabanlı tek atomik zincire geçilir.

---

## BÖLÜM 7 — KÜRESEL HUKUK KALKANI (MAR, EU DSA, GDPR, APPLE APP STORE, BaFin §32 KWG)

| Hukuk Alanı | V3'ün Yarattığı Ölümcül Risk | V4 Anayasal Zorunluluğu |
|---|---|---|
| **EU MAR (596/2014 Art. 12, 20 & CDR 2016/958)** | Anonim `NUR Rooms` + `NUR Predict` + `"AAPL %70 +3%"` → **Gizli Yatırım Tavsiyesi & Pump Sorumluluğu** | Hiçbir hisse/kripto tezi anonim yayınlanamaz; yön belirten her postta zorunlu **MAR Art. 20 Çıkar Çatışması Hapı** (`Long/Short/Yok`, vade, geçmiş doğruluk, sponsorluk) ve `PVI` devre kesicisi bulunur. |
| **EU DSA & Alman DDG (`NetzDG` Halefi)** | *"Kullanıcı bizsiz trade edemesin"*, `BEAST MODE: Nakit!`, kimliksiz satıcılar → **DSA Art. 25 Dark Pattern & Art. 30 KYB İhlali** | **Art. 16** Bildir-Kaldır (<24saat SLA), **Art. 17** Gerekçeli Karar, **Art. 25** karanlık desen yasağı + 1-tık `§312k BGB` abonelik iptali, **Art. 30** Creator Circles için ön KYB + **EU DAC7 (`PStTG`)** vergi bildirimi. |
| **GDPR (Art. 5, 9, 17, 25)** | Fotoğraflarda GPS EXIF, yüz biyometrisi riski, `audit_logs` içinde ham `actorEmail`/`clientIp` → **Silme Hakkı (Art. 17) Çakışması** | Yükleme anında sıfır-kalıcılık EXIF/GPS sıyırma; fotoğraflarda yüz biyometrisi yasağı; WORM `audit_logs` içinde yalnızca **tuzlu SHA-256 özeti / Crypto-Shredding** (ham DM/foto PII asla WORM zincire yazılmaz). |
| **Apple App Store (1.2, 3.1.1, 4.8, 5.1.1(v))** | UGC Moderasyon eksikleri → **Anında Red**; iOS içi abonelik → **%30 Apple Vergisi** | **1.2** Küfre karşı filtre + 1-tık **Engelle & Raporla (<24s SLA)** + **4.8** Sign in with Apple eşitliği + **5.1.1(v)** uygulama içi Hesap Silme + **3.1.3(a) Web/Reader Checkout (`Stripe`)** birincil abonelik hattı. |
| **BaFin `§32 KWG` / MiFID II** | [`disclaimers.ts`](src/lib/compliance/disclaimers.ts) içindeki `"routes orders"` ifadesi + V3'ün `eToro CopyTrader` rakibi konumu → **Lisanssız Portföy Yönetimi (5 Yıl Hapis Riski)** | **Copy-Trading / Otomatik Emir Yansıtma mimari olarak yasaktır.** Creator Circle yayınları genel eğitim/araştırmadır; DM üzerinden bireysel portföy uygunluk soruları yasaklanır ve [`disclaimers.ts`](src/lib/compliance/disclaimers.ts) metni `"non-intermediary self-directed API"` şeklinde hukuken onarılır. |

---

## BÖLÜM 8 — V4 KODLAMA YOL HARİTASI & KULLANICI ONAY KAPISI

*(Bu bölümdeki hiçbir yazılım bileşeni henüz kodlanmamıştır — yalnızca strateji ve mühendislik planıdır.)*

- **Faz S1 — Kimlik & Güvenlik Temeli:** `unified_identity_profiles` SQL migrasyonu (`tier` çakışması + entitlement trigger kilidi), `layout.tsx` `overflow-hidden` iPhone Safari scroll ayrıştırması & kanonik alan adı birleştirme (`nurfinance.com` / `nurfinans.com`), `@supabase/ssr` `middleware.ts` + `/auth/callback` (Email + Google + Apple/iPhone WebView kurtarma + Telefon SMS OTP + `linkIdentity`), `audit-logger.ts` DB atomik zincir + crypto-shredding, `disclaimers.ts` copy-trading/order-routing ifadesi onarımı.
- **Faz S2 — Sosyal Akış, EXIF-Güvenli Fotoğraf & WORM Snapshot'lar:** `social_profiles`, `social_posts`, `social_media_assets` (saf TS EXIF/GPS sıyırıcı), `<NurChart />` & `<NurEarth3DGlobe />` tek-tık değişmez Snapshot motoru, 4-modlu akış (`/social`) + DSA Report/Block arayüzü.
- **Faz S3 — DM, `@nur` Finansal Mail & `SuperDM`:** Gerçek zamanlı `social_threads`/`social_messages`, `retailShield.ts` `scanDmMessageSecurity` (drainer/shortener/UTS#39), kapalı devre `@handle` Mail/Memo + `SuperDM` (`ncc_credits` 72saat escrow) + `PVI` Ticker Odası Devre Kesicisi.
- **Faz S4 — Gelir Motoru & Haber Kamerası Entegrasyonu:** `billing/checkout/route.ts` içine `social_verified (€14)`, `UTM` attribution metadata ve Creator Connect `%12.5` akışı; `/reports/[market]/[date]` içine **8-Saniyelik Apple/Google Alt Çekmece**, dinamik `opengraph-image.tsx` Flex Card ve `GeopoliticalConflictEvent` bağlantılı `Story Arc` haber köprüsü.

---

### 🛑 KULLANICI ONAY SORUSU (KODLAMA ÖNCESİ KAPISI)
**Furkan**, V4 Strateji & Mimari Anayasası tamamlandı. Kodlamaya geçmeden önce kararını bekliyorum:
1. Yukarıdaki **Model C (`Observer €0` Okuma → `Social Verified €14/ay` → `Pro €49/ay` → `Elite €199/ay` + Creator Circles `%12.5`)** ve **Kimlik (`Email + Google + Apple iPhone + Telefon SMS OTP`) + EXIF-güvenli Fotoğraf/Chart + DM/`@nur` Mail** mimarisini onaylıyor musun?
2. Onaylarsan ilk iş olarak **Faz S1 (`Auth + Profiles Güvenlik Kilidi + Audit Hardening`)** ile mi başlayalım, yoksa önce doğrudan **Faz S2/S3 (Görünür Sosyal Akış + Fotoğraf + DM Arayüzü)** üzerinden mi ilerleyelim?
