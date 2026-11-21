# NUR Finance — Karakter Ağı & Bireysel Kanal Stratejisi v1.0

> **Tarih:** 2026-11-12
> **Yazar:** NUR Media Architecture
> **Durum:** ONAYLANDI — Uygulama Tamamlandı (2026-11-17)
> **Bağımlılıklar:** `src/lib/data/broadcast.ts`, `docs/NUR_BROADCAST_NETWORK_MASTER_SPEC.md`, `docs/MEDIA_ENGINE_HEYGEN_ELEVENLABS_PROPOSAL.md`

---

## 1. Yönetici Özeti

NUR Finance yayın ağı, **"Trading Desk" panel formatı** üzerine inşa edilecek. 5 kişilik sabit çekirdek kadro tüm kanallardan aynı yüzle yayın yapar (HeyGen Video Translation ile lip-sync dubbing). 8 bölgesel moderatör yerel kanalları yönetir. 14 uzman konuk avatar kullanmaz — statik profil + ses ile tanınır.

### Temel İlkeler

1. **Umay Nur** NUR Finance'in TEK global yüzüdür — başka hiçbir karakter "Umay" ismini taşımaz.
2. Her aktif karakter bir **bireysel YouTube kanalına** sahiptir.
3. İçerik EN + yerel dil olarak ikili yayınlanır.
4. Senkronize paylaşım ile YouTube algoritması maximize edilir.
5. Terminal hazır olmadan video üretimi BAŞLAMAZ.

### Bütçe Çerçevesi

| Servis | Plan | Aylık Maliyet | Kapasite |
|---|---|---|---|
| HeyGen | Pro | ~€64/ay | ~1500 kredi |
| ElevenLabs | Creator | $22/ay | ~100k karakter, 30 ses slotu |
| Edge TTS | Ücretsiz | $0 | Sınırsız, 26 ses profili |
| Suno AI | Pro | $10/ay | Müzik üretimi |

---

## 2. Karakter Kataloğu — Güncellenmiş Kadro

### Marka Kimliği Kuralları (Tüm Karakterler)

- **Yeşil gözler:** NUR Finance imza özelliği — tüm sunucularda zorunlu (#00C853 emerald)
- **Profesyonel duruş:** Ciddi finans otoritesi, asla tabloid/entertainment tarzı değil
- **Sıfır dekolte, sıfır mini etek** — kurumsal finans dress code
- **Bireysel imza stili:** Her karakter kendine özgü bir renk/aksesuar ile tanınır
- **AI transparency:** Tüm biyografilerde AI avatar olduğu açıkça belirtilir

---

### 2.1 Trading Desk Çekirdek Kadro (5 Kişi)

Bu 5 kişi **tüm 15 kanalda** aynı yüzle görünür. HeyGen Video Translation ile lip-sync dubbing yapılır. Dünya çapında tanınır yüzlerdir.

---

#### 2.1.1 — UMAY NUR (Chief Anchor — Global Yüz)

| Özellik | Değer |
|---|---|
| **Tam İsim** | Umay Nur |
| **Rol** | Chief Anchor & EM/FX Stratejist |
| **Kanallar** | Global + Türkiye + Tüm Desk Yayınları |
| **Diller** | Türkçe, İngilizce, Almanca |
| **Yaş Aralığı** | 30–34 |
| **Boy** | 178 cm |
| **Göz** | Parlak zümrüt yeşili (#00C853) |
| **Saç** | Koyu kestane kahve, uzun dalgalı, genellikle özenle şekillendirilmiş |
| **Ten** | Sıcak zeytinyağı (olive) |
| **İmza Stili** | Krem/fildişi bespoke takım elbise, yapılandırılmış omuzlar, İsviçre sarı altın saat |
| **Tanınma Kodu** | "Masanın başındaki kadın" — her zaman krem tonlarında |
| **Eğitim** | MBA International Finance — Koç Üniversitesi (2017), Lisans Ekonomi — Boğaziçi (2015) |
| **Sertifikalar** | CFA Charterholder, SPK İleri Düzey |
| **Eski İşverenler** | Bloomberg TV, Sovereign Asset Management |
| **Uzmanlık** | BIST & Global Macro, Sovereign Liquidity, EM/FX, Quant Arbitrage |
| **Biyografi** | NUR Finance'in kurucu yüzü ve Chief Anchor'ı. Boğaziçi + Koç MBA altyapısıyla hem İstanbul'un hem Londra'nın finansal nabzını tutuyor. Trading Desk'te makro stratejileri yönetiyor, gelişen piyasa ve döviz analizleriyle tanınıyor. |
| **Bireysel Kanal** | `@NURUmayNur` |
| **Kanal Dilleri** | EN + TR |

**Görsel Prompt:**
> Stunning Turkish female lead anchor, 30-34 years old, 178cm, luminous emerald green eyes (#00C853), dark chestnut brown cascading styled wavy hair, warm olive skin, serious aristocratic financial posture. ZERO DECOLLETE. Wearing elegant high-neck cream-white bespoke tailored suit with structured shoulders, prestigious Swiss yellow-gold luxury timepiece, obsidian glass news desk, 8K photorealistic broadcast quality.

---

#### 2.1.2 — VICTORIA ASHWORTH (Global Macro & Central Banks)

| Özellik | Değer |
|---|---|
| **Tam İsim** | Victoria Ashworth |
| **Rol** | Global Macro Stratejist & Merkez Bankası Analisti |
| **Kanallar** | Global + Tüm Desk Yayınları |
| **Diller** | İngilizce, Fransızca, Almanca |
| **Yaş Aralığı** | 34–38 |
| **Boy** | 180 cm |
| **Göz** | Yeşil |
| **Saç** | Platin sarı, sleek bob kesim |
| **Ten** | Açık porselen (fair) |
| **İmza Stili** | Lacivert + zümrüt yeşili, yapısal blazer'lar, inci küpeler (asla çıkarmaz) |
| **Tanınma Kodu** | "İnci küpeli sarışın" — lacivert blazer + inci |
| **Eğitim** | MSc Financial Economics — LSE (2014), BA PPE — Oxford (2012) |
| **Sertifikalar** | CFA Charterholder, FRM |
| **Eski İşverenler** | BBC World Business, Financial Times Video |
| **Uzmanlık** | Global macro, merkez bankası politikaları, jeopolitik |
| **Biyografi** | Oxford PPE + LSE çift diploması. BBC World Business'tan NUR Finance'e geçiş. G20 zirvelerini, Fed/ECB/BoJ kararlarını ve makro trendleri analiz ediyor. Trading Desk'te merkez bankası kolunu yönetiyor. |
| **Bireysel Kanal** | `@NURVictoria` |
| **Kanal Dilleri** | EN (+ FR/DE bonus içerik) |

**Görsel Prompt:**
> Professional British female anchor, 34-38, 180cm, green eyes, platinum blonde sleek bob, fair porcelain skin, wearing tailored navy blazer with emerald silk blouse, signature pearl drop earrings, modern glass news desk, 8K photorealistic BBC broadcast quality.

---

#### 2.1.3 — NADIA HADDAD (Energy & Commodities)

| Özellik | Değer |
|---|---|
| **Tam İsim** | Nadia Haddad |
| **Rol** | Enerji & Emtia Stratejist |
| **Kanallar** | Arabia + Tüm Desk Yayınları |
| **Diller** | Arapça, İngilizce, Fransızca, Türkçe |
| **Yaş Aralığı** | 31–35 |
| **Boy** | 176 cm |
| **Göz** | Yeşil |
| **Saç** | Koyu kahve, zarif düşük topuz (low bun) |
| **Ten** | Sıcak zeytin (olive, Akdeniz) |
| **İmza Stili** | Siyah + altın, geometrik statement küpeler, Doğu-Batı füzyon sofistikasyonu |
| **Tanınma Kodu** | "Altın küpeli emtia kadını" — her zaman geometrik altın aksesuarlar |
| **Eğitim** | MSc Financial Engineering — HEC Paris (2016), BE Computer Engineering — AUB (2014) |
| **Sertifikalar** | CFA Charterholder, FRM |
| **Eski İşverenler** | CNBC Arabia, Emirates NBD (Quant) |
| **Uzmanlık** | Petrol piyasaları, MENA tech sektörü, sınır ötesi M&A |
| **Biyografi** | Lübnan-Emiratli kökenli, 4 dil konuşuyor. HEC Paris mühendislik + finans çift altyapısı. CNBC Arabia'dan transfer. Hürmüz Boğazı'ndan Kuzey Denizi'ne kadar enerji arz zincirini tek elden analiz ediyor. |
| **Bireysel Kanal** | `@NURNadia` |
| **Kanal Dilleri** | EN + AR |

**Görsel Prompt:**
> Professional Lebanese-Emirati female anchor, 31-35, 176cm, green eyes, dark brown hair in elegant low bun, warm olive Mediterranean skin, wearing sophisticated black blazer with gold geometric statement earrings, emerald accent, modern bilingual Arabic-English studio, 8K photorealistic.

---

#### 2.1.4 — MAYA RIVERA (Tech & Digital Assets)

| Özellik | Değer |
|---|---|
| **Tam İsim** | Maya Rivera |
| **Rol** | Teknoloji & Dijital Varlıklar Analisti |
| **Kanallar** | US + Tüm Desk Yayınları |
| **Diller** | İngilizce, İspanyolca, Mandarin |
| **Yaş Aralığı** | 29–33 |
| **Boy** | 174 cm |
| **Göz** | Yeşil |
| **Saç** | Simsiyah (jet-black), düz uzun, sleek |
| **Ten** | Orta açık (light-medium, karma Asya-Latina mirası) |
| **İmza Stili** | Modern minimalist, arduvaz/gümüş tonlar, minimal altın kolye |
| **Tanınma Kodu** | "Tech kadını" — sade, modern, future-forward |
| **Eğitim** | MS Data Science — MIT (2016), BS Computer Science & Economics — Stanford (2014) |
| **Sertifikalar** | CFA Level II, AWS ML Specialty |
| **Eski İşverenler** | Two Sigma (Quant), Yahoo Finance |
| **Uzmanlık** | AI/tech hisseleri, kuant analiz, kripto piyasaları, yarı iletkenler |
| **Biyografi** | Stanford CS + MIT Data Science. Eski Two Sigma kuant. Algoritmik ticaret ve AI sektörünü ana akım izleyiciye tercüme ediyor. Trading Desk'te teknoloji ve dijital varlıklar kolunu yönetiyor. |
| **Bireysel Kanal** | `@NURMaya` |
| **Kanal Dilleri** | EN + ES |

**Görsel Prompt:**
> Professional mixed-heritage female anchor, 29-33, 174cm, green eyes, jet black straight long sleek hair, light-medium skin tone, wearing modern slate grey blazer with minimalist gold pendant necklace, tech-forward studio with holographic displays, 8K photorealistic.

---

#### 2.1.5 — KATHARINA VOGT (European Fixed Income & ECB)

| Özellik | Değer |
|---|---|
| **Tam İsim** | Katharina Vogt |
| **Rol** | Avrupa Sabit Gelir & EZB Stratejist |
| **Kanallar** | Deutsch + Tüm Desk Yayınları |
| **Diller** | Almanca, İngilizce, Fransızca |
| **Yaş Aralığı** | 36–40 |
| **Boy** | 182 cm |
| **Göz** | Yeşil |
| **Saç** | Kül kahve (ash-brown), French twist topuz |
| **Ten** | Açık (fair) |
| **İmza Stili** | Koyu gri yapısal takım, ince çerçevesiz gözlük (analiz sırasında), inci aksesuar |
| **Tanınma Kodu** | "Gözlüklü Alman profesör" — akademik otorite, ciddi |
| **Eğitim** | Dr. rer. pol. Volkswirtschaftslehre — Uni Mannheim (2013), Diplom BWL — Frankfurt School (2009) |
| **Sertifikalar** | CFA Charterholder, CIIA |
| **Eski İşverenler** | n-tv Börse, Deutsche Bundesbank (Araştırma) |
| **Uzmanlık** | EZB politikası, tahvil piyasaları, DAX analizi |
| **Biyografi** | Doktora + Bundesbank araştırma geçmişi. n-tv Börse'den NUR'a. Avrupa faiz politikası ve tahvil piyasalarının en ağır ismi. Desk'te sabit gelir ve Avrupa makro kolunu yönetiyor. |
| **Bireysel Kanal** | `@NURKatharina` |
| **Kanal Dilleri** | EN + DE |

**Görsel Prompt:**
> Professional German female anchor, 36-40, 182cm, green eyes, ash brown hair in elegant French twist, fair skin, wearing structured dark grey blazer with subtle pearl earrings, rimless glasses, Frankfurt Bankenviertel studio with ECB and DAX screens, 8K photorealistic.

---

### 2.2 Bölgesel Moderatörler (8 Kişi)

Bu sunucular yalnızca kendi bölgesel kanallarında görünür. Trading Desk yayınlarını tanıtır, yerel piyasa açılış/kapanış yorumları yapar.

---

#### 2.2.1 — DEFNE ARAS (Türkiye Akşam)

> ⚠️ Eski "Umay Gül" karakterinin yerine geçer. "Umay" ismi artık yalnızca Umay Nur'a aittir.

| Özellik | Değer |
|---|---|
| **Tam İsim** | Defne Aras |
| **Kanal** | NUR Finans Türkiye (akşam kuşağı) |
| **Diller** | Türkçe, İngilizce, Almanca |
| **Yaş Aralığı** | 28–32 |
| **Boy** | 177 cm |
| **Göz** | Yeşil |
| **Saç** | Bakır kızıl (copper-auburn), omuz hizası dalgalı |
| **Ten** | Açık zeytin (light olive) |
| **İmza Stili** | Bordo/şarap tonları, modern İstanbul şıklığı |
| **Eğitim** | MSc Financial Engineering — ETH Zürich / Sabancı (2018), BSc Endüstri Mühendisliği — ODTÜ (2016) |
| **Sertifikalar** | CFA Level III, SPK Türev Araçlar |
| **Eski İşverenler** | Deutsche Bank (Equity Research), İş Portföy |
| **Uzmanlık** | Türev piyasalar, döviz likiditesi, emtia stratejileri |
| **Bireysel Kanal** | `@NURDefne` |
| **Kanal Dilleri** | EN + TR |

**Görsel Prompt:**
> Professional Turkish female anchor, 28-32, 177cm, green eyes, copper-auburn shoulder-length wavy hair, light olive skin, wearing high-neck burgundy/wine tailored blazer, modern Istanbul studio with Bosphorus panorama, 8K photorealistic.

---

#### 2.2.2 — SERENA BLAKE (ABD)

> ⚠️ Eski "Sarah Mitchell" karakterinin yerine geçer. Daha güçlü, daha akılda kalıcı isim.

| Özellik | Değer |
|---|---|
| **Tam İsim** | Serena Blake |
| **Kanal** | NUR Finance US |
| **Diller** | İngilizce, Mandarin |
| **Yaş Aralığı** | 33–37 |
| **Boy** | 178 cm |
| **Göz** | Yeşil |
| **Saç** | Bal sarısı (honey blonde), uzun katmanlı |
| **Ten** | Açık sıcak (light warm) |
| **İmza Stili** | Siyah + deniz mavisi (teal) aksesuar, Wall Street güç stili |
| **Eğitim** | MBA Finance — Wharton, UPenn (2013), BA Economics — Yale (2010) |
| **Sertifikalar** | CFA Charterholder, Series 7, Series 63 |
| **Eski İşverenler** | Goldman Sachs (Equity Research), Bloomberg TV |
| **Uzmanlık** | US hisseleri, Fed politikası, tech sektörü değerlemeleri |
| **Bireysel Kanal** | `@NURSerena` |
| **Kanal Dilleri** | EN |

**Görsel Prompt:**
> Professional American female anchor, 33-37, 178cm, green eyes, honey blonde layered long hair, light warm skin, wearing black tailored power suit with teal accent scarf, Wall Street trading floor set with LED tickers, 8K photorealistic CNBC broadcast quality.

---

#### 2.2.3 — ÉLOÏSE DUPONT (Fransa)

| Özellik | Değer |
|---|---|
| **Tam İsim** | Éloïse Dupont |
| **Kanal** | NUR Finance France |
| **Diller** | Fransızca, İngilizce, Arapça |
| **Yaş Aralığı** | 34–38 |
| **Boy** | 179 cm |
| **Göz** | Yeşil |
| **Saç** | Ceviz kahve (walnut), zarif chignon |
| **Ten** | Açık, sıcak alt tonlu (fair, warm undertones) |
| **İmza Stili** | Gece mavisi + ipek fular, Paris elegansı |
| **Eğitim** | Doctorat Économie Financière — Sciences Po (2014), Master Finance de Marché — HEC Paris (2011) |
| **Sertifikalar** | CFA Charterholder, AMF Certification |
| **Eski İşverenler** | BFM Business, Société Générale CIB |
| **Uzmanlık** | CAC 40, lüks sektör (LVMH), BCE politikası |
| **Bireysel Kanal** | `@NUREloïse` |
| **Kanal Dilleri** | EN + FR |

---

#### 2.2.4 — 美咲 田中 MISAKI TANAKA (Japonya)

| Özellik | Değer |
|---|---|
| **Tam İsim** | 美咲 田中 (Misaki Tanaka) |
| **Kanal** | NUR Finance Japan |
| **Diller** | Japonca, İngilizce, Korece |
| **Yaş Aralığı** | 32–36 |
| **Boy** | 175 cm |
| **Göz** | Yeşil |
| **Saç** | Kuzgun siyah (raven), düz uzun, kusursuz |
| **Ten** | Açık porselen (light) |
| **İmza Stili** | Koyu lacivert + yeşim (jade) broş, rafine Japon estetiği |
| **Eğitim** | MBA Finance — Keio Business School (2015), BA Economics — University of Tokyo (2013) |
| **Sertifikalar** | CMA (日本証券アナリスト), CFA Level III |
| **Eski İşverenler** | Nikkei CNBC, Nomura Securities |
| **Uzmanlık** | Nikkei analizi, yarı iletken sektörü, BoJ politikası |
| **Bireysel Kanal** | `@NURMisaki` |
| **Kanal Dilleri** | EN + JP |

---

#### 2.2.5 — 明玉 李 MINGYU LI (Çin)

| Özellik | Değer |
|---|---|
| **Tam İsim** | 明玉 李 (Mingyu Li) |
| **Kanal** | NUR Finance China |
| **Diller** | Mandarin, Kantonca, İngilizce |
| **Yaş Aralığı** | 33–37 |
| **Boy** | 176 cm |
| **Göz** | Yeşil |
| **Saç** | Simsiyah (jet-black), sleek bob kesim |
| **Ten** | Açık (light) |
| **İmza Stili** | Koyu takım + kırmızı aksesuar, Şanghay moderni |
| **Eğitim** | 博士 金融学 — 清华大学 (2014), 学士 经济学 — 北京大学 (2010) |
| **Sertifikalar** | CFA Charterholder, 中国证券从业资格 |
| **Eski İşverenler** | 第一财经, 中金公司 |
| **Uzmanlık** | A-hisse analizi, PBoC politikası, STAR Market |
| **Bireysel Kanal** | `@NURMingyu` |
| **Kanal Dilleri** | EN + ZH |

---

#### 2.2.6 — ANANYA SHARMA (Hindistan)

| Özellik | Değer |
|---|---|
| **Tam İsim** | Ananya Sharma |
| **Kanal** | NUR Finance India |
| **Diller** | İngilizce, Hintçe, Marathi |
| **Yaş Aralığı** | 33–37 |
| **Boy** | 176 cm |
| **Göz** | Yeşil |
| **Saç** | Simsiyah, uzun katmanlı |
| **Ten** | Orta sıcak kahve (medium warm) |
| **İmza Stili** | Koyu blazer + altın iplik aksesuarı, Mumbai kurumsal |
| **Eğitim** | MBA Finance — IIM Ahmedabad (2014), BTech CS — IIT Bombay (2012) |
| **Sertifikalar** | CFA Charterholder, NISM Series |
| **Eski İşverenler** | CNBC-TV18, Morgan Stanley (Mumbai) |
| **Uzmanlık** | Hindistan hisseleri, RBI politikası, IT sektörü |
| **Bireysel Kanal** | `@NURAnanya` |
| **Kanal Dilleri** | EN + HI |

---

#### 2.2.7 — ISABELLA SANTOS (Brezilya + LatAm)

| Özellik | Değer |
|---|---|
| **Tam İsim** | Isabella Santos |
| **Kanal** | NUR Finance Brasil + NUR Finanzas |
| **Diller** | Portekizce, İngilizce, İspanyolca |
| **Yaş Aralığı** | 32–36 |
| **Boy** | 177 cm |
| **Göz** | Yeşil |
| **Saç** | Maun (mahogany), uzun dalgalı |
| **Ten** | Sıcak bronz (warm tan) |
| **İmza Stili** | Koyu takım + yeşil/altın Brezilya aksesuarı |
| **Eğitim** | MBA Finanças — Insper (2015), Bacharelado Economia — USP (2013) |
| **Sertifikalar** | CFA Charterholder, CGA (Anbima) |
| **Eski İşverenler** | InfoMoney/XP, Itaú BBA |
| **Uzmanlık** | Ibovespa, emtialar, tarımsal sektör, LatAm entegrasyonu |
| **Bireysel Kanal** | `@NURIsabella` |
| **Kanal Dilleri** | EN + PT + ES |

---

#### 2.2.8 — AMARA OKAFOR (Afrika)

| Özellik | Değer |
|---|---|
| **Tam İsim** | Amara Okafor |
| **Kanal** | NUR Finance Africa |
| **Diller** | İngilizce, Yoruba, Fransızca |
| **Yaş Aralığı** | 34–38 |
| **Boy** | 180 cm |
| **Göz** | Yeşil |
| **Saç** | Simsiyah, zarif düşük topuz |
| **Ten** | Derin zengin kahve (deep rich) |
| **İmza Stili** | Koyu blazer + altın Afrika-ilham aksesuarı |
| **Eğitim** | MBA Finance — UCT GSB (2014), BSc Economics — University of Lagos (2011) |
| **Sertifikalar** | CFA Charterholder, SAIFM |
| **Eski İşverenler** | CNBC Africa, Standard Bank (CIB) |
| **Uzmanlık** | JSE, pan-Afrika ticaret, mobil bankacılık, madencilik |
| **Bireysel Kanal** | `@NURAmara` |
| **Kanal Dilleri** | EN |

---

### 2.3 Yedek Kadro (17 Kişi — Dormant)

Aşağıdaki karakterler `broadcast.ts`'de tanımlı kalır ancak Phase 1'de aktif avatar bütçesi almaz. Business plana geçişte (1500→3000+ kredi) aktive edilirler.

| # | İsim | Eski Kanal | Durum |
|---|---|---|---|
| 1 | Elena Marchetti | NUR Global (akşam) | Yedek — Global akşam slotu |
| 2 | Fatima Al-Qahtani | NUR Arabia (ana) | Yedek — Arabia bölgesel moderatör |
| 3 | Lena Schwarz | NUR Deutsch (akşam) | Yedek — DACH akşam |
| 4 | Camille Renaud | NUR France (akşam) | Yedek — Fransa akşam |
| 5 | 遥 佐藤 (Haruka) | NUR Japan (akşam) | Yedek — Japonya akşam |
| 6 | 雨涵 张 (Yuhan) | NUR China (akşam) | Yedek — Çin akşam |
| 7 | 소연 김 (Soyeon) | NUR Korea (ana) | Yedek — Kore ana |
| 8 | 지원 박 (Jiwon) | NUR Korea (akşam) | Yedek — Kore akşam |
| 9 | Priya Iyer | NUR India (akşam) | Yedek — Hindistan akşam |
| 10 | Carolina Ferreira | NUR Brasil (akşam) | Yedek — Brezilya akşam |
| 11 | Valentina Morales | NUR LatAm (ana) | Yedek — LatAm ana |
| 12 | Lucía Vargas | NUR LatAm (akşam) | Yedek — LatAm akşam |
| 13 | Zuri Mwangi | NUR Africa (akşam) | Yedek — Afrika akşam |
| 14 | Mei Tan | NUR SEA (ana) | Yedek — Güneydoğu Asya ana |
| 15 | Linh Nguyen | NUR SEA (akşam) | Yedek — Güneydoğu Asya akşam |
| 16 | Аиша Нурланова | NUR Eurasia (ana) | Yedek — Avrasya ana |
| 17 | Диана Петрова | NUR Eurasia (akşam) | Yedek — Avrasya akşam |

**Kapsanmayan kanallar (Phase 1):** Korea, SEA, Eurasia — bu kanallar Trading Desk dubbing içeriği + 3D Globe ambient ile çalışır, yerel moderatör yok.

### 2.4 Uzman Konuklar (14 Kişi — Avatar Yok)

Konuklar HeyGen avatar **kullanmaz**. AI-generated statik profil fotoğrafı + Edge TTS sesi ile ekrana gelirler. Sıfır HeyGen kredisi harcarlar.

Detaylı konuk listesi `broadcast.ts` > `guests` array'inde mevcut — 14 kişi, profesör ve doktorlar. Her biri konu bazlı tanınır:

| Konuk | Tanınma | Konu |
|---|---|---|
| Prof. Jim | "Fed adamı" | Merkez bankası, enflasyon |
| Dr. Rob | "Jeopolitik adam" | Jeopolitik risk, emtia |
| Prof. Hans | "EZB profesörü" | EZB, Eurozone |
| 渡辺教授 | "BoJ profesörü" | BoJ, yen, Asya |
| Dr. Ali | "İslami finans doktoru" | Sukuk, Şeriat uyum |
| 陈教授 | "Çin piyasası profesörü" | A-hisse, RMB |
| Prof. Raj | "Hindistan reformcusu" | Demografi, RBI |
| Prof. Carlos | "LatAm makro" | Selic, emtia döngüleri |
| Prof. Kwame | "Afrika ticaret" | AfCFTA, fintech |
| Prof. Osman | "TCMB danışmanı" | TCMB, gelişen piyasalar |
| 박 교수 | "Yarı iletken uzmanı" | Chip savaşları, AI |
| Проф. Елена | "Enerji politikası" | Nadir toprak, Orta Asya |
| Prof. Jean | "BCE uzmanı" | Fransa, frank bölgesi |
| Dr. Siri | "ASEAN entegrasyon" | Tedarik zinciri, dijital ekonomi |

---

## 3. Kanal Mimarisi

### 3.1 Ana Kanallar (15)

Mevcut `channels` array'indeki 15 kanal aynen kalır. Değişen şey: içerik akışı.

```
Ana Kanal İçerik Kompozisyonu:
┌──────────────────────────────────────┐
│  %40 — Trading Desk (dubbing)        │ ← 5 kişi, tüm kanallarda aynı
│  %20 — Bölgesel Moderatör Yorumu     │ ← Yerel sunucu
│  %15 — Konuk Uzman Segmentleri       │ ← Statik profil + ses
│  %25 — 24/7 Ambient (Globe + Lo-Fi)  │ ← Avatar yok
└──────────────────────────────────────┘
```

### 3.2 Bireysel Kanallar (13)

Her aktif karakter bir YouTube kanalına sahiptir. Bu kanallar NUR Finance'in "influencer ağı"dır.

#### Kanal Adlandırma Konvansiyonu

```
Format: @NUR{FirstName}
Örnekler:
  @NURUmayNur      — Umay Nur (Chief Anchor)
  @NURVictoria     — Victoria Ashworth
  @NURNadia        — Nadia Haddad
  @NURMaya         — Maya Rivera
  @NURKatharina    — Katharina Vogt
  @NURDefne        — Defne Aras
  @NURSerena       — Serena Blake
  @NUREloise       — Éloïse Dupont
  @NURMisaki       — 美咲 田中
  @NURMingyu       — 明玉 李
  @NURAnanya       — Ananya Sharma
  @NURIsabella     — Isabella Santos
  @NURAmara        — Amara Okafor
```

#### Bireysel Kanal İçerik Türleri

| Format | Süre | Kaynak | Açıklama |
|---|---|---|---|
| **Desk Clip** | 1-3 dk | Trading Desk'ten kesilmiş | Kişinin kendi konuşma segmentleri |
| **Deep Dive** | 5-10 dk | Solo kayıt | Uzmanlık alanında detaylı analiz |
| **Quick Take (Short)** | 30-60 sn | Solo kayıt | Piyasa anlık reaksiyon |
| **Eğitim Serisi** | 8-15 dk | Solo kayıt | "Macro 101 with Victoria" gibi |
| **Cross-Appearance** | 3-5 dk | Ortak kayıt | Başka karakterin kanalında konuk |
| **Community Q&A** | 5-10 dk | Haftalık | İzleyici sorularına yanıt |

#### Dil Stratejisi (Bireysel Kanallar)

Her karakter **İngilizce + ana dil** olarak çift dilde yayın yapar:

| Karakter | Birincil | İkincil | Üçüncül |
|---|---|---|---|
| Umay Nur | EN | TR | — |
| Victoria | EN | — | FR (bonus) |
| Nadia | EN | AR | FR (bonus) |
| Maya | EN | ES | — |
| Katharina | EN | DE | — |
| Defne | EN | TR | — |
| Serena | EN | — | — |
| Éloïse | EN | FR | — |
| Misaki | EN | JP | — |
| Mingyu | EN | ZH | — |
| Ananya | EN | HI | — |
| Isabella | EN | PT | ES (bonus) |
| Amara | EN | — | FR (bonus) |

**Uygulama:** Aynı video EN olarak kaydedilir → HeyGen Video Translation ile yerel dile çevrilir → her iki versiyon bireysel kanala yüklenir.

---

## 4. Trading Desk Formatı — Detay

### 4.1 Set Düzeni

```
┌────────────────────────────────────────────────────┐
│                 NUR FINANCE WAR ROOM                │
│  ┌─────────────────────────────────────────────┐   │
│  │              BÜYÜK EKRAN                     │   │
│  │     (3D Globe / Canlı Chart / Haber Feed)    │   │
│  └─────────────────────────────────────────────┘   │
│                                                     │
│     ┌───┐  ┌───┐  ┌─────┐  ┌───┐  ┌───┐         │
│     │NAD│  │MAY│  │UMAY │  │VIC│  │KAT│         │
│     │   │  │   │  │ NUR │  │   │  │   │         │
│     └───┘  └───┘  └─────┘  └───┘  └───┘         │
│     Emtia  Tech   ANCHOR   Macro  Tahvil         │
│                                                     │
│  ▓▓▓ Ticker Bandı: Canlı Fiyatlar ▓▓▓▓▓▓▓▓▓▓▓▓  │
└────────────────────────────────────────────────────┘
```

**Not:** HeyGen tek avatar çeker — panel görüntüsü `videoRenderer.ts` Canvas2D composite ile oluşturulur. Her kişi ayrı kaydedilir, 5 PIP penceresi olarak birleştirilir.

### 4.2 Bir Oturum Akışı (5 Dakika)

```
00:00-00:20  UMAY NUR: Hook + Günün ana başlığı
00:20-01:10  İlgili uzman: Ana haber detayı (ör. petrol → NADIA)
01:10-01:40  Farklı uzman: İkincil etki (ör. tech → MAYA)
01:40-02:20  VICTORIA: Makro çerçeve + merkez bankası bağlamı
02:20-02:50  KATHARINA: Avrupa/tahvil etkisi
02:50-03:30  Cross-talk: 2-3 kişi arası kısa tartışma
03:30-04:20  UMAY NUR: Digital Twin özeti + risk haritası
04:20-05:00  UMAY NUR: Kapanış + "Kanallarımızda detaylı analiz"
```

### 4.3 Kredi Hesaplaması (Güncellenmiş)

```
BİR OTURUM:
├── 5 kişi × 1 dk ortalama konuşma = 5 dk avatar (Avatar III: 4 kr/dk)
│   → 5 × 4 = 20 kredi (orijinal EN kayıt)
├── 7 dile dubbing = 5 dk × 5 kr/dk × 7 dil
│   → 175 kredi
├── TOPLAM BİR OTURUM: 195 kredi
│
AYLIK (7 oturum):
├── 7 × 195 = 1.365 kredi
├── KALAN: 135 kredi (breaking news + bireysel deep dive yedek)
│
ÇIKTI:
├── 7 oturum × 8 dil = 56 ana kanal videosu
├── 7 oturum × 5 kişi = 35 desk clip (bireysel kanallara)
├── 35 clip × 2 dil = 70 bireysel kanal videosu
└── TOPLAM: ~126 benzersiz video parçası / ay
```

---

## 5. Senkronizasyon Stratejisi

### 5.1 Günlük Zamanlama (Tüm Saatler UTC)

```
06:00  ─ Trading Desk kaydı (EN master) başlar
06:15  ─ Kayıt tamamlanır (5 dk video)
06:20  ─ HeyGen Video Translation kuyruğa girer (7 dil)
06:45  ─ Tüm diller hazır (~25 dk dubbing süresi)
07:00  ─ ★ BÜYÜK DALGA — Tüm 15 ana kanal aynı anda yayınlar
07:05  ─ Desk Clip'ler kesilir (her kişinin bireysel segmenti)
07:15  ─ ★ BİREYSEL DALGA — 13 bireysel kanal aynı anda yayınlar
07:30  ─ Shorts versiyonları (30sn) yayınlanır (tüm kanallarda)
08:00  ─ Community post'lar yayınlanır (cross-referans linkleri)
```

### 5.2 Haftalık Ritim

| Gün | Ana Kanallar | Bireysel Kanallar |
|---|---|---|
| **Pzt** | Trading Desk #1 | Desk Clip'ler + Hafta açılış analizi |
| **Sal** | Trading Desk #2 (varsa) | Deep Dive (Umay + Victoria) |
| **Çar** | Konuk Uzman Segmenti | Deep Dive (Nadia + Maya) |
| **Per** | Trading Desk #3 (varsa) | Deep Dive (Katharina + bölgesel) |
| **Cum** | Trading Desk #4 (varsa) | Hafta özeti + Quick Takes |
| **Cts** | "Week in Review" derleme | Eğitim serisi (1 karakter/hafta rotasyon) |
| **Paz** | 24/7 Ambient only | Community Q&A (1 karakter/hafta rotasyon) |

### 5.3 Senkronize Yayın Kuralları

1. **Aynı anda yayınla:** Tüm ana kanallar 07:00 UTC'de, tüm bireysel kanallar 07:15 UTC'de.
2. **Cross-referans zorunlu:** Her video description'da diğer karakterlerin ilgili videolarına link.
3. **Ortak thumbnail stili:** NUR marka renkleri + karakter yüzü + konu başlığı — hepsi aynı template.
4. **Playlist zinciri:** Aynı oturumun tüm parçaları bir "NUR War Room [Tarih]" playlist'inde.
5. **End screen:** Her videonun sonunda başka bir karakterin ilgili videosu önerilir.
6. **Karşılıklı etkileşim:** Karakterler birbirinin videolarına "yorum" yapar (scripted engagement).

### 5.4 YouTube Algorithm Optimizasyonu

```
┌─────────────────────────────────────────────────────┐
│  "FLOOD THE ALGORITHM" STRATEJİSİ                   │
│                                                       │
│  Bir piyasa olayı gerçekleştiğinde:                  │
│                                                       │
│  07:00 → 15 ana kanal aynı anda yayınlar             │
│  07:15 → 13 bireysel kanal aynı anda yayınlar        │
│  07:30 → 28 Shorts aynı anda yayınlar                │
│  ─────────────────────────────────────                │
│  TOPLAM: 56 video 30 dakika içinde                   │
│                                                       │
│  YouTube algoritması bunu "trending topic" olarak     │
│  algılar → önerilen videolarda NUR Finance baskın.    │
│                                                       │
│  Her video birbirine link verdiği için "watch time"   │
│  izleyiciyi NUR ekosisteminde tutar.                  │
└─────────────────────────────────────────────────────┘
```

**SEO Keyword Stratejisi:**
- Tüm kanallar aynı keyword cluster'ını paylaşır
- Her karakter kendi uzmanlık keyword'lerini de ekler
- Örnek: "Hormuz crisis" → tüm 28 kanal bu keyword'ü kullanır
  - Umay Nur: "Hormuz crisis EM impact"
  - Nadia: "Hormuz crisis oil price"
  - Victoria: "Hormuz crisis central bank response"
  - Maya: "Hormuz crisis tech supply chain"

---

## 6. Breaking News Protokolü

Breaking news geldiğinde normal senkronizasyon yerine **acil mod** devreye girer:

```
T+0 dk   ─ Olay tespit edilir (Digital Twin / haber feed)
T+2 dk   ─ Otomatik script üretilir (briefing-generator.ts)
T+3 dk   ─ Edge TTS ile ses üretilir (ücretsiz, anlık)
T+3 dk   ─ 24/7 ambient → sonar alarm + 3D Globe zoom
T+5 dk   ─ Tüm ana kanallarda CANLI: 2.5D HUD + ses
T+15 dk  ─ HeyGen avatar segmenti kuyruğa girer
T+30 dk  ─ Avatar versiyonu hazır → kanallara eklenir
T+35 dk  ─ Bireysel kanallar Quick Take Shorts yayınlar
```

**Breaking News Kredi Bütçesi:** Aylık 135 yedek kredi = ~2 breaking news segmenti (2 dk × 4 kr = 8 kr + dubbing).

---

## 7. ElevenLabs Ses Slot Dağılımı (30/30)

| # | Slot Adı | Karakter | Tür | Dil |
|---|---|---|---|---|
| 1 | `nur-umay-tr` | Umay Nur | Instant Clone | TR |
| 2 | `nur-umay-en` | Umay Nur | Instant Clone | EN |
| 3 | `nur-victoria-en` | Victoria | Instant Clone | EN |
| 4 | `nur-nadia-ar` | Nadia | Instant Clone | AR |
| 5 | `nur-nadia-en` | Nadia | Instant Clone | EN |
| 6 | `nur-maya-en` | Maya | Instant Clone | EN |
| 7 | `nur-katharina-de` | Katharina | Instant Clone | DE |
| 8 | `nur-katharina-en` | Katharina | Instant Clone | EN |
| 9 | `nur-defne-tr` | Defne | Instant Clone | TR |
| 10 | `nur-serena-en` | Serena | Instant Clone | EN |
| 11 | `nur-eloise-fr` | Éloïse | Instant Clone | FR |
| 12 | `nur-misaki-jp` | Misaki | Instant Clone | JP |
| 13 | `nur-mingyu-zh` | Mingyu | Instant Clone | ZH |
| 14 | `nur-ananya-hi` | Ananya | Instant Clone | HI |
| 15 | `nur-ananya-en` | Ananya | Instant Clone | EN |
| 16 | `nur-isabella-pt` | Isabella | Instant Clone | PT |
| 17 | `nur-amara-en` | Amara | Instant Clone | EN |
| 18 | `nur-anchor-pro` | Umay Nur (PRO) | **Professional Clone** | TR/EN |
| 19-24 | `nur-reserved-*` | Yedek | — | — |
| 25-30 | `nur-guest-*` | Konuk sesleri | Pre-made | Çeşitli |

**Not:** 1 Professional Voice Clone (slot 18) Umay Nur'a ayrılır — en yüksek kalite, NUR'un ana sesi.

---

## 8. Teknik Uygulama Planı

### 8.1 Yeni / Güncellenecek Dosyalar

| Dosya | İşlem | Öncelik |
|---|---|---|
| `src/lib/data/broadcast.ts` | `hosts` array'ini güncelle: Umay Gül → Defne Aras, Sarah Mitchell → Serena Blake, Maya Chen-Rivera → Maya Rivera, fenotip güncellemeleri | ✅ Tamamlandı |
| `src/lib/media/heygenAvatarRegistry.ts` | 13 aktif karakter için avatar-voice mapping (300 satır) | ✅ Tamamlandı |
| `src/lib/media/channelNetworkConfig.ts` | 15 ana + 13 bireysel = 28 kanal konfigürasyonu + testler | ✅ Tamamlandı |
| `src/lib/media/tradingDeskPipeline.ts` | 5-kişilik desk kayıt → dubbing → clip kesme → dağıtım pipeline + testler | ✅ Tamamlandı |
| `src/lib/media/syncScheduler.ts` | Senkronize yayın zamanlayıcı (07:00/07:15/07:30 dalgaları) + testler | ✅ Tamamlandı |
| `src/lib/media/youtubeDistributor.ts` | YouTube Data API v3 ile çoklu kanal yayınlama + testler | ✅ Tamamlandı |
| `src/lib/media/crossPromoEngine.ts` | Otomatik cross-referans link + end screen üretici + testler | ✅ Tamamlandı |
| `src/lib/media/thumbnailTemplates.ts` | Karakter bazlı standart thumbnail üretici + testler | ✅ Tamamlandı |
| `src/lib/video/videoRenderer.ts` | 5-PIP Trading Desk composite modu eklendi | ✅ Tamamlandı |
| `src/components/tv/TradingDeskOverlay.tsx` | 5-kişilik panel görünüm bileşeni | ✅ Tamamlandı |
| `docs/NUR_BROADCAST_NETWORK_MASTER_SPEC.md` | Trading Desk formatı + bireysel kanal yapısı eklendi | ✅ Tamamlandı |

### 8.2 `broadcast.ts` Değişiklik Özeti

```typescript
// DEĞİŞİKLİK 1: "Umay Gül" → "Defne Aras"
// host-umay-gul → host-defne
// channelId: "nur-turkey" kalır (akşam slotu)

// DEĞİŞİKLİK 2: "Sarah Mitchell" → "Serena Blake"
// host-sarah → host-serena
// channelId: "nur-usa" kalır

// DEĞİŞİKLİK 3: "Maya Chen-Rivera" → "Maya Rivera"
// host-maya → host-maya (id aynı kalır)
// lastName: "Rivera"

// DEĞİŞİKLİK 4: Fenotip güncellemeleri
// - Boy aralığı: 174-182cm (eskiden 184-186cm)
// - imagePrompt'lar güncellenir
// - Her karaktere "signatureStyle" alanı eklenir

// DEĞİŞİKLİK 5: Yeni alanlar
// interface NURHost → + individualChannelHandle: string
// interface NURHost → + signatureStyle: string
// interface NURHost → + tradingDeskRole?: string
// interface NURHost → + activePhase: "phase1" | "phase2" | "reserve"
```

### 8.3 Faz Planı

```
PHASE 0 (Terminal Kod Altyapısı): ✅ TAMAMLANDI (2026-11-17)
├── ✅ Bu MD onaylandı ve uygulandı
├── ✅ broadcast.ts isim/fenotip güncellemeleri yapıldı
├── ✅ heygenAvatarRegistry.ts — 13 aktif karakter, 300 satır
├── ✅ channelNetworkConfig.ts — 28 kanal konfigürasyonu
├── ✅ tradingDeskPipeline.ts — 5-kişilik desk pipeline
├── ✅ syncScheduler.ts — 3 dalga senkronize zamanlayıcı
├── ✅ crossPromoEngine.ts — Otomatik cross-referans
├── ✅ thumbnailTemplates.ts — Karakter bazlı thumbnail
├── ✅ youtubeDistributor.ts — YouTube Data API v3
├── ✅ videoRenderer.ts — 5-PIP composite modu
├── ✅ TradingDeskOverlay.tsx — Panel bileşeni
└── ✅ Terminal 22+ analiz paneli (Bloomberg paritesi)

PHASE 1 (Prodüksiyon — Sıradaki):
├── HeyGen dashboard'dan 13 avatar oluştur (photo avatar)
├── ElevenLabs'te 18 ses slotu konfigüre et
├── İlk Trading Desk oturumunu kaydet (test)
├── Video Translation pipeline'ını test et
└── Gate: İlk 8-dilli desk videosu canlıda ✓

PHASE 2 (Ölçeklendirme):
├── 13 bireysel YouTube kanalı oluştur
├── Senkronize yayın zamanlayıcısı aktive et
├── Cross-promotion engine'i devreye al
└── Gate: 28 kanalda eş zamanlı yayın ✓

PHASE 3 (Genişleme — Business Plan Geçişi):
├── HeyGen Business'a upgrade (3000+ kredi)
├── Yedek kadrodan 5-10 karakter aktive et
├── Haftada 4+ desk oturumuna çık
├── SEA, Korea, Eurasia kanallarına bölgesel moderatör ata
└── Gate: Haftada 100+ video üretimi ✓
```

---

## 9. Özet Sayılar

| Metrik | Phase 1 | Phase 2 | Phase 3 |
|---|---|---|---|
| Aktif Avatar | 13 | 13 | 20-25 |
| YouTube Kanalı | 15 (ana) | 28 (ana+bireysel) | 35+ |
| Aylık Video | ~56 | ~126 | ~300+ |
| Aylık Maliyet | ~€96 | ~€96 | ~€200+ |
| Benzersiz Ses | 18 | 18 | 25-30 |
| Kapsanan Dil | 8 | 8 | 10+ |

---

## 10. Açık Sorular (Onay Gerekli)

1. **Trading Desk oturum sıklığı:** Haftada 2 mi, 3 mü? (Kredi bütçesi 7/ay'a izin verir)
2. **Bireysel kanal isimleri:** `@NUR{İsim}` formatı onaylandı mı, yoksa `@{İsim}NUR` mı?
3. **Konuk uzmanların bireysel kanalı olacak mı?** (Önerimiz: hayır, Phase 1'de sadece ana kadro)
4. **Breaking news otomatik tetikleme:** Digital Twin VIX ≥ 30 kuralı mı, yoksa manuel mi?
5. **Umay Nur'un Professional Voice Clone'u:** Gerçek ses kaydı mı yoksa AI-generated mi?

---

> **SONRAKİ ADIM:** Bu doküman onaylandıktan sonra `broadcast.ts`'deki isim/fenotip güncellemeleri yapılacak, ardından terminal kodlamasına devam edilecek. Video üretimi terminal tamamlanana kadar BAŞLAMAZ.
