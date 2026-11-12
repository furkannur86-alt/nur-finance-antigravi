# NUR FINANCE — MEDYA MOTORU ÖNERİSİ: HeyGen Pro + ElevenLabs Creator Entegrasyonu

> **Tarih:** 2026-11-12  
> **Yazar:** Furkan Nur  
> **Hedef:** MASTER.md §7 (Medya İmparatorluğu) — AI Spiker + Ses Motoru tam entegrasyonu  
> **Bağımlılık:** UPDATE_PROPOSAL_GLOBE_AND_MODULAR_UI.md (v8.3) Bölüm D (İkili Küre) ve Bölüm C (War-Room)  
> **Abonelikler:** HeyGen Pro 1500 ($29/ay) + ElevenLabs Creator ($22/ay) = **$51/ay**  
> **Hesaplar:** nurfinanceai@gmail.com (her iki platform)

---

## BÖLÜM H — MEVCUT ALTYAPI ENVANTERİ

Kod tabanında zaten çalışan medya bileşenleri:

| Bileşen | Dosya | Durum |
|---------|-------|-------|
| Video Renderer (Canvas2D → MP4/WebM) | `src/lib/video/videoRenderer.ts` | ✅ 4 şablon aktif |
| C2PA Provenance Injector | `src/lib/video/c2pa-injector.ts` | ✅ EU AI Act Art. 50 |
| Thumbnail Generator | `src/lib/video/thumbnailGenerator.ts` | ✅ Aktif |
| TTS Route (ElevenLabs + Edge Neural) | `src/app/api/ai/tts/route.ts` | ✅ Tier 1/2 çalışıyor |
| Briefing Script Generator (7 dil) | `src/lib/media/briefing-generator.ts` | ✅ 7 bölge aktif |
| Newsroom QA Engine | `src/lib/media/newsroomQaEngine.ts` | ✅ Fail-closed QA |
| Story Arc Lifecycle Store | `src/lib/media/storyArcStore.ts` | ✅ ACTIVE/COOLING/CLOSED |
| Omnichannel Catalog (8 pazar) | `src/lib/media/omnichannelCatalog.ts` | ✅ 12 video kaydı |
| Google Flow/Veo Pipeline (6-layer) | `src/lib/media/google-flow-veo-pipeline.ts` | ✅ Mimari tanımlı |
| HeyGen Python Client | `core_engine/heygen_integration.py` | ⚠️ Avatar ID'ler boş |
| Market Recap Renderer | `src/lib/media/marketRecapRenderer.ts` | ✅ Aktif |
| Daily Report Generator | `src/lib/media/dailyReportGenerator.ts` | ✅ Aktif |

**Kritik eksikler:**
1. HeyGen Node.js API route yok — Python client var ama Next.js pipeline'a bağlı değil
2. ElevenLabs Dubbing Studio API entegrasyonu yok — sadece TTS (text-to-speech) mevcut
3. HeyGen avatar_id / voice_id değerleri boş — dashboard'dan alınıp kaydedilmeli
4. Video pipeline'da "script → ses → avatar → composite → dağıtım" otomasyon zinciri yok
5. Canlı yayın (streaming avatar) Node.js bridge'i yok

---

## BÖLÜM I — HeyGen Pro 1500 NODE.JS ENTEGRASYONU

### I.1 Neden Node.js? (Python → TypeScript Geçişi)

Mevcut Python client (`core_engine/heygen_integration.py`) Python/httpx ile yazılmış. Ancak tüm medya pipeline Next.js/TypeScript üzerinde çalışıyor. Node.js API route olarak yeniden yazılmalı:

- Server Actions ve API routes ile doğal entegrasyon
- Aynı type system (MediaLanguageCode, MarketRegionCode) kullanımı
- `briefing-generator.ts` → `heygen-route.ts` → otomatik video üretim zinciri
- SSE (Server-Sent Events) ile real-time progress tracking

### I.2 Yeni Dosya: `src/app/api/ai/heygen/route.ts`

```
POST /api/ai/heygen
  Body: {
    action: "generate" | "status" | "list-avatars" | "list-voices"
    script?: string              // Briefing metni
    languageCode?: string        // "tr-TR", "en-US", "de-DE" vb.
    avatarId?: string            // HeyGen avatar ID
    voiceId?: string             // HeyGen voice ID (opsiyonel — ElevenLabs tercih edilir)
    background?: "studio" | "green" | "transparent" | "custom"
    backgroundUrl?: string       // Özel arka plan görseli URL'si
    resolution?: "720p" | "1080p"
    test?: boolean               // Ücretsiz test render (watermark'lı)
    videoId?: string             // Status sorgusu için
  }

  Response (generate):
  {
    ok: true
    videoId: string
    estimatedDurationSec: number
    creditsUsed: number
    remainingCredits: number
  }

  Response (status):
  {
    ok: true
    status: "pending" | "processing" | "completed" | "failed"
    videoUrl?: string
    thumbnailUrl?: string
    durationSec?: number
  }
```

### I.3 HeyGen Avatar Konfigürasyonu

HeyGen dashboard'dan alınacak bilgiler `.env.local`'e eklenir:

```env
# --- HeyGen Pro 1500 ($29/ay) ---
HEYGEN_API_KEY=               # app.heygen.com → Settings → API
```

Avatar-Voice mapping TypeScript dosyasında tutulur (`.env`'de değil):

**Yeni dosya: `src/lib/media/heygenAvatarRegistry.ts`**

```typescript
import type { MediaLanguageCode } from "./omnichannelCatalog";

export interface HeyGenAvatarProfile {
  avatarId: string;            // HeyGen dashboard'dan
  voiceId: string;             // HeyGen voice veya ElevenLabs voice ID
  voiceProvider: "heygen" | "elevenlabs";
  language: MediaLanguageCode;
  anchorName: string;          // NUR spiker persona adı
  anchorGender: "female" | "male";
  studioCity: string;          // NUR sanal ofis şehri
  emotion: "Broadcaster" | "Friendly" | "Serious";
}

// 8 dil × 2 cinsiyet = 16 profil (başlangıçta 8 dil × 1 aktif = 8)
export const AVATAR_REGISTRY: Record<string, HeyGenAvatarProfile> = {
  "anchor-en": {
    avatarId: "",    // HeyGen'den alınacak
    voiceId: "",     // ElevenLabs voice clone ID
    voiceProvider: "elevenlabs",
    language: "EN",
    anchorName: "Elena Vance",
    anchorGender: "female",
    studioCity: "London",
    emotion: "Broadcaster",
  },
  "anchor-tr": { ... },
  "anchor-de": { ... },
  "anchor-zh": { ... },
  "anchor-hi": { ... },
  "anchor-ja": { ... },
  "anchor-ar": { ... },
  "anchor-es": { ... },
};
```

### I.4 HeyGen Kredi Bütçesi (Pro 1500)

| Öğe | Kredi | Açıklama |
|-----|-------|----------|
| Aylık toplam | 1.500 | Pro plan dahil |
| 1 dakika video (1080p) | ~1 kredi | Standart avatar |
| 1 dakika video (720p) | ~0.5 kredi | Düşük çözünürlük |
| Günlük bütçe (30 gün) | 50 kredi | = ~50 dk video/gün |
| Sabah bülteni (8 dil × 45sn) | ~6 kredi | 6 dakika toplam |
| Akşam bülteni (8 dil × 45sn) | ~6 kredi | 6 dakika toplam |
| Breaking news (2 dil × 30sn) | ~1 kredi | Acil haberler |
| Haftalık özel (8 dil × 2dk) | ~16 kredi | Hafta sonu analizi |
| **Günlük ortalama** | **~13 kredi** | Güvenli marj |
| **Aylık kullanım** | **~390/1500** | **%74 yedek** |

### I.5 Video Üretim Pipeline (Tam Otomasyon)

```
┌─────────────────────────────────────────────────────────────────┐
│                  NUR FINANCE VIDEO PIPELINE v2                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. SCRIPT                                                       │
│     briefing-generator.ts                                        │
│     ├─ generateBriefingScript(region, edition)                   │
│     ├─ AI enhancement via OpenRouter (optional)                  │
│     └─ Output: BriefingScript { transcript, language, duration } │
│                                                                  │
│  2. AUDIO (ElevenLabs Creator — Tier 1)                          │
│     /api/ai/tts (POST)                                           │
│     ├─ ELEVENLABS_API_KEY → eleven_multilingual_v2 model         │
│     ├─ Voice clone: NUR anchor persona ses klonu                 │
│     ├─ Word boundaries for lip-sync timing                       │
│     └─ Output: MP3 + WordBoundary[] timestamps                  │
│                                                                  │
│  2b. AUDIO FALLBACK (Edge Neural HD — Tier 2, $0)                │
│     ├─ msedge-tts EmelNeural/AriaNeural                          │
│     └─ 26 ses profili (13 dil × 2 cinsiyet)                     │
│                                                                  │
│  3. AVATAR VIDEO (HeyGen Pro 1500)                               │
│     /api/ai/heygen (POST action:"generate")                      │
│     ├─ avatarId + script + background                            │
│     ├─ voiceProvider: "elevenlabs" → önceden render edilen ses   │
│     │   (HeyGen "audio_url" parametresiyle gönderilir)           │
│     ├─ voiceProvider: "heygen" → HeyGen dahili ses               │
│     ├─ 1080p, Broadcaster emotion                                │
│     ├─ Poll: /api/ai/heygen (POST action:"status")              │
│     └─ Output: video_url (MP4, CDN)                              │
│                                                                  │
│  4. COMPOSITE (Canvas2D + Avatar Overlay)                        │
│     videoRenderer.ts                                             │
│     ├─ Background: NUR market bulletin / stock analysis template │
│     ├─ Lower-third: Crawling ticker band                         │
│     ├─ Avatar PIP (Picture-in-Picture): HeyGen video overlay     │
│     ├─ C2PA manifest injection (EU AI Act Art. 50)               │
│     └─ Output: Final composite MP4/WebM                          │
│                                                                  │
│  5. QA GATE (Fail-Closed)                                        │
│     newsroomQaEngine.ts                                          │
│     ├─ Source quorum (≥2 verified sources)                       │
│     ├─ Zero-LLM math (numeric parity check)                     │
│     ├─ C2PA provenance signed                                    │
│     ├─ Visual circuit breaker (blank tile ratio < 2%)            │
│     └─ Action: PUBLISH_READY | ABORT_FAIL_CLOSED                │
│                                                                  │
│  6. DISTRIBUTION (8 pazar × 5+ platform)                         │
│     omnichannelCatalog.ts                                        │
│     ├─ YouTube (16:9 + Shorts 9:16)                              │
│     ├─ TikTok, Instagram Reels, X, LinkedIn                     │
│     ├─ Douyin (CN), ShareChat (IN), Snapchat (MENA)             │
│     └─ Platform-specific metadata & aspect ratio                 │
│                                                                  │
│  7. PROVENANCE & COMPLIANCE                                      │
│     ├─ C2PA 2.1 manifest (c2pa-injector.ts)                     │
│     ├─ §32 KWG disclaimer overlay                                │
│     ├─ EU AI Act Art. 50 AI-generated content marker             │
│     └─ "NUR Finance stellt Research und Werkzeuge bereit"        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## BÖLÜM J — ElevenLabs Creator SES MOTORU GÜNCELLEMESİ

### J.1 Mevcut TTS Mimarisi (Halihazırda Çalışan)

`src/app/api/ai/tts/route.ts` zaten 2-tier mimari uyguluyor:

```
Tier 1: ELEVENLABS_API_KEY varsa → ElevenLabs Multilingual v2
Tier 2: ELEVENLABS_API_KEY yoksa → Microsoft Edge Neural HD (ücretsiz)
```

**Zaten mevcut olan ElevenLabs özellikleri:**
- `generateElevenLabsTTS()` fonksiyonu (satır 52-92)
- `eleven_multilingual_v2` model desteği
- Voice settings: stability=0.50, similarity_boost=0.85, style=0.40
- POST ve GET endpoint'leri
- Base64 audio response

### J.2 Yapılacak Güncellemeler

**J.2.1 — Voice Clone Entegrasyonu**

ElevenLabs Creator planında 1 adet ses klonu hakkı var. NUR Finance'ın imza sesi olarak kullanılacak:

```env
# --- ElevenLabs Creator ($22/ay) ---
ELEVENLABS_API_KEY=           # elevenlabs.io → Developers → API Keys (sk_...)
ELEVENLABS_NUR_VOICE_ID=     # Klonlanan NUR anchor voice ID'si
```

**Yeni fonksiyon: `src/app/api/ai/tts/route.ts`'ye eklenecek:**

```typescript
// ElevenLabs Voice Map (Creator plan ile kullanılabilir sesler)
const ELEVENLABS_VOICE_MAP: Record<string, {
  voiceId: string;
  name: string;
  language: string;
}> = {
  "en-broadcaster":  { voiceId: "21m00Tcm4TlvDq8ikWAM", name: "Rachel", language: "en" },
  "tr-broadcaster":  { voiceId: "", name: "NUR Clone (TR)", language: "tr" },
  "de-broadcaster":  { voiceId: "", name: "Arnold", language: "de" },
  "zh-broadcaster":  { voiceId: "", name: "Lily", language: "zh" },
  "ja-broadcaster":  { voiceId: "", name: "Yuki", language: "ja" },
  "ar-broadcaster":  { voiceId: "", name: "Adam", language: "ar" },
  "hi-broadcaster":  { voiceId: "", name: "Sam", language: "hi" },
  "es-broadcaster":  { voiceId: "", name: "Antoni", language: "es" },
};
```

**J.2.2 — Dubbing Studio API Entegrasyonu**

ElevenLabs Creator planında 2.000 dubbing kredisi var. Tek video → 8 dilde otomatik dublaj:

**Yeni dosya: `src/lib/media/elevenLabsDubbingClient.ts`**

```typescript
interface DubbingRequest {
  sourceUrl: string;           // Orijinal video URL'si (HeyGen'den gelen)
  targetLanguages: string[];   // ["tr", "en", "de", "zh", "hi", "ja", "ar", "es"]
  highestResolution: boolean;
  startTime?: number;
  endTime?: number;
}

interface DubbingResult {
  dubbingId: string;
  status: "dubbing" | "dubbed" | "failed";
  targetLanguages: string[];
  expectedDurationSec: number;
}

// POST https://api.elevenlabs.io/v1/dubbing
// - source_url veya file upload
// - target_lang: "tr", "en", "de", "zh", "hi", "ja", "ar", "es"
// - watermark: false (Creator plan)
// - highest_resolution: true
```

### J.3 ElevenLabs Kredi Bütçesi (Creator Plan)

| Öğe | Kredi | Açıklama |
|-----|-------|----------|
| Aylık toplam | 100.000 karakter | ~121k kredi eşdeğeri |
| 1 dakika TTS (~750 karakter) | ~750 | 11 dilde aynı |
| Dubbing (dakika başı) | ~2.000 kredi | Otomatik lip-sync |
| Sabah bülteni TTS (8 dil × 45sn) | ~4.500 karakter | 8 script × ~560 karakter |
| Akşam bülteni TTS (8 dil × 45sn) | ~4.500 karakter | 8 script × ~560 karakter |
| Breaking news TTS (2 dil × 30sn) | ~750 karakter | Acil haberler |
| **Günlük ortalama** | **~10.000 karakter** | |
| **Aylık kullanım** | **~300.000/karakter** | API + Dubbing kombine |

> **Not:** Creator planda dubbing 2.000 kredi/dakika. 12 dakika dubbing hakkı var.
> Strateji: HeyGen ile tek dilde (EN veya TR) video → ElevenLabs Dubbing ile 7 dile çevir.

### J.4 Hibrit Ses Stratejisi: ElevenLabs + Edge Neural

```
┌─────────────────────────────────────────────────────┐
│           SESLI İÇERİK TİPİ → MOTOR SEÇİMİ         │
├─────────────────────────────────────────────────────┤
│                                                      │
│  Premium İçerik (sosyal medya videoları):             │
│  → ElevenLabs Multilingual v2                        │
│  → Sebep: Duygu, tonlama, doğallık en yüksek         │
│  → Kullanım: Sabah/akşam bülteni, breaking news     │
│                                                      │
│  Canlı Terminal Seslendirme:                          │
│  → Microsoft Edge Neural HD ($0)                     │
│  → Sebep: Sınırsız kullanım, düşük latency           │
│  → Kullanım: Terminal /tv canlı yayın, popup alert   │
│                                                      │
│  Podcasting / Uzun Format:                            │
│  → ElevenLabs (klonlanmış NUR sesi)                  │
│  → Sebep: Marka tutarlılığı, insansı kalite           │
│  → Kullanım: Haftalık 15-dk podcast per bölge        │
│                                                      │
│  HeyGen Avatar Videoları:                             │
│  → HeyGen dahili ses VEYA                            │
│  → ElevenLabs ses → HeyGen audio_url ile birleştir   │
│  → Sebep: Lip-sync doğruluğu                         │
│                                                      │
└─────────────────────────────────────────────────────┘
```

---

## BÖLÜM K — 8 DİLLİ OTOMATİK ÜRETİM HATTI

### K.1 Günlük Üretim Döngüsü (Cron / Manuel Tetikleme)

```
06:00 UTC  ─ Veri Toplama
             ├─ Yahoo Finance keyless feeds → 8 pazar endeks verileri
             ├─ Regional desk macro metrics (briefing-generator.ts)
             └─ Story arc priority scoring (storyArcStore.ts)

06:15 UTC  ─ Script Üretimi (8 dilde paralel)
             ├─ generateBriefingScript("en", "MORNING")
             ├─ generateBriefingScript("tr", "MORNING")
             ├─ generateBriefingScript("de", "MORNING")
             ├─ generateBriefingScript("zh", "MORNING")
             ├─ generateBriefingScript("hi", "MORNING")
             ├─ generateBriefingScript("ja", "MORNING")
             ├─ generateBriefingScript("ar", "MORNING")
             └─ generateBriefingScript("es", "MORNING")

06:20 UTC  ─ Ses Üretimi (ElevenLabs — 8 paralel istek)
             ├─ POST /api/ai/tts { text, languageCode, elevenVoiceId }
             └─ Output: 8 × MP3 audio dosyası + WordBoundary[]

06:25 UTC  ─ Avatar Video Üretimi — STRATEJİ A: Bireysel
             ├─ HeyGen POST /api/ai/heygen { action: "generate" } × 8
             ├─ Her dil için farklı avatar profili
             ├─ ElevenLabs ses audio_url olarak gönderilir
             └─ Poll: ~3-5 dk rendering bekleme

06:25 UTC  ─ Avatar Video Üretimi — STRATEJİ B: Dubbing (Kredi Tasarruflu)
             ├─ HeyGen POST × 1 (sadece EN veya TR)
             ├─ ElevenLabs Dubbing API ile 7 dile çevir
             ├─ Avantaj: 1 HeyGen kredi → 8 dil video
             └─ Dezavantaj: Dubbing kalitesi biraz düşük

06:35 UTC  ─ Composite Render (videoRenderer.ts)
             ├─ Market bulletin şablonu + HeyGen avatar PIP
             ├─ Lower-third crawling ticker band
             ├─ C2PA manifest injection
             └─ §32 KWG + EU AI Act disclaimer

06:40 UTC  ─ QA Gate (newsroomQaEngine.ts)
             ├─ Source quorum check
             ├─ Zero-LLM math parity
             ├─ Provenance signature
             └─ PUBLISH_READY → dağıtım / ABORT → log

06:45 UTC  ─ Dağıtım (omnichannelCatalog.ts platformları)
             ├─ YouTube: 16:9 Broadcast + 9:16 Short per dil
             ├─ TikTok: 9:16 per bölge
             ├─ Instagram Reels: 9:16
             ├─ X (Twitter): 16:9
             ├─ LinkedIn: 16:9 (EN, DE)
             └─ Bölgesel: Douyin (CN), ShareChat (IN), Snapchat (MENA)

07:00 UTC  ─ 8 dilde sabah bülteni YAYINDA ✅
```

### K.2 Breaking News Akışı (Event-Triggered)

```
Event War-Room tetikler (FEF ≥ 80):
  1. World Model Engine shock propagation çalışır
  2. Otomatik script: propagateShockBFS() → tailwinds/headwinds → briefing text
  3. EN + TR olarak 2 dilde acil video render
  4. HeyGen: "Serious" emotion preset
  5. ElevenLabs: stability=0.65 (daha otoriter ton)
  6. QA gate → anında dağıtım
  7. Toplam süre: tetiklemeden yayına ~8-12 dk
```

### K.3 Canlı Yayın Akışı (Streaming Avatar)

HeyGen Pro planında **Streaming Avatar** özelliği var — gerçek zamanlı konuşan avatar:

```
OBS Studio → Browser Source (http://localhost:3000/tv)
  ├─ NUR 3D Globe rotation (MapLibre GL)
  ├─ Live price ticker band (BroadcastChannel sync)
  ├─ HeyGen Streaming Avatar PIP
  │   ├─ WebRTC session: /api/ai/heygen { action: "stream-start" }
  │   ├─ Text injection: /api/ai/heygen { action: "stream-speak", text }
  │   └─ Kapatma: /api/ai/heygen { action: "stream-stop" }
  └─ Output → YouTube RTMP / Twitch / Multi-platform (Restream)
```

**Yeni dosya: `src/app/api/ai/heygen/stream/route.ts`**

Streaming avatar, `/tv` sayfasındaki canlı yayında kullanılır. Breaking news geldiğinde otomatik olarak avatar ekrana gelir ve haberi okur.

---

## BÖLÜM L — YENİ DOSYA HARİTASI VE .env.local GÜNCELLEMELERİ

### L.1 Oluşturulacak Yeni Dosyalar

| Dosya | Açıklama | Öncelik |
|-------|----------|---------|
| `src/app/api/ai/heygen/route.ts` | HeyGen video üretim API route | P0 |
| `src/app/api/ai/heygen/stream/route.ts` | HeyGen streaming avatar route | P1 |
| `src/lib/media/heygenAvatarRegistry.ts` | Avatar-Voice-Language mapping | P0 |
| `src/lib/media/elevenLabsDubbingClient.ts` | ElevenLabs Dubbing Studio API | P1 |
| `src/lib/media/videoProductionOrchestrator.ts` | Tam otomasyon pipeline orkestratörü | P1 |
| `src/lib/media/mediaCreditsTracker.ts` | HeyGen + ElevenLabs kredi takibi | P2 |
| `src/components/terminal/MediaProductionPanel.tsx` | Admin: video üretim kontrol paneli | P2 |
| `src/components/tv/StreamingAvatarOverlay.tsx` | Canlı yayın avatar PIP bileşeni | P2 |

### L.2 Güncellenecek Mevcut Dosyalar

| Dosya | Güncelleme | Öncelik |
|-------|------------|---------|
| `src/app/api/ai/tts/route.ts` | ElevenLabs voice clone ID mapping ekle | P0 |
| `.env.local.template` | HEYGEN_API_KEY + ELEVENLABS_NUR_VOICE_ID ekle | P0 |
| `.env.example` | Yeni env değişkenlerini dökümante et | P0 |
| `src/lib/media/omnichannelCatalog.ts` | HeyGen video preview URL'leri ekle | P1 |
| `core_engine/heygen_integration.py` | Avatar ID'leri doldur (dashboard'dan) | P1 |
| `public/nur-tv-broadcast.html` | Streaming avatar PIP overlay ekle | P2 |

### L.3 `.env.local` Eklemeleri

```env
# --- HeyGen Pro 1500 ($29/ay — nurfinanceai@gmail.com) ---
HEYGEN_API_KEY=               # app.heygen.com → Settings → API Keys

# --- ElevenLabs Creator ($22/ay — nurfinanceai@gmail.com) ---
ELEVENLABS_API_KEY=           # elevenlabs.io → Developers → API Keys (sk_...)
ELEVENLABS_NUR_VOICE_ID=     # Klonlanan NUR Finance anchor ses ID'si (opsiyonel)
```

---

## BÖLÜM M — MALİYET-GETİRİ ANALİZİ

### M.1 Aylık Maliyet

| Hizmet | Plan | Fiyat | Dahil |
|--------|------|-------|-------|
| HeyGen | Pro 1500 | $29/ay | 1500 kredi, 1080p, streaming avatar, API |
| ElevenLabs | Creator | $22/ay | 100k karakter, 1 voice clone, dubbing |
| OBS Studio | Ücretsiz | $0 | Canlı yayın yazılımı |
| msedge-tts | Ücretsiz | $0 | Terminal canlı TTS (sınırsız) |
| Restream | Ücretsiz tier | $0 | Multi-platform RTMP (temel) |
| **TOPLAM** | | **$51/ay** | |

### M.2 Üretim Kapasitesi (Aylık)

| Metrik | Değer |
|--------|-------|
| HeyGen video dakikası | ~1.500 dk/ay (kredi sınırı) |
| ElevenLabs TTS karakteri | 100.000 karakter/ay (~130 dk ses) |
| ElevenLabs dubbing | ~12 dk/ay (2.000 kredi) |
| Günlük otomatik video | 16 video (sabah + akşam × 8 dil) |
| Aylık otomatik video | ~480 video |
| Breaking news (ek) | ~20-30 video/ay |
| **Toplam aylık video** | **~500-510 video** |
| **Platform başına aylık** | ~60 video/platform (8 platform) |

### M.3 Rakip Karşılaştırma

| Rakip | Benzer çıktı maliyeti | NUR avantajı |
|-------|----------------------|--------------|
| Bloomberg TV | Yüzlerce çalışan + stüdyo | NUR: 1 kişi + AI, €51/ay |
| Reuters Video | Editör + kameraman + sunucu | NUR: Tam otomasyon |
| CNBC International | Fiziki stüdyo + 10+ dil ekibi | NUR: 8 dil tek pipeline |
| Tek kişilik YouTuber | 1 dil, haftada 2-3 video | NUR: 8 dil, günde 16+ |

---

## BÖLÜM N — İMPLEMENTASYON FAZLARI

### Faz 1: Temel Bağlantı (Sprint 5 — 1-2 gün)

1. HeyGen API key'i `.env.local`'e ekle
2. ElevenLabs API key'i `.env.local`'e ekle
3. `heygenAvatarRegistry.ts` oluştur (başlangıçta 1 avatar)
4. `src/app/api/ai/heygen/route.ts` oluştur (generate + status)
5. TTS route'a ElevenLabs voice mapping güncelle
6. İlk test: Türkçe 30sn bülten videosu render et
7. **Gate:** Video URL dönüyor + ses ElevenLabs kalitesinde ✓

### Faz 2: 8-Dil Otomasyon (Sprint 5-6 — 3-4 gün)

1. `videoProductionOrchestrator.ts` oluştur
2. briefing-generator → TTS → HeyGen → composite → QA zincirini bağla
3. 8 dilde paralel video üretim testi
4. Dubbing client entegre et (1 video → 8 dil alternatif akış)
5. Admin panel: video üretim durumu izleme
6. **Gate:** 8 dilde sabah bülteni otomatik üretiliyor ✓

### Faz 3: Canlı Yayın (Sprint 6-7 — 2-3 gün)

1. Streaming avatar route oluştur
2. `/tv` sayfasına avatar PIP overlay ekle
3. OBS Studio konfigürasyonu dökümante et
4. Breaking news → otomatik avatar tetikleme
5. YouTube RTMP test yayını
6. **Gate:** Canlı yayında avatar breaking news okuyor ✓

### Faz 4: Optimizasyon (Sprint 7+ — sürekli)

1. Kredi takip sistemi (mediaCreditsTracker)
2. A/B test: HeyGen dahili ses vs ElevenLabs ses
3. Thumbnail otomatik üretimi (videoRenderer.ts thumbnail)
4. Platform-specific aspect ratio otomasyonu (9:16 vs 16:9)
5. Performans metrikleri: render süresi, kredi kullanımı, engagement

---

## BÖLÜM O — GÜVENLİK VE UYUMLULUK

### O.1 API Key Güvenliği

- `HEYGEN_API_KEY` ve `ELEVENLABS_API_KEY` sadece `.env.local`'de (gitignore'da)
- Server-side only: API route'lar `src/app/api/` altında, client'a key sızmaz
- Rate limiting: API route'larda req/min sınırı (HeyGen: 60 req/min, ElevenLabs: 100 req/min)

### O.2 İçerik Güvenliği

- C2PA 2.1 manifest her videoda zorunlu (c2pa-injector.ts)
- EU AI Act Article 50: AI-üretilmiş içerik açıkça işaretlenir
- §32 KWG disclaimer her videoda görünür: "Nur Finance stellt Research und Werkzeuge bereit — keine Anlageberatung und keine Vermögensverwaltung."
- QA gate fail-closed: Doğrulanmamış veri içeren video yayınlanmaz

### O.3 Kişisel Veri

- Avatar yüzleri HeyGen'in stok avatarları veya kullanıcının kendi yüklediği — üçüncü kişi yüzü kullanılmaz
- Ses klonları sadece NUR Finance'ın kendi sesleri — başkalarının sesi klonlanmaz
- GDPR uyumlu: HeyGen ve ElevenLabs EU veri işleme sözleşmeleri mevcut

---

## BÖLÜM P — SONRAKI ADIMLAR (Kullanıcı Aksiyonu Gerekli)

API anahtarları alındığında kodlamaya başlanabilir. Gerekli aksiyonlar:

1. **HeyGen API Key:** app.heygen.com → Settings → API Keys → Kopyala
2. **ElevenLabs API Key:** elevenlabs.io → Developers → API Keys → Kopyala
3. **HeyGen Avatar Seçimi:** app.heygen.com → Avatars → Beğendiğin avatarı seç → Avatar ID'yi not et
4. **(Opsiyonel) ElevenLabs Voice Clone:** Kendi sesini klonla veya stok ses seç → Voice ID'yi not et

Bu dört bilgiyle Faz 1 derhal başlatılır. Faz 1 tamamlanma süresi: **~4-6 saat kodlama.**

---

> **Disclaimer:** Bu doküman araştırma ve yazılım mimari önerisidir. NUR Finance Research ve Werkzeuge bereitstellt — keine Anlageberatung und keine Vermögensverwaltung. Tüm medya içerikleri §32 KWG ve EU AI Act uyumlu üretilir.
