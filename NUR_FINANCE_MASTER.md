<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# NUR FINANCE (`nurfinans.com`) — MASTER BIBLE v6.0

**Sivil Dünyanın İlk Finans İstihbarat Terminali (FIT) & Bloomberg-Killer Walled Garden Ekosistemi**

> **Revizyon:** 11 Kasım 2026 — 6 bağımsız AI ajan denetimi + kod tabanı gerçeklik kontrolü sonrası tamamen yeniden yazım
> **Durum:** Tek ve Resmi Başyapıt (Single Source of Truth)
> **Domain:** `nurfinans.com` | **Kurumsal E-Posta:** `@nurfinance.com`
> **Teknoloji:** Next.js 16.3.3 (App Router, Turbopack) • React 19 • TypeScript Strict • Tailwind CSS 4 • Zustand 5 • Supabase PostgreSQL (RLS) + TimescaleDB • MapLibre GL JS v6 (3D Globe) • Three.js • lightweight-charts v4.2.2 • msedge-tts (13 dil, 26 ses) • OpenRouter :free LLM • Stripe
> **Yasal İlke:** *NUR Finance araştırma, görselleştirme ve yazılım araçları sunar (`Hilfsmittel`); yatırım danışmanlığı, portföy yönetimi veya emir aracılığı yapmaz.*

---

## İÇİNDEKİLER

0. [Yönetici Özeti & Stratejik Konumlandırma](#bölüm-0)
1. [Yasal Çerçeve & İhlal Edilmez Kurallar](#bölüm-1)
2. [Fiyatlandırma & Gelir Modeli](#bölüm-2)
3. [Terminal Mimarisi — Walled Garden](#bölüm-3)
4. [Web Sitesi Mimarisi](#bölüm-4)
5. [Medya Stratejisi — Globe-Newsroom](#bölüm-5)
6. [Veri Mimarisi & Kaynak Gerçekliği](#bölüm-6)
7. [Kantitatif Finans Motoru](#bölüm-7)
8. [AI Copilot & Ajan Sistemi](#bölüm-8)
9. [Donanım, Altyapı & DevOps](#bölüm-9)
10. [Güvenlik, Regülasyon & IP](#bölüm-10)
11. [Birleşik Sprint Yol Haritası](#bölüm-11)
12. [Modüler Şartname Endeksi](#bölüm-12)

---

<a id="bölüm-0"></a>
## BÖLÜM 0 — YÖNETİCİ ÖZETİ & STRATEJİK KONUMLANDIRMA

### 0.1 NUR Finance Nedir?

**Sivil dünyanın ilk Finans İstihbarat Terminali (FIT):** Bloomberg Terminal'in 40 yılda inşa ettiği iş akışı tutsaklığını, sıfır maliyetle başlayan bir walled garden ekosistemine dönüştüren, §32 KWG non-custodial yazılım aracı.

NUR Finance kendini "ucuz Bloomberg" olarak konumlandırmaz. Bloomberg'in $31,980/yıl terminalini fiyat kırarak yenmek imkansızdır — onların silahı IB Chat ağ etkisi (günde ~30M mesaj) ve 2 yıllık kontrat kilididir.

**NUR'un stratejisi farklı:** Bloomberg'de olmayan 3 şeyle farklılaşmak:
1. **3D Jeopolitik Küre + Haber + Chart Üçlü Senkronizasyonu** — tek tıkla küre döner, ilgili varlıklar chart'a yansır, haber açılır
2. **$0 AI Copilot** — OpenRouter :free modeller + historicalCorrelation bazlı araştırma
3. **€0 Giriş** — Bloomberg $31,980/yıl, NUR Observer tier €0

### 0.2 NUR Finance Ne DEĞİLDİR?

| NUR Finance | NUR Finance DEĞİLDİR |
|-------------|----------------------|
| Araştırma aracı (Hilfsmittel) | Yatırım danışmanı |
| Yazılım satıcısı | Portföy yöneticisi |
| Veri görselleştirme platformu | Broker / aracı kurum |
| Non-custodial araç | Fon yönetim şirketi |

### 0.3 Rakip Analizi

| Kriter | Bloomberg | LSEG / Reuters | TradingView | **NUR Finance** |
|--------|-----------|----------------|-------------|-----------------|
| Yıllık maliyet | $31,980 | $3,600–$22,000 | $0–$720 | **€0–€5,988** |
| Kontrat | 2 yıl kilit | 1 yıl | Aylık | **Aylık, esnek** |
| Jeopolitik küre | Yok | Sınırlı harita | Yok | **3D Globe + flyTo** |
| AI Copilot | Kapalı/pahalı | Sınırlı | Yok | **LLM bazlı, $0** |
| Chat ağ etkisi | IB (dominant) | Zayıf | Ideas/Minds | Faz 3 |
| Emir girişi | EMSX | Kısıtlı | Broker entegre | **YOK (§32 KWG)** |
| Video haber | Bloomberg TV (ayrı) | Reuters TV (ayrı) | Yok | **Gömülü Globe-Newsroom** |

---

<a id="bölüm-1"></a>
## BÖLÜM 1 — YASAL ÇERÇEVE & İHLAL EDİLMEZ KURALLAR

### 1.1 §32 KWG Non-Custodial "Hilfsmittel" Kalkanı

NUR Finance, **Alman Bankacılık Kanunu §32 KWG, WpIG ve MiFID II Madde 4(1)(39)** kapsamında lisans gerektirmeyen bir yazılım aracıdır. Kullanıcının kendi broker hesabına bağlanan non-custodial istemci tarafı köprüsü olarak faaliyet gösterir.

### 1.2 İhlal Edilmez Kurallar

Bu kurallar hiçbir koşulda, hiçbir kişi tarafından, hiçbir sebeple değiştirilemez:

| # | Kural | Gerekçe |
|---|-------|---------|
| 1 | **Müşteri parası yönetimi özelliği İNŞA EDİLMEZ** | §32 KWG: lisanssız portföy yönetimi = cezai |
| 2 | **Yatırım tavsiyesi verilmez** | MiFID II Art. 24 / SPK Md. 106-107 |
| 3 | **`expectedDirection` kullanılmaz** — her yerde `historicalCorrelation` | Yön tahmini = yatırım tavsiyesi riski |
| 4 | **VIX ≥ 30 → BEAST MODE** — bu kural ihlal edilmez | Yüksek volatilite rejim uyarısı |
| 5 | **\|aylık getiri\| > %50 → DIŞLA** (kırpma değil) | Sahte performans riski |
| 6 | **Sahte performans rakamı eklenmez** | Piyasa manipülasyonu riski |
| 7 | **Alpha ifşa edilmez** — ISM sektör pairs, sinyal formülü, rotasyon detayları müşteriye/siteye açıklanmaz | IP OPSEC |
| 8 | **API anahtarları repoya commit edilmez** — `.env*` gitignore'da | Güvenlik |
| 9 | **`nfs_operator_konsol.html` siteye konmaz** | Admin aracı |
| 10 | **Disclaimer her zaman görünür** | Yasal zorunluluk |

**Zorunlu Disclaimer (her panelde):**
> *"Nur Finance stellt Research und Werkzeuge bereit — keine Anlageberatung und keine Vermögensverwaltung."*

### 1.3 Terminoloji Güvenlik Matrisi

| Eski / Riskli Terim | Yeni / Güvenli Terim | Gerekçe |
|----------------------|----------------------|---------|
| DMA Gateway | **Broker Connection Bridge** | DMA lisanslı kuruluşlara aittir |
| Order Routing | **Order Preparation & Relay** | Yönlendiren değil, ileten |
| OMS / EMS | **Order Preparation System (OPS)** | Yürütme masası algısını engeller |
| Smart Order Router | **Execution Parameter Advisor** | Rehber, yönlendirici değil |
| expectedDirection | **historicalCorrelation** | Yön tahmini = tavsiye riski |
| Vergi takibi | **Kişisel İşlem & PnL Özeti (CSV)** | §2 StBerG vergi danışmanlığı riski |

### 1.4 Broker Bağlantı İlkeleri (5 Zorunlu)

1. **İstemci Tarafında Şifreleme:** Broker API anahtarları kullanıcı tarayıcısında AES-256-GCM ile şifrelenir; NUR sunucularına düz metin anahtar ulaşmaz.
2. **İki Kademeli Onay:** (1) Emir hazırlanır + risk guard kontrolü → (2) Kullanıcı açıkça inceler ve onaylar. Otonom takdir yok.
3. **PFOF Yasağı Uyumlu:** 1 Temmuz 2026 AB yasağına uygun — emir akışı ödemesi alınmaz.
4. **Sıfır Fon Teması:** Para transferi NUR üzerinden geçmez.
5. **Dinamik Pre-Trade Risk Guard:** Tekil emir ≤ %5 NAV, likidite ≤ %2 × 20-gün ADV, VIX > 30 → limitler %50 daraltılır, fat-finger ≥ %3 sapma → ek onay.

### 1.5 Gamification Sınırları

| Taktik | İzin | Sebep |
|--------|------|-------|
| Paper trading (bireysel) | ✅ | Gerçek para yok |
| Anonim Sharpe sıralaması (Faz 3, 1000+ kullanıcı) | ✅ | Risk-adjusted metrik |
| "En çok kazanan" sıralaması | ❌ | Riskli davranış teşviki |
| Confetti / kutlama animasyonu | ❌ | Dürtüsel trading teşviki (§32 KWG) |
| Copy trading | ❌ | Vermögensverwaltung = lisanssız portföy yönetimi |
| FOMO push bildirimi | ❌ | Anlageberatung riski |

---

<a id="bölüm-2"></a>
## BÖLÜM 2 — FİYATLANDIRMA & GELİR MODELİ

### 2.1 5 Katmanlı Fiyatlandırma (Kod ile Uyumlu Sabit Fiyatlar)

| Katman | Fiyat | Hedef Kitle | Terminal Kapsamı |
|--------|-------|-------------|------------------|
| **Observer** | **€0** | Bireysel yatırımcılar, öğrenciler | 8 çekirdek panel (charts, global-markets, geopolitics, news-feed, cyber-radar, nuclear-radar, ai-debate, quant-copilot), 15dk gecikmeli veri |
| **Pro** | **€49/ay** | Yarı-profesyonel traderlar | + Tüm chart zaman dilimleri + VWAP/BB + split ekran, screener, fundamentals, options, economic-data, macro-risk, oms-ems (BYOAPI Sandbox) |
| **Professional** | **€199/ay** | Bağımsız analistler, küçük quant fonlar | + backtest (DSR/CPCV), editor, ai-tools (HRP), forensic-quant, gen-ui, sovereign-v6 |
| **Institutional** | **€499/ay** | Orta ölçekli hedge fonlar, kurumsal masalar | + swarm, data-ingest, graphify, briefing, sovereign-desk, dashboard, portfolio, research, alerts + çoklu monitör |
| **Sovereign** | **€100,000/yıl** | Egemen varlık fonları, merkez bankaları | Air-gapped on-premise kurulum + özel kaynaklar + HMAC davet doğrulaması |

### 2.2 Birim İktisat & Başabaş

**Aylık Sabit Altyapı Maliyeti:**

| Kalem | Maliyet |
|-------|---------|
| Vercel Pro | ~€18/ay ($20) |
| Supabase Pro | ~€23/ay ($25) |
| Upstash Redis | ~€9/ay ($10) |
| Veri hatları (EODHD + mevcut keyler) | ~€92/ay (~$100) |
| DNS & güvenlik | ~€4/ay (~$5) |
| **Toplam** | **~€146–160/ay** |

**Başabaş:** 4 Pro kullanıcı × €49 = €196/ay → **nakit pozitif (+€36–50/ay)**. Gerçekçi ve doğrulanmış.

### 2.3 Gelir Senaryoları (Sabit Fiyatlarla Düzeltilmiş)

| Zaman | Kullanıcı Profili | MRR | ARR |
|-------|-------------------|-----|-----|
| Ay 6 | 100 Pro + 10 Professional | ~€6,800 | ~€82K |
| Ay 12 | 500 Pro + 50 Professional + 2 Institutional | ~€35,400 | ~€425K |
| Ay 18 | 2,000 Pro + 200 Professional + 15 Institutional + 1 Sovereign | ~€154,800 | ~€1.86M |

*Not: Eski MASTER'daki €280K MRR / €3.36M ARR hedefi aralıklı fiyatlarla hesaplanmıştı ve abartılıydı. Yukarıdaki sabit fiyat hesabı doğrudur.*

### 2.4 NUR Compute Credits (NCC) — İndirim Mekanizması

NCC, MiCA lisans yükümlülüğünden kaçınmak için tasarlanmış merkezi veritabanı tabanlı indirim kredisidir:
- **Veritabanı:** Supabase PostgreSQL (Blockchain DEĞİL)
- **Kazanım:** PoUW hesaplama katkısı → hizmet indirimi puanı
- **Kullanım:** Yalnızca NUR abonelik bedeli düşümü
- **Devredilebilirlik:** Kullanıcılar arası transfer YOKTUR
- **Hukuki Statü:** PSD2 Madde 3(k) "Sınırlı Ağ İstisnası" → E-Money DEĞİL, MiCA KAPSAMI DIŞI
- **İmplementasyon:** `ncc-engine.ts` + `ncc-engine.test.ts` + `/api/depin/ncc` (mevcut ve çalışan)

**Ödeme Kanalları:** Stripe (birincil) + LemonSqueezy (alternatif)

---

<a id="bölüm-3"></a>
## BÖLÜM 3 — TERMİNAL MİMARİSİ: WALLED GARDEN

*Detaylı spec: [`NUR_TERMINAL_BLUEPRINT_V2.md`](./NUR_TERMINAL_BLUEPRINT_V2.md)*

### 3.1 Vizyon: "Bizsiz Trade Etmeye Cesaret Edemesinler"

Bloomberg'in formülü: kullanıcıyı çıkmak zorunda bırakma. NUR bunu §32 KWG sınırları içinde adapte eder — emir girişi hariç (YASAK), Bloomberg'in sunduğu her fonksiyonu tek pencerede sunar. Ve Bloomberg'in sunamadığı 5 şeyi ekler: 3D küre, AI copilot, video haber, paper trading, ücretsiz başlangıç.

### 3.2 Birleşik `/terminal` & 6 Kanonik Workspace

```
/terminal/free  ──[308]──> /terminal?tier=observer
/terminal/pro   ──[308]──> /terminal?tier=pro
/terminal       ── Tek Birleşik Terminal (page.tsx + layout.tsx)
```

**32 Panel → 6 Workspace:**

| # | Workspace | Kısayol | Paneller |
|---|-----------|---------|----------|
| 1 | **MARKETS & CHARTS** | `Alt+1` | charts, global-markets, fundamentals, screener, options, economic-data |
| 2 | **GEO & MACRO** | `Alt+2` | geopolitics, macro-risk, news-feed, briefing, sovereign-desk, news, *(T3: news-stream)* |
| 3 | **CYBER & HAZARD** | `Alt+3` | cyber-radar, nuclear-radar, forensic-quant |
| 4 | **QUANT & CODE** | `Alt+4` | backtest, editor, ai-tools, sovereign-v6, swarm, graphify |
| 5 | **PORTFOLIO & RISK** | `Alt+5` | portfolio, oms-ems (BYOAPI), dashboard, alerts, research, data-ingest |
| 6 | **AI COUNCIL** | `Alt+6` | quant-copilot, ai-debate, gen-ui, terminal, pricing |

Mevcut `TopBar.tsx` F1–F12 ve `Cmd/Ctrl+K` kısayolları korunur; üzerine yalnızca `Alt+1..6` eklenir.

### 3.3 Walled Garden — 7 Psikolojik Tutundurma Kancası

1. **VIX Rejim Monitörü** — VIX ≥ 30 → TopBar kırmızı "BEAST MODE: YÜKSEK VOLATİLİTE REJİMİ" + sesli uyarı
2. **Jeopolitik Tarihsel Etki Kartı** — `historicalCorrelation` ile etkilenen varlık kümesi ve geçmiş istatistik
3. **07:00 CET Sesli Sabah Brifingi** — watchlist + gece makroları + RSS özeti, `msedge-tts` ile sesli
4. **Bağlam-Farkında AI Copilot** — aktif sembol fiyat/RSI/EMA + ≤300 token bağlamla tarihsel senaryo araştırması
5. **Sektör Isı Haritası** — renk kodlu momentum özeti (alpha detayları gizli)
6. **Kişisel Risk Sandbox & İşlem Günlüğü** — CSV PnL, gerçek para yok (çoklu lig → Faz 3)
7. **Always-Open:** canlı `document.title` fiyat bandı, 16×16 Canvas favicon ok, `msedge-tts` ses bildirimi, PWA Web Push (T3)

### 3.4 Globe ↔ Chart ↔ Newsroom Üçlü Senkronizasyonu (#1 Rekabet Silahı)

```
Story Arc tıklama ("Tayvan Boğazı Krizi — ACTIVE")
  ├── 1. MapLibre 3D Küre → flyTo(lat, lng) + taktik katman odaklama
  ├── 2. GeoFinancialSignal → historicalCorrelation ticker listesi → NurChart
  └── 3. NewsStreamPanel → Globe-Newsroom videosu + canlı RSS haber kartı
```

Bloomberg'de bu üçlü senkronizasyon mevcut değil — onların haberi ve chart'ı farklı ekranlarda, küreleri yok.

### 3.5 Doğrulanmış Kritik Buglar (Sprint T0–T1 Öncelikli)

| Bug | Durum | Etki |
|-----|-------|------|
| `yahoo-finance.ts:29,60` çift `/finance/` URL | **Doğrulanmış** | Tüm Yahoo verisi sessizce `Math.sin`'e düşüyor |
| `NurEarth3DGlobe.tsx` VRAM sızıntısı | **Doğrulanmış** | Her mouse tıklaması sahneyi yeniden kuruyor, memory leak |
| `NurChart.tsx` 5sn API fırtınası | **Doğrulanmış** | Auto-Director + JSON.stringify(markers) → her 5sn'de fetch |
| `/terminal` root 404 | **Doğrulanmış** | `page.tsx` ve `layout.tsx` mevcut değil |
| `FloatingWindowManager` mount edilmemiş | **Doğrulanmış** | TopBar butonları state değiştiriyor ama pencere açılmıyor |
| 47 dosyada mining/DePIN/$NUR kalıntısı | **Doğrulanmış** | StGB §303a ve MiCA ihlal riski |

### 3.6 Aşamalı Erişim (Progressive Access)

Sert login duvarı yok. Observer kullanıcı 8 çekirdek panelde serbest gezinir:
- Kilitli gösterge → kapatılabilir **Soft Nudge şeridi**
- Kilitli panel → bulanık önizleme + **TierGateOverlay** (Stripe CTA)
- 4\. AI sorusu / alarm kaydetme / sandbox emir → **AccountAuthModal**

---

<a id="bölüm-4"></a>
## BÖLÜM 4 — WEB SİTESİ MİMARİSİ

*Detaylı spec: [`NUR_WEBSITE_BLUEPRINT_V1.md`](./NUR_WEBSITE_BLUEPRINT_V1.md) + [`NUR_WEBSITE_BLUEPRINT_V2.md`](./NUR_WEBSITE_BLUEPRINT_V2.md)*

### 4.1 14-Rota Site Haritası

| Katman | Rotalar | Amaç |
|--------|---------|------|
| **Vitrin** | `/` (landing), `/download`, `/status` | Müşteri çekme |
| **Terminal** | `/terminal` (birleşik), `/live-snapshot` | Ürün |
| **Medya** | `/media` (galeri), `/tv` (kanal), `/reports` (PDF lead magnet), `/reports/[market]/[date]` | İçerik + lead |
| **Araçlar** | `/tools` (vergi calc + emeklilik planlayıcı), `/cyber-defense` | Ücretsiz değer |
| **Hukuk** | `/impressum`, `/datenschutz`, `/agb`, `/widerruf` | BaFin/GDPR zorunlu |
| **Admin** | `/admin/media-pipeline` (gizli) | İç operasyon |

### 4.2 Bilinen Web Sorunları (Sprint 0)

1. `layout.tsx` `h-screen overflow-hidden` → pazarlama sayfalarında scroll bug
2. `impressum/page.tsx` "Decentralized Quantitative Computing Protocol" + "USDT/USDC ONLY" → §5 DDG ihlali
3. `nurfinans.com` vs `nurfinance.com` domain tutarsızlığı
4. `/admin/` crawlable → `robots.ts` gap
5. Statik fiyatlar (BTC $91,480, THYAO 282.50₺) → güncellenmeyen hardcoded değerler
6. `src/app/page.tsx` DePIN tab'ında $NUR referansları
7. `layout.tsx` title "AntiGravi IDE — Nur Finance" → düzeltilmeli
8. `layout.tsx` keywords'te "crypto settlement", "smart mining" → silinmeli

### 4.3 Dönüşüm Hunisi

```
Platform (Google/TikTok) → Media (/media, /tv) → Reports (/reports PDF) 
  → Email yakalama → Terminal (/terminal Observer) → Pro (€49/ay Stripe)
```

---

<a id="bölüm-5"></a>
## BÖLÜM 5 — MEDYA STRATEJİSİ: GLOBE-NEWSROOM

*Detaylı spec: [`NUR_MEDIA_TOTAL_DOMINANCE_V3.md`](./NUR_MEDIA_TOTAL_DOMINANCE_V3.md)*

### 5.1 Üç Sütunlu Medya Mimarisi

**Sütun 1 — Globe-as-Newsroom:**
Küre üzerindeki her jeopolitik olay bir haber hikayesidir. Signal → Video pipeline: `GeoFinancialSignal` tetiklenir → quark19'da Pillow + msedge-tts + FFmpeg ile 8-sahne video üretilir → 35+ platforma dağıtılır → terminalde gömülü oynatılır.

**Sütun 2 — Zuckerberg Walled Garden:**
Kullanıcı NUR ekosisteminden çıkmadan haber okur, analiz yapar, video izler. Terminal içi NewsStreamPanel + Story Arc takibi + üçlü senkronizasyon.

**Sütun 3 — 35+ Platform Dağıtımı:**
8 bölge × 4+ platform: YouTube, TikTok, LinkedIn, X, Instagram, Bilibili, Telegram. Her bölgenin kendi dili, dini takvimi ve piyasa seansı.

### 5.2 quark19 İçerik Fabrikası

| Özellik | Değer |
|---------|-------|
| Donanım | i5-4590, 3.7GB RAM, GPU yok |
| OS | openSUSE Leap 15.1 (sudo/apt-get yok) |
| Araçlar | nvm Node 22 + statik ffmpeg + pip3 --user (Pillow, edge-tts) + Mathematica 13.2 |
| Üretim | ~4 video/gün (1080×1920 Shorts + 1920×1080 MP4) |
| OPSEC | ASLA .env, API key, alpha parametre, kaynak kod, müşteri verisi tutulmaz |

### 5.3 4 Fazlı Büyüme

- **Faz 0 ($0/ay, Şimdi):** 2 YouTube kanalı (EN+TR) + TikTok/LinkedIn, quark19 crontab, keyless veri, msedge-tts
- **Faz 1 (10-20 Pro, ~€500-1K/ay):** RunPod/Vast.ai GPU ($3-5/ay), MuseTalk avatar, DE kanalı
- **Faz 2 (50-100 Pro, ~€2.5-5K/ay):** NVENC canlı yayın, AR+JA kanalları
- **Faz 3 (200+ Pro, ~€10K+/ay):** 7 dilde tam otonom video + canlı stüdyo ağı

---

<a id="bölüm-6"></a>
## BÖLÜM 6 — VERİ MİMARİSİ & KAYNAK GERÇEKLİĞİ

### 6.1 Gerçek Veri Kaynakları (Doğrulanmış: 13)

**Keyless ($0, Çalışan):**

| Kaynak | Veri Türü | Dosya |
|--------|-----------|-------|
| Yahoo Finance Chart v8 | OHLCV, quote | `yahoo-finance.ts` ⚠️ URL bug var |
| Binance Public WS | Crypto gerçek zamanlı | `keyless-feeds.ts` |
| Frankfurter.app | ECB FX oranları | `keyless-feeds.ts` |
| ECB SDMX | Faiz oranları | `keyless-feeds.ts` |
| World Bank API v2 | Makro göstergeler | `keyless-feeds.ts` |
| CoinCap WS | Crypto akış | `keyless-feeds.ts` |
| Stooq CSV | Tarihsel endeksler | `keyless-feeds.ts` |

**Key Gerektiren (Mevcut Entegrasyon):**

| Kaynak | Veri Türü | Dosya |
|--------|-----------|-------|
| EODHD | Tarihsel hisse (C-Tier, 15dk gecikme) | `eodhd.ts` |
| FRED | 840K+ makro zaman serisi | `fred.ts` |
| Alpha Vantage | Bilanço & teknik | `alpha-vantage.ts` |
| Finnhub | Bilanço & haber | `finnhub.ts` |
| Marketaux | Haber & sentiment | `marketaux.ts` |
| CoinGecko | Crypto metadata | `coingecko.ts` |

**Türkiye Özel:**

| Kaynak | Dosya |
|--------|-------|
| TCMB EVDS | `tcmb-evds.ts` |
| KAP bildirim ayrıştırıcı | `kap.ts` |
| TEFAS fon analitiği | `tefas.ts` |

**NOT:** Eski MASTER'daki "160+ kaynak" iddiası büyük abartıydı. Databento, Massive/Polygon, Tiingo, FMP, Matriks IQ gibi listelenen sağlayıcıların hiçbirinin kodu mevcut değil. Gerçek entegre kaynak sayısı: **~13 aktif + 3 Türkiye özel = 16 toplam.**

### 6.2 Veri Kalite Hiyerarşisi

- **A-Tier (Canlı, Kurumsal):** Databento, Massive/Polygon — henüz entegre DEĞİL, gelecek faz
- **B-Tier (Yarı-Kurumsal):** EODHD, FRED, Alpha Vantage, Finnhub — mevcut ve çalışan
- **C-Tier (Keyless, Ücretsiz):** Yahoo v8, Binance, Frankfurter, ECB, World Bank, CoinCap, Stooq — mevcut ve çalışan (Yahoo URL bug'ı hariç)

### 6.3 RSS Haber Kaynakları ($0)

`/api/news/rss` üzerinden 8 canlı kaynak: Reuters, Yahoo Finance, CNBC, Financial Times, CoinDesk + bölgesel. Mevcut ve çalışan ama `NewsFeedPanel.tsx`'e henüz bağlanmamış (Sprint T0'da düzeltilecek).

---

<a id="bölüm-7"></a>
## BÖLÜM 7 — KANTİTATİF FİNANS MOTORU

### 7.1 IP OPSEC Protokolü

Kesin sayısal eşikler (Hawkes toksisite sınırları, VIX tetikleme seviyeleri, Kelly kaldıraç çarpanları, sektör ağırlıkları) kaynak kod içindeki `.env.alpha` konfigürasyondan dinamik yüklenir; açık Markdown metinlerinde asla yer almaz. Bu belgede yalnızca teorik ve matematiksel çerçeve bulunur.

### 7.2 Quant Matematik Modelleri

1. **Bayesyen IASAM Rejim Durum Makinesi:** Hamilton (1989) ve Ang-Bekaert (2002) yaklaşımlarıyla rejim geçiş olasılıkları ve güven skoru.
2. **James-Stein & Ledoit-Wolf Büzülmeli Kelly Kriteri:** Kovaryans matrisi için Ledoit-Wolf, beklenen getiri için James-Stein büzülmesi. Optimal ağırlık: w* = κ · Σ_LW^(-1)(μ_JS - r·1)
3. **100.000-Yollu Sobol Quasi-Monte Carlo & CVaR:** Kuyruk riskini ölçmek için Sobol düşük-farklılık serisi + antithetic variates, %99 CVaR hesabı.
4. **Hawkes Öz-Uyarımlı Süreç & Almgren-Chriss İcra:** Flash-crash riski ölçümü ve büyük emirlerin optimal dilimlenmesi.

### 7.3 Backtest Disiplini (López de Prado Kuralları)

1. **CPCV (Combinatorial Purged Cross-Validation):** Bilgi sızıntısı önleme, en az 6 ay embargo.
2. **DSR (Deflated Sharpe Ratio):** Seçim yanlılığını düzelten cezalandırılmış Sharpe oranı.
3. **Survivorship Bias Filtresi:** Delist/iflas/birleşmiş şirketler dahil edilir.
4. **İşlem Maliyeti Gerçekçiliği:** Komisyon + bid-ask spread + Almgren-Chriss slippage zorunlu olarak düşülür.

**İmplementasyon:** `backtest-guard.ts` + `backtest-guard.test.ts` (çalışan)

---

<a id="bölüm-8"></a>
## BÖLÜM 8 — AI COPILOT & AJAN SİSTEMİ

### 8.1 AI Copilot Mimarisi ($0 Bütçe)

```
Kullanıcı sorusu → Bağlam Paketi (≤300 token):
  aktif sembol + fiyat + RSI14 + EMA20/50 + makro özeti + top 2 RSS başlığı
    → Yönlendirme: 1. Yerel Ollama → 2. OpenRouter :free → 3. Deterministik hesaplama
      → Yanıt + Zorunlu Disclaimer
```

**Mevcut Durum:** `AIQuantCopilot.tsx` ve `VoiceQuantConcierge.tsx` şu anda sahte (600ms setTimeout + if/else). Sprint T2'de gerçek pipeline'a bağlanacak.

### 8.2 5 NUR AI Beyni

1. **NUR-Flash** (varsayılan, <0.2sn): Bloomberg kodlarını çözen deterministik orkestratör
2. **NUR-DeepReason**: SEC 10-K/KAP dipnotları, Beneish M-Score, DCF analizi
3. **NUR-QuantCoder**: Monaco editörde canlı Python/PineScript stratejisi
4. **NUR-MacroGeo**: Jeopolitik verileri portföy riskine bağlayan ajan
5. **NUR-Council**: Boğa, Ayı, Adli Muhasebeci, Risk Yargıcı — 4 ajanlı münazara

### 8.3 Sesli Brifing Sistemi

- **Motor:** msedge-tts (13 dil, 26 ses profili — `src/app/api/ai/tts/route.ts` ile doğrulanmış)
- **Maliyet:** $0
- **Kullanım:** Sabah brifing, VIX alarm, jeopolitik breaking, Story Arc özeti
- **Altyapı:** `briefing-generator.ts` + `NurAudioBriefing.tsx` + 7 bölge masası

---

<a id="bölüm-9"></a>
## BÖLÜM 9 — DONANIM, ALTYAPI & DEVOPS

### 9.1 Donanım Topolojisi

| Makine | Rol | Özellikler | Sınırlamalar |
|--------|-----|------------|--------------|
| **Windows Laptop** | Geliştirme & test | i5-7200U, 7.87GB RAM, Intel HD 620, SSD | GPU yok, paylaşımlı VRAM ~1.7GB max |
| **quark19** | İçerik fabrikası | i5-4590, 3.7GB RAM, GPU yok, 1.5TB NFS | sudo/apt-get yok, Mathematica 13.2 mevcut |

### 9.2 Altyapı

| Katman | Teknoloji | Maliyet |
|--------|-----------|---------|
| **Hosting** | Vercel Pro (Edge) | ~$20/ay |
| **Veritabanı** | Supabase PostgreSQL (RLS) + TimescaleDB | ~$25/ay |
| **Cache** | Upstash Redis | ~$10/ay |
| **CDN / Depo** | Cloudflare R2 (10GB ücretsiz) | $0 |
| **Ödeme** | Stripe (birincil) + LemonSqueezy | İşlem bazlı |

### 9.3 Veritabanı Mimarisi (3 Katman)

1. **OLTP & Kimlik:** Supabase PostgreSQL — kullanıcı, portföy, RLS politikaları
2. **Zaman Serisi:** TimescaleDB (PostgreSQL extension) — OHLCV mumları, makro seriler
3. **Büyük Veri (Faz 2):** ClickHouse + istemci DuckDB — yüksek hacimli tick backtesti

### 9.4 WebGL Bütçesi (Intel HD 620)

- Max texture: 8192×8192
- Max draw calls/frame: ~500 (performans düşüşü 200+ sonrası)
- Three.js + MapLibre aynı anda: TEHLİKELİ → sıralı kullanım zorunlu (`pauseThreeRender`)
- Mobil (<768px): WebGL otomatik unmount → 2D SVG WorldHeatMap fallback

---

<a id="bölüm-10"></a>
## BÖLÜM 10 — GÜVENLİK, REGÜLASYON & IP

### 10.1 EU AI Act Madde 50 (2 Ağustos 2026 Uyum)

1. **Görsel Rozet:** Her video/canlı yayında min. 20px "AI-Synthesized Financial Content / Yapay Zeka ile Üretilmiştir" filigranı
2. **Makinece Okunabilir Metadata:** C2PA 2.1 + IPTC dijital köken
3. **İlk Temas Bildirimi:** AI asistanı yapay zeka olduğunu açıkça beyan eder

### 10.2 WCAG 2.1 AA Erişilebilirlik

- Metin: minimum 4.5:1, UI bileşenleri: 3:1 kontrast
- Tam klavye Tab erişim döngüsü
- Fiyat değişimlerinde renk körlüğüne uygun ▲/▼ çift kodlama

### 10.3 Doğal Dil Emir Güvenlik Zinciri (§32 KWG)

`"buy 10 NVDA"` gibi doğal dil talepleri asla otomatik emre dönüşmez:
1. AI Intent Parse → 2. Standart Emir Fişi Önizlemesi (NAV Risk Kontrollü) → 3. Kullanıcının Fiziksel <GO> Onayı

### 10.4 Dış Servis Anahtarları

| Değişken | Servis | Durum |
|----------|--------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | Supabase PostgreSQL, Auth & RLS | ✅ Mevcut |
| `EODHD_API_TOKEN` | Tarihsel piyasa verisi | ✅ Mevcut |
| `FRED_API_KEY` | 840K+ makro zaman serisi | ✅ Mevcut |
| `FINNHUB_API_KEY` / `ALPHA_VANTAGE_KEY` | Bilanço & teknik | ✅ Mevcut |
| `OPENROUTER_API_KEY` | LLM havuzu (DeepSeek/Llama/Qwen :free) | ✅ Mevcut |
| `ALPACA_API_KEY` / `ALPACA_API_SECRET` | Paper Trading köprüsü | Eklenecek |
| `TCMB_EVDS_KEY` | Merkez Bankası resmi veri | Eklenecek |
| `SOVEREIGN_ADMIN_PASSKEY` / `NUR_VIP_INVITE_HASHES` | Kurumsal HMAC davet | `.env.local` |

---

<a id="bölüm-11"></a>
## BÖLÜM 11 — BİRLEŞİK SPRİNT YOL HARİTASI

### 11.1 Mevcut Durum Özeti

| Metrik | Gerçek Sayı |
|--------|-------------|
| API rotaları | 55 |
| Panel bileşenleri | 31/32 |
| Entegre veri kaynağı | ~16 (13 global + 3 TR) |
| Test dosyaları | 39 |
| Mining/DePIN kalıntısı olan dosya | 47 |

### 11.2 Web Sprint 0 — Acil Site Düzeltmeleri (1 Hafta)

- [ ] `layout.tsx` scroll bug düzeltmesi (h-screen → terminal'e taşı)
- [ ] `impressum/page.tsx` §5 DDG ihlali temizliği
- [ ] Domain tutarlılığı (nurfinans.com kanonik)
- [ ] `robots.ts` → `/admin/` engellemesi
- [ ] `layout.tsx` title ve keywords düzeltmesi
- [ ] Statik fiyat referansları temizliği
- [ ] DePIN tab $NUR referansları temizliği

### 11.3 Terminal Sprint T0 — Acil Hukuk + Veri + Kablo (1 Hafta)

- [ ] `DownloadAppModal.tsx` mining bloku silme
- [ ] `AIQuantCopilot.tsx` → `/api/trading/order` bypass kapatma + sunucu key 403
- [ ] `CyberThreatRadar`, `NuclearSeismic`, `PortfolioIntelligenceBar`, `NURTerminal`, `Options` yasal metin
- [ ] `PricingPanel.tsx` + `checkout/route.ts` prop-* karantinası
- [ ] `yahoo-finance.ts:29,60` çift `/finance/` fix
- [ ] `NewsFeedPanel` → `/api/news/rss` bağlantısı
- [ ] `Quantum2126Ticker` ve `NURTerminalPanel` mock tasfiyesi
- [ ] `FloatingWindowManager` mount + `popoutToNativeWindow` fix
- [ ] `/terminal` `page.tsx` + `layout.tsx` oluşturma

### 11.4 Terminal Sprint T1 — Performans Kurtarma (1 Hafta)

- [ ] `NurEarth3DGlobe` VRAM leak + RAF + scene.traverse dispose
- [ ] `GoogleEarth3DMapLibre` pauseThreeRender senkronizasyonu
- [ ] `NurChart` JSON.stringify(markers) düzeltme + 60s SWR önbellek
- [ ] `DashboardPanel` ClockDisplay izolasyonu
- [ ] 35+ panele `next/dynamic({ ssr: false })`
- [ ] `next.config.ts` 308 redirect
- [ ] `useIDEStore` userTier + TierGateOverlay

### 11.5 Terminal Sprint T2 — 6-Workspace & AI Copilot (2 Hafta)

- [ ] `WorkspaceNavigation` → 6 kanonik workspace (32/32 panel tam kapsam)
- [ ] `Alt+1..6` workspace kısayolları
- [ ] `AIQuantCopilot` + `VoiceQuantConcierge` → OpenRouter/Ollama gerçek pipeline
- [ ] `briefing-generator` gerçek veri bağlantısı
- [ ] Canlı tab başlığı + dinamik favicon

### 11.6 Terminal Sprint T3 — Globe-Newsroom Entegrasyonu (2 Hafta)

- [ ] `NewsStreamPanel` video akışı paneli
- [ ] Story Arc sidebar (ACTIVE/COOLING/CLOSED)
- [ ] Üçlü Senkronizasyon (küre + chart + haber)
- [ ] TopBar VIX ≥ 30 Rejim Monitörü
- [ ] Portföy Pulse alt bar
- [ ] PWA Service Worker Web Push

### 11.7 Terminal Sprint T4 — Temizlik & Mobil (1 Hafta)

- [ ] Kalan $NUR/PoUW/mining kalıntılarının tamamen silinmesi (47 dosya)
- [ ] prop-* SKU tamamen silme
- [ ] Mobil 2D SVG WorldHeatMap + alt dock
- [ ] Çoklu pencere/monitör senkronizasyonu
- [ ] Kişisel Risk Sandbox & CSV PnL Günlüğü

### 11.8 Medya Fazları

- **Faz 0 (Paralel, $0):** quark19 otonom Shorts fabrikası başlatma
- **Faz 1 (10+ Pro sonrası):** Bulut GPU avatar
- **Faz 2 (50+ Pro sonrası):** Canlı yayın
- **Faz 3 (200+ Pro sonrası):** 7 dil tam otonom ağ + NUR Social

---

<a id="bölüm-12"></a>
## BÖLÜM 12 — MODÜLER ŞARTNAME ENDEKSİ

### 12.1 Nihai Blueprint'ler (Bu Oturumda Üretilen — Kanonik)

| Dosya | Kapsam | Durum |
|-------|--------|-------|
| [`NUR_MEDIA_TOTAL_DOMINANCE_V3.md`](./NUR_MEDIA_TOTAL_DOMINANCE_V3.md) | Globe-Newsroom, Walled Garden, 35+ platform medya stratejisi | **GÜNCEL — Kanonik** |
| [`NUR_WEBSITE_BLUEPRINT_V1.md`](./NUR_WEBSITE_BLUEPRINT_V1.md) | 14-rota site haritası, 8 kritik sorun, dönüşüm hunisi | **GÜNCEL — V2 ile tamamlanmış** |
| [`NUR_WEBSITE_BLUEPRINT_V2.md`](./NUR_WEBSITE_BLUEPRINT_V2.md) | V1 + Antigravity 8 hata düzeltmesi + fazlı yol haritası | **GÜNCEL — Kanonik** |
| [`NUR_TERMINAL_BLUEPRINT_CLAUDE_V1.md`](./NUR_TERMINAL_BLUEPRINT_CLAUDE_V1.md) | Bloomberg analizi, kod doğrulama, walled garden vizyonu | **V2 tarafından kapsanmış** |
| [`NUR_TERMINAL_BLUEPRINT_V1.md`](./NUR_TERMINAL_BLUEPRINT_V1.md) | 6-PhD adli kod denetimi, 4 kriz kategorisi | **V2 tarafından kapsanmış** |
| [`NUR_TERMINAL_BLUEPRINT_V2.md`](./NUR_TERMINAL_BLUEPRINT_V2.md) | V1 + Claude V1 sentezi, nihai 7-haftalık yol haritası | **GÜNCEL — Kanonik** |

### 12.2 Bağımsız Teknik Spec'ler (Hâlâ Geçerli)

| Dosya | Kapsam | Satır |
|-------|--------|-------|
| [`NUR_CHART_PROFESSIONALIZATION_V1.md`](./NUR_CHART_PROFESSIONALIZATION_V1.md) | lightweight-charts v4.2.2 Canvas2D chart detay spec'i | 815 |
| [`NUR_DYNAMIC_3D_GEO_FINANCIAL_V1.md`](./NUR_DYNAMIC_3D_GEO_FINANCIAL_V1.md) | Dinamik 3D küre Auto-Director, chart senkronizasyonu | 137 |
| [`NUR_SUBSURFACE_COMMODITIES_V1.md`](./NUR_SUBSURFACE_COMMODITIES_V1.md) | Jeofizik emtia küre katmanı | 39 |
| [`NUR_SOVEREIGN_OSINT_SUITE_V1.md`](./NUR_SOVEREIGN_OSINT_SUITE_V1.md) | Egemen OSINT modülü (gelecek faz) | 32 |
| [`NUR_FINANCIAL_CYBER_DEFENSE_V1.md`](./NUR_FINANCIAL_CYBER_DEFENSE_V1.md) | Finansal siber savunma modülü (gelecek faz) | 50 |
| [`NUR_UNIFIED_PHD_REVENUE_STRATEGY_V1.md`](./NUR_UNIFIED_PHD_REVENUE_STRATEGY_V1.md) | Gelir, hukuk & medya detay stratejisi | 673 |
| [`NUR_MEDIA_SOCIAL_EMPIRE_V4.md`](./NUR_MEDIA_SOCIAL_EMPIRE_V4.md) | Sosyal medya ağı (Faz 3 ertelenmiş) | 132 |

### 12.3 Arşiv (Daha Yeni Belgelerle Kapsamlanmış)

| Dosya | Kapsamlayan |
|-------|-------------|
| `NUR_EXECUTION_MASTER_V7.md` | Bu MASTER + Sprint yol haritası |
| `NUR_FINAL_SYNTHESIS_BOARD_V1.md` | Bu MASTER |
| `NUR_HOLISTIC_ARCHITECTURE_MASTER_V6.md` | Bu MASTER |
| `NUR_MEDIA_OMNICHANNEL_LEADMAGNET_V1.md` | Media V3 |
| `NUR_MEDIA_EMPIRE_BLUEPRINT_V2.md` | Media V3 |
| `NUR_MEDIA_STRATEGY_V1.md` | Media V3 |

### 12.4 Eksik Dosya

`NUR_COMPREHENSIVE_LAUNCH_STRATEGY.md` — MASTER'da referans var ama dosya mevcut değil. İçeriği bu MASTER'ın §2 (gelir modeli) ve §11 (yol haritası) bölümlerinde kapsamlanmıştır.

---

## KOD TABANI İSTATİSTİKLERİ (Doğrulanmış — 11 Kasım 2026)

| Metrik | Sayı |
|--------|------|
| API rotaları (`src/app/api/**/route.ts`) | **55** |
| Panel bileşenleri (`*Panel*.tsx`) | **31** |
| Tanımlı PanelView tipi (`types/index.ts`) | **32** |
| Entegre veri kaynağı | **16** (7 keyless + 6 keyli + 3 TR) |
| Test dosyaları (`*.test.ts`) | **39** |
| msedge-tts dil/ses profili | **13 dil / 26 ses** |
| Bölgesel piyasa masası | **7** (EN, DE, JA, ZH, AR, ES, TR) |
| Mining/DePIN kalıntısı olan dosya | **47** (temizlik bekliyor) |

---

*© 2026 NUR Finance (`nurfinans.com`). Bu belge projenin tek ve kanonik hakikat kaynağıdır.*
*Disclaimer: Nur Finance stellt Research und Werkzeuge bereit — keine Anlageberatung und keine Vermögensverwaltung.*
