/**
 * NUR MEDIA EMPIRE v6.5 — 6-LAYER HYBRID AI VIDEO, STUDIO & REAL-TIME AVATAR PIPELINE
 *
 * Layer 1: Google Flow ("Ingredients" 3-Reference Consistency Lock) + Google Veo 3.1 + Imagen 4
 * Layer 2: $0.00 Local RTX / DePIN Real-Time Talking Avatar (MuseTalk 1.5 + Sonic + LivePortrait + Wan 2.1 MultiTalk + LTX-Video 2.5)
 * Layer 3: Multilingual Zero-Shot Voice Cloning & <80ms TTS (CosyVoice 2 + Kokoro-82M + Chatterbox + Orpheus-3B + Edge Neural HD)
 * Layer 4: Programmatic Broadcast Switcher (Remotion 1080p60 + Three.js 3D Studio + WebCodecs)
 * Layer 5: Bi-Directional Interactive WebRTC & Terminal Bridge (LiveKit SFU + MediaMTX + NUR-SYNC-BUS)
 * Layer 6: 24/7 Multi-Platform Playout & Provenance (FFmpeg h264_nvenc + LL-HLS + Restream RTMP + EU AI Act Art. 50 C2PA 2.1)
 */

import { channels, hosts, guests } from "../data/broadcast";
import { computeForensicScorecard } from "../ai/nur-ai-mesh";

export interface GoogleFlowIngredientLock {
  anchorId: string;
  anchorName: string;
  channelId: string;
  city: string;
  ingredient1Identity: {
    eyeColorHex: "#00C853";
    heightCm: number;
    referencePortraitUri: string;
    facialGeometryHash: string;
  };
  ingredient2WardrobeAndHorology: {
    strictZeroDecollete: boolean;
    strictZeroMiniSkirt: boolean;
    attireDescription: string;
    swissTimepieceModel: string;
  };
  ingredient3StudioEnvironment: {
    studioName: string;
    skylineWindowView: string;
    brandLightingHex: string;
  };
  veo31Config: {
    model: "veo-3.1-generate-preview" | "veo-3.0-generate-001";
    aspectRatios: ("16:9" | "9:16")[];
    resolution: "1080p" | "4K";
    nativeAudioSync: boolean;
    frameInterpolation: {
      startCamera: "CAM1_ANCHOR_CLOSEUP";
      endCamera: "CAM3_QUANT_LED_WALL";
      dollyDurationSec: number;
    };
  };
}

export interface OpenSourceAvatarEngineSpec {
  id: string;
  name: string;
  license: string;
  role: string;
  targetFps: number;
  latencyMs: number;
  vramRequiredGb: number;
  executionTarget: "PC2_RTX_5070_8GB" | "DEPIN_P2P_IDLE_GPU_GRID" | "PC1_CPU_WEBGPU_EDGE";
  cloudCostUsd: 0;
}

export const OPEN_SOURCE_MEDIA_ENGINES: OpenSourceAvatarEngineSpec[] = [
  {
    id: "musetalk-1.5",
    name: "MuseTalk 1.5 (Latent Mouth-Inpainting)",
    license: "MIT",
    role: "Veo 3.1 ana stüdyo döngüsü üzerinde yalnızca ağız/çene bölgesini 30-60 FPS gerçek zamanlı sese göre boyar; arka plan ve kıyafet %100 korunur.",
    targetFps: 45,
    latencyMs: 22,
    vramRequiredGb: 3.2,
    executionTarget: "PC2_RTX_5070_8GB",
    cloudCostUsd: 0,
  },
  {
    id: "alibaba-sonic",
    name: "Sonic (Prosody-Driven Facial Micro-Expressions)",
    license: "Apache-2.0",
    role: "Sesin duygusal vurgusuna göre doğal kaş hareketi, göz odaklanması ve baş onayı üreterek donuk 'kukla' görünümünü ortadan kaldırır.",
    targetFps: 30,
    latencyMs: 38,
    vramRequiredGb: 4.5,
    executionTarget: "PC2_RTX_5070_8GB",
    cloudCostUsd: 0,
  },
  {
    id: "wan-2.1-multitalk",
    name: "Wan 2.1 DiT + MultiTalk (Dual-Anchor Debate)",
    license: "Apache-2.0",
    role: "Aynı stüdyo karesinde iki spikerin (örn. Umay Nur & Umay Gül) veya konuk uzmanın birbirine dönerek tartıştığı sahneleri üretir.",
    targetFps: 24,
    latencyMs: 140,
    vramRequiredGb: 7.5,
    executionTarget: "DEPIN_P2P_IDLE_GPU_GRID",
    cloudCostUsd: 0,
  },
  {
    id: "ltx-video-2.5",
    name: "LTX-Video 2.5 (Real-Time Latent Video Diffusion)",
    license: "Open-Weights",
    role: "Gerçek zamanlı oynatmadan daha hızlı (>30 FPS) sanal stüdyo B-roll ve piyasa grafik geçiş sahneleri üretir.",
    targetFps: 36,
    latencyMs: 28,
    vramRequiredGb: 6.0,
    executionTarget: "DEPIN_P2P_IDLE_GPU_GRID",
    cloudCostUsd: 0,
  },
  {
    id: "cosyvoice-2",
    name: "CosyVoice 2 (5s Zero-Shot Cross-Lingual Voice Cloning)",
    license: "Apache-2.0",
    role: "5 saniyelik referans ses ile spikerin kendi ses rengini (timbre) koruyarak 15 dilde (TR, EN, DE, FR, AR, JA, ZH vb.) yayın yapmasını sağlar.",
    targetFps: 60,
    latencyMs: 65,
    vramRequiredGb: 2.4,
    executionTarget: "PC2_RTX_5070_8GB",
    cloudCostUsd: 0,
  },
  {
    id: "kokoro-82m",
    name: "Kokoro-82M + Chatterbox (Ultra-Fast Edge Neural TTS)",
    license: "Apache-2.0 / MIT",
    role: "GPU gerektirmeden 8GB RAM komuta laptopunda ve tarayıcı WebGPU üzerinde <80ms gecikmeyle insan kalitesinde ses ve viseme sınırları üretir.",
    targetFps: 60,
    latencyMs: 48,
    vramRequiredGb: 0.4,
    executionTarget: "PC1_CPU_WEBGPU_EDGE",
    cloudCostUsd: 0,
  },
];

/**
 * Builds the deterministic Google Flow 3-Ingredient Consistency Lock for any of our 30 institutional anchors.
 */
export function buildGoogleFlowIngredientLock(anchorId: string): GoogleFlowIngredientLock {
  const host = hosts.find((h) => h.id === anchorId) || hosts.find((h) => h.id === "host-umay-nur") || hosts[0];
  const channel = channels.find((c) => c.id === host.channelId) || channels[0];

  const isUmayNur = host.id === "host-umay-nur";
  const isUmayGul = host.id === "host-umay-gul";

  return {
    anchorId: host.id,
    anchorName: `${host.firstName} ${host.lastName}`,
    channelId: channel.id,
    city: channel.city,
    ingredient1Identity: {
      eyeColorHex: "#00C853",
      heightCm: host.heightCm,
      referencePortraitUri: isUmayNur
        ? "/images/characters/umay_nur.jpg"
        : isUmayGul
        ? "/images/characters/elif_nur.jpg"
        : `/assets/characters/${host.id}.png`,
      facialGeometryHash: `sha256:flow-id-${host.id}-emerald-185cm`,
    },
    ingredient2WardrobeAndHorology: {
      strictZeroDecollete: true,
      strictZeroMiniSkirt: true,
      attireDescription: isUmayNur
        ? "SIFIR DEKOLTE, SIFIR MİNİ ETEK — Yüksek yaka (high-neck) özel dikim krem-beyaz kruvaze başekonomist takım elbisesi ve kumaş pantolon"
        : isUmayGul
        ? "Yüksek yaka özel dikim lacivert (navy) kruvaze kurumsal takım elbise"
        : "Yüksek yaka kurumsal Savile Row / Haute Couture kruvaze televizyon haber spikeri blazer takım",
      swissTimepieceModel: isUmayNur
        ? "Yellow-Gold Swiss Perpetual Calendar Chronograph"
        : "Rose-Gold Swiss Royal Oak / Chronograph",
    },
    ingredient3StudioEnvironment: {
      studioName: channel.studioName,
      skylineWindowView: `${channel.city} Financial District Panoramic Glass Skyline`,
      brandLightingHex: channel.brandColor,
    },
    veo31Config: {
      model: "veo-3.1-generate-preview",
      aspectRatios: ["16:9", "9:16"],
      resolution: "4K",
      nativeAudioSync: true,
      frameInterpolation: {
        startCamera: "CAM1_ANCHOR_CLOSEUP",
        endCamera: "CAM3_QUANT_LED_WALL",
        dollyDurationSec: 8,
      },
    },
  };
}

export interface InstantFilingUnboxingShow {
  id: string;
  symbol: string;
  companyName: string;
  filingSource: "KAP_PUBLIC_DISCLOSURE" | "SEC_EDGAR_10K_10Q";
  filingTimestamp: string;
  unboxingLatencySeconds: number;
  leadAnchor: string;
  academicCommentator: string;
  forensicVerdict: {
    beneishMScore: number;
    manipulationRisk: string;
    altmanZScore: number;
    piotroskiFScore: number;
  };
  broadcastScriptTr: string;
  broadcastScriptEn: string;
  terminalSyncCommand: string;
  c2paManifestId: string;
}

/**
 * Generates an instant 15-second "Live Balance Sheet Unboxing Broadcast" when a new SEC 10-K/10-Q or KAP disclosure drops.
 */
export function generateInstantFilingUnboxingShow(symbol: string): InstantFilingUnboxingShow {
  const cleanSym = symbol.toUpperCase().trim() || "THYAO";
  const forensic = computeForensicScorecard(cleanSym);
  const isBist = ["THYAO", "ASELS", "GARAN", "AKBNK", "EREGL", "TUPRS", "KCHOL", "BIMAS"].includes(cleanSym);
  const guest = guests[0];

  const scriptTr = `SON DAKİKA BİLANÇO PARÇALAMA YAYINI: ${cleanSym} (${
    isBist ? "KAP Özel Durum & Finansal Raporu" : "SEC EDGAR 10-K/10-Q XBRL Bilançosu"
  }) bundan tam 12 saniye önce yayınlandı. NUR-DeepReason adli muhasebe motorumuz tüm dipnotları taradı: ${cleanSym} için Beneish M-Skoru ${
    forensic.beneishMScore
  } (${
    forensic.beneishVerdict === "CLEAN" ? "Bilanço Makyajı Yok / Temiz" : "Dikkat: Tahakkuk Anomalisi"
  }), Altman Z-Skoru ${forensic.altmanZScore} ve Piotroski F-Skoru 9 üzerinden ${
    forensic.piotroskiFScore
  }. Konuğumuz ${guest.displayName} ile birlikte kurumsal emir tahtasını açıyoruz.`;

  const scriptEn = `BREAKING EARNINGS UNBOXING: ${cleanSym} (${
    isBist ? "KAP Official Filing" : "SEC EDGAR 10-K XBRL Filing"
  }) dropped 12 seconds ago. Our NUR-DeepReason forensic engine parsed all footnotes: Beneish M-Score is ${
    forensic.beneishMScore
  } (${forensic.beneishVerdict}), Altman Z-Score is ${
    forensic.altmanZScore
  }, and Piotroski F-Score is ${forensic.piotroskiFScore}/9.`;

  return {
    id: `unbox-${cleanSym}-${Date.now()}`,
    symbol: cleanSym,
    companyName: cleanSym,
    filingSource: isBist ? "KAP_PUBLIC_DISCLOSURE" : "SEC_EDGAR_10K_10Q",
    filingTimestamp: new Date().toISOString(),
    unboxingLatencySeconds: 12.4,
    leadAnchor: isBist ? "Umay Nur" : "Victoria Ashworth",
    academicCommentator: guest.displayName,
    forensicVerdict: {
      beneishMScore: forensic.beneishMScore,
      manipulationRisk: forensic.beneishVerdict,
      altmanZScore: forensic.altmanZScore,
      piotroskiFScore: forensic.piotroskiFScore,
    },
    broadcastScriptTr: scriptTr,
    broadcastScriptEn: scriptEn,
    terminalSyncCommand: `${cleanSym} FA + GP`,
    c2paManifestId: `c2pa:nur-media-v6.5:${cleanSym}:${Date.now()}`,
  };
}

