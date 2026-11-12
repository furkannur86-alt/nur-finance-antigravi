# 📡 NUR FINANCE MEDIA — OMNICHANNEL DAĞITIM & `/reports` PDF LEAD-MAGNET MİMARİSİ (`v1.0`)

**Durum:** Onaylandı & Uygulandı (`src/app/tv`, `src/app/media`, `src/app/reports`, `src/app/admin/media-pipeline`)  
**Kapsam:** YouTube merkezli dar medya yaklaşımının; 8 bölgesel pazarı kapsayan **tek üretim → çoklu platform dağıtımına**, temiz müşteri galerisine ve **Video → `/reports` Ücretsiz PDF İndir → Terminal → Pro** dönüşüm hunisine dönüştürülmesi.

---

## 1. Düzeltilen 3 Temel Mimari Hata

| Alan | Eski Yaklaşım | Yeni Mimari (Uygulanan) |
| :--- | :--- | :--- |
| **Platform Dağıtımı** | Sadece YouTube Shorts | Tek render (`9:16`, `16:9`, `1:1`) → YouTube, TikTok, LinkedIn, Instagram Reels, X, Douyin/Bilibili/WeChat (CN), ShareChat/Moj/Josh (IN), LINE VOOM/Niconico (JP), Snapchat Spotlight (MENA), Naver TV |
| **`/tv` & `/media` Yüzü** | Dahili mutfak (`edge-tts`, `quark19`, `PHASE 0` vb.) müşteriye açıktı | Müşteri yalnız temiz video galerisi + 8 dil/konu filtresi + doğrudan PDF indirme CTA'sı görür; mutfak [`/admin/media-pipeline`](/admin/media-pipeline) rotasına taşındı |
| **Siteye Dönüşüm Hunisi** | Video açıklamasına pasif URL bırakma | Aktif Lead Magnet: **Video CTA & QR (`nurfinance.com/reports`) → E-postasız Ücretsiz Günlük PDF + Canlı Web Raporu → Pro Terminal** |

---

## 2. 8 Bölgesel Pazar & İçerik Matrisi

| Pazar | Dil | Yerel Varlıklar | Ana Platformlar |
| :--- | :--- | :--- | :--- |
| **US / Global** | EN | S&P 500, Nasdaq 100, BTC/USD, EUR/USD | YouTube, TikTok, LinkedIn, X, Reels |
| **Türkiye** | TR | BIST 100, THYAO, ASELS, USD/TRY, Altın, TCMB | YouTube, TikTok, Instagram, X |
| **Almanya / AB** | DE | DAX 40, SAP, EUR/USD, ECB | LinkedIn, YouTube, TikTok |
| **Çin** | ZH | CSI 300, SSE, USD/CNY, Hang Seng | Douyin, Bilibili, WeChat Channels |
| **Hindistan** | HI | Nifty 50, Sensex, USD/INR | YouTube IN, ShareChat, Moj, Josh |
| **Japonya** | JA | Nikkei 225, USD/JPY, 10Y JGB | YouTube JP, LINE VOOM, TikTok JP, Niconico |
| **Arap / Körfez** | AR | Tadawul, QE Index, AED/USD, Brent | Snapchat Spotlight, TikTok MENA, YouTube AR |
| **LatAm / İspanya** | ES | Bovespa, USD/MXN, Bakır, Lityum | YouTube ES, TikTok, Instagram Reels |

---

## 3. Hibrit Rapor Formatı Kararı (PDF + İnteraktif Web)

- **İndirilebilir PDF (`/api/reports/daily?market=<REGION>&format=pdf`):** Sıfır ek sunucu bağımlılığıyla saf TypeScript üzerinde `%PDF-1.4` formatında üretilir; mobilde açılır, paylaşılır, saklanır.
- **İnteraktif Web Sürümü (`/reports`):** Aynı veriyi 8 pazar seçicisi, canlı endeks/RSI/EMA kartları, Monte Carlo koridoru, sektör rotasyonu, tematik rapor arşivi ve opsiyonel Haftalık 10–15 Sayfa Pro Bülten kaydıyla sunar.
- **Uygunluk:** Günlük raporlarda ilk aşamada sıfır e-posta bariyeri (maksimum güven & viral paylaşım) + zorunlu *yatırım tavsiyesi değildir* uyarısı yer alır.

