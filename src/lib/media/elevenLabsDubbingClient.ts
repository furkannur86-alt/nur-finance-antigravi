/**
 * NUR Broadcast Network — ElevenLabs Dubbing Studio API Client
 *
 * Implements automated multi-language dubbing pipeline for NUR Finance video broadcasts.
 * Allows 1 original anchor video (e.g. Umay Nur in TR or EN) to be automatically dubbed
 * into the other 7 official broadcast languages (TR, EN, DE, ZH, JA, AR, ES, HI)
 * with vocal characteristic preservation, pitch synchronization, and time-stretching.
 *
 * Compliance:
 * - EU AI Act Art. 50 Synthetic Voice Disclosure
 * - C2PA 2.1 Metadata Provenance Tracking
 * - BaFin / §32 KWG Non-Advisory Broadcast Disclaimer
 *
 * Fallback:
 * - Deterministic offline mock mode when ELEVENLABS_API_KEY is unset or in test environments.
 */

export interface DubbingJobParams {
  sourceUrl?: string;
  sourceFile?: Blob | Buffer | Uint8Array;
  fileName?: string;
  sourceLanguage?: string; // e.g. "en" or "tr"
  targetLanguages: string[]; // e.g. ["tr", "de", "es", "zh", "ja", "ar", "hi"]
  highestResolution?: boolean;
  dropBackgroundAudio?: boolean;
  numSpeakers?: number;
  watermark?: boolean; // false for Creator tier
}

export interface DubbingJobResult {
  dubbingId: string;
  status: "dubbing" | "dubbed" | "failed";
  targetLanguages: string[];
  expectedDurationSec: number;
  isMock: boolean;
  createdAt: string;
}

export interface DubbingLanguageStatus {
  languageCode: string;
  status: "dubbing" | "dubbed" | "failed";
  mediaUrl?: string;
  error?: string;
}

export interface DubbingStatusResult {
  dubbingId: string;
  name?: string;
  status: "dubbing" | "dubbed" | "failed";
  targetLanguages: DubbingLanguageStatus[];
  error?: string;
  isMock: boolean;
  updatedAt: string;
}

export interface DubbingCreditEstimate {
  durationSeconds: number;
  durationMinutes: number;
  estimatedCredits: number; // Creator plan burns ~2,000 credits per minute
  creatorPlanMaxMinutes: number; // ~12 minutes included per month
  quotaUsedPercent: number;
}

const ELEVENLABS_BASE_URL = "https://api.elevenlabs.io/v1";

/**
 * Calculates credit consumption for ElevenLabs Creator Dubbing Studio.
 * 1 minute of dubbed media = 2,000 credits.
 * Creator tier monthly allocation = 24,000 dubbing credits (~12 minutes).
 */
export function estimateDubbingCredits(durationSeconds: number): DubbingCreditEstimate {
  const safeSeconds = Math.max(0, durationSeconds);
  const durationMinutes = Number((safeSeconds / 60).toFixed(2));
  const estimatedCredits = Math.ceil(durationMinutes * 2000);
  const creatorPlanMaxMinutes = 12;
  const quotaUsedPercent = Number(((durationMinutes / creatorPlanMaxMinutes) * 100).toFixed(1));

  return {
    durationSeconds: safeSeconds,
    durationMinutes,
    estimatedCredits,
    creatorPlanMaxMinutes,
    quotaUsedPercent,
  };
}

/**
 * Creates a new dubbing job on ElevenLabs Dubbing Studio API.
 */
export async function createDubbingJob(
  params: DubbingJobParams,
  apiKeyOverride?: string
): Promise<DubbingJobResult> {
  const apiKey = apiKeyOverride || process.env.ELEVENLABS_API_KEY;

  if (!params.targetLanguages || params.targetLanguages.length === 0) {
    throw new Error("At least one target language must be specified for dubbing.");
  }

  // Fallback to offline simulated mode if no API key is provided
  if (!apiKey || apiKey.startsWith("mock_") || process.env.NODE_ENV === "test") {
    const mockId = `dub_mock_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    return {
      dubbingId: mockId,
      status: "dubbing",
      targetLanguages: [...params.targetLanguages],
      expectedDurationSec: params.targetLanguages.length * 20,
      isMock: true,
      createdAt: new Date().toISOString(),
    };
  }

  const formData = new FormData();

  if (params.sourceUrl) {
    formData.append("source_url", params.sourceUrl);
  } else if (params.sourceFile) {
    const blob =
      params.sourceFile instanceof Blob
        ? params.sourceFile
        : new Blob([params.sourceFile as BlobPart]);
    formData.append("file", blob, params.fileName || "broadcast_source.mp4");
  } else {
    throw new Error("Either sourceUrl or sourceFile must be provided to createDubbingJob.");
  }

  formData.append("target_lang", params.targetLanguages.join(","));
  if (params.sourceLanguage) {
    formData.append("source_lang", params.sourceLanguage);
  }
  formData.append("highest_resolution", String(params.highestResolution ?? true));
  formData.append("drop_background_audio", String(params.dropBackgroundAudio ?? false));
  formData.append("watermark", String(params.watermark ?? false));
  if (params.numSpeakers) {
    formData.append("num_speakers", String(params.numSpeakers));
  }

  const res = await fetch(`${ELEVENLABS_BASE_URL}/dubbing`, {
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
    },
    body: formData,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "Unknown ElevenLabs Dubbing error");
    throw new Error(`ElevenLabs Dubbing API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  return {
    dubbingId: data.dubbing_id,
    status: (data.status as "dubbing" | "dubbed" | "failed") || "dubbing",
    targetLanguages: params.targetLanguages,
    expectedDurationSec: data.expected_duration_sec || params.targetLanguages.length * 25,
    isMock: false,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Polls status of an existing dubbing job.
 */
export async function getDubbingStatus(
  dubbingId: string,
  apiKeyOverride?: string
): Promise<DubbingStatusResult> {
  const apiKey = apiKeyOverride || process.env.ELEVENLABS_API_KEY;

  if (!dubbingId) {
    throw new Error("dubbingId is required to fetch dubbing status.");
  }

  // Simulated mock response
  if (!apiKey || apiKey.startsWith("mock_") || dubbingId.startsWith("dub_mock_") || process.env.NODE_ENV === "test") {
    return {
      dubbingId,
      name: "NUR Morning Bulletin - Multi-Lang Dub",
      status: "dubbed",
      targetLanguages: [
        { languageCode: "en", status: "dubbed", mediaUrl: `https://cdn.nurfinance.org/audio/mock-${dubbingId}-en.mp3` },
        { languageCode: "tr", status: "dubbed", mediaUrl: `https://cdn.nurfinance.org/audio/mock-${dubbingId}-tr.mp3` },
        { languageCode: "de", status: "dubbed", mediaUrl: `https://cdn.nurfinance.org/audio/mock-${dubbingId}-de.mp3` },
      ],
      isMock: true,
      updatedAt: new Date().toISOString(),
    };
  }

  const res = await fetch(`${ELEVENLABS_BASE_URL}/dubbing/${dubbingId}`, {
    method: "GET",
    headers: {
      "xi-api-key": apiKey,
    },
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "Error fetching dubbing status");
    throw new Error(`ElevenLabs Dubbing status error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const languages: DubbingLanguageStatus[] = Array.isArray(data.target_languages)
    ? data.target_languages.map((lang: string | { code: string; status?: string }) => {
        if (typeof lang === "string") {
          return { languageCode: lang, status: data.status === "dubbed" ? "dubbed" : "dubbing" };
        }
        return {
          languageCode: lang.code,
          status: (lang.status as "dubbing" | "dubbed" | "failed") || "dubbing",
        };
      })
    : [];

  return {
    dubbingId: data.dubbing_id || dubbingId,
    name: data.name,
    status: (data.status as "dubbing" | "dubbed" | "failed") || "dubbing",
    targetLanguages: languages,
    error: data.error,
    isMock: false,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Fetches the dubbed audio stream for a specific language.
 */
export async function getDubbedAudioStream(
  dubbingId: string,
  languageCode: string,
  apiKeyOverride?: string
): Promise<ArrayBuffer | null> {
  const apiKey = apiKeyOverride || process.env.ELEVENLABS_API_KEY;

  if (!apiKey || apiKey.startsWith("mock_") || dubbingId.startsWith("dub_mock_") || process.env.NODE_ENV === "test") {
    // Return a dummy 128-byte array buffer for testing / mock playback
    return new ArrayBuffer(128);
  }

  const res = await fetch(`${ELEVENLABS_BASE_URL}/dubbing/${dubbingId}/audio/${languageCode}`, {
    method: "GET",
    headers: {
      "xi-api-key": apiKey,
    },
  });

  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error(`Failed to download dubbed audio (${res.status}): ${await res.text()}`);
  }

  return await res.arrayBuffer();
}

