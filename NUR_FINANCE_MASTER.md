<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# NUR FINANCE (`nurfinans.com`) — MASTER BIBLE v7.0

**Sivil Dünyanın İlk Finans İstihbarat Terminali (FIT) & Bloomberg-Killer Walled Garden Ekosistemi**

> **Revizyon:** 11 Kasım 2026 — v6.0 → v7.0 kapsamlı genişletme (6 AI ajan denetimi + kod tabanı tarama + eski spec sentezi)
> **Durum:** Tek ve Resmi Başyapıt (Single Source of Truth)
> **Domain:** `nurfinans.com` | **Kurumsal E-Posta:** `@nurfinance.com`
> **Teknoloji:** Next.js 16.3.3 (App Router, Turbopack) • React 19 • TypeScript Strict • Tailwind CSS 4 • Zustand 5 • Supabase PostgreSQL (RLS) + TimescaleDB • MapLibre GL JS v6 (3D Globe) • Three.js • lightweight-charts v4.2.2 • msedge-tts (13 dil, 26 ses) • OpenRouter :free LLM • Stripe
> **Yasal İlke:** *NUR Finance araştırma, görselleştirme ve yazılım araçları sunar (`Hilfsmittel`); yatırım danışmanlığı, portföy yönetimi veya emir aracılığı yapmaz.*

---

## İÇİNDEKİLER

0. [Yönetici Özeti & Stratejik Konumlandırma](#bölüm-0)
1. [Yasal Çerçeve & İhlal Edilmez Kurallar](#bölüm-1)
2. [Fiyatlandırma & 12 Gelir Kanalı](#bölüm-2)
3. [7-Motor Bileşik Büyüme Çarkı (Flywheel)](#bölüm-3)
4. [Terminal Mimarisi — Walled Garden](#bölüm-4)
5. [Omni-Command Motoru & 5 AI Beyni](#bölüm-5)
6. [Web Sitesi Mimarisi](#bölüm-6)
7. [Medya Stratejisi — Globe-Newsroom](#bölüm-7)
8. [Veri Mimarisi & Kaynak Gerçekliği](#bölüm-8)
9. [Kantitatif Finans Motoru & 30+ Gösterge](#bölüm-9)
10. [GeoFinancialSignal Sistemi & 7 Bölgesel Masa](#bölüm-10)
11. [Donanım, Altyapı & DevOps](#bölüm-11)
12. [Güvenlik, Regülasyon & IP](#bölüm-12)
13. [57 API Rotası Kataloğu](#bölüm-13)
14. [Birleşik Sprint Yol Haritası](#bölüm-14)
15. [Modüler Şartname Endeksi](#bölüm-15)

---

<a id="bölüm-0"></a>
## BÖLÜM 0 — YÖNETİCİ ÖZETİ & STRATEJİK KONUMLANDIRMA

### 0.1 NUR Finance Nedir?

**Sivil dünyanın ilk Finans İstihbarat Terminali (FIT):** Bloomberg Terminal'in 40 yılda inşa ettiği iş akışı tutsaklığını, sıfır maliyetle başlayan bir walled garden ekosistemine dönüştüren, §32 KWG non-custodial yazılım aracı.

NUR Finance kendini "ucuz Bloomberg" olarak konumlandırmaz. Bloomberg'in $31,980/yıl terminalini fiyat kırarak yenmek imkansızdır — onların silahı IB Chat ağ etkisi (günde ~30M mesaj) ve 2 yıllık kontrat kilididir.

**NUR'un stratejisi farklı:** Bloomberg'de olmayan 5 şeyle farklılaşmak:
1. **3D Jeopolitik Küre + Haber + Chart Üçlü Senkronizasyonu** — tek tıkla küre döner, ilgili varlıklar chart'a yansır, haber açılır
2. **$0 AI Copilot** — OpenRouter :free modeller + historicalCorrelation bazlı araştırma + 5 NUR AI Beyni + Omni-Command
3. **€0 Giriş** — Bloomberg $31,980/yıl, NUR Observer tier €0
4. **7 Bölgesel Egemen Masa** — her masanın kendi dili, merkez bankası, endeks, borsası
5. **Sesli Sabah Brifingi** — 13 dil, 26 ses profili, $0 maliyet (msedge-tts)

### 0.2 NUR Finance Ne DEĞİLDİR?

| NUR Finance | NUR Finance DEĞİLDİR |
|-------------|----------------------|
| Araştırma aracı (Hilfsmittel) | Yatırım danışmanı |
| Yazılım satıcısı | Portföy yöneticisi |
| Veri görselleştirme platformu | Broker / aracı kurum |
| Non-custodial araç | Fon yönetim şirketi |
| Eğitim & araç sağlayıcı | Vergi danışmanı (§2 StBerG) |

### 0.3 Rakip Analizi (Genişletilmiş)

| Kriter | Bloomberg | LSEG / Reuters | TradingView | Koyfin | **NUR Finance** |
|--------|-----------|----------------|-------------|--------|-----------------|
| Yıllık maliyet | $31,980 | $3,600–$22,000 | $0–$720 | $0–$2,388 | **€0–€5,988** |
| Kontrat | 2 yıl kilit | 1 yıl | Aylık | Aylık | **Aylık, esnek** |
| Jeopolitik küre | Yok | Sınırlı harita | Yok | Yok | **3D Globe + flyTo** |
| AI Copilot | Kapalı/pahalı | Sınırlı | Yok | Yok | **5 beyin, $0** |
| Chat ağ etkisi | IB (dominant) | Zayıf | Ideas/Minds | Yok | Faz 3 |
| Emir girişi | EMSX | Kısıtlı | Broker entegre | Yok | **YOK (§32 KWG)** |
| Video haber | Bloomberg TV (ayrı) | Reuters TV (ayrı) | Yok | Yok | **Gömülü Globe-Newsroom** |
| Bölgesel masalar | Dil paketi | Ayrı ürünler | Sınırlı | Sınırlı | **7 egemen masa** |
| Sesli brifing | Yok | Yok | Yok | Yok | **13 dil, 26 ses** |
| Backtest disiplini | BQNT (pahalı) | Sınırlı | Pine (basit) | Yok | **CPCV + DSR** |
| SEC EDGAR | ✅ (pahalı) | ✅ | Yok | ✅ | **✅ (ücretsiz API)** |

### 0.4 TAM / SAM / SOM

| Pazar | Değer | Kaynak |
|-------|-------|--------|
| **TAM** (Küresel finans veri terminali) | ~$40B/yıl | Burton-Taylor / Opimas |
| **SAM** (SaaS finans araçları, bireysel+küçük kurum) | ~$4B/yıl | Allied Market Research |
| **SOM** (İlk 3 yıl, Avrupa+TR odaklı) | ~€10-50M/yıl | İç tahmin |

---

<a id="bölüm-1"></a>
## BÖLÜM 1 — YASAL ÇERÇEVE & İHLAL EDİLMEZ KURALLAR

### 1.1 §32 KWG Non-Custodial "Hilfsmittel" Kalkanı

NUR Finance, **Alman Bankacılık Kanunu §32 KWG, WpIG ve MiFID II Madde 4(1)(39)** kapsamında lisans gerektirmeyen bir yazılım aracıdır. Kullanıcının kendi broker hesabına bağlanan non-custodial istemci tarafı köprüsü olarak faaliyet gösterir.

### 1.2 İhlal Edilmez Kurallar

Bu kurallar hiçbir koşulda, hiçbir kişi tarafından, hiçbir sebeple değiştirilemez:

| # | Kural | Gerekçe |
|---|-------|---------|
| 1 | **Müşteri parası yönetimi özelliği İNŞA EDİLMEZ** | §32 KWG: lisanssız portföy yönetimi = cezai (5 yıl hapis / €5M para cezası) |
| 2 | **Yatırım tavsiyesi verilmez** | MiFID II Art. 24 / SPK Md. 106-107 |
| 3 | **`expectedDirection` kullanılmaz** — her yerde `historicalCorrelation` | Yön tahmini = yatırım tavsiyesi riski |
| 4 | **VIX ≥ 30 → BEAST MODE** — bu kural ihlal edilmez | Yüksek volatilite rejim uyarısı |
| 5 | **\|aylık getiri\| > %50 → DIŞLA** (kırpma değil) | Sahte performans riski |
| 6 | **Sahte performans rakamı eklenmez** | Piyasa manipülasyonu riski |
| 7 | **Alpha ifşa edilmez** — ISM sektör pairs, sinyal formülü, rotasyon detayları müşteriye/siteye açıklanmaz | IP OPSEC |
| 8 | **API anahtarları repoya commit edilmez** — `.env*` gitignore'da | Güvenlik |
| 9 | **`nfs_operator_konsol.html` siteye konmaz** | Admin aracı |
| 10 | **Disclaimer her zaman görünür** | Yasal zorunluluk |
| 11 | **Copy trading İNŞA EDİLMEZ** | Vermögensverwaltung = lisanssız portföy yönetimi |
| 12 | **Kullanıcı bilgisayarında gizli mining YAPILMAZ** | §303a StGB: cryptojacking = bilişim suçu |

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
| Managed Portfolios | **SİLİNDİ** | §32 KWG ihlali |
| Mining / Staking getirisi | **NCC İndirim Kredisi** | §303a StGB / MiCA riski |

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
## BÖLÜM 2 — FİYATLANDIRMA & 12 GELİR KANALI

### 2.1 5 Katmanlı SaaS Abonelik (Kanal #1 — Ana Gelir)

| Katman | Fiyat | Hedef Kitle | Terminal Kapsamı |
|--------|-------|-------------|------------------|
| **Observer** | **€0** | Bireysel yatırımcılar, öğrenciler | 8 çekirdek panel, 15dk gecikmeli veri |
| **Pro** | **€49/ay** | Yarı-profesyonel traderlar | + 30+ gösterge, split ekran, screener, fundamentals, options, economic-data, macro-risk, oms-ems (BYOAPI Sandbox) |
| **Professional** | **€199/ay** | Bağımsız analistler, küçük quant fonlar | + backtest (DSR/CPCV), editor, ai-tools (HRP), forensic-quant, gen-ui, sovereign-v6 |
| **Institutional** | **€499/ay** | Orta ölçekli hedge fonlar, kurumsal masalar | + swarm, data-ingest, graphify, briefing, sovereign-desk, dashboard, portfolio, research, alerts + çoklu monitör |
| **Sovereign** | **€100,000/yıl** | Egemen varlık fonları, merkez bankaları | Air-gapped on-premise kurulum + HMAC davet doğrulaması |

### 2.2 12 Gelir Kanalı Matrisi

| # | Gelir Kanalı | Hukuki | Teknik Zorluk | Gelir Potansiyeli | Öncelik |
|---|-------------|--------|--------------|-------------------|---------|
| 1 | **SaaS Abonelik** (Free/Pro/Professional/Institutional) | ✅ | Düşük (mevcut) | €49–€499/ay/kullanıcı | 🔴 P0 |
| 2 | **YouTube/Sosyal Medya** (AdSense + Sponsorluk) | ✅ | Orta | $500–$5K/ay (10K+ abone) | 🔴 P0 |
| 3 | **Quant Sinyal Raporu** (PDF araştırma satışı) | ✅ | Orta | €29–€99/rapor veya aylık | 🟠 P1 |
| 4 | **API Erişim Ücreti** (3. parti geliştiriciler) | ✅ | Yüksek | €99–€499/ay/geliştirici | 🟡 P2 |
| 5 | **Kurumsal Lisans** (Sovereign on-premise) | ✅ | Çok yüksek | €100K+/yıl | 🟡 P2 |
| 6 | **Eğitim İçeriği** (Kurs/Sertifika) | ✅ | Orta | €49–€299/kurs | 🟠 P1 |
| 7 | **Broker Affiliate** (Alpaca/IBKR referans komisyonu) | ✅ | Düşük | $2–$15/yönlendirme | 🟠 P1 |
| 8 | **White-Label Terminal** (bankalara/fintech'lere) | ✅ | Çok yüksek | €5K–€50K/ay/müşteri | 🟢 P3 |
| 9 | **NCC Compute Credits** (MiCA uyumlu indirim) | ✅ | Yüksek | Doğrudan gelir değil, churn azaltma | 🟡 P2 |
| 10 | **Veri Paketi Satışı** (tarihsel OHLCV + quant) | ✅ | Orta | €9.90–€49/dataset | 🟠 P1 |
| 11 | ~~Müşteri Parası Yönetimi~~ | ⛔ **YASAK** | — | — | ❌ |
| 12 | ~~Kullanıcı Bilgisayarında Coin Mining~~ | ⛔ **YASAK** | — | — | ❌ |

### 2.3 Birim İktisat & Başabaş

**Aylık Sabit Altyapı Maliyeti:**

| Kalem | Maliyet |
|-------|---------|
| Vercel Pro | ~€18/ay ($20) |
| Supabase Pro | ~€23/ay ($25) |
| Upstash Redis | ~€9/ay ($10) |
| Veri hatları (EODHD + mevcut keyler) | ~€92/ay (~$100) |
| DNS & güvenlik | ~€4/ay (~$5) |
| **Toplam** | **~€146–160/ay** |

**Başabaş:** 4 Pro kullanıcı × €49 = €196/ay → **nakit pozitif (+€36–50/ay)**

### 2.4 Gelir Senaryoları (Çoklu Kanal)

| Zaman | SaaS MRR | Medya (YT+Sponsorluk) | Diğer Kanallar | Toplam MRR | ARR |
|-------|----------|----------------------|----------------|-----------|-----|
| Ay 6 | ~€6,800 | ~€500 | ~€200 | ~€7,500 | ~€90K |
| Ay 12 | ~€35,400 | ~€2,000 | ~€1,500 | ~€38,900 | ~€467K |
| Ay 18 | ~€154,800 | ~€5,000 | ~€8,000 | ~€167,800 | ~€2.01M |

### 2.5 NUR Compute Credits (NCC) — İndirim Mekanizması

- **Veritabanı:** Supabase PostgreSQL (Blockchain DEĞİL)
- **Kazanım:** PoUW hesaplama katkısı (Monte Carlo sim, Market Oracle Consensus) → indirim puanı
- **Kullanım:** Yalnızca NUR abonelik bedeli düşümü
- **Devredilebilirlik:** Kullanıcılar arası transfer YOKTUR
- **Hukuki Statü:** PSD2 Madde 3(k) "Sınırlı Ağ İstisnası" → E-Money DEĞİL, MiCA KAPSAMI DIŞI
- **Güvenlik:** Açık rıza + 72°C termal koruma + %40 batarya alt limiti
- **İmplementasyon:** `ncc-engine.ts` + `ncc-engine.test.ts` + `/api/depin/ncc` + `pouw-verifier.ts`

**Ödeme Kanalları:** Stripe (birincil) + LemonSqueezy (alternatif)

---

<a id="bölüm-3"></a>
## BÖLÜM 3 — 7-MOTOR BİLEŞİK BÜYÜME ÇARKI (FLYWHEEL)

```
 [1] quark19 Mathematica 13.2 Gece Batch (IASAM, Monte Carlo, Nelson-Siegel)
        │  JSON + PNG → Cloudflare R2 (<50ms CDN)
        ▼
 [2] Viral Medya Fabrikası (Sabah Tezi SHA-256 → Kapanış Faturası Scorecard Shorts)
        │  7 dil, 35+ platform → YouTube/TikTok/X → /terminal?tier=observer&symbol=...
        ▼
 [3] Free Terminal + Dinamik 3D Küre (Auto-Director 5s Idle → Uydu Zoom)
        │  Key'siz $0 Veri (Yahoo v8, Binance WS, Frankfurter, ECB, World Bank, CoinCap, Stooq)
        ▼
 [4] Senkronize Canvas2D NurChart (lightweight-charts v4.2.2 + GeoFinancialSignal + 30+ Gösterge)
        │  Kullanıcı olayın borsadaki canlı etkisini gördüğü anda dönüşüm başlar
        ▼
 [5] Pro SaaS (€49/ay) + Professional (€199/ay) + Vergi Hesaplayıcısı (Free lead magnet)
        │  Ödemeler: Stripe EUR → /api/billing/checkout
        ▼
 [6] NCC İndirim Kredisi (PSD2 3(k)) + Broker Affiliate (Alpaca/IBKR)
        │  Gelirin %20'si → compute altyapı geri dönüşümü
        ▼
 [7] Kurumsal Cyber Savunma + Sovereign OSINT (€100K/yıl Air-Gapped)
        │  Yüksek marjlı bütçe yeni veri akışlarını sübvanse eder ──► (1)'e döner
```

**Anahtar İlke:** Her motor bir sonrakini besler. Medya → ücretsiz terminal kullanıcısı → ödeme → kurumsal → daha fazla veri → daha iyi medya. Çark döndükçe hızlanır.

---

<a id="bölüm-4"></a>
## BÖLÜM 4 — TERMİNAL MİMARİSİ: WALLED GARDEN

*Detaylı spec: [`NUR_TERMINAL_BLUEPRINT_V2.md`](./NUR_TERMINAL_BLUEPRINT_V2.md)*

### 4.1 Vizyon: "Bizsiz Trade Etmeye Cesaret Edemesinler"

Bloomberg'in formülü: kullanıcıyı çıkmak zorunda bırakma. NUR bunu §32 KWG sınırları içinde adapte eder — emir girişi hariç (YASAK), Bloomberg'in sunduğu her fonksiyonu tek pencerede sunar. Ve Bloomberg'in sunamadığı 5 şeyi ekler: 3D küre, AI copilot, video haber, paper trading, ücretsiz başlangıç.

### 4.2 Birleşik `/terminal` & 6 Kanonik Workspace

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

### 4.3 32 PanelView Tipi (Tam Liste — `types/index.ts:73-105`)

```
editor | dashboard | portfolio | terminal | charts | backtest | news | alerts
research | global-markets | economic-data | data-ingest | geopolitics | fundamentals
screener | news-feed | pricing | options | ai-tools | macro-risk | oms-ems
quant-copilot | swarm | cyber-radar | nuclear-radar | ai-debate | gen-ui
forensic-quant | sovereign-v6 | briefing | sovereign-desk | graphify
```

**Durum:** 31/32 panelin gerçek TSX bileşeni mevcut. Eksik: `briefing` paneli (API mevcut, bileşen Sprint T2'de).

### 4.4 Walled Garden — 7 Psikolojik Tutundurma Kancası

1. **VIX Rejim Monitörü** — VIX ≥ 30 → TopBar kırmızı "BEAST MODE: YÜKSEK VOLATİLİTE REJİMİ" + sesli uyarı
2. **Jeopolitik Tarihsel Etki Kartı** — `historicalCorrelation` ile etkilenen varlık kümesi ve geçmiş istatistik
3. **07:00 CET Sesli Sabah Brifingi** — watchlist + gece makroları + RSS özeti, `msedge-tts` ile 7 dilde sesli
4. **Bağlam-Farkında AI Copilot** — aktif sembol fiyat/RSI/EMA + ≤300 token bağlamla tarihsel senaryo araştırması
5. **Sektör Isı Haritası** — renk kodlu momentum özeti (alpha detayları gizli)
6. **Kişisel Risk Sandbox & İşlem Günlüğü** — CSV PnL, gerçek para yok (çoklu lig → Faz 3)
7. **Always-Open:** canlı `document.title` fiyat bandı, 16×16 Canvas favicon ok, `msedge-tts` ses bildirimi, PWA Web Push (T3)

### 4.5 Globe ↔ Chart ↔ Newsroom Üçlü Senkronizasyonu (#1 Rekabet Silahı)

```
Story Arc tıklama ("Tayvan Boğazı Krizi — ACTIVE")
  ├── 1. MapLibre 3D Küre → flyTo(lat, lng) + taktik katman odaklama
  ├── 2. GeoFinancialSignal → historicalCorrelation ticker listesi → NurChart
  └── 3. NewsStreamPanel → Globe-Newsroom videosu + canlı RSS haber kartı
```

### 4.6 Aşamalı Erişim (Progressive Access)

Sert login duvarı yok. Observer kullanıcı 8 çekirdek panelde serbest gezinir:
- Kilitli gösterge → kapatılabilir **Soft Nudge şeridi**
- Kilitli panel → bulanık önizleme + **TierGateOverlay** (Stripe CTA)
- 4\. AI sorusu / alarm kaydetme / sandbox emir → **AccountAuthModal**
- Her kilit açma denemesinde `conversionSource` telemetri kaydı

### 4.7 Doğrulanmış Kritik Buglar (Sprint T0–T1 Öncelikli)

| Bug | Durum | Etki |
|-----|-------|------|
| `yahoo-finance.ts:29,60` çift `/finance/` URL | **Doğrulanmış** | Tüm Yahoo verisi sessizce `Math.sin`'e düşüyor |
| `NurEarth3DGlobe.tsx` VRAM sızıntısı | **Doğrulanmış** | Her mouse tıklaması sahneyi yeniden kuruyor |
| `NurChart.tsx` 5sn API fırtınası | **Doğrulanmış** | Auto-Director + JSON.stringify(markers) → her 5sn'de fetch |
| `/terminal` root 404 | **Doğrulanmış** | `page.tsx` ve `layout.tsx` mevcut değil |
| `FloatingWindowManager` mount edilmemiş | **Doğrulanmış** | TopBar butonları state değiştiriyor ama pencere açılmıyor |
| 47 dosyada mining/DePIN/$NUR kalıntısı | **Doğrulanmış** | StGB §303a ve MiCA ihlal riski |

---

<a id="bölüm-5"></a>
## BÖLÜM 5 — OMNİ-COMMAND MOTORU & 5 AI BEYNİ

### 5.1 Omni-Command: Bloomberg Kodları + NUR Egemen Komutlar

`omni-engine.ts` Bloomberg/Reuters tarzı kısa kodları tanıyıp çoklu panel orkestrasyonu yapar:

```
Kullanıcı yazar: "THYAO GP"
  → parseAndChoreograph("THYAO GP", brain, currentSymbol, currentView)
  → { activeSymbol: "THYAO", primaryView: "charts", taughtShortcutCode: "THYAO GP",
      proactiveSuggestions: ["FA", "NEWS", "BACKTEST"] }
```

**Kanonik Komut Örnekleri (20+ tanımlı):**

| Komut | Açılış | Örnek |
|-------|--------|-------|
| `GP` | Chart (Graph/Price) | `NVDA GP` |
| `FA` | Fundamentals | `AAPL FA` |
| `NEWS` | Haber akışı | `BRENT NEWS` |
| `CYBER` | Siber radar | `CYBER` |
| `NUKE` | Nükleer/sismik | `NUKE` |
| `BACKTEST` | Backtest motoru | `THYAO BACKTEST` |
| `+` zincir | Çoklu panel split | `ASELS GP + FA` |

### 5.2 5 NUR AI Beyni

| # | Beyin | Hız | Görev |
|---|-------|-----|-------|
| 1 | **NUR-Flash** | <0.2sn | Bloomberg kodlarını çözen deterministik orkestratör |
| 2 | **NUR-DeepReason** | 2-5sn | SEC 10-K/KAP dipnotları, Beneish M-Score, DCF analizi |
| 3 | **NUR-QuantCoder** | 1-3sn | Monaco editörde canlı Python/PineScript stratejisi |
| 4 | **NUR-MacroGeo** | 1-2sn | Jeopolitik verileri portföy riskine bağlayan ajan |
| 5 | **NUR-Council** | 5-10sn | Boğa, Ayı, Adli Muhasebeci, Risk Yargıcı — 4 ajanlı münazara |

### 5.3 6 Sıfır Maliyetli AI Mesh Katmanı

`nur-ai-mesh.ts` ile tanımlı, her katmanın `costPerMillionTokensUsd = 0`:

1. **Forensic Scorecard** — `computeForensicScorecard(symbol)`: Beneish M-Score, Altman Z-Score, revenue quality
2. **Four Agent Debate** — `runFourAgentDebate(symbol)`: Bull + Bear + Forensic + Judge
3. **Proactive Suggestions** — `buildProactiveSuggestions()`: bağlama göre 3-5 öneri
4. **Generative UI** — `synthesizeGenerativeWidget()`: dinamik panel üretimi
5. **User Investment Memory** — `UserInvestmentMemory`: kullanıcı portföy bağlamı
6. **Telemetry Tracer** — `telemetry-tracer.ts`: AI çağrı performans izleme

### 5.4 AI Copilot Mimarisi ($0 Bütçe)

```
Kullanıcı sorusu → Bağlam Paketi (≤300 token):
  aktif sembol + fiyat + RSI14 + EMA20/50 + makro özeti + top 2 RSS başlığı
    → Yönlendirme: 1. Yerel Ollama → 2. OpenRouter :free → 3. Deterministik hesaplama
      → Yanıt + Zorunlu Disclaimer
```

**OpenRouter Ücretsiz Modeller:** `deepseek/deepseek-chat:free`, `meta-llama/llama-4-scout:free`, `qwen/qwen3-235b-a22b:free`, `google/gemini-2.5-pro-exp-03-25:free` + 3 premium fallback

**Mevcut Durum:** `AIQuantCopilot.tsx` ve `VoiceQuantConcierge.tsx` şu anda sahte (600ms setTimeout). Sprint T2'de gerçek pipeline'a bağlanacak.

### 5.5 Sesli Brifing Sistemi

- **Motor:** msedge-tts (13 dil, 26 ses profili — `src/app/api/ai/tts/route.ts:20-47` ile doğrulanmış)
- **Maliyet:** $0
- **Jeneratör:** `briefing-generator.ts` — 7 bölge masasının her biri için anadilde kurumsal brifing scripti üretir
- **Bileşen:** `NurAudioBriefing.tsx`
- **Kullanım:** Sabah brifing (07:00 CET), VIX alarm, jeopolitik breaking, Story Arc özeti

---

<a id="bölüm-6"></a>
## BÖLÜM 6 — WEB SİTESİ MİMARİSİ

*Detaylı spec: [`NUR_WEBSITE_BLUEPRINT_V1.md`](./NUR_WEBSITE_BLUEPRINT_V1.md) + [`NUR_WEBSITE_BLUEPRINT_V2.md`](./NUR_WEBSITE_BLUEPRINT_V2.md)*

### 6.1 14-Rota Site Haritası

| Katman | Rotalar | Amaç |
|--------|---------|------|
| **Vitrin** | `/` (landing), `/download`, `/status` | Müşteri çekme |
| **Terminal** | `/terminal` (birleşik), `/live-snapshot` | Ürün |
| **Medya** | `/media` (galeri), `/tv` (kanal), `/reports` (PDF), `/reports/[market]/[date]` | İçerik + lead magnet |
| **Araçlar** | `/tools` (vergi calc + emeklilik planlayıcı), `/cyber-defense` | Ücretsiz değer → SEO |
| **Hukuk** | `/impressum`, `/datenschutz`, `/agb`, `/widerruf` | BaFin/GDPR zorunlu |
| **Admin** | `/admin/media-pipeline` (gizli, robots.txt engellemeli) | İç operasyon |

### 6.2 Ücretsiz Araçlar (Lead Magnet — Kanal #2, #6, #10)

**Vergi Hesaplayıcısı (`taxCalculatorEngine.ts`):**
- FIFO / LIFO / Ortalama maliyet simülasyonu
- %100 istemci tarafı saf TypeScript → $0 sunucu maliyeti
- Etiket: "Simülasyon aracıdır, vergi danışmanlığı değildir" (§2 StBerG koruması)
- Free: temel hesaplama / Pro €9.90/ay: CSV/PDF export

**Emeklilik Planlayıcısı (`retirementPlannerEngine.ts`):**
- Enflasyon düzeltmeli Monte Carlo projeksiyonu (1.000 yol Box-Muller/GBM)
- Slider bazlı interaktif arayüz
- Etiket: "Eğitim amaçlıdır, yatırım tavsiyesi değildir"

### 6.3 Bilinen Web Sorunları (Sprint 0)

1. `layout.tsx` `h-screen overflow-hidden` → pazarlama sayfalarında scroll bug
2. `impressum/page.tsx` "Decentralized Quantitative Computing Protocol" + "USDT/USDC ONLY" → §5 DDG ihlali
3. `nurfinans.com` vs `nurfinance.com` domain tutarsızlığı
4. `/admin/` crawlable → `robots.ts` gap
5. Statik fiyatlar (BTC $91,480, THYAO 282.50₺) → güncellenmeyen hardcoded değerler
6. `src/app/page.tsx` DePIN tab'ında $NUR referansları
7. `layout.tsx` title "AntiGravi IDE — Nur Finance" → düzeltilmeli
8. `layout.tsx` keywords'te "crypto settlement", "smart mining" → silinmeli

### 6.4 Dönüşüm Hunisi

```
Platform (Google/TikTok) → Media (/media, /tv) → Reports (/reports PDF)
  → Email yakalama → Tools (/tools vergi calc) → Terminal (/terminal Observer)
  → Soft Nudge → Pro (€49/ay Stripe) → Professional (€199/ay) → Institutional (€499/ay)
```

---

<a id="bölüm-7"></a>
## BÖLÜM 7 — MEDYA STRATEJİSİ: GLOBE-NEWSROOM

*Detaylı spec: [`NUR_MEDIA_TOTAL_DOMINANCE_V3.md`](./NUR_MEDIA_TOTAL_DOMINANCE_V3.md)*

### 7.1 Üç Sütunlu Medya Mimarisi

**Sütun 1 — Globe-as-Newsroom:**
Küre üzerindeki her jeopolitik olay bir haber hikayesidir. Signal → Video pipeline: `GeoFinancialSignal` tetiklenir → quark19'da Pillow + msedge-tts + FFmpeg ile 8-sahne video üretilir → 35+ platforma dağıtılır → terminalde gömülü oynatılır.

**Sütun 2 — Zuckerberg Walled Garden:**
Kullanıcı NUR ekosisteminden çıkmadan haber okur, analiz yapar, video izler. Terminal içi NewsStreamPanel + Story Arc takibi + üçlü senkronizasyon.

**Sütun 3 — 35+ Platform Dağıtımı:**
8 bölge × 4+ platform: YouTube, TikTok, LinkedIn, X, Instagram, Bilibili, Telegram.

### 7.2 YouTube API Entegrasyonu (`src/lib/api/youtube.ts`)

Mevcut ve çalışan modül:
- `ChannelInfo`, `VideoInfo`, `UploadInput`, `LiveBroadcastInput` interfaceleri
- OAuth2 bazlı kanal yönetimi
- Video yükleme, canlı yayın başlatma, yorum okuma
- `getOAuthSetupInstructions()` rehber fonksiyonu

### 7.3 quark19 İçerik Fabrikası

| Özellik | Değer |
|---------|-------|
| Donanım | i5-4590, 3.7GB RAM, GPU yok |
| OS | openSUSE Leap 15.1 (sudo/apt-get yok) |
| Araçlar | nvm Node 22 + statik ffmpeg + pip3 --user (Pillow, edge-tts) + Mathematica 13.2 |
| Üretim | ~4 video/gün (1080×1920 Shorts + 1920×1080 MP4) |
| OPSEC | ASLA .env, API key, alpha parametre, kaynak kod, müşteri verisi tutulmaz |

### 7.4 Medya Pipeline API

- `/api/media/pipeline` — omnichannel katalog yönetimi (`omnichannelCatalog.ts`)
- `/api/reports/daily` — günlük piyasa raporu PDF üretimi (`dailyReportGenerator.ts`)
- `/api/content` — içerik yönetim rotası

### 7.5 4 Fazlı Büyüme

- **Faz 0 ($0/ay, Şimdi):** 2 YouTube kanalı (EN+TR) + TikTok/LinkedIn, quark19 crontab, keyless veri, msedge-tts
- **Faz 1 (10-20 Pro, ~€500-1K/ay):** RunPod/Vast.ai GPU ($3-5/ay), MuseTalk avatar, DE kanalı
- **Faz 2 (50-100 Pro, ~€2.5-5K/ay):** NVENC canlı yayın, AR+JA kanalları
- **Faz 3 (200+ Pro, ~€10K+/ay):** 7 dilde tam otonom video + canlı stüdyo ağı

---

<a id="bölüm-8"></a>
## BÖLÜM 8 — VERİ MİMARİSİ & KAYNAK GERÇEKLİĞİ

### 8.1 Gerçek Veri Kaynakları (Doğrulanmış: 16)

**Keyless ($0, Çalışan) — 7 kaynak:**

| Kaynak | Veri Türü | Dosya |
|--------|-----------|-------|
| Yahoo Finance Chart v8 | OHLCV, quote | `yahoo-finance.ts` ⚠️ URL bug var |
| Binance Public WS | Crypto gerçek zamanlı | `keyless-feeds.ts` |
| Frankfurter.app | ECB FX oranları | `keyless-feeds.ts` |
| ECB SDMX | Faiz oranları | `keyless-feeds.ts` |
| World Bank API v2 | Makro göstergeler | `keyless-feeds.ts` |
| CoinCap WS | Crypto akış | `keyless-feeds.ts` |
| Stooq CSV | Tarihsel endeksler | `keyless-feeds.ts` |

**Key Gerektiren (Mevcut) — 6 kaynak:**

| Kaynak | Veri Türü | Dosya |
|--------|-----------|-------|
| EODHD | Tarihsel hisse (C-Tier, 15dk gecikme) | `eodhd.ts` |
| FRED | 840K+ makro zaman serisi | `fred.ts` |
| Alpha Vantage | Bilanço & teknik | `alpha-vantage.ts` |
| Finnhub | Bilanço & haber | `finnhub.ts` |
| Marketaux | Haber & sentiment | `marketaux.ts` |
| CoinGecko | Crypto metadata | `coingecko.ts` |

**Türkiye Özel — 3 kaynak:**

| Kaynak | Dosya |
|--------|-------|
| TCMB EVDS | `tcmb-evds.ts` |
| KAP bildirim ayrıştırıcı | `kap.ts` |
| TEFAS fon analitiği | `tefas.ts` |

**Kurumsal (Entegre DEĞİL, Gelecek Faz):** Databento, Massive/Polygon, Tiingo, FMP, Matriks IQ — hiçbirinin kodu mevcut değil.

### 8.2 Ek Veri Modülleri

| Modül | Dosya | Veri |
|-------|-------|------|
| **SEC EDGAR** | `src/lib/api/sec.ts` | CompanyTicker, CompanyFacts, RecentFiling, padCIK, rate limiter |
| **ACLED Çatışma** | `src/lib/conflicts/acled.ts` | ConflictEvent, AssetImpact, ConflictSummary |
| **Alpaca Broker** | `src/lib/api/alpaca.ts` | AlpacaAccount, AlpacaPosition, PlaceOrderParams, Bar |
| **CCXT Bridge** | `src/lib/api/ccxt-bridge.ts` | 10+ borsa desteği, isSupported, listSupported, getExchange |

### 8.3 RSS Haber Kaynakları ($0)

`/api/news/rss` üzerinden 8 canlı kaynak: Reuters, Yahoo Finance, CNBC, Financial Times, CoinDesk + bölgesel.

### 8.4 Veri Kalite Hiyerarşisi

- **A-Tier (Canlı, Kurumsal):** Databento, Massive/Polygon — henüz entegre DEĞİL
- **B-Tier (Yarı-Kurumsal):** EODHD, FRED, Alpha Vantage, Finnhub, SEC EDGAR — mevcut
- **C-Tier (Keyless):** Yahoo v8, Binance, Frankfurter, ECB, World Bank, CoinCap, Stooq — mevcut (Yahoo bug'ı hariç)

---

<a id="bölüm-9"></a>
## BÖLÜM 9 — KANTİTATİF FİNANS MOTORU & 30+ GÖSTERGE

### 9.1 IP OPSEC Protokolü

Kesin sayısal eşikler (Hawkes toksisite sınırları, VIX tetikleme seviyeleri, Kelly kaldıraç çarpanları, sektör ağırlıkları) `.env.alpha` konfigürasyondan dinamik yüklenir; açık Markdown'da asla yer almaz.

### 9.2 Teknik Gösterge Kütüphanesi (`src/lib/financial/functions.ts`)

**Trend & Momentum (13 gösterge):**

| Gösterge | Fonksiyon | Parametre |
|----------|-----------|-----------|
| Simple Moving Average | `SMA(data, period)` | Periyot |
| Exponential Moving Average | `EMA(data, period)` | Periyot |
| Wilder RSI | `RSI(data, 14)` | 14-periyot varsayılan |
| MACD | `MACD(data, 12, 26, 9)` | Fast/Slow/Signal |
| Bollinger Bands | `bollingerBands(data, 20, 2)` | Periyot, StdDev |
| VWAP | `VWAP(H, L, C, V)` | Günlük sıfırlama |
| Ichimoku Cloud | `ichimokuCloud(H, L, C, 9, 26, 52)` | Tenkan/Kijun/Senkou |
| ATR | `ATR(H, L, C, 14)` | 14-periyot |
| Stochastic | `stochastic(H, L, C, 14)` | 14-periyot |
| ADX | `ADX(H, L, C, 14)` | 14-periyot |
| OBV | `OBV(C, V)` | — |
| Williams %R | `williamsR(H, L, C, 14)` | 14-periyot |
| Fibonacci Levels | `fibonacciLevels(high, low)` | 7 seviye |

**Risk & Performans Metrikleri (13 gösterge):**

| Metrik | Fonksiyon |
|--------|-----------|
| Sharpe Ratio | `sharpeRatio(returns, riskFreeRate)` |
| Sortino Ratio | `sortinoRatio(returns, riskFreeRate)` |
| Calmar Ratio | `calmarRatio(returns, equity)` |
| Information Ratio | `informationRatio(portfolio, benchmark)` |
| Beta | `beta(asset, market)` |
| Value at Risk | `valueAtRisk(returns, 0.95)` |
| Expected Shortfall (CVaR) | `expectedShortfall(returns, 0.95)` |
| Max Drawdown | `maxDrawdown(equity)` |
| Max Drawdown Duration | `maxDrawdownDuration(equity)` |
| Volatility | `volatility(returns)` |
| Kelly Fraction | `kellyFraction(winRate, avgWin, avgLoss)` |
| Position Size | `positionSize(equity, risk, stopLoss)` |
| Correlation | `correlation(a, b)` |

**Dönüşüm Yardımcıları:** `returns()`, `logReturns()`, `cumulativeReturns()`, `heikinAshi()`

### 9.3 Quant Matematik Modelleri

1. **Bayesyen IASAM Rejim Durum Makinesi:** Hamilton (1989) ve Ang-Bekaert (2002) yaklaşımlarıyla rejim geçiş olasılıkları.
2. **James-Stein & Ledoit-Wolf Büzülmeli Kelly Kriteri:** w* = κ · Σ_LW^(-1)(μ_JS - r·1)
3. **100.000-Yollu Sobol Quasi-Monte Carlo & CVaR:** Kuyruk riski ölçümü, %99 CVaR.
4. **Hawkes Öz-Uyarımlı Süreç & Almgren-Chriss İcra:** Flash-crash ve optimal dilim.

### 9.4 Backtest Disiplini (López de Prado Kuralları)

1. **CPCV (Combinatorial Purged Cross-Validation):** Bilgi sızıntısı önleme, en az 6 ay embargo.
2. **DSR (Deflated Sharpe Ratio):** Seçim yanlılığını düzelten cezalandırılmış Sharpe.
3. **Survivorship Bias Filtresi:** Delist/iflas/birleşmiş şirketler dahil.
4. **İşlem Maliyeti Gerçekçiliği:** Komisyon + bid-ask + Almgren-Chriss slippage zorunlu.

**İmplementasyon:** `backtest-guard.ts` + `backtest-guard.test.ts` (çalışan)

---

<a id="bölüm-10"></a>
## BÖLÜM 10 — GEOFİNANCİALSİGNAL SİSTEMİ & 7 BÖLGESEL MASA

### 10.1 GeoFinancialSignal Tip Sistemi (`geoFinancialBridge.ts`)

```typescript
type AssetCategory = "ALL" | "EQUITIES" | "COMMODITIES" | "CRYPTO" | "FX_RATES" | "CYBER";
type HistoricalCorrelation = "TYPICALLY_UP" | "TYPICALLY_DOWN" | "VOLATILE";

interface GeoFinancialSignal {
  id: string;
  title: string;
  source: string;
  assetCategory: Exclude<AssetCategory, "ALL">;
  primaryTicker: string;
  relatedTickers: string[];
  affectedBourse: string;
  lat: number; lon: number;
  severity: number; // 0–100
  causalMechanism: string;
  historicalCorrelation: HistoricalCorrelation;
  satelliteMode: "OPTICAL_RGB" | "SAR_RADAR" | "THERMAL_FIRMS";
  timestampSec: number;
}
```

**Ticker Normalizasyon:** `normalizeSignalTicker()` — ham feed tickerlerini (ör. `BZ=F (Brent)` → `BRENT`) NUR iç formatına çevirir. 15+ alias tanımlı.

**Veri Kaynakları:** `orbitalIntelligenceFeeds.ts` (OSINT), `mineralResources.ts` (maden), `deepEarthExplorationEngine.ts` (jeofizik), `maritime-ais.ts` (boğaz AIS), `globalBourseData.ts` (borsa)

### 10.2 3 Eksende Küre Katman Kontrolü

1. **Üst Şerit** = `AssetCategory` filtreleme (`ALL | EQUITIES | COMMODITIES | CRYPTO | FX | CYBER`)
2. **Alt Sekme** = `CommandIntelligenceLayer` (`FINANCIAL_MATRIX | COMMODITIES_SUBSURFACE | CYBER_WARFARE | SOVEREIGN_OSINT`)
3. **Görsel Shader** = `SensorMode` (`TRUE_COLOR | FLIR_THERMAL | CYBER_NIGHT | DEFCON_WAR_ROOM`)

### 10.3 7 Bölgesel Egemen Masa (`regional-desks.ts`)

| # | Masa | Dil | Merkez Bankası | Endeks | Para Birimi | Düzenleyici |
|---|------|-----|----------------|--------|-------------|-------------|
| 1 | 🇬🇧/🇺🇸 **EN** | İngilizce | Fed | S&P 500, Dow, Nasdaq | USD | SEC |
| 2 | 🇩🇪 **DE** | Almanca | ECB/Bundesbank | DAX 40, Euro Stoxx 50 | EUR | BaFin |
| 3 | 🇯🇵 **JA** | Japonca | BOJ | Nikkei 225 | JPY | JFSA |
| 4 | 🇨🇳 **ZH** | Çince | PBOC | CSI 300, HKEX | CNY/HKD | CSRC |
| 5 | 🇦🇪/🇸🇦 **AR** | Arapça | CBUAE/SAMA | Tadawul, DFM | AED/SAR | — |
| 6 | 🇪🇸/🇲🇽 **ES** | İspanyolca | BdE/Banxico | IBEX 35, BMV | EUR/MXN | CNMV |
| 7 | 🇹🇷 **TR** | Türkçe | TCMB | BIST 100 | TRY | SPK |

Her masanın `RegionalDeskConfig` yapısı: `centralBank` (name, acronym, policyRatePct, inflationRatePct, policyStance), `sovereign10YYieldPct`, `currencyPair`, `benchmarkIndices[]`, `regulatoryBody`, `topSovereignAssets[]`, `recentDisclosures[]`.

**API:** `/api/market/regional` → `RegionalDeskPanel.tsx` + `GlobalMarketsPanel.tsx`
**Test:** `regional-desks.test.ts` (çalışan)

---

<a id="bölüm-11"></a>
## BÖLÜM 11 — DONANIM, ALTYAPI & DEVOPS

### 11.1 Donanım Topolojisi

| Makine | Rol | Özellikler | Sınırlamalar |
|--------|-----|------------|--------------|
| **Windows Laptop** | Geliştirme & test | i5-7200U, 7.87GB RAM, Intel HD 620, SSD | GPU yok, paylaşımlı VRAM ~1.7GB max |
| **quark19** | İçerik fabrikası + batch hesaplama | i5-4590, 3.7GB RAM, GPU yok, 1.5TB NFS | sudo/apt-get yok, Mathematica 13.2 mevcut |

### 11.2 Bulut Altyapı

| Katman | Teknoloji | Maliyet |
|--------|-----------|---------|
| **Hosting** | Vercel Pro (Edge) | ~$20/ay |
| **Veritabanı** | Supabase PostgreSQL (RLS) + TimescaleDB | ~$25/ay |
| **Cache** | Upstash Redis | ~$10/ay |
| **CDN / Depo** | Cloudflare R2 (10GB ücretsiz) | $0 |
| **Ödeme** | Stripe (birincil) + LemonSqueezy | İşlem bazlı |

### 11.3 Veritabanı Mimarisi (3 Katman)

1. **OLTP & Kimlik:** Supabase PostgreSQL — kullanıcı, portföy, RLS politikaları
2. **Zaman Serisi:** TimescaleDB (PostgreSQL extension) — OHLCV mumları, makro seriler
3. **Büyük Veri (Faz 2):** ClickHouse + istemci DuckDB — yüksek hacimli tick backtesti

### 11.4 WebGL Bütçesi (Intel HD 620)

- Max texture: 8192×8192
- Max draw calls/frame: ~500 (performans düşüşü 200+ sonrası)
- **Çift WebGL Kuralı:** Three.js + MapLibre aynı anda TEHLİKELİ → `pauseThreeRender()` ile sıralı kullanım zorunlu
- Mobil (<768px): WebGL otomatik unmount → 2D SVG WorldHeatMap fallback

### 11.5 Electron Masaüstü (Gelecek Faz)

`src/lib/electron/bridge.ts` ile masaüstü uygulaması altyapısı mevcut:
- `NurBridge` interface: `openUrl`, `getAppVersion`, `showNotification`, `isOnline`, `getPlatform`
- `isDesktop` flag ile Electron/Web ayrımı
- Çoklu monitör desteği (Institutional tier)

### 11.6 Test Disiplini

- **Framework:** Vitest
- **Mevcut test dosyaları:** 39
- **Kapsam alanları:** backtest-guard, omni-engine, regional-desks, briefing-engine, ncc-engine, taxCalculatorEngine, retirementPlannerEngine, geoFinancialBridge, omnichannelCatalog, retailShield, disclaimers, compliance + daha fazla
- **Kural:** Her yeni modülün `.test.ts` dosyası zorunludur

---

<a id="bölüm-12"></a>
## BÖLÜM 12 — GÜVENLİK, REGÜLASYON & IP

### 12.1 Perakende Siber Shield (`retailShield.ts`) — 3 Ücretsiz Araç

Kurumsal MDR yanında bireysel trader'a hemen çalışan ücretsiz araçlar:

1. **Borsa API & Hesap Güvenlik Skoru** — 2FA kontrolü, çekim izni bayrağı, IP whitelist puanı
2. **Phishing URL & Homoglyph Tarayıcısı** — typosquatting / Punycode tespiti, bilindik borsa domain listesi
3. **Portföy Borsa Yoğunlaşma İfşa Raporu** — tek borsa risk analizi

**Test:** `retailShield.test.ts` (çalışan)

### 12.2 Regulatory Audit Sentinel (`regulatory-audit-sentinel.ts`)

- `runAutonomousRegulatoryAudit()` — kod tabanını otomatik tarar
- `CANONICAL_MAX_SUPPLY_NUR = 54_751_113` — sabit arz doğrulaması
- `CANONICAL_SINGLE_ORDER_CAP_USD = 100_000` — tekil emir üst limiti
- Compliance disclaimer doğrulaması (`disclaimers.ts` + `disclaimers.test.ts`)

### 12.3 EU AI Act Madde 50 (2 Ağustos 2026 Uyum)

1. **Görsel Rozet:** Her video/canlı yayında min. 20px "AI-Synthesized Financial Content / Yapay Zeka ile Üretilmiştir" filigranı
2. **Makinece Okunabilir Metadata:** C2PA 2.1 + IPTC dijital köken
3. **İlk Temas Bildirimi:** AI asistanı yapay zeka olduğunu açıkça beyan eder

### 12.4 WCAG 2.1 AA Erişilebilirlik

- Metin: minimum 4.5:1, UI bileşenleri: 3:1 kontrast
- Tam klavye Tab erişim döngüsü
- Fiyat değişimlerinde renk körlüğüne uygun ▲/▼ çift kodlama

### 12.5 Doğal Dil Emir Güvenlik Zinciri (§32 KWG)

`"buy 10 NVDA"` gibi doğal dil talepleri asla otomatik emre dönüşmez:
1. AI Intent Parse → 2. Standart Emir Fişi Önizlemesi (NAV Risk Kontrollü) → 3. Kullanıcının Fiziksel <GO> Onayı

### 12.6 Dış Servis Anahtarları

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

<a id="bölüm-13"></a>
## BÖLÜM 13 — 57 API ROTASI KATALOĞU

### 13.1 Piyasa Verisi (11 rota)

| Rota | Kaynak |
|------|--------|
| `/api/market-data` | Ana piyasa verisi |
| `/api/market/ohlcv` | OHLCV mumları (Yahoo v8 / EODHD) |
| `/api/market/keyless` | Keyless feeds (Binance, Frankfurter, ECB, WB, CoinCap, Stooq) |
| `/api/market/regional` | 7 bölgesel masa verisi |
| `/api/market/turkey` | TCMB EVDS, KAP, TEFAS |
| `/api/historical-data` | Tarihsel zaman serisi |
| `/api/exchange-stocks` | Borsa hisse listesi |
| `/api/global-markets` | Küresel piyasa özeti |
| `/api/economic-data` | Makro ekonomik göstergeler |
| `/api/indicators` | Teknik gösterge hesaplama |
| `/api/screener` | Hisse tarama motoru |

### 13.2 Quant & Backtest (5 rota)

| Rota | Kaynak |
|------|--------|
| `/api/quant/backtest` | CPCV + DSR backtest motoru |
| `/api/quant/iasam-signals` | Bayesyen rejim sinyalleri |
| `/api/quant/sec-facts` | SEC EDGAR bilanço verisi |
| `/api/quant/open-signals` | Açık araştırma sinyalleri |
| `/api/quant/sovereign-v6` | Egemen analiz motoru |
| `/api/backtest` | Alternatif backtest endpoint |

### 13.3 AI & Brifing (4 rota)

| Rota | Kaynak |
|------|--------|
| `/api/ai/analyze` | AI analiz motoru |
| `/api/ai/briefing` | Sesli brifing scripti |
| `/api/ai/tts` | msedge-tts ses sentezi (13 dil) |
| `/api/ai/nur-router` | Omni-Command yönlendirme |

### 13.4 Haber & İçerik (4 rota)

| Rota | Kaynak |
|------|--------|
| `/api/news/rss` | RSS haber akışı (8 kaynak) |
| `/api/news-feed` | Haber akışı |
| `/api/content` | İçerik yönetimi |
| `/api/social` | Sosyal medya entegrasyonu |

### 13.5 Güvenlik & İstihbarat (4 rota)

| Rota | Kaynak |
|------|--------|
| `/api/cyber-threats` | Siber tehdit radarı |
| `/api/nuclear-seismic` | Nükleer/sismik izleme |
| `/api/conflicts` | ACLED çatışma verileri |
| `/api/geo` | Jeopolitik veri |

### 13.6 Ticaret & Ödeme (5 rota)

| Rota | Kaynak |
|------|--------|
| `/api/trading/order` | Emir hazırlama (§32 KWG uyumlu) |
| `/api/billing/checkout` | Stripe ödeme |
| `/api/verify-payment` | Ödeme doğrulama |
| `/api/verify-invitation` | Sovereign davet HMAC |
| `/api/verify-sovereign-key` | Sovereign anahtar doğrulama |

### 13.7 Sistem & Sağlık (7 rota)

| Rota | Kaynak |
|------|--------|
| `/api/system-health` | Genel sistem sağlığı |
| `/api/health/broker` | Broker bağlantı durumu |
| `/api/health/db` | Veritabanı sağlığı |
| `/api/health/stream` | Veri akışı durumu |
| `/api/health/swarm` | Swarm telemetri |
| `/api/ingest-all` | Toplu veri alımı |
| `/api/quant/ingest` | Quant veri alımı |

### 13.8 Özel Modüller (9 rota)

| Rota | Kaynak |
|------|--------|
| `/api/fundamentals` | Bilanço & temel analiz |
| `/api/graphify/query` | Graphify sorgu |
| `/api/graphify/view` | Graphify görselleştirme |
| `/api/media/pipeline` | Medya pipeline |
| `/api/reports/daily` | Günlük rapor üretimi |
| `/api/research/digest` | Araştırma özeti |
| `/api/depin/ncc` | NCC kredi motoru |
| `/api/youtube` | YouTube API |
| `/api/execute` | Kod çalıştırma (sandboxed) |

### 13.9 Eski/Temizlenecek (7 rota)

| Rota | Sorun |
|------|-------|
| `/api/fleet` | Mining fleet — SİLİNMELİ |
| `/api/fleet/orchestrator` | Mining orkestratör — SİLİNMELİ |
| `/api/umay/sweep` | Vault sweep — SİLİNMELİ |
| `/api/umay/bridge` | Token bridge — SİLİNMELİ |
| `/api/cron/vault-sweep` | Cron vault — SİLİNMELİ |
| `/api/alerts` | Mevcut ama bağlanmamış |

---

<a id="bölüm-14"></a>
## BÖLÜM 14 — BİRLEŞİK SPRİNT YOL HARİTASI

### 14.1 Mevcut Durum Özeti

| Metrik | Gerçek Sayı |
|--------|-------------|
| API rotaları | 57 (50 aktif + 7 temizlenecek) |
| Panel bileşenleri | 31/32 |
| Entegre veri kaynağı | 16 (7 keyless + 6 keyli + 3 TR) |
| Test dosyaları | 39 |
| Finansal gösterge | 30+ |
| Bölgesel masa | 7 |
| AI beyni | 5 |
| Omni-Command kodu | 20+ |
| Mining/DePIN kalıntısı olan dosya | 47 |

### 14.2 Web Sprint 0 — Acil Site Düzeltmeleri (1 Hafta)

- [ ] `layout.tsx` scroll bug düzeltmesi (h-screen → terminal'e taşı)
- [ ] `impressum/page.tsx` §5 DDG ihlali temizliği
- [ ] Domain tutarlılığı (nurfinans.com kanonik)
- [ ] `robots.ts` → `/admin/` engellemesi
- [ ] `layout.tsx` title ve keywords düzeltmesi
- [ ] Statik fiyat referansları temizliği
- [ ] DePIN tab $NUR referansları temizliği

### 14.3 Terminal Sprint T0 — Acil Hukuk + Veri + Kablo (1 Hafta)

- [ ] 7 mining/fleet API rotası silme (`/api/fleet/*`, `/api/umay/*`, `/api/cron/vault-sweep`)
- [ ] `DownloadAppModal.tsx` mining bloku silme
- [ ] `AIQuantCopilot.tsx` → `/api/trading/order` bypass kapatma + sunucu key 403
- [ ] `CyberThreatRadar`, `NuclearSeismic`, `PortfolioIntelligenceBar`, `NURTerminal`, `Options` yasal metin
- [ ] `PricingPanel.tsx` "Managed Portfolios" tamamen silme + BaFin bildirimi yerleştirme
- [ ] `yahoo-finance.ts:29,60` çift `/finance/` fix
- [ ] `NewsFeedPanel` → `/api/news/rss` bağlantısı
- [ ] `FloatingWindowManager` mount + `popoutToNativeWindow` fix
- [ ] `/terminal` `page.tsx` + `layout.tsx` oluşturma

### 14.4 Terminal Sprint T1 — Performans Kurtarma (1 Hafta)

- [ ] `NurEarth3DGlobe` VRAM leak + RAF + scene.traverse dispose
- [ ] `GoogleEarth3DMapLibre` `pauseThreeRender` senkronizasyonu
- [ ] `NurChart` JSON.stringify(markers) düzeltme + 60s SWR önbellek
- [ ] `DashboardPanel` ClockDisplay izolasyonu
- [ ] 35+ panele `next/dynamic({ ssr: false })`
- [ ] `next.config.ts` 308 redirect
- [ ] `useIDEStore` userTier + TierGateOverlay + conversionSource telemetri

### 14.5 Terminal Sprint T2 — 6-Workspace & AI Copilot (2 Hafta)

- [ ] `WorkspaceNavigation` → 6 kanonik workspace (32/32 panel tam kapsam)
- [ ] `Alt+1..6` workspace kısayolları
- [ ] `AIQuantCopilot` + `VoiceQuantConcierge` → OpenRouter/Ollama gerçek pipeline
- [ ] `briefing-generator` gerçek veri bağlantısı
- [ ] Canlı tab başlığı + dinamik favicon
- [ ] `RetailShield` bileşenlerini `/cyber-defense` sayfasına bağlama

### 14.6 Terminal Sprint T3 — Globe-Newsroom Entegrasyonu (2 Hafta)

- [ ] `NewsStreamPanel` video akışı paneli
- [ ] Story Arc sidebar (ACTIVE/COOLING/CLOSED)
- [ ] Üçlü Senkronizasyon (küre + chart + haber)
- [ ] TopBar VIX ≥ 30 Rejim Monitörü
- [ ] Portföy Pulse alt bar
- [ ] PWA Service Worker Web Push

### 14.7 Terminal Sprint T4 — Temizlik & Mobil (1 Hafta)

- [ ] Kalan $NUR/PoUW/mining kalıntılarının tamamen silinmesi (47 dosya)
- [ ] prop-* SKU tamamen silme
- [ ] Mobil 2D SVG WorldHeatMap + alt dock
- [ ] Çoklu pencere/monitör senkronizasyonu
- [ ] Kişisel Risk Sandbox & CSV PnL Günlüğü

### 14.8 Medya Fazları

- **Faz 0 (Paralel, $0):** quark19 otonom Shorts fabrikası başlatma
- **Faz 1 (10+ Pro sonrası):** Bulut GPU avatar
- **Faz 2 (50+ Pro sonrası):** Canlı yayın
- **Faz 3 (200+ Pro sonrası):** 7 dil tam otonom ağ + NUR Social

### 14.9 İlk 90 Gün Başarı Metriği

Tek hedef: **Hatasız Build + 0 yasal risk + İlk 10 ödeyen Stripe müşterisi (> €500 MRR)**

---

<a id="bölüm-15"></a>
## BÖLÜM 15 — MODÜLER ŞARTNAME ENDEKSİ

### 15.1 Nihai Blueprint'ler (Kanonik)

| Dosya | Kapsam | Durum |
|-------|--------|-------|
| [`NUR_MEDIA_TOTAL_DOMINANCE_V3.md`](./NUR_MEDIA_TOTAL_DOMINANCE_V3.md) | Globe-Newsroom, 35+ platform medya stratejisi | **Kanonik** |
| [`NUR_WEBSITE_BLUEPRINT_V2.md`](./NUR_WEBSITE_BLUEPRINT_V2.md) | 14-rota site + 8 hata düzeltmesi + fazlı yol haritası | **Kanonik** |
| [`NUR_TERMINAL_BLUEPRINT_V2.md`](./NUR_TERMINAL_BLUEPRINT_V2.md) | Bloomberg analizi + walled garden + 7-hafta sprint | **Kanonik** |

### 15.2 Bağımsız Teknik Spec'ler (Hâlâ Geçerli)

| Dosya | Kapsam | Satır |
|-------|--------|-------|
| [`NUR_CHART_PROFESSIONALIZATION_V1.md`](./NUR_CHART_PROFESSIONALIZATION_V1.md) | lightweight-charts v4.2.2 Canvas2D chart detay spec'i | 815 |
| [`NUR_DYNAMIC_3D_GEO_FINANCIAL_V1.md`](./NUR_DYNAMIC_3D_GEO_FINANCIAL_V1.md) | Dinamik 3D küre Auto-Director, chart senkronizasyonu | 137 |
| [`NUR_SUBSURFACE_COMMODITIES_V1.md`](./NUR_SUBSURFACE_COMMODITIES_V1.md) | Jeofizik emtia küre katmanı | 39 |
| [`NUR_SOVEREIGN_OSINT_SUITE_V1.md`](./NUR_SOVEREIGN_OSINT_SUITE_V1.md) | Egemen OSINT modülü | 32 |
| [`NUR_FINANCIAL_CYBER_DEFENSE_V1.md`](./NUR_FINANCIAL_CYBER_DEFENSE_V1.md) | Finansal siber savunma modülü | 50 |
| [`NUR_UNIFIED_PHD_REVENUE_STRATEGY_V1.md`](./NUR_UNIFIED_PHD_REVENUE_STRATEGY_V1.md) | 12 gelir kanalı, hukuk, prop challenge detayı | 673 |
| [`NUR_MEDIA_SOCIAL_EMPIRE_V4.md`](./NUR_MEDIA_SOCIAL_EMPIRE_V4.md) | Sosyal medya ağı (Faz 3) | 132 |

### 15.3 Sentez & Uygulama Planları (Referans)

| Dosya | Kapsam |
|-------|--------|
| [`NUR_HOLISTIC_ARCHITECTURE_MASTER_V6.md`](./NUR_HOLISTIC_ARCHITECTURE_MASTER_V6.md) | 7-motor flywheel, sprint 1-5 detay, çakışma çözümleri |
| [`NUR_EXECUTION_MASTER_V7.md`](./NUR_EXECUTION_MASTER_V7.md) | Gerçekçi mühendislik anayasası, perakende siber shield |
| [`NUR_FINAL_SYNTHESIS_BOARD_V1.md`](./NUR_FINAL_SYNTHESIS_BOARD_V1.md) | v6.0→v7.0 delta kararları |

### 15.4 Arşiv (Kapsamlanmış)

| Dosya | Kapsamlayan |
|-------|-------------|
| `NUR_MEDIA_OMNICHANNEL_LEADMAGNET_V1.md` | Media V3 |
| `NUR_MEDIA_EMPIRE_BLUEPRINT_V2.md` | Media V3 |
| `NUR_MEDIA_STRATEGY_V1.md` | Media V3 |
| `NUR_WEBSITE_BLUEPRINT_V1.md` | Website V2 |
| `NUR_TERMINAL_BLUEPRINT_V1.md` | Terminal V2 |
| `NUR_TERMINAL_BLUEPRINT_CLAUDE_V1.md` | Terminal V2 |

### 15.5 Eksik Dosya

`NUR_COMPREHENSIVE_LAUNCH_STRATEGY.md` — referans var ama dosya mevcut değil. İçeriği bu MASTER'ın §2 (gelir modeli), §3 (flywheel) ve §14 (yol haritası) bölümlerinde kapsamlanmıştır.

---

## KOD TABANI İSTATİSTİKLERİ (Doğrulanmış — 11 Kasım 2026)

| Metrik | Sayı |
|--------|------|
| API rotaları (`src/app/api/**/route.ts`) | **57** (50 aktif + 7 temizlenecek) |
| Panel bileşenleri (`*Panel*.tsx`) | **31** |
| Tanımlı PanelView tipi (`types/index.ts`) | **32** |
| Entegre veri kaynağı | **16** (7 keyless + 6 keyli + 3 TR) |
| Test dosyaları (`*.test.ts`) | **39** |
| Finansal gösterge fonksiyonu (`functions.ts`) | **30+** (13 trend/momentum + 13 risk/perf + 4 dönüşüm) |
| msedge-tts dil/ses profili | **13 dil / 26 ses** |
| Bölgesel piyasa masası | **7** (EN, DE, JA, ZH, AR, ES, TR) |
| AI beyni | **5** (Flash, DeepReason, QuantCoder, MacroGeo, Council) |
| Omni-Command kanonik komut | **20+** |
| GeoFinancialSignal AssetCategory | **6** (ALL, EQUITIES, COMMODITIES, CRYPTO, FX_RATES, CYBER) |
| Gelir kanalı (yasal) | **10** (2 yasak kanal dahil değil) |
| Mining/DePIN kalıntısı olan dosya | **47** (temizlik bekliyor) |

---

*© 2026 NUR Finance (`nurfinans.com`). Bu belge projenin tek ve kanonik hakikat kaynağıdır.*
*Disclaimer: Nur Finance stellt Research und Werkzeuge bereit — keine Anlageberatung und keine Vermögensverwaltung.*
