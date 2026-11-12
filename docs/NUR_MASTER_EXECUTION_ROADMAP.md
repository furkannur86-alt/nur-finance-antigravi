# 🏛️ NUR FINANCE — BİRLEŞİK MASTER YÜRÜTME YOL HARİTASI (EXECUTION ROADMAP)
> **Doküman Kodu:** `NUR-ROADMAP-2026-FINAL`  
> **Kapsam:** Terminal OS (Modüler UI + İkili Küre) & 24/7 Medya Yayın Motoru (HeyGen Pro + ElevenLabs Creator)  
> **Hedef:** "Önce Terminali Kusursuz Yap, Sonra Medya ile Küresel Akışı Çek"  

---

## 1. STRATEJİK İLKE: TERMİNAL-MEDYA SİMBİYOZU

Medya ve TV yayınları bağımsız bir eğlence kanalı değil, **NUR Terminali'ne kurumsal ve bireysel yatırımcı çeken devasa bir huni (funnel)**'dir.
* **Terminal:** Bloomberg / FactSet kalitesinde çalışan, modüler sürükle-bırak panelli, G29 Digital Twin şok simülasyonuna sahip operasyon merkezi.
* **Medya & 24/7 TV:** Terminaldeki canlı 3D küreyi, borsa açılışlarını ve şok analizlerini 8 dilde 17 stüdyo üzerinden dünyaya yayınlayan ses ve yüz.

---

## 2. TAMAMLANANLAR ENVANTERİ (ZATEN KODLANAN & DOĞRULANANLAR)

| Modül | Dosyalar | Durum |
| :--- | :--- | :--- |
| **Sinematik Parabolik Küre Uçuşları** | `src/lib/geo/cinematicFlight.ts` & test | ✅ Haversine mesafe uyarlamalı, 2-7.5s yumuşak parabolik uçuş |
| **195 Ülke Sınır Geometrisi** | `src/lib/geo/countryBorders.ts` | ✅ 195 egemen ülke sınır koordinatları ve numerik renk paletleri |
| **Kültürel Borsa Emblemleri** | `src/lib/geo/globalBourseData.ts` | ✅ 20+ borsa için Wall Street Boğası 🐂, Torii ⛩️, Hilal 🌙 simgeleri |
| **17 Sanal Yayın Stüdyosu** | `src/lib/geo/nurStudioLocations.ts` | ✅ 8 dilde 17 finans merkezi koordinatı ve spiker profilleri |
| **G29 Digital Twin Şok Motoru** | `src/lib/geo/worldModelSeed.ts`, `worldModelEngine.ts` | ✅ 29 ülke, 18 merkez bankası, 18 FX koridoru, derinlik-3 BFS yayılımı |
| **War-Room Şok Etki Paneli** | `src/components/terminal/WarRoomImpactPanel.tsx` | ✅ Suez, Malacca, Tayvan, Panama, Karadeniz senaryoları |

---

## 3. KODLAMA YÜRÜTME SIRASI (UYGULAMA FAZLARI)

### 🔹 FAZ 1: TERMİNAL SES VE DİJİTAL İKİZ KÖPRÜLERİ (TAMAMLANDI ✅)
Terminalin kendi içinde konuşabilmesi ve veriyi sese dönüştürebilmesi için:
1. **`src/lib/audio/numberToSpokenWord.ts`:**
   - 8 dilde sayıları, kurları, yüzdeleri ve faiz baz puanlarını tam okunuş metnine dönüştüren fonksiyon. ✅
   - 6/6 unit test yeşil.
2. **`src/lib/media/warRoomBriefingEnhancer.ts`:**
   - `propagateShockBFS()` çıktısını doğrudan 45 saniyelik brifing metninin Bölüm 3'üne (Digital Twin Simülasyonu) enjekte eden motor. ✅
   - 3/3 unit test yeşil.
3. **`src/lib/audio/broadcastThemeEngine.ts`:**
   - Web Audio API ile sıfır telifli 24/7 Lo-Fi Ambient ses sentezi + 3.5 saniyelik Sonar Ping jingle'ı + Auto-ducking (-22 dB). ✅
   - 5/5 unit test yeşil.
4. **`src/components/tv/BroadcastStudioView.tsx` & `/tv` Canlı Yayın Sayfası:**
   - 16:9 Yatay TV düzeni, 3D Dünya Küresi, aktif stüdyo istasyonları, ses dalgalı 2.5D spiker HUD'ı, çift katmanlı video switcher ve canlı borsa ticker'ı tamamlandı ve `http://localhost:3000/tv` adresinde yayına alındı. ✅

### 🔹 FAZ 2: KARAKTER AĞI & 13 BİREYSEL KANAL STRATEJİSİ (ONAYLANDI ✅)
> Detaylar için bkz: [NUR_CHARACTER_NETWORK_STRATEGY.md](file:///c:/Users/Windows%2011/Desktop/nur-finance-antigravi/docs/NUR_CHARACTER_NETWORK_STRATEGY.md)
1. **Umay Nur (Chief Anchor & Global Yüz):** NUR Finance'in TEK küresel yüzü. (@NURUmayNur)
2. **Trading Desk Çekirdek Kadro (5 Kişi):** Umay Nur, Victoria Ashworth, Nadia Haddad, Maya Rivera, Katharina Vogt.
3. **Bölgesel Moderatörler:** Defne Aras (TR), Serena Blake (US), Éloïse Dupont (FR), Misaki Tanaka (JA), Mingyu Li (ZH), Rania Al-Sayed (AR), Ananya Sen (HI), Lucia Fernandez (ES).
4. **17 Sanal Stüdyo Güncellemesi:** `src/lib/geo/nurStudioLocations.ts` içerisindeki tüm stüdyo sunucuları bu resmi kadroyla senkronize edildi. ✅

### 🔹 FAZ 3: TERMİNAL MODÜLER SÜRÜKLE-BIRAK UI & İKİLİ KÜRE (P1 - TERMİNAL UX)
Terminali statik dashboard'dan Bloomberg seviyesine taşıyan katman:
1. **`src/components/terminal/ModPanel.tsx` & `FloatingWindowManager.tsx` Entegrasyonu:**
   - Panelleri sürükleme (drag), boyutlandırma (resize), minimize, maximize, pop-out (ayrı pencere).
   - Layout Presets: `Trading`, `Research`, `Media TV`, `War-Room`.
2. **İkili Küre Modu (Dual Globe Toggle):**
   - **Finans Modu:** Borsa endeksleri, faiz oranları, merkez bankaları, para akışları.
   - **Medya / Jeopolitik Modu:** 17 Sanal stüdyo, aktif haber hikayeleri, enerji koridorları (chokepoints).

### 🔹 FAZ 3: TERMINAL CANLI TV VE STÜDYO ARAYÜZÜ (P1 - YAYIN MERKEZİ)
1. **`src/components/tv/BroadcastStudioView.tsx`:**
   - 16:9 Yatay TV düzeni: Sol %65'te 3D Dünya Küresi + telemetri, sağ %35'te Spiker alanı, altta canlı ticker ve kırmızı flaş haber bandı.
2. **Double-Buffering Video Switcher:**
   - 24/7 Ambient akışından spiker videosuna geçerken sıfır siyah ekran ve sıfır gecikme sağlayan çift katmanlı geçiş motoru.
3. **`src/components/tv/AudioReactiveAnchor.tsx`:**
   - HeyGen kuyruğu meşgulse <5 saniyede devreye giren 2.5D ses frekansıyla titreşen acil durum HUD spikeri.

### 🔹 FAZ 4: HEYGEN PRO + ELEVENLABS API ENTEGRASYONU (P2 - DIŞ SERVİSLER)
1. **`src/lib/media/heygenAvatarRegistry.ts`:**
   - 17 Stüdyo ve 8 dil için HeyGen avatar ID ve ElevenLabs ses ID haritası.
2. **`src/app/api/ai/heygen/route.ts`:**
   - Video üretimi (`generate`), durum sorgulama (`status`), video çevirisi (`translate`).
3. **Otomatik Thumbnail ve Çok Platformlu Dağıtım Motoru:**
   - Split-screen YouTube/TikTok görsel üretimi ve platform metadata formatlayıcısı.

---

## 4. GATE KRİTERLERİ VE KALİTE GÜVENCESİ

- Her fazda `npx vitest run` ile tüm testlerin (310+ test) yeşil kalması zorunludur.
- `npx tsc --noEmit` sıfır TypeScript hatası verecektir.
- API anahtarları olmasa dahi mock/fallback modunda tüm sistem çökmeksizin çalışacaktır.

