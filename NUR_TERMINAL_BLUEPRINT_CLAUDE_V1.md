# NUR_TERMINAL_BLUEPRINT_CLAUDE_V1.md
**Bloomberg-Killer Walled Garden Terminal Mimarisi — Rekabet Analizi, Adli Kod Doğrulama & Uygulama Yol Haritası**

> **Tarih:** 2026-11-11
> **Yazar:** Claude Opus (3 paralel ajan sentezi: Kod Doğrulama, Bloomberg/Reuters Analizi, Walled Garden Mimari)
> **Durum:** Strateji & Mühendislik Yol Haritası (**Uygulama kodu henüz değiştirilmedi**)
> **Referans:** `NUR_TERMINAL_BLUEPRINT_V1.md` (Antigravity, 6-PhD), `NUR_MEDIA_TOTAL_DOMINANCE_V3.md`, `NUR_WEBSITE_BLUEPRINT_V1.md`
> **Yasal Çerçeve:** §32 KWG Non-Custodial "Hilfsmittel" — NFS araştırma+araç+yazılım satar, müşteri parası yönetimi **YASAK**.

---

## 0. Antigravity V1 vs Claude V1 — Bu Belge Neyi Ekliyor?

Antigravity'nin 6-PhD denetimi kod seviyesinde **gerçek ve kritik** bulgular çıkardı. Bağımsız doğrulamamız:

| Antigravity İddiası | Doğrulama Sonucu | Detay |
|---|---|---|
| Yahoo Finance çift `/finance/` URL | **DOĞRU** | `yahoo-finance.ts:29,60` — tüm keyless veri sessizce `Math.sin`'e düşüyor |
| VRAM leak — sahne her `autoRotate`'te rebuild | **DOĞRU** | 500 satırlık `useEffect`, cleanup sadece `renderer.dispose()`, her tıklamada sahne yeniden kuruluyor |
| 5sn API fırtınası | **KISMEN** | `JSON.stringify(markers)` riski gerçek ama interval 20-45sn (5sn değil, Antigravity abartmış) |
| `/terminal` 404 | **KISMEN** | Root `page.tsx` yok ama `/terminal/pro` ve `/terminal/free` çalışıyor (Antigravity bunu atlamış) |

**Antigravity'nin kapsAMADIĞI ve bu belgenin eklediği 5 kritik boyut:**

1. **Rekabet Analizi** — Bloomberg ($31,980/yıl), Reuters Eikon, TradingView hiçbiri incelenmemiş
2. **Walled Garden Stratejisi** — "Kullanıcı neden NUR'dan çıkmasın?" sorusuna cevap yok
3. **Globe-Newsroom Terminal Entegrasyonu** — 3D küre + chart + haber üçlü senkronizasyonu (Bloomberg'de yok)
4. **"Always Open" Mimari** — Service Worker, canlı tab başlığı, ses bildirimi, dinamik favicon
5. **Psikolojik Bağımlılık Döngüsü** — VIX Guard + sabah brifing + jeopolitik alarm → "bizsiz trade edemem" hissi

Antigravity'nin tüm kod bulgularını kabul edip sprint planına dahil ediyoruz. Ama terminal sadece "bug fix + workspace düzeni" değil — **Bloomberg'i yenecek bir walled garden silahı** olmalı.

---

## 1. Rakip Analizi: Bloomberg Neden Yenilmez Sanılıyor?

### 1.1 Bloomberg Terminal — $31,980/Yıl Bağımlılık Makinesi

Bloomberg'in ~320.000-350.000 abonesi var ve neredeyse hiçbiri iptal etmiyor. Üç sebebi:

**Ağ Etkisi (IB Chat):** Instant Bloomberg, Wall Street'in de facto mesajlaşma ağı. Günde ~30 milyon mesaj. OTC bond piyasasında fiyat keşfi bile IB üzerinde yapılıyor. JPMorgan ve Goldman Sachs, Symphony'yi rakip olarak kurdu ama IB'nin ağ etkisini kıramadı. "IB'de değilsen, bana ulaşamazsın" mantığı çalışıyor.

**İş Akışı Tutsaklığı (Workflow Captivity):** 15.000+ fonksiyon ama ortalama kullanıcı ~29 tanesini kullanıyor. O 29 fonksiyon yıllar içinde kas hafızasına işleniyor — F-tuşları, GO komutu, LAUNCHPAD düzeni. Başka terminale geçmek = yeni dil öğrenmek.

**Walled Garden:** E-posta (MSG), chat (IB), haber (NEWS), veri çekme (BDH/BDP), analiz (PORT, CACS), emir girişi (EMSX) — hepsi tek pencerede. Dışarı çıkma sebebi yok.

**Fiyat Kilidi:** 2 yıl zorunlu kontrat. 2016'da $24K iken 2025'te $31,980'e çıktı (+%33). İptal cezası yüksek.

### 1.2 Reuters Eikon (LSEG Workspace) — Ucuz = Yapışkan Değil

| Kriter | Bloomberg | LSEG Workspace |
|--------|-----------|----------------|
| Fiyat | $31,980/yıl | $3,600-$22,000/yıl |
| Kontrat | 2 yıl min. | 1 yıl min. |
| Chat ağı | IB (dominant) | Messenger (küçük) |
| Güçlü alan | Fixed income | FX & breaking news |
| Stickiness | Çok yüksek | **Düşük** — ucuz olunca geçiş kolay |

**Ders:** Ucuzluk tek başına avantaj değil. Kullanıcıyı tutan şey fiyat değil, **çıkma maliyeti** (switching cost). Eikon ucuz ama yapışkan değil çünkü ağ etkisi yok.

### 1.3 TradingView — Sosyal Katman Dersi

TradingView, Bloomberg'in IB Chat'ini "demokratize" etti:
- Günde ~1,400 chart idea + 1,250 snapshot paylaşımı
- Profil sistemi, reputation scoring, takip/beğeni
- Chart üzerinde live streaming
- Minds: Sembol bazlı sohbet

**Ders:** Retail kullanıcı için sosyal katman güçlü yapıştırıcı. NUR bunu paper trading ligi + anonim liderlik tablosu ile yapabilir.

### 1.4 Gamification Uyarısı — §32 KWG Sınırları

Robinhood/eToro taktikleri (confetti, copy trading, leaderboard, push FOMO):
- **Confetti:** İşlem sonrası kutlama → dürtüsel trading teşviki → §32 KWG riski
- **Copy Trading:** Otomatik kopyalama → Vermögensverwaltung = lisanssız portföy yönetimi → **YASAK**
- **FOMO Push:** "Hissen %5 arttı!" → Anlageberatung riski

**NUR KURALI:** Bu taktiklerin hiçbiri uygulanmaz. Paper trading ligi olabilir (gerçek para yok = regülasyon yok) ama "en çok kazanan" sıralaması **gösterilmez** (riskli davranış teşviki riski).

---

## 2. NUR Terminal Vizyonu: Bloomberg'i 5 Noktada Geçmek

### 2.1 Bloomberg'de Olan, Bizde de Olacak 5 Şey

| Bloomberg | NUR Karşılığı | Yasal Durum |
|-----------|---------------|-------------|
| **IB Chat** (mesajlaşma) | NUR Chat — terminal içi, sadece NUR aboneleri arası (Faz 2) | ✅ Mesajlaşma = araç |
| **NEWS** (haber) | NUR Media — Globe-Newsroom entegrasyonu + otomatik video | ✅ Haber = araç |
| **PORT** (portföy analizi) | NUR Portfolio Tracker — gösterim, yönetim DEĞİL | ✅ Gösterim serbest |
| **LAUNCHPAD** (özel düzen) | Drag-and-drop workspace + FloatingWindowManager | ✅ Araç |
| **GO** (omni-search) | `Ctrl+Space` NUR GO — ticker, komut, haber araması | ✅ Araç |

### 2.2 Bloomberg'de Olan, Bizde OLMAYACAK 1 Şey

| Bloomberg | NUR | Sebep |
|-----------|-----|-------|
| **EMSX** (emir girişi & yönlendirme) | ❌ **YOK** | §32 KWG: Müşteri emri yönlendirmek = lisanssız aracılık = **cezai**. OMS/EMS sadece BYOAPI Sandbox modunda (kullanıcı kendi broker anahtarını girer, NUR hiçbir zaman müşteri emrine aracılık etmez). |

### 2.3 Bloomberg'de OLMAYIP Bizde Olacak 5 Şey — Rekabet Avantajımız

**1. 3D Jeopolitik Küre (NUR Earth)**
Bloomberg'in düz haritası yok. Bizim MapLibre 3D Globe + Three.js küremiz gerçek zamanlı jeopolitik olayları küre üzerinde gösterir. `flyTo` animasyonlarıyla Tayvan'dan Hürmüz'e, 136 taktik birimle. Görsel etki = "bu başka bir seviye" hissi.

**2. Globe ↔ Chart ↔ Haber Üçlü Senkronizasyonu**
Bir Story Arc'a tıklandığında üç şey aynı anda olur:
- MapLibre küre `flyTo` ile bölgeye döner
- `GeoFinancialSignal` + `historicalCorrelation` üzerinden ilişkili ticker'lar NurChart'a yüklenir
- Haber detay paneli açılır (Globe-Newsroom video dahil)

Bloomberg'de bu üçlü senkronizasyon **mevcut değil**. Onların haberi ve chart'ı farklı ekranlarda, küreleri hiç yok. Bu NUR'un #1 silahı.

**3. AI Copilot (LLM Bazlı)**
Bloomberg'in AI'ı 2026 itibarıyla sınırlı. NUR'un OpenRouter `:free` (DeepSeek, Qwen, Llama) üzerinden çalışan Copilot'u, `historicalCorrelation` verisini kullanarak "Bu VIX seviyesinde tarihsel olarak ne oldu?" gibi soruları yanıtlar. **Tavsiye değil, araştırma aracı.**

**4. Otomatik Video Haber Üretimi**
Terminal içinde gömülü video player'da Globe-Newsroom'un Pillow + edge-tts + FFmpeg pipeline'ından ürettiği 8-sahne haber videoları oynar. Başka hiçbir terminalde yok.

**5. Ücretsiz Başlangıç (€0 Observer)**
Bloomberg $31,980/yıl, Reuters Eikon $3,600+/yıl. NUR Observer tier €0 ile başlar: 15-dakika gecikmeli veri, 8 çekirdek panel, reklamsız. Progressive access ile Pro'ya (€49/ay) geçiş doğal bir adım. **Giriş bariyeri sıfır.**

---

## 3. Mevcut Kod Durumu — Doğrulanmış Bulgular

### 3.1 Kırık Rotalar & Kablolar

| Bulgu | Durum | Kanıt |
|-------|-------|-------|
| `/terminal` root 404 | **Doğru** | `src/app/terminal/page.tsx` ve `layout.tsx` mevcut değil |
| `/terminal/pro` ve `/terminal/free` çalışıyor | **Doğru** | Her iki dosya da mevcut (`src/app/terminal/pro/page.tsx`, `src/app/terminal/free/page.tsx`) |
| `FloatingWindowManager` mount edilmemiş | **Doğru** (Antigravity) | Terminal kabuğunda `<FloatingWindowManager>` çağrısı yok |
| `popoutToNativeWindow` yanlış URL | **Doğru** (Antigravity) | `useIDEStore.ts:687` → `/?popout=` (pazarlama sayfası), olması gereken: `/terminal?popout=` |
| 32 `PanelView` tanımlı, 14'ü workspace'te | **Doğru** | `src/types/index.ts:73-105`: 32 tip. `WorkspaceNavigation.tsx`: sadece 14 panel 3 workspace'te |

### 3.2 Performans Çökme Tuzakları (i5-7200U / Intel HD 620 / 7.87GB RAM)

| Bulgu | Doğrulama | Detay |
|-------|-----------|-------|
| **VRAM Sızıntısı** (`NurEarth3DGlobe.tsx`) | **DOĞRU** | Tek useEffect (satır 821-1318): WebGLRenderer, 3500 yıldız, Earth küre (64x64 segment), atmosfer, bulutlar, 136 askeri birim, nükleer tesisler, SIGINT uçak izleri, NASA FIRMS, sınır çizgileri — hepsi tek blokta. Bağımlılık: `[viewportMode, autoRotate]`. Cleanup sadece `renderer.dispose()` — geometry, material, texture dispose YOK. Her mouse tıklaması `setAutoRotate(false)` → sahne yeniden kuruluyor, eski kaynaklar RAM/VRAM'de kalıyor. |
| **RAF Boş Döngü** | **DOĞRU** (Antigravity) | `requestAnimationFrame(animate)` çağrısı `pauseThreeRenderRef` kontrolünden önce → duraklatılsa bile 60Hz CPU yakıyor |
| **API Storm** (`NurChart.tsx`) | **KISMEN DOĞRU** | `JSON.stringify(markers)` bağımlılık dizisinde → marker referansı her render'da yenilenirse `loadData` tetiklenir. Ama interval 20-45sn, 5sn değil. Gerçek risk: markers instabilitesi + loadData recreation |
| **Bundle Şişmesi** | **DOĞRU** (Antigravity) | Sadece `CodeEditor` `next/dynamic` ile yükleniyor. Three.js, MapLibre, Chart.js, lightweight-charts + 35 panel tek başlangıç paketinde |
| **Saat Timer** (`DashboardPanel.tsx:105`) | **DOĞRU** (Antigravity) | `setTime(new Date())` her 1sn'de tüm dashboard ağacını yeniden render ediyor |

### 3.3 Kırık Veri Bağlantıları & Mock Paneller

| Bulgu | Durum |
|-------|-------|
| `yahoo-finance.ts` çift `/finance/` → 404 | **DOĞRU** — `YF_BASE` = `.../v8/finance`, sonra `${YF_BASE}/finance/quote` = `.../v8/finance/finance/quote` |
| `NewsFeedPanel.tsx` → boş `/api/news-feed` | **DOĞRU** (Antigravity) — çalışan `/api/news/rss` bağlanmamış |
| `Quantum2126Ticker` statik array | **DOĞRU** (Antigravity) |
| `NURTerminalPanel` `Math.random()` fiyat | **DOĞRU** (Antigravity) |
| `AIQuantCopilot` 600ms setTimeout + if/else | **DOĞRU** (Antigravity) |

### 3.4 Yasal Kırmızı Çizgiler

Antigravity'nin bulguları tamamen doğru ve acil. Tam liste için `NUR_TERMINAL_BLUEPRINT_V1.md §4` tablosuna bakınız. En kritik 3:

1. **`DownloadAppModal.tsx`**: RTX 4090 mining tablosu + "%100 hazine geliri" → StGB §303a
2. **`AIQuantCopilot.tsx` → `/api/trading/order`**: 2-aşamalı KWG onayını bypass eden direkt emir POST + sunucu `.env` Alpaca key fallback → §32 KWG
3. **`CyberThreatRadarPanel.tsx`**: "NUR-MacroGeo Tavsiyesi" + OTM Put önerisi → MiFID II Art. 24

---

## 4. Walled Garden Mimari — "Bizsiz Trade Etmeye Cesaret Edemesinler"

### 4.1 Felsefe

Bloomberg'in formülü: **kullanıcıyı çıkmak zorunda bırakma.** E-posta, chat, haber, veri, analiz, emir — hepsi tek yerde.

NUR bunu §32 KWG sınırları içinde adapte eder. Emir girişi hariç (YASAK), Bloomberg'in sunduğu her fonksiyonu tek pencerede sunuyoruz. Ve Bloomberg'in sunamadığı 5 şeyi (küre, AI, video haber, paper trading, ücretsiz başlangıç) ekliyoruz.

**Hedef:** Kullanıcı NUR terminalini açtığında:
- Sabah brifingini burada alır (başka yerde aramaz)
- Haberi burada okur/izler (Bloomberg TV'ye geçmez)
- Analizi burada yapar (TradingView'a geçmez)
- Jeopolitik riski burada görür (Twitter'a geçmez)
- AI'a burada sorar (ChatGPT'ye geçmez)
- Paper trade'i burada yapar (başka simülatöre geçmez)

### 4.2 "Bizsiz Trade Edemem" Psikolojik Kancaları

Her biri tek başına "faydalı araç" ama hepsi birlikte bir ekosistem oluşturur. Kullanıcı zamanla bu araçlarsız işlem yapmaya psikolojik olarak hazır hissetmez:

| # | Kanca | Workspace | Mekanizma |
|---|-------|-----------|-----------|
| 1 | **VIX Guard** | Tüm workspace'ler (TopBar sabit) | VIX ≥ 30 → tüm ekran kırmızı "BEAST MODE" overlay + sesli uyarı. Kullanıcı bu korumayı tanır ve onsuz işlem yapmaya cesaret edemez. **Bu kural ihlal edilmez.** |
| 2 | **Jeopolitik Alarm** | GEO_MACRO | Kürede kırmızı pulse + "Portföy Etkisi" kartı: hangi varlıklar tarihsel olarak etkilenmiş (`historicalCorrelation`). Tavsiye DEĞİL, tarihsel veri. |
| 3 | **Sabah Brifing** | Giriş ekranı modal (07:00 CET) | Kişiselleştirilmiş watchlist özeti, gece haberleri, VIX durumu, açık pozisyon riskleri. `msedge-tts` ile sesli. "Sabah bunu dinlemeden güne başlayamam" refleksi. |
| 4 | **AI Copilot** | AI_COUNCIL | "Bu sektör rotasyonunda tarihsel olarak ne oldu?" → historicalCorrelation bazlı araştırma. Tavsiye DEĞİL. |
| 5 | **Sektör Isı Haritası** | MARKETS | ISM bazlı sektör rotation sinyali. Detaylar gizli (alpha ifşa edilmez), sadece renk kodlu ısı haritası. "Bu haritayı görmeden sektör kararı veremem" hissi. |
| 6 | **Paper Trading Ligi** | QUANT_CODE | Gerçek para yok = regülasyon riski yok. Haftalık anonim sıralama (kâr DEĞİL, risk-adjusted metrik: Sharpe). Sosyal motivasyon → platform bağımlılığı. |
| 7 | **Vergi Takibi** | EXECUTION_RISK | Alman §20 EStG: gerçekleşmiş/gerçekleşmemiş kazanç. "Vergi hesabımı burada tutuyorum, başka yere gidemem." |

### 4.3 "Always Open" Teknik Mimari

Kullanıcı başka tab'a geçse bile NUR orada:

**1. Canlı Tab Başlığı:**
```
useEffect → 2sn interval → document.title = "📈 SPX 5,985 +0.65% | NUR"
```
Kullanıcı 10 tab açık tutsa bile köşesinden SPX fiyatını görür. NUR tab'ına dönmek refleks olur.

**2. Service Worker Push Notification (3 kategori):**
- VIX ≥ 30 → "BEAST MODE AKTİF — Tüm pozisyonları gözden geçirin"
- Jeopolitik breaking → "Tayvan Boğazı: Askeri Hareketlilik Tespit Edildi"
- Fiyat alarm → kullanıcının belirlediği eşik değerler
- Bildirim tıklanınca terminal doğrudan ilgili panele açılır (deep link)

**3. Sesli Bildirim (`msedge-tts`):**
Kritik alarmlarda kısa sesli uyarı: "VIX otuz üç. Beast mode aktif." 13 dil, 26 ses. Kulaklıkla çalışan kullanıcı ekrana bakmadan bile bilgilendirilir.

**4. Dinamik Favicon:**
Canvas API ile 16x16 favicon: favori varlığın yeşil ↑ veya kırmızı ↓ oku. Tab çubuğunda bile NUR "canlı" görünür.

---

## 5. Globe-Newsroom Terminal Entegrasyonu — #1 Rekabet Silahımız

Bu bölüm NUR'u Bloomberg'den farklı kılan temel özelliği tanımlar. `NUR_MEDIA_TOTAL_DOMINANCE_V3.md` ile tam entegre.

### 5.1 Haber Akışı Paneli (NewsStreamPanel)

Terminal sağ kenar çubuğunda sabit bir "Live Feed" paneli:
- Globe-Newsroom'dan gelen breaking news videoları HTML5 `<video>` ile terminal içinde oynar
- Story Arc'lar ACTIVE / COOLING / CLOSED badge'leriyle sidebar listesinde
- Bir Story Arc'a tıklanınca **Üçlü Senkronizasyon** tetiklenir

### 5.2 Üçlü Senkronizasyon: Küre → Chart → Haber

```
Kullanıcı "Tayvan Krizi" Story Arc'ına tıklar
    ├─→ MapLibre küre flyTo(lat: 23.5, lng: 121.0) animasyonu
    ├─→ GeoFinancialSignal → historicalCorrelation:
    │     TSM -12%, ASML -8%, LMT +15%, RTX +12%
    │     → NurChart'a bu ticker'lar yüklenir
    └─→ Haber detay paneli: Globe-Newsroom video + Reuters RSS + analiz
```

**Neden bu Bloomberg'de yok?**
- Bloomberg'in haberi ve chart'ı farklı ekranlarda
- Bloomberg'in küre görselleştirmesi yok
- Bloomberg'de "story arc" kavramı yok — haberler kronolojik akış, bağlam yok

**NUR'da:** Tek tıkla küre döner + ilgili varlıklar chart'a yansır + haber açılır. Kullanıcı jeopolitik olayın finansal etkisini **saniyeler içinde** görür.

### 5.3 Story Arc Takip Sistemi (Terminal Sidebar)

Terminal sol sidebar'da aktif Story Arc listesi:

```
🔴 ACTIVE  Tayvan Boğazı Krizi (Gün 3)
🟡 COOLING İsrail-İran Gerilimi (Gün 45)
🟢 CLOSED  Suez Kanalı Blokajı (Çözüldü)
🔴 ACTIVE  Fed Faiz Kararı (2 gün)
🟡 COOLING Çin Emlak Krizi (Gün 180)
```

Her story'nin yanında `historicalCorrelation` badge'i: hangi varlık sınıfları tarihsel olarak etkilenmiş. Kullanıcı aktif jeopolitik riskleri tek bakışta görür.

---

## 6. Birleşik Terminal (`/terminal`) & 6 Kanonik Workspace

### 6.1 Tek Sayfa Konsolidasyonu

Antigravity'nin önerisiyle uyumlu:

```
/terminal/free  ──[next.config.ts 308]──> /terminal?tier=observer
/terminal/pro   ──[next.config.ts 308]──> /terminal?tier=pro
/terminal       ── Tek Birleşik Terminal (src/app/terminal/page.tsx + layout.tsx)
```

- `src/app/terminal/layout.tsx`: `h-screen overflow-hidden` **yalnızca burada** (pazarlama sayfalarındaki scroll bug'ı kök `layout.tsx`'ten temizlenir)
- `src/app/terminal/page.tsx`: `?popout=<view>` destekler, `?tier=observer|pro|professional|institutional` ile katman kontrolü
- `FloatingWindowManager.tsx` ana terminal kabuğuna mount edilir
- `popoutToNativeWindow` → `/terminal?popout=${view}` düzeltmesi

### 6.2 32 Panel → 6 Workspace Dağıtımı

Antigravity'nin 6 workspace önerisi temel olarak doğru. İyileştirmelerimiz:

| # | Workspace | Kısayol | Ana Panel | Tüm Paneller | Eklenen |
|---|-----------|---------|-----------|--------------|---------|
| **1** | **MARKETS & CHARTS** | `Alt+1` | `charts` | `charts`, `global-markets`, `fundamentals`, `screener`, `options`, `economic-data` | — |
| **2** | **GEO & MACRO** | `Alt+2` | `geopolitics` | `geopolitics`, `macro-risk`, `news-feed`, `briefing`, `sovereign-desk`, `news` | **`news-stream`** (Globe-Newsroom video feed) |
| **3** | **CYBER & HAZARD** | `Alt+3` | `cyber-radar` | `cyber-radar`, `nuclear-radar`, `forensic-quant` | — |
| **4** | **QUANT & CODE** | `Alt+4` | `backtest` | `backtest`, `editor`, `ai-tools`, `sovereign-v6`, `swarm`, `graphify` | **`paper-trading`** (ligi) |
| **5** | **PORTFOLIO & RISK** | `Alt+5` | `portfolio` | `portfolio`, `oms-ems` *(BYOAPI Sandbox)*, `dashboard`, `alerts`, `research`, `data-ingest` | **`tax-tracker`** (§20 EStG) |
| **6** | **AI COUNCIL** | `Alt+6` | `quant-copilot` | `quant-copilot`, `ai-debate`, `gen-ui`, `terminal`, `pricing` | — |

### 6.3 Bloomberg Tarzı Klavye & Komut Sistemi

| Kısayol | Aksiyon |
|---------|---------|
| `Alt+1..6` | Workspace geçişi |
| `Ctrl+Space` | **NUR GO** — Omni-search (ticker, komut, haber) |
| `F2` | Chart tam ekran |
| `F3` | Haber paneli focus |
| `F5` | Küre focus |
| `F8` | AI Copilot focus |
| `F10` | Portföy özeti |
| `Ctrl+\` | Split ekran (ikinci panel) |
| `Esc` | Panel kapat / workspace'e dön |

### 6.4 Alt Bar — Portföy Pulse (Her Zaman Görünür)

Bloomberg PORT'un NUR versiyonu. Tüm workspace'lerde alt bar'da sabit 1 satırlık portföy özeti:

```
📊 Portföy: €47,250 | Günlük: +€182 (+0.39%) | En Büyük: AAPL 22% | VIX: 18.5 ✅
```

VIX ≥ 30 olduğunda:

```
🔴 BEAST MODE | Portföy: €47,250 | Günlük: -€1,430 (-3.02%) | VIX: 33.2 ⚠️ NAKİT KORUMA AKTİF
```

**Not:** Bu gösterim, portföy yönetimi DEĞİL. Kullanıcının kendi girdiği pozisyonların takibi. NUR hiçbir zaman alım-satım emri göndermez veya pozisyon yönetmez.

---

## 7. Donanım Gerçekçiliği — i5-7200U Sınırları

### 7.1 Hedef Makine Profili

| Bileşen | Değer |
|---------|-------|
| CPU | Intel Core i5-7200U (2C/4T, 2.5-3.1 GHz) |
| RAM | 7.87 GB |
| GPU | Intel HD Graphics 620 (paylaşımlı VRAM, ~1.7GB max) |
| Disk | SSD (varsayım) |
| OS | Windows 11 Pro |

### 7.2 WebGL Bütçesi

Intel HD 620'nin WebGL limiti:
- Max texture size: 8192x8192
- Max draw calls/frame: ~500 (performans düşüşü 200+ sonrası)
- Paylaşımlı VRAM: ~1.7GB (system RAM'den çalıyor)
- Three.js + MapLibre aynı anda: **TEHLİKELİ** → sıralı kullanım zorunlu

### 7.3 Performans Kurtarma Planı (4 Zorunlu Düzeltme)

**1. VRAM Sızıntısı Düzeltmesi (`NurEarth3DGlobe.tsx`)**
- `useEffect` bağımlılık: `[viewportMode, autoRotate]` → **`[viewportMode]`** (`autoRotateRef` kullan)
- RAF düzeltmesi: `if (pauseThreeRenderRef.current) { cancelAnimationFrame(); return; }`
- Cleanup: `scene.traverse()` ile **tüm** Mesh geometry, material, texture → `dispose()`
- `GoogleEarth3DMapLibre.tsx` zoom/pan → `setPauseThreeRender(true)` entegrasyonu

**2. Dinamik Yükleme (Code Splitting)**
Tüm ağır paneller `next/dynamic({ ssr: false })`:
- `GeopoliticsPanel`, `ChartsPanel`, `BacktestPanel`, `EconomicDataPanel`
- `SwarmTelemetryPanel`, `AIDebateRoomPanel`, `CyberThreatRadarPanel`
- `NuclearSeismicPanel`, `SovereignV6TelemetryPanel`, `ForensicSupplyReplayPanel`
- `OptionsPanel`, `FundamentalsPanel`, `ScreenerPanel`
- Başlangıç JS parse: tahmini ~60% azalma

**3. API Storm Düzeltmesi (`NurChart.tsx`)**
- `loadData` bağımlılığından `JSON.stringify(markers)` çıkar
- Marker güncellemeleri ayrı `useEffect` → `engineRef.current.setMarkers(markers)` (HTTP isteği tetiklemez)

**4. Saat Timer İzolasyonu (`DashboardPanel.tsx`)**
- `setTime(new Date())` → ayrı `<ClockDisplay />` bileşenine izole
- Dashboard ağacı her 1sn'de yeniden render olmaz

### 7.4 Mobil Fallback (<768px)

- Three.js/MapLibre → otomatik unmount
- 2D SVG `WorldHeatMap` açılır (`GeopoliticsPanel.tsx:534-550` mevcut)
- Alt dock: 5 buton (Piyasa, Küre 2D, Haber, AI, Ara)
- Dokunmatik optimizasyonu: 48px minimum buton boyutu

---

## 8. $0 Canlı Veri & AI Copilot Mimarisi

### 8.1 Keyless Veri Kaynakları (Mevcut & Çalışan)

| Kaynak | Veri | Maliyet | Durum |
|--------|------|---------|-------|
| Yahoo Finance Chart v8 | OHLCV, quote | $0 | **KIRIK** (çift `/finance/` URL) — tek satır fix |
| Binance Public WS | Crypto gerçek zamanlı | $0 | Çalışıyor |
| Frankfurter.app | EUR/USD FX | $0 | Çalışıyor |
| ECB SDMX | Faiz oranları | $0 | Çalışıyor |
| World Bank API | Makro göstergeler | $0 | Çalışıyor |
| CoinCap WS | Crypto akış | $0 | Çalışıyor |
| Stooq CSV | Tarihsel endeksler | $0 | Çalışıyor |
| RSS (8 kaynak) | Haberler | $0 | Çalışıyor ama `NewsFeedPanel`'e **bağlı değil** |

**Tek satır fix:** `yahoo-finance.ts:29` ve `:60`'taki `/finance/` tekrarını kaldır → tüm Yahoo verisi canlanır → `Math.sin` fallback'ler devre dışı kalır.

### 8.2 AI Copilot Mimarisi ($0 Bütçe)

```
Kullanıcı sorusu
    ↓
Bağlam Paketi (≤300 token):
  - Aktif sembol + son fiyat
  - NurChart göstergeleri (RSI14, EMA20/50)
  - /api/market/keyless makro özeti
  - Top 2 RSS başlığı
    ↓
Yönlendirme Sırası:
  1. Yerel Ollama (localhost:11434, varsa)
  2. OpenRouter :free (deepseek-chat-v3.1, llama-3.3-70b, qwen-2.5-72b)
  3. Çevrimdışı → deterministik Kelly/RSI/volatilite hesabı + "AI bağlantısı yok" uyarısı
    ↓
Yanıt + Zorunlu Disclaimer:
  "Nur Finance stellt Research und Werkzeuge bereit
   — keine Anlageberatung und keine Vermögensverwaltung."
```

**Sahte AI Tasfiyesi:**
- `AIQuantCopilot.tsx:165-188` → 600ms setTimeout + if/else **silinir**
- `VoiceQuantConcierge.tsx:202-227` → sahte yanıtlar **silinir**
- Her ikisi de yukarıdaki gerçek pipeline'a bağlanır

### 8.3 Veri Durum Göstergesi Standardı

Tüm panellerde tek standart rozet:

| Rozet | Anlamı |
|-------|--------|
| `🟢 Canlı • 45ms` | Gerçek zamanlı veri, gecikme gösterilir |
| `🟡 Gecikmeli (15dk)` | Observer tier, gecikmeli veri |
| `🔵 Yenileniyor...` | Veri çekiliyor |
| `🔴 Çevrimdışı (Referans)` | API ulaşılamıyor, son bilinen veri gösterilir |

**`LIVE` etiketli sahte veri YASAK.** `Quantum2126Ticker.tsx:15-27` statik array'inin üzerindeki "LIVE TICK" rozeti kaldırılır.

---

## 9. Hukuk & Regülasyon Kalkanı

### 9.1 Temel İlke

```
NUR Finance = Araştırma + Araç + Yazılım
NUR Finance ≠ Yatırım Danışmanlığı
NUR Finance ≠ Portföy Yönetimi
NUR Finance ≠ Aracı Kurum
```

### 9.2 Zorunlu Temizlik Tablosu

Antigravity'nin tablosunu aynen kabul ediyoruz (bkz. `NUR_TERMINAL_BLUEPRINT_V1.md §4`). Ek olarak:

| Konu | Kural |
|------|-------|
| `historicalCorrelation` | `expectedDirection` **asla kullanılmaz**. Tüm yön tahminleri → "tarihsel korelasyon" diline çevrilir |
| Sektör rotasyonu | ISM sektör pairs, sinyal formülü, rotasyon detayları müşteriye/siteye **AÇIKLANMAZ** (alpha koruması) |
| VIX Guard | VIX ≥ 30 → Beast Mode. Bu **İHLAL EDİLMEZ**. Kullanıcıya "nakit koruma" önerilir ama zorlama yapılmaz |
| Aylık getiri filtresi | \|aylık getiri\| > %50 → **DIŞLA** (kırpma değil) |
| Disclaimer | Her panelde görünür: "Nur Finance stellt Research und Werkzeuge bereit — keine Anlageberatung und keine Vermögensverwaltung." |
| Sahte rakam | Sahte performans rakamı **eklenmez** |
| Müşteri parası | Müşteri parası yönetimi özelliği **inşa edilmez** |
| OMS/EMS | Sadece BYOAPI Sandbox. Sunucu `.env` broker anahtarı → HTTP 403 blok |
| `nfs_operator_konsol.html` | Admin aracı, siteye **KONMAZ** |

### 9.3 Gamification Sınırları

| Taktik | İzin | Sebep |
|--------|------|-------|
| Paper trading ligi | ✅ | Gerçek para yok = regülasyon riski yok |
| Anonim Sharpe sıralaması | ✅ | Risk-adjusted metrik, kâr değil |
| "En çok kazanan" sıralaması | ❌ | Riskli davranış teşviki |
| Confetti / kutlama animasyonu | ❌ | Dürtüsel trading teşviki |
| Copy trading | ❌ | Vermögensverwaltung = §32 KWG ihlali |
| FOMO push bildirimi | ❌ | Anlageberatung riski |

---

## 10. Aşamalı Erişim (Progressive Access)

Antigravity'nin 5-tier modelini kabul edip Observer deneyimini güçlendiriyoruz:

### 10.1 Observer (€0) — Kapıdan İçeri Almak

Observer, **sert login duvarı olmadan** 8 çekirdek panelde serbest gezinir:

```
✅ geopolitics (temel küre görünümü, flyTo sınırlı)
✅ charts (15m/1H/1D, EMA/RSI — BB/VWAP kilitli)
✅ global-markets (keyless Yahoo + Binance)
✅ news-feed (RSS, 8 kaynak)
✅ cyber-radar (özet)
✅ nuclear-radar (özet)
✅ ai-debate (önizleme)
✅ quant-copilot (günde 5 soru)
```

**Dönüşüm Mekanizması:**
- Kilitli gösterge (ör. BB/VWAP) tıklanınca donma yok → grafiğin üstünde kapatılabilir **Soft Nudge şeridi**
- Kilitli panele geçilince: arka planda veri/önizleme bulanık görünür + `TierGateOverlay` (cam kart + Stripe CTA + tek tık geri dönüş)
- 4\. AI sorusu / Alarm kaydetme / Sandbox emir → `AccountAuthModal` açılır (kayıt zorunlu)

### 10.2 Tier Matrisi

| Tier | Fiyat | Ek Paneller |
|------|-------|-------------|
| **Observer** | €0 | 8 çekirdek (yukarıda) |
| **Pro** | €49/ay | + Tüm chart zaman dilimleri + VWAP/BB + split ekran, screener, fundamentals, options, economic-data, macro-risk, oms-ems (BYOAPI Sandbox), terminal |
| **Professional** | €199/ay | + backtest (DSR/CPCV), editor, ai-tools (HRP), forensic-quant, gen-ui, sovereign-v6 |
| **Institutional** | €499/ay | + swarm, data-ingest, graphify, briefing, sovereign-desk, dashboard, portfolio, research, alerts + çoklu monitör |
| **Sovereign** | Özel | Hava yalıtımlı kurumsal dağıtım + özel kaynaklar |

---

## 11. Sprint Yol Haritası (T0 → T4)

### Sprint T0 — ACİL: Hukuk + Kırık Veri + Rota Onarımı (1 hafta)

**Hukuk (aynı gün):**
- [ ] `DownloadAppModal.tsx` mining bloku silme
- [ ] `AIQuantCopilot.tsx` → `/api/trading/order` bypass kapatma + sunucu key 403 blok
- [ ] `CyberThreatRadarPanel`, `NuclearSeismicPanel`, `PortfolioIntelligenceBar`, `NURTerminalPanel` yasal metin düzeltmeleri
- [ ] `PricingPanel.tsx` + `checkout/route.ts` prop-* karantinası
- [ ] `OptionsPanel.tsx` türev kayıp uyarısı ekleme

**Kırık Veri (aynı hafta):**
- [ ] `yahoo-finance.ts:29,60` çift `/finance/` fix
- [ ] `NewsFeedPanel.tsx` → `/api/news/rss` bağlantısı
- [ ] `Quantum2126Ticker` ve `NURTerminalPanel` mock tasfiyesi + standart durum rozeti

**Rota:**
- [ ] `src/app/terminal/page.tsx` + `layout.tsx` oluşturma
- [ ] `popoutToNativeWindow` → `/terminal?popout=${view}` fix
- [ ] `FloatingWindowManager` mount + eksik `briefing`/`sovereign-desk` switch

### Sprint T1 — Performans Kurtarma & Tek Terminal (1 hafta)

- [ ] `NurEarth3DGlobe.tsx` VRAM leak + RAF + scene.traverse dispose
- [ ] `GoogleEarth3DMapLibre.tsx` pauseThreeRender senkronizasyonu
- [ ] `NurChart.tsx` JSON.stringify(markers) bağımlılık düzeltmesi
- [ ] `DashboardPanel.tsx` ClockDisplay izolasyonu
- [ ] Tüm ağır panellere `next/dynamic({ ssr: false })`
- [ ] `next.config.ts` 308 redirect: `/terminal/free` → `/terminal?tier=observer`, `/terminal/pro` → `/terminal?tier=pro`
- [ ] `useIDEStore.ts` userTier + TierGateOverlay bileşeni

### Sprint T2 — 6 Workspace & AI Copilot (2 hafta)

- [ ] `WorkspaceNavigation.tsx` → 6 kanonik workspace (32/32 PanelView tam kapsam)
- [ ] `ModuleLauncher.tsx:43` çift kayıt temizliği
- [ ] `Alt+1..6` workspace kısayolları + `Ctrl+Space` NUR GO omni-search
- [ ] `AIQuantCopilot` + `VoiceQuantConcierge` → OpenRouter/Ollama + bağlam enjeksiyonu
- [ ] `briefing-generator.ts` → `fetchKeylessGlobalPulse()` gerçek veri bağlantısı
- [ ] Canlı tab başlığı + dinamik favicon implementasyonu

### Sprint T3 — Globe-Newsroom Entegrasyonu & Walled Garden (2 hafta)

- [ ] `NewsStreamPanel` — terminal içi video haber akışı paneli
- [ ] Story Arc sidebar (ACTIVE/COOLING/CLOSED)
- [ ] Üçlü Senkronizasyon: küre flyTo + GeoFinancialSignal chart yükleme + haber panel açma
- [ ] `historicalCorrelation` bazlı "Portföy Etkisi" kartı
- [ ] VIX Guard TopBar overlay + ses bildirimi
- [ ] Service Worker push notification (VIX alarm, jeopolitik alarm, fiyat alarm)
- [ ] Alt bar Portföy Pulse (sabit 1-satır özet)

### Sprint T4 — Crypto/PoUW Son Temizlik & Mobil (1 hafta)

- [ ] `pouw-verifier.ts`, `sovereign-v6/route.ts`, `SovereignV6TelemetryPanel`, `nur-ai-mesh.ts`, `AIDebateRoomPanel`, `videoRenderer.ts`, `wallet-gateway.ts` → $NUR/PoUW temizliği
- [ ] `prop-*` SKU tamamen silme
- [ ] `<768px` mobil 2D SVG WorldHeatMap + alt dock
- [ ] `nur_terminal_sync_v5` çoklu pencere/monitör senkronizasyonu
- [ ] Paper trading ligi temel yapısı (Faz 1: anonim Sharpe sıralaması)

---

## 12. Sonuç: NUR Terminal = Bloomberg UX + Ücretsiz Giriş + Jeopolitik Küre + AI

| Kriter | Bloomberg | NUR Terminal |
|--------|-----------|-------------|
| Giriş maliyeti | $31,980/yıl | **€0** (Observer) |
| Kontrat | 2 yıl zorunlu | Aylık, iptal serbest |
| Jeopolitik görselleştirme | Yok | **3D Globe + flyTo + 136 taktik birim** |
| AI Copilot | Sınırlı | **LLM bazlı, $0 (OpenRouter :free)** |
| Haber-Chart senkronizasyonu | Farklı ekranlar | **Üçlü senkronizasyon (küre+chart+haber)** |
| Video haber | Bloomberg TV (ayrı) | **Terminal içi gömülü (Globe-Newsroom)** |
| Chat ağı | IB (dominant, 30M msg/gün) | Faz 2 (henüz yok — en büyük dezavantajımız) |
| Emir girişi | EMSX | **YOK** (§32 KWG — BYOAPI Sandbox hariç) |
| Walled garden derinliği | 15.000+ fonksiyon | 32 panel + 6 workspace (büyüyor) |
| Mobil | Bloomberg Anywhere (ayrı uygulama) | Responsive web + 2D SVG fallback |

**NUR'un Bloomberg'i yendiği 3 alan:** Ücretsiz giriş, jeopolitik küre, AI copilot.
**NUR'un Bloomberg'e yetişemeyeceği 2 alan:** IB Chat ağ etkisi (yıllar sürer), veri derinliği (fixed income monopolü).
**NUR'un asla yapamayacağı 1 alan:** Emir girişi/yönlendirme (§32 KWG).

---

> **Disclaimer:** Nur Finance stellt Research und Werkzeuge bereit — keine Anlageberatung und keine Vermögensverwaltung.
>
> **Onay Durumu:** Bu yol haritasının onaylanmasıyla birlikte **Sprint T0** acil temizlik kodlamasına geçilebilir.
