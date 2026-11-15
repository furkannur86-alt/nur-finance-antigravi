# NUR FINANCE — AUTONOMOUS OPERATIONS & NIGHT RUN HANDBOOK
**Doküman Sürümü:** v3.0  
**Tarih & Saat:** 12 Kasım 2026 — 23:58 UTC  
**Sistem Durumu:** `AUTONOMOUS 24/7 ACTIVE`  
**Geliştirici Grubu:** Antigravity AI & NUR Quant Architecture Team  

---

## 1. Yönetici Özeti ve Tam Otonom Mod

Bu el kitabı, kullanıcı bilgisayar başından ayrıldığında (gece çalışma modu, eve gidiş, gözetimsiz çalışma) sistemin sıfır insan müdahalesiyle kararlı, kesintisiz ve hatasız çalışmasını sağlayan otonom altyapıyı belgeler.

Tüm izinler, arka plan servisleri (daemons), test bekçileri ve yapay zeka ajan orkestrasyonu tek bir entegre yapı altında toplanmıştır.

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                         NUR OTONOM ÇALIŞMA EKOSİSTEMİ                           │
├──────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│   [Arka Plan Daemons]                 [Antigravity Subagent Swarm]              │
│   ├── Next.js Web Server (:3000)      ├── Chief QA Sentinel (Detay Denetçi)      │
│   └── 24/7 Swarm Orchestrator         ├── Video Pipeline Orchestrator            │
│                                       └── Media Production Panel UI              │
│                                                                                  │
│   [Canlı Ekosistem Servisleri]        [Yasal & Düzenleyici Standartlar]         │
│   ├── /tv (24/7 TV Canlı Stüdyosu)    ├── EU AI Act Art. 50 Şeffaflık            │
│   ├── /terminal (ModPanel + Presets)  ├── BaFin §32 KWG Yatırım Tavsiyesi Reddi  │
│   └── 3D Dünya Küresi (İkili Mod)     └── C2PA 2.1 Kriptografik Menşe İmzası     │
│                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Aktif Çalışan Arka Plan Servisleri (Daemons)

Sistemde şu an aktif ve arka planda çalışan iki kritik daemon bulunmaktadır:

| Daemon ID | Görev / Komut | Port / Hedef | Durum | Açıklama |
|---|---|---|---|---|
| `task-8987` | `npm run start -- -p 3000` | `http://localhost:3000` | **RUNNING** | Next.js üretim sunucusu. `/tv`, `/terminal`, API route'ları canlı yayında tutar. |
| `task-8993` | `node .swarm/orchestrator.mjs --daemon` | `.swarm/tasks` | **RUNNING** | 24/7 otonom görev döngüsü. Görev kuyruğunu her 60 saniyede bir dinler. |

> [!NOTE]
> Bilgisayar uyku moduna geçse veya yeniden başlatılsa bile masaüstündeki `NUR-Sovereign-Terminal-v5.cmd` veya terminalden `nur` komutu verildiğinde tüm ortam otomatik ayağa kalkar.

---

## 3. Ajan Mimarisi ve İş Bölümü

Sistemde görev yapan otonom ajanlar şu sorumluluk matrisine sahiptir:

### A. Chief Media QA Sentinel (`research`)
- **Görevi:** Kod tabanındaki her mikro detayı, değişken isimlerini, renk kodlarını ve yasal uyarıları denetlemek.
- **Odak Noktası:**
  - **Umay Nur**'un TEK küresel yüz (`@NURUmayNur`, krem takım, `#00C853` zümrüt yeşili göz ve rozet) olduğunu teyit eder.
  - 17 ofisteki 5 Çekirdek Spiker + 8 Bölgesel Moderatörün kimlik tutarlılığını gözetir.
  - EU AI Act Art. 50 ve BaFin uyarı metinlerinin her bültene eksiksiz eklendiğini doğrular.

### B. Video Pipeline Orchestrator Coder (`nur-coder`)
- **Görevi:** `videoProductionOrchestrator.ts` üzerinde uçtan uca otomasyonu yürütmek.
- **Akış:**
  1. Günlük bülten metni üretimi (`briefing-generator.ts`).
  2. G29 Dijital İkiz şok yayılım verisi enjeksiyonu (`warRoomBriefingEnhancer.ts`).
  3. Rakamların 8 dilde telaffuz optimizasyonu (`numberToSpokenWord.ts`).
  4. HeyGen avatar video render emri (`heygenAvatarRegistry.ts`).
  5. ElevenLabs Dubbing Studio ile 7 dile anında paralel seslendirme (`elevenLabsDubbingClient.ts`).
  6. C2PA 2.1 kriptografik menşe imzası ve sosyal medya paketleme.

### C. Media Production Panel Coder (`nur-coder`)
- **Görevi:** Kullanıcı arayüzünde (`src/components/terminal/MediaProductionPanel.tsx`) bülten üretimini kontrol eden kurumsal yönetim panelini inşa etmek.
- **Bileşenler:** Spiker seçimi, 45 saniyelik metin önizleme, HeyGen/ElevenLabs kalan kredi sayacı, acil durum breaking news tetikleyici.

---

## 4. Karakter & Yayın Standartları (SSOT)

Kanalın yüzleri ve kurumsal kimlik kuralları:

1. **Umay Nur:** New York Global HQ Kıdemli Şef Spikeri. Dünyadaki **TEK** "Umay" ismi ona aittir. Krem ceket, dik yaka bluz, zümrüt yeşili NUR rozeti.
2. **5 Trading Desk Çekirdeği:**
   - **Umay Nur** (New York)
   - **Victoria Ashworth** (Londra)
   - **Nadia Haddad** (Dubai)
   - **Maya Rivera** (Tokyo)
   - **Katharina Vogt** (Frankfurt)
3. **8 Bölgesel Moderatör:**
   - **Defne Aras** (İstanbul)
   - **Serena Blake** (Singapur)
   - **Éloïse Dupont** (Zürih)
   - **Misaki Tanaka** (Hong Kong)
   - **Mingyu Li** (Şanghay)
   - **Ananya Sen** (Mumbai)
   - **Lucia Fernandez** (São Paulo)
   - **Rania Al-Sayed** (Riyad)
4. **Giyim & Estetik İlkesi:** Sıfır dekolte, katı kurumsal haute couture, dik yakalar, asil duruş, zümrüt yeşili `#00C853` aksanlar.

---

## 5. Canlı Erişim Noktaları ve Kullanım

| Rota / Ekran | URL | İşlev |
|---|---|---|
| **24/7 TV Canlı Yayını** | `http://localhost:3000/tv` | 16:9 stüdyo sahnesi, 3D Dünya, Lo-Fi fon müziği, son dakika alarmı, alt bant akışı |
| **Sovereign Terminal** | `http://localhost:3000/terminal` | ModPanel sürükle-bırak pencereleri, 4 hazır şablon, ikili küre geçişi |
| **HeyGen API Köprüsü** | `http://localhost:3000/api/ai/heygen` | Avatar render ve durum sorgulama rotası |
| **Stripe Checkout / Billing** | `http://localhost:3000/api/billing/checkout` | Kurumsal abonelik ödeme kapısı |

---

## 6. Kullanıcı Döndüğünde Ne Yapmalı?

Bilgisayar başına tekrar geldiğinizde:

1. Tarayıcınızda `http://localhost:3000/tv` adresini açarak canlı yayın stüdyosunu dinleyebilir ve izleyebilirsiniz.
2. `http://localhost:3000/terminal` sayfasında sağ alt köşedeki **`LAYOUTS`** menüsünden `Trading`, `Research`, `Media TV` veya `War-Room` düzenleri arasında anında geçiş yapabilirsiniz.
3. Küre üzerinde sağ üstteki **`FINANCE`** veya **`MEDIA / GEO`** butonlarına basarak ikili küre modunun tadını çıkarabilirsiniz.
4. Terminalde uzun soluklu bir otonom analiz veya gece görevi başlatmak isterseniz sohbet ekranına `/goal` yazabilirsiniz.

