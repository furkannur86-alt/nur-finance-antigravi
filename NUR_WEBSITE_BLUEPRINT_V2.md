# NUR_WEBSITE_BLUEPRINT_V2.md
**Tam Entegre Web Mimarisi — Nihai Mutabakat Sürümü (Claude V1 + Antigravity V2 + Fazlı Gerçekçilik Denetimi)**

> **Tarih:** 2026-11-11
> **Durum:** Nihai Strateji & Mühendislik Blueprint'i (**Uygulama kodu henüz değiştirilmedi**)
> **Temel İlke:** *"Önce çalışan temel (Temiz Vitrin + Gerçek Veri + Birleşik Terminal + Medya/Raporlar); donanım, hukuk ve kullanıcı tabanı hazır olduğunda V4 Kimlikli Sosyal Medya."*

---

## 0. Nihai Mutabakat: İki Heyetin Çapraz Doğrulaması

Bu doküman, `NUR_WEBSITE_BLUEPRINT_V1.md` (Claude) ile `V2` taslağının (Antigravity) karşılıklı denetimi sonucu ortaya çıkan **tek ortak web yol haritasıdır**:

### A. Antigravity'nin Yakaladığı ve Hemen Düzeltilecek 8 Gerçek Kod/Hukuk Hatası
1. **`layout.tsx` Mobil/Web Scroll Bug'ı (HEMEN):** `src/app/layout.tsx:50` üzerindeki `<body className="h-screen overflow-hidden">` pazarlama sayfalarında dikey kaydırmayı kilitliyor → Kök layout `min-h-dvh overflow-x-hidden overflow-y-auto` olur; `h-screen overflow-hidden` yalnızca `/terminal/layout.tsx` içine taşınır.
2. **Var Olmayan API Uçları (DÜZELTİLDİ):** `/api/market-snapshot`, `/api/latest-videos`, `/api/media/latest` kodda yoktur. Yalnızca gerçek SSR yardımcıları (`live-snapshot/page.tsx`), `KeylessPulseStrip` (`/api/market/keyless`), `/api/global-markets`, `omnichannelCatalog.ts` ve `/api/media/pipeline` kullanılır.
3. **`/impressum` Yasadışı İçerik (HEMEN):** `src/app/impressum/page.tsx` *"Decentralized Quantitative Computing Protocol"* ve *"USDT/USDC ONLY — No centralized fiat"* diyor (**§5 DDG ihlali** ve Stripe checkout ile çelişkili) → Kaldırılır.
4. **Canonical Domain Bölünmesi (HEMEN):** `nurfinans.com` vs `nurfinance.com` karışıklığı DNS/Edge `308` + tek `NEXT_PUBLIC_SITE_URL` ile tek canonical domaine kilitlenir.
5. **`robots.ts` Eksikleri (HEMEN):** `src/app/robots.ts` şu an sadece `Disallow: ["/api/"]` içeriyor → `/admin/`, `/auth/callback` (ve ileride `/messages/`) engellenir.
6. **Terminal Progressive Access (SPRİNT 1):** `/terminal` sert giriş duvarı yerine **Observer Ücretsiz Önizleme** ile açılır; kaydetme / AI Copilot / alarm aksiyonunda kayıt istenir.
7. **`/reports/[market]/[date]` SEO Koruması (SPRİNT 1):** Çalışan kalıcı günlük rapor arşivi korunur, bozulmaz.
8. **`legalEntity.ts` Tek Kaynak + Dil Sayısı Tutarlılığı (SPRİNT 1):** Tüm yasal sayfalar (`/impressum`, `/agb`, `/datenschutz`, `/widerruf`) tek config'den beslenir; footer `getRegionalComplianceNotice(locale)` kullanır ve dil sayıları koda sabitlenir (**7 Terminal UI / 8 Medya Masası / 9 Compliance Lokali**).

### B. Claude'un Haklı Çıktığı 5 Kapsam & Gerçekçilik Düzeltmesi (Kabul Edildi)
1. **V4 Sosyal Ağ (`/social`, `/@[handle]`, `/messages`, `SuperDM`) Sprint 6–8'e Ertelendi:**
   - Kod doğrulaması: `src/app/api/social/route.ts` yalnızca Twitter/LinkedIn/Instagram için dışa paylaşım metni üreten statik bir formatterdır; kullanıcı akışı/DM/moderasyon veritabanı henüz yoktur.
   - `0` kullanıcıyla `/social` açmak **"boş oda"** yaratır ve **EU DSA Madde 16** moderasyon yükü doğurur. Önce terminal + medya + raporlar ile **1.000+ aktif kullanıcı** tabanı oluşturulur; ara basamak olarak yalnızca **Salt-Okunur WORM Analist Akışı** düşünülebilir (sıfır kullanıcı moderasyonu).
2. **`€14/ay Social Verified` Katmanı Askıya Alındı (Kullanıcı Kararına Bırakıldı):**
   - `src/app/api/billing/checkout/route.ts` içindeki doğrulanmış katalog **`Free (€0) → Pro (€49) → Professional (€199) → Institutional (€499) → Sovereign (Davetli)`** şeklindedir. Sosyal ağ açılmadan araya `€14` sıkıştırılmaz.
3. **`/enterprise` Fiyat Etiketsiz & Sade Başlar (Sprint 3):**
   - `/cyber-defense` tarayıcısı ve 3D küre gerçek yetenek olarak sunulur; ancak SLA/kurumsal ekip kurulmadan `"$25K+/yr"` veya `"$3.5K–$25K/mo"` afişleri asılmaz, temiz bir **"Kurumsal Demo & İletişim"** hunisi kurulur.
4. **Auth Gerçeği — Önce Supabase Email (+ Google), Sonra Apple & SMS:**
   - Kod incelemesi gösterdi ki `src/app/auth/login/page.tsx` halen `setTimeout` simülasyonu yaparken, **`src/components/auth/AccountAuthModal.tsx`** içinde Supabase Email Auth (`useSupabaseAuth`, `signIn`, `signUp`) zaten kodlanmıştır (`.env.local` bekler).
   - Dolayısıyla Sprint 1–2'de `/auth/login` ve `/auth/register` hemen bu gerçek Supabase Email akışına bağlanır; Google OAuth Sprint 4'te; Apple Developer (`$99/yıl`) ve Twilio SMS OTP ise bütçe/mobil aşamasında eklenir.
5. **Dinamik `opengraph-image.tsx` (Sprint 5) & Gerçekçi Takvim:**
   - Sosyal medya, multi-auth ve dinamik OG kartları 7 güne sıkıştırılmaz; aşamalı sprint planına yayılır.

---

## 1. Doğrulanmış Mevcut Kod Envanteri & Acil Temizlik

### 1.1 Mevcut 19 Klasör (`src/app/`)
- **Pazarlama & Yasal:** `/`, `/impressum`, `/datenschutz`, `/agb`, `/widerruf`
- **Ücretsiz Araçlar & İçerik:** `/reports`, `/reports/[market]/[date]`, `/tools`, `/cyber-defense`, `/live-snapshot`, `/media`, `/tv`, `/status`, `/download`
- **Kimlik & Uygulama:** `/auth/login`, `/auth/register`, `/terminal/free`, `/terminal/pro`, `/admin/media-pipeline`

### 1.2 Temizlenecek Enkaz Listesi (Koddan Doğrulandı)
- `src/app/layout.tsx`: `"AntiGravi IDE — Nur Finance"` başlığı ve `"crypto settlement"`, `"smart mining"` anahtar kelimeleri kaldırılır; `body` üzerindeki `h-screen overflow-hidden` kaldırılır.
- `src/app/page.tsx`: Sabit fiyatlar (`$91,480.00`, `$2,785.40`, `$78.45`, `$33.85`), `"depin"` sekmesi, `NUR-VIP-2026` davet kodu, `"Canlı Emir & İşlem İletimi (OMS/EMS)"`, `v3.0.0 DMA` indirme kartları ve `"Holding & Sovereign Trust"` footer'ı silinir.
- `src/app/impressum/page.tsx`: Kripto-only / merkeziyetsiz protokol iddiaları silinip gerçek **§5 DDG** tüzel kişilik + Stripe fiat beyanı yazılır.
- `src/app/download/page.tsx`: Çalışmayan masaüstü DMA indirme sayfası `/terminal`'e yönlendirilir.
- `src/app/auth/login/page.tsx`: `setTimeout` simülasyonu kaldırılıp gerçek Supabase Auth (`src/lib/auth/supabase-auth.ts`) bağlanır.

---

## 2. Fazlı Site Haritası (V1 Sadeleşmesi + V2 Düzeltmeleri + V4 Gelecek Katmanı)

```text
FAZ 1: TEMİZ ÇEKİRDEK WEB (Sprint 0–2 — Bugün İnşa & Servis Edilebilir)
│
├── KATMAN 1: HERKESE AÇIK VİTRİN & LEAD MAGNET
│   ├── /                         → Ana Sayfa (SSR Canlı Bant + Gerçek Modül Özeti + /media & /reports vitrini)
│   ├── /media                    → Küre-Newsroom Video Galerisi & Story Arc Takibi (8 Bölge Masası)
│   ├── /reports                  → Günlük PDF Rapor Merkezi
│   │   └── /reports/[market]/[date] → Kalıcı SEO Rapor Arşivi (TR, US, DE, CN, IN, JP, MENA, LATAM)
│   ├── /tools                    → Ücretsiz Araçlar (Vergi & Emeklilik motorları)
│   ├── /cyber-defense            → Phishing / Alan Adı Risk Tarayıcısı
│   ├── /earth                    → Hafifletilmiş Halka Açık 3D Küre Önizleme (Terminal'e geçiş köprüsü)
│   ├── /pricing                  → Şeffaf Paketler (€0 Free · €49 Pro · €199 Professional · €499 Institutional)
│   ├── /about                    → Gerçek Tüzel Kişilik, Veri Kaynakları & Metodoloji
│   └── /status                   → Gerçek Zamanlı Sistem & Veri Kaynağı Sağlığı
│
├── KATMAN 2: ÇEKİRDEK ÜRÜN — TEK BİRLEŞİK TERMİNAL
│   └── /terminal                 → Tek Birleşik Terminal (`Observer` önizleme → kritik aksiyonda ücretsiz kayıt)
│       ├── /terminal/free        ──[next.config.ts 308 → /terminal?tier=free]
│       └── /terminal/pro         ──[next.config.ts 308 → /terminal?tier=pro]
│
├── KATMAN 3: KİMLİK, YÖNLENDİRME & YASAL KALKAN
│   ├── /auth/login & /auth/register → Gerçek Supabase Email Auth (AccountAuthModal altyapısı ile uyumlu)
│   ├── /tv                       ──[308 → /media]
│   ├── /live-snapshot            ──[308 → /]
│   ├── /download                 ──[307 → /terminal]
│   ├── /impressum · /datenschutz · /agb · /widerruf (`legalEntity.ts` + §5 DDG + §312k BGB)
│   └── /admin/media-pipeline     → İçerik Pipeline Paneli (`robots.ts` ile crawl engelli)
│
════════════════════════════════════════════════════════════════════════════════
FAZ 2: BÜYÜME & MOBİL KÖPRÜSÜ (Sprint 3–5)
├── Sprint 2–3: PWA (`manifest.json` + `sw.js`), `/enterprise` (sade kurumsal iletişim/demo formu)
├── Sprint 4:   `/auth/callback` (PKCE) + Google OAuth (bütçe/onay varsa Apple $99 & SMS OTP)
└── Sprint 5:   Rapor & Analiz kartları için dinamik `opengraph-image.tsx`
│
════════════════════════════════════════════════════════════════════════════════
FAZ 3: V4 KİMLİKLİ ÜCRETLİ SOSYAL MEDYA (Sprint 6–8 — Eşik: 1.000+ Aktif Kullanıcı)
├── Ön Basamak: Salt-Okunur WORM Analist Akışı (moderasyon maliyeti yok, boş oda yok)
├── Tam Sosyal: `/social`, `/@[handle]`, `/@[handle]/post/[id]`, `/messages` (DM + `@nur` mail)
├── Ekonomik:   `SuperDM`, `Creator Clubs` (%12.5 Connect) & (Furkan onaylarsa) `€14 Social Verified`
└── Uyum:       EXIF GPS temizleme + EU DSA Madde 16 moderasyon & raporlama paneli
```

---

## 3. Ana Sayfa (`/`) & Kritik UX Kararları

### 3.1 Üst Navigasyon (Sade, Masaüstü + Mobil Uyumlu)
- Sol: `NUR FINANCE`
- Orta Linkler (Faz 1): `Terminal` (`/terminal`) · `Medya` (`/media`) · `Raporlar` (`/reports`) · `Küre` (`/earth`) · `Araçlar` (`/tools`) · `Fiyatlar` (`/pricing`)
- Sağ: `Dil Seçici (7 Terminal UI Dili)` · `Giriş Yap` (`/auth/login`) · **`Ücretsiz Dene`** (`/terminal`)
- *Footer & Alt Köprü:* `/cyber-defense`, `/about`, `/status`, yasal sayfalar (`/impressum`, `/datenschutz`, `/agb`, `/widerruf`) ve Sprint 3 sonrası `/enterprise`.

### 3.2 Ana Sayfa Bölümleri (Sıfır Sahte Sayı)
1. **Canlı Piyasa Şeridi:** SSR üzerinden `live-snapshot` yardımcıları (`fetchFREDData`, `fetchQuote`, Binance public basket) + istemci tarafı `KeylessPulseStrip` (`/api/market/keyless`). Kaynak gecikirse sabit fiyat değil `"Yenileniyor"` durumu gösterilir.
2. **Hero & Etkileşimli Önizleme:** *"Küresel Piyasalar, Jeopolitik 3D Küre ve Günlük Çok-Bölgesel İstihbarat."* — Birincil CTA: `Terminali Aç` (`/terminal`), İkincil CTA: `Günlük Raporlar` (`/reports`). Mobilde WebGL küre yalnızca kullanıcı dokununca yüklenir (LCP koruması).
3. **Günlük Brifingler & Araçlar:** `/media` (8 bölgesel medya masası), `/reports` (PDF lead-magnet), `/tools` (vergi/emeklilik) ve `/cyber-defense` (phishing/domain tarayıcı) kartları.
4. **Dinamik Yasal Footer:** Sabit tek dilli Almanca yerine `src/lib/compliance/disclaimers.ts` içindeki `getRegionalComplianceNotice(locale)` ile ziyaretçinin diline uygun yatırım uyarısı + `legalEntity.ts` bağlantıları basılır.

---

## 4. Gerçekçi Uygulama Sırası (Web Sprintleri — Terminal Sonrası Başlar)

| Sprint | Kapsam | Ön Koşul / Doğrulama |
|---|---|---|
| **Web Sprint 0 (Acil Temizlik & Hukuk)** | `layout.tsx` scroll bug + metadata temizliği; `page.tsx` statik fiyat/`depin`/`OMS`/`VIP-2026`/sahte `download` temizliği; `impressum` §5 DDG düzeltmesi; `robots.ts` `/admin/` engeli; tek canonical domain kilidi. | `tsc`, `vitest`, iPhone/Safari dikey scroll testi |
| **Web Sprint 1 (Çekirdek Vitrin & Birleşik Terminal Yönlendirme)** | `next.config.ts` `308/307` yönlendirmeleri (`/terminal/free` & `/pro` → `/terminal`, `/tv` → `/media`, `/live-snapshot` → `/`, `/download` → `/terminal`); `/terminal` Observer progressive modu; `/reports/[market]/[date]` SEO koruması; `/pricing` (`€0/€49/€199/€499`), `/about`, `/earth`; `legalEntity.ts`; `/auth/login` Supabase bağlantısı. | Tüm rotalarda HTTP `200/308`, gerçek SSR veri doğrulaması |
| **Web Sprint 2–3 (PWA & B2B Köprüsü)** | `manifest.json` + hafif `sw.js`; `/enterprise` sade kurumsal demo/iletişim formu (fiyat etiketsiz). | Lighthouse PWA & Core Web Vitals |
| **Web Sprint 4–5 (OAuth & Paylaşım Kartları)** | `/auth/callback` + Google OAuth (opsiyonel Apple/SMS OTP bütçe açılınca); rapor/analizler için `opengraph-image.tsx`. | OAuth uçtan uca oturum testi |
| **Web Sprint 6–8 (1.000+ Kullanıcı Sonrası — V4 Sosyal)** | Salt-okunur Analist Akışı → `/social`, `/@[handle]`, `/messages`, EXIF temizleme, DSA Madde 16 moderasyon, opsiyonel `€14` & `SuperDM`. | 1.000+ aktif kullanıcı + Supabase Auth/Storage + moderasyon altyapısı |

---

> **Sıradaki Konu:** Web mimarisi üzerinde hemfikirsek, tüm bu trafiğin akacağı çekirdek ürün olan **Terminal Mimarisi & UX Konsolidasyonu** konusuna geçebiliriz.
