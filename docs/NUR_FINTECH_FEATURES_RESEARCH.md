# NUR Finance — Fintech Özellik Araştırma Raporu
> **Tarih:** 2026-11-15  
> **Kapsam:** Terminal, Web Sitesi (nurfinance.com), Mobil, Sosyal Trading  
> **Yöntem:** Bloomberg/Reuters/FactSet/OpenBB araştırması + sektör analizi

---

## 1. Trading Altyapısı (OMS/EMS/Algo)

### 1.1 Sektör Standardı Özellikler

| Özellik | Bloomberg | Reuters/LSEG | FactSet | NUR Mevcut | NUR Eksik |
|---|---|---|---|---|---|
| Emir yaşam döngüsü (OMS) | ✅ EMSX | ✅ | ✅ | ✅ OMSEMSPanel | — |
| Akıllı emir yönlendirme (SOR) | ✅ | ✅ | ✅ | ❌ | P1 |
| Algoritma kütüphanesi (TWAP/VWAP/Iceberg) | ✅ | ✅ | Kısmi | ❌ | P2 |
| FIX protokolü bağlantısı | ✅ | ✅ | ✅ | ❌ | P2 |
| Birleşik blotter (parent/child emirler) | ✅ | ✅ | ✅ | Kısmi | P1 |
| TCA (Transaction Cost Analysis) | ✅ | ✅ | ✅ | ❌ | P1 |
| Best Execution raporlama | ✅ | ✅ SteelEye | ✅ | ❌ | P2 |
| Pre-trade compliance kontrolleri | ✅ | ✅ | ✅ | ❌ | P2 |
| Multi-asset emir desteği | ✅ | ✅ | ✅ | ✅ | — |

### 1.2 NUR İçin Öneriler

**Kısa Vadeli (Simülasyon):**
- Mevcut `OMSEMSPanel` üzerine Paper Trading (kağıt emir) modu ekle
- TWAP/VWAP simülasyonu — gerçek piyasa verisi + algoritma performans görselleştirme
- Backtest panelini OMS ile entegre et — strateji → emir → sonuç döngüsü

**Orta Vadeli (Broker Entegrasyonu):**
- Interactive Brokers TWS API bağlantısı (en yaygın retail/prosumer broker)
- Alpaca API (komisyonsuz ABD hisseleri)
- Binance/Bybit API (kripto)

**Uzun Vadeli (Kurumsal):**
- FIX 4.4 gateway modülü
- Multi-venue SOR motoru
- MiFID II best execution raporlama

### 1.3 Referans Mimari

```
Kullanıcı Emri → Pre-Trade Risk Check → OMS (yaşam döngüsü)
    → SOR/Algo Engine → EMS (execution) → Broker API
        → Post-Trade TCA → Compliance Rapor
```

---

## 2. Portföy & Risk Yönetimi

### 2.1 Bloomberg PORT Karşılaştırması

Bloomberg'in PORT fonksiyonu dünya standardı portföy analitik aracıdır. 47.000+ aktif kullanıcı, 15.000+ kurumsal müşteri. Temel özellikleri:

| PORT Özelliği | NUR Mevcut | Önerilen Uygulama |
|---|---|---|
| Performance attribution (MAC HPA modeli) | ❌ | Brinson attribution modeli + sector/factor ayrıştırma |
| Multi-asset risk analizi (MAC3 GRM) | Kısmi (MacroRiskPanel) | VaR, CVaR, Monte Carlo simülasyonu eklenmeli |
| Senaryo analizi (Factor-Based Scenario) | Kısmi (WarRoom şok motoru) | Daha granüler — faiz +100bps, petrol +30% vb. |
| Trade simülasyonu | ❌ | "What-if" portföy değişiklik etkisi |
| AI Portfolio Commentary (Eylül 2025) | ❌ | OpenRouter AI ile portföy özeti üretimi — NUR'un avantaj alanı |
| Benchmark karşılaştırma | ❌ | SPX, MSCI EM, DAX, BIST100 vb. benchmark seçimi |
| ESG/Sürdürülebilirlik skorları | ❌ | P3 — ESG skorlama entegrasyonu |

### 2.2 Robo-Advisor & Rebalancing

Sektör trendi: Otomatik rebalancing artık standart. Tolerance band (±5% sapma) ve tax-loss harvesting perakende yatırımcı için bile beklenen özellikler.

**NUR İçin:**
- **Otomatik Rebalancing Önerisi motoru:** Kullanıcının portföyündeki sapmaları tespit et, yeniden dengeleme önerisi sun (emir VERME — §32 KWG uyumlu araç olarak kalır)
- **Factor Exposure Analizi:** Portföyün hangi faktörlere (momentum, value, quality, size, volatility) maruz olduğunu göster
- **Risk Bütçeleme Paneli:** Toplam portföy riskini varlık sınıflarına dağıt, risk katkısı görselleştir

### 2.3 Bloomberg'de Olup NUR'da Olması Gereken Kritik Fonksiyonlar

1. **SPLC — Supply Chain Analysis:** Bloomberg'in en güçlü aracı. 23.000 halka açık + 96.000 özel şirket tedarik zinciri verisi. Şirketin tedarikçi/müşteri ilişkilerini, gelir maruziyetini ve coğrafi riski haritalıyor. NUR'un Digital Twin motoru (G29, BFS şok yayılımı) buna çok benzer altyapıya sahip — genişletilmeli.

2. **PORT — Portfolio & Risk Analytics:** Performans atribüsyonu, risk faktörleri, senaryo analizi. NUR'da kısmi — tam suite olmalı.

3. **FA — Finansal Analiz:** Detaylı bilanço/gelir tablosu/nakit akışı analizi, çeyreklik trendler, sektör karşılaştırma. NUR'da FundamentalsPanel var — genişletilmeli.

4. **FLDS — Alan Arama:** Bloomberg'in 300.000+ veri alanı arama motoru. NUR'da benzer bir data dictionary olmalı.

5. **CACS — Kurumsal Aksiyon Takvimi:** Temettü, bölünme, birleşme, hisse geri alımı takvimi.

---

## 3. Alternatif Veri Kaynakları

### 3.1 Sektör Durumu

2025 itibarıyla Kuzey Amerika buy-side kurumlarının %72+'sı en az bir alternatif veri türü kullanıyor. Ana kategoriler:

| Veri Türü | Açıklama | Maliyet | NUR Uygunluk |
|---|---|---|---|
| **Sosyal Sentiment** | Twitter/Reddit/StockTwits duygu analizi | Düşük-Orta | ✅ Yüksek — AI entegrasyonu ile |
| **Uydu Görüntüleri** | Otopark doluluk, tanker takip, tarım | Yüksek ($50K+/yıl) | ❌ Pahalı, kurumsal |
| **Kart İşlem Verileri** | Tüketici harcama trendleri | Yüksek | ❌ Lisanslama zorluğu |
| **Web Kazıma** | Fiyat takibi, iş ilanları, patent filings | Düşük | ✅ Uygulanabilir |
| **SEC/KAP Filing Analizi** | 10-K, 10-Q, insider trading, özel durum | Düşük | ✅ Mevcut (ForensicSupplyReplayPanel) |
| **Haber NLP** | Haber akışından otomatik sinyal çıkarma | Düşük-Orta | ✅ OpenRouter AI ile |

### 3.2 NUR İçin Öneriler

**Hemen Uygulanabilir (Maliyet: ~$0):**
- **Reddit/Twitter Sentiment Panosu:** Public API'ler + NLP ile hisse bazlı duygu skorlaması
- **SEC EDGAR Otomatik Analiz:** Yeni filingler geldiğinde AI ile özetleme
- **Google Trends Entegrasyonu:** Arama trendleri ↔ hisse fiyatı korelasyonu
- **Job Posting Tracker:** LinkedIn/Indeed iş ilanı trendleri → şirket büyüme sinyali

**Orta Vadeli:**
- **AIS Tanker Takip:** Açık kaynak AIS verisi ile enerji lojistiği görselleştirme (3D Küre üzerinde)
- **Patent Filing Analizi:** USPTO/EPO verileri ile teknoloji şirketleri inovasyon skorlaması

---

## 4. Compliance & Regülasyon

### 4.1 Sektör Gereksinimleri

| Regülasyon | Kapsam | NUR Mevcut | Eksik |
|---|---|---|---|
| **MiFID II İşlem Raporlama** | T+1 raporlama, ARM'ye gönderim | ❌ | Broker entegrasyonundan sonra P2 |
| **MiFID II Best Execution** | İşlem maliyeti analizi, venue karşılaştırma | ❌ | TCA modülü ile |
| **MAR (Market Abuse)** | İşlem gözetimi, insider trading tespiti | ❌ | P3 — kurumsal segment |
| **EU AI Act Art. 50** | AI üretim ifşası | ✅ C2PA 2.1 | Tamamlandı |
| **§32 KWG (Almanya)** | Lisanssız portföy yönetimi yasağı | ✅ Disclaimer | Tamamlandı |
| **GDPR Veri Koruma** | Kullanıcı verisi yönetimi | ✅ Datenschutz sayfası | — |

### 4.2 NUR'un Regülasyon Avantajı

NUR, araştırma ve araç satar — para yönetimi yapmaz. Bu, SteelEye/eflow gibi ağır regtech araçlarına ihtiyaç duymadan opere edebilmesi anlamına gelir. Ancak:

- **Trade Journal (İşlem Günlüğü):** Kullanıcıların kendi işlemlerini kaydetmeleri için günlük modülü — eğitsel araç olarak sunulabilir
- **Denetim İzi (Audit Trail):** Mevcut `audit-logger.ts` WORM hash zinciri — güçlü temel

---

## 5. Web Sitesi UX Önerileri (nurfinance.com)

### 5.1 Landing Page En İyi Uygulamaları

Sektör araştırmasından (Stripe, Robinhood, Wise, Coinbase örnekleri):

| İlke | Uygulama | Referans |
|---|---|---|
| **Güven önce** | Regülasyon badge'leri (BaFin bildirim, §32 KWG uyum), HTTPS, şeffaf fiyatlandırma — sayfanın üst kısmında | Stripe, Wise |
| **Tek net CTA** | "Terminali Dene" veya "Ücretsiz Başla" — her fold'da sadece bir aksiyon | Revolut |
| **Canlı demo** | Landing page'de gömülü terminal demosuna interactive iframe | Bloomberg (Terminal demo) |
| **Sosyal kanıt** | Kullanıcı sayısı, medya bağlantıları, YouTube kanal abone sayıları | Robinhood |
| **Karmaşıklığı sadeleştir** | Progressive disclosure — temel özellikler önce, detaylar tıklayınca | Coinbase |
| **Mobil öncelik** | Trafiğin %70+'sı mobilden — responsive zorunlu | Sektör geneli |

### 5.2 Önerilen Sayfa Yapısı

```
nurfinance.com/
├── / (Landing — hero + canlı terminal demo + CTA)
├── /terminal (Tam terminal uygulaması)
├── /tv (24/7 canlı yayın)
├── /pricing (Şeffaf fiyatlandırma tablosu)
├── /research (Araştırma raporları + AI özetleri)
├── /academy (Eğitim içerikleri — video + yazılı)
├── /community (Topluluk forumu / tartışma)
├── /about (Hakkımızda — ekip, misyon)
├── /legal/* (Impressum, Datenschutz, AGB, Widerruf)
└── /api-docs (Geliştirici API dokümantasyonu)
```

### 5.3 Onboarding Akışı

```
Kayıt → E-posta doğrulama → İlgi alanı seçimi (Hisse/FX/Kripto/Emtia)
    → Terminal layout önerisi (Trading/Research/Media)
    → İlk watchlist oluşturma (5 favori sembol)
    → 60 saniyelik interaktif tur
    → "Başla" — kişiselleştirilmiş dashboard
```

### 5.4 Lite vs Pro Mod

| Özellik | Lite (Ücretsiz) | Pro |
|---|---|---|
| Gecikmiş veri (15dk) | ✅ | — |
| Gerçek zamanlı veri | — | ✅ |
| Panel sayısı | 4 | Sınırsız |
| AI Copilot sorgu | 5/gün | Sınırsız |
| Özel layout kaydetme | 1 | Sınırsız |
| Trading Desk TV | Kısıtlı | Tam erişim |
| Rapor dışa aktarma | — | PDF/Excel |

---

## 6. Mobil Deneyim

### 6.1 PWA Avantajları

NUR zaten PWA manifest'e sahip (`ServiceWorkerRegister.tsx`). PWA'nın trading için avantajları:
- Uygulama mağazası onayı gerektirmez
- iOS 16.4+ push notification desteği
- Offline veri erişimi (son snapshot)
- Tek kod tabanı (Next.js)

### 6.2 Mobil Dashboard Tasarımı

| Bileşen | Mobil Uygulama |
|---|---|
| **Ana Ekran** | Watchlist + mini grafik + PnL özeti |
| **Swipe navigasyon** | Sola: Haberler, Sağa: Portföy, Yukarı: AI Copilot |
| **Push Bildirimler** | Fiyat alarmı, breaking news, portföy sapma uyarısı |
| **Widget** | Ana ekran widget'ı — 3 favori hisse + PnL (iOS/Android PWA) |
| **Hızlı İşlemler** | Sesli komut: "Umay, Apple'ın son çeyrek sonuçlarını özetle" |

### 6.3 Kritik Mobil Özellikler

1. **Fiyat Alarmı:** Sembol + eşik değer → push notification
2. **Watchlist Senkronizasyonu:** Desktop ↔ Mobil BroadcastChannel
3. **Offline Portföy:** Son bilinen değerlerle portföy görüntüleme
4. **Biometrik Giriş:** FaceID/TouchID ile hızlı oturum açma
5. **Tek Dokunuşla Rapor:** Günlük piyasa özeti PDF → e-posta

---

## 7. Sosyal Trading & Topluluk

### 7.1 Sektör Liderleri

| Platform | Kullanıcı | Öne Çıkan Özellik |
|---|---|---|
| **eToro** | 35M+ | CopyPortfolios, Stocktwits entegrasyonu, sosyal feed |
| **ZuluTrade** | 90K+ lider | ZuluRank sıralama, Max Drawdown risk kontrolü, 150+ ülke |
| **TradingView** | 60M+ | Pine Script, fikir paylaşımı, canlı chat, chart paylaşımı |
| **Stocktwits** | 10M+ | Hisse bazlı mikro-blog, duygu göstergeleri |

### 7.2 NUR İçin Sosyal Özellikler

**⚠️ NOT: NUR para yönetmez, copy trading = yasak (§32 KWG). Sosyal özellikler sadece araştırma ve eğitim amaçlı.**

| Özellik | Açıklama | §32 KWG Uyum |
|---|---|---|
| **Araştırma Paylaşımı** | Kullanıcılar analiz/chart paylaşabilir | ✅ Eğitsel |
| **Fikir Sıralaması** | "En çok beğenilen araştırma" listesi | ✅ Eğitsel |
| **Tartışma Odaları** | Sektör/ülke bazlı canlı sohbet | ✅ Eğitsel |
| **Model Portföy Vitrini** | Kullanıcılar kendi model portföylerini sergileyebilir (gerçek para değil) | ✅ Simülasyon |
| **AI Debate Room** | Mevcut (AIDebateRoomPanel) — AI ajanları tartışır, kullanıcılar izler | ✅ Eğitsel |
| **Copy Trading** | ❌ YASAK — başkasının emrini kopyalama | ❌ §32 KWG ihlali |
| **Sinyal Satışı** | ❌ YASAK — "al/sat" sinyali yayınlama | ❌ Yatırım danışmanlığı |

### 7.3 Topluluk Gamification (Eğitsel)

- **Araştırma Rozeti Sistemi:** "Sektör Uzmanı", "Chart Ustası", "Makro Analist" rozetleri
- **Haftalık Yarışma:** En iyi simülasyon portföy performansı (sanal para)
- **Liderlik Tablosu:** Araştırma kalitesi skoruna göre (beğeni + yorum + doğruluk)
- **NUR Academy Sertifikası:** Eğitim modüllerini tamamlayanlara dijital sertifika

---

## 8. NUR Finance İçin Önceliklendirilmiş Özellik Listesi

| # | Özellik | Kategori | Zorluk | Müşteri Etkisi | Öncelik |
|---|---|---|---|---|---|
| 1 | **Supply Chain Haritası (SPLC benzeri)** | Analiz | Orta | Çok Yüksek | **P0** |
| 2 | **Portföy Attribution & Risk Suite** | Portföy | Yüksek | Çok Yüksek | **P0** |
| 3 | **Canlı Terminal Demo (landing page)** | Web Sitesi | Düşük | Çok Yüksek | **P0** |
| 4 | **Lite/Pro Mod Toggle** | Terminal UX | Düşük | Yüksek | **P0** |
| 5 | **Onboarding Sihirbazı** | Web Sitesi | Düşük | Yüksek | **P0** |
| 6 | **Fiyat Alarmı & Push Notification** | Mobil/PWA | Orta | Yüksek | **P1** |
| 7 | **Sosyal Sentiment Dashboard** | Alt. Veri | Orta | Yüksek | **P1** |
| 8 | **Watchlist & Portföy Senkronizasyonu** | Cross-Platform | Orta | Yüksek | **P1** |
| 9 | **Paper Trading Modu** | Trading | Orta | Yüksek | **P1** |
| 10 | **Araştırma Paylaşım Forumu** | Topluluk | Orta | Orta | **P1** |
| 11 | **Mobil Responsive Terminal** | Mobil | Yüksek | Yüksek | **P1** |
| 12 | **Interactive Brokers API** | Broker | Yüksek | Yüksek | **P1** |
| 13 | **Kurumsal Aksiyon Takvimi** | Veri | Düşük | Orta | **P1** |
| 14 | **SEC/KAP Filing AI Özetleme** | AI | Orta | Orta | **P1** |
| 15 | **Google Trends Entegrasyonu** | Alt. Veri | Düşük | Orta | **P2** |
| 16 | **TCA (Transaction Cost Analysis)** | Trading | Yüksek | Orta | **P2** |
| 17 | **Factor Exposure Analizi** | Portföy | Orta | Orta | **P2** |
| 18 | **NUR Academy (Eğitim Platformu)** | İçerik | Orta | Orta | **P2** |
| 19 | **Gamification & Rozet Sistemi** | Topluluk | Düşük | Düşük | **P2** |
| 20 | **AIS Tanker/Gemi Takip (3D Küre)** | Alt. Veri | Yüksek | Düşük | **P3** |
| 21 | **FIX Protokolü Gateway** | Kurumsal | Çok Yüksek | Düşük | **P3** |
| 22 | **MiFID II Raporlama** | Compliance | Çok Yüksek | Düşük | **P3** |
| 23 | **ESG Skorlama** | Portföy | Orta | Düşük | **P3** |

---

## 9. Kısa Vadede Uygulanabilir "Quick Wins"

### 9.1 Haftalar İçinde (Kodlama: 1-3 gün her biri)

1. **Supply Chain Genişletme:** Mevcut `worldModelEngine.ts` (G29, BFS şok motoru) + `ForensicSupplyReplayPanel` → Bloomberg SPLC benzeri şirket-tedarikçi-müşteri haritası. Veri kaynağı: SEC EDGAR filingler + Wikipedia Wikidata + OpenCorporates.

2. **Canlı Demo İframe:** Landing page'e terminal'in read-only versiyonunu göm — ziyaretçi anında deneyimlesin.

3. **Lite/Pro Toggle:** `useIDEStore` Zustand store'a `userTier: "lite" | "pro"` ekle → panel sayısı, AI sorgu limiti, gerçek zamanlı veri erişimi kontrol et.

4. **Onboarding Akışı:** İlk giriş → 4 adımlık modal: ilgi alanı → layout → watchlist → tur.

5. **Google Trends Widget:** `src/components/alternative/GoogleTrendsPanel.tsx` — Google Trends embed + hisse fiyatı overlay.

### 9.2 1-2 Ayda

6. **Portföy Attribution Paneli:** Brinson sektör atribüsyonu + benchmark karşılaştırma (SPX, DAX, BIST100).

7. **Sosyal Sentiment Paneli:** Reddit API (r/wallstreetbets, r/stocks) + Stocktwits API → hisse bazlı duygu skoru.

8. **Fiyat Alarmı Sistemi:** Kullanıcı sembol + eşik → PWA push notification + e-posta.

9. **Paper Trading:** Sanal para ile emir girme → performans takibi → liderboard.

10. **Mobil Dashboard:** Terminal'in mobil-optimized versiyonu — watchlist + chart + PnL.

### 9.3 OpenBB Dersleri

OpenBB (açık kaynak Bloomberg alternatifi, 50.000+ kullanıcı) şunları doğru yapıyor:
- 100+ veri sağlayıcı entegrasyonu (tek SDK)
- Python SDK + CLI + Web UI (3 arayüz)
- AI doğal dil sorgulaması

NUR'un OpenBB'den öğrenebileceği:
- **Veri sağlayıcı çoklayıcı mimari:** Polygon.io, Alpha Vantage, Yahoo Finance, FRED vb. tek arayüzden
- **AI Chat-to-Query:** "Son 3 ayda en çok değer kazanan sektörleri göster" → otomatik sorgu ve görselleştirme

---

## 10. Rakip Fiyat Karşılaştırması

| Platform | Yıllık Maliyet | Güçlü Yan | NUR Avantajı |
|---|---|---|---|
| **Bloomberg Terminal** | ~$32.000 | Herşey dahil, IB Chat, SPLC, PORT | NUR: %99 daha ucuz, AI-native, 8 dilli medya |
| **Refinitiv/LSEG Workspace** | ~$18-22.000 | FX/Fixed Income, Reuters haberler | NUR: 3D Küre, otonom medya, açık mimari |
| **FactSet** | ~$12-20.000 | Buy-side analytics, Excel eklentisi, API | NUR: Modüler UI, medya entegrasyonu |
| **S&P Capital IQ** | ~$15-25.000 | M&A, özel şirket verileri, kredi | NUR: Jeopolitik analiz, Digital Twin |
| **OpenBB** | Ücretsiz | Açık kaynak, 100+ veri sağlayıcı | NUR: Kurumsal UI, medya, AI agents |
| **TradingView** | $0-720 | Chart paylaşımı, topluluk, Pine Script | NUR: Tam terminal, portföy yönetimi, AI |

---

## 11. Sonuç ve Stratejik Yön

NUR Finance'in en büyük rekabet avantajı **3 ayağın birleşimi:**
1. **Terminal** — Bloomberg kalitesinde modüler analiz aracı
2. **Medya** — 8 dilli AI destekli 24/7 finans yayını
3. **AI** — 4 ajanlı adversarial AI copilot + otomatik araştırma

Hiçbir rakip bu üç ayağı bir arada sunmuyor. Strateji: Terminal'i Bloomberg'e yaklaştır, medyayı ölçeklendir, AI'ı farklılaştırıcı olarak konumla.

**Kritik path:** nurfinance.com'a deploy → Lite mod ile ücretsiz kullanıcı çek → medya ile farkındalık yarat → Pro'ya dönüşüm.

---

> **Kaynaklar:**
> - [Bloomberg SPLC Supply Chain](https://libguides.nypl.org/c.php?g=1084166&p=8025921)
> - [Bloomberg PORT Enterprise AI](https://www.bloomberg.com/company/press/bloomberg-advances-portfolio-analytics-with-launch-of-ai-portfolio-commentary-in-port-enterprise)
> - [Bloomberg PORT Brochure](https://data.bloomberglp.com/professional/sites/10/1-PORT-Brochure_Image-on-page-3-and-6.pdf)
> - [Bloomberg vs FactSet 2026](https://pro.stockalarm.io/blog/best-financial-terminals-comparison)
> - [Best Financial Data Platforms 2026](https://www.finatune.com/en/blog/best-financial-data-platforms-2026)
> - [Bloomberg vs Capital IQ vs FactSet vs Refinitiv](https://www.wallstreetprep.com/knowledge/bloomberg-vs-capital-iq-vs-factset-vs-thomson-reuters-eikon/)
> - [Refinitiv Eikon Enterprise Guide](https://www.winapplications.com/software/refinitiv-eikon)
> - [Alternative Data for Hedge Funds Guide](https://vertdata.com/blog/alternative-data-hedge-funds-guide)
> - [Best Alternative Data Sources 2025](https://paperswithbacktest.com/datasets/best-alternative-data)
> - [OMS vs EMS Explained](https://www.quodfinancial.com/oms-vs-ems-difference/)
> - [Institutional Trading Platforms Guide](https://nurp.com/wisdom/the-ultimate-guide-to-understanding-institutional-trading-platforms/)
> - [SteelEye MiFID II Compliance](https://www.steel-eye.com/product-features/mifidii-reporting)
> - [Fintech UX Design Strategies 2025](https://ux4sight.com/blog/fintech-ux-design-strategies)
> - [Best Fintech Website Designs](https://www.lazarev.agency/articles/best-fintech-websites)
> - [eToro Social Trading Review](https://investingintheweb.com/brokers/best-social-trading-platforms/)
> - [OpenBB Open Source Terminal](https://valuefund.substack.com/p/openbb-the-open-source-bloomberg)
> - [Portfolio Rebalancing Software Comparison](https://www.kitces.com/blog/best-portfolio-rebalancing-software-comparison-review-features-and-costs/)
> - [PWA Financial Trading Platforms](https://power-of-progressive-web-apps.pages.dev/pwas-financial-trading-platforms)
> - [Cranfield Supply Chain Bloomberg](https://blogs.cranfield.ac.uk/library/supply-chain-bloomberg-workspace/)
