/**
 * Newsroom QA Engine
 * Sprint 3, SS7.1 - Medya pipeline QA kapisi motoru
 *
 * Haberlerin yayinlanmadan once gecmesi gereken kalite kontrol asamalarini yonetir.
 * Admin media-pipeline sayfasi bu moduldeki tipleri ve fonksiyonlari kullanir.
 */

/* ---------- Tip tanimlari ---------- */

/** QA kapisi asamalari */
export interface MediaQaStages {
  /** Kaynak cekirdegi: en az 2 bagimsiz kaynak dogrulamasi */
  sourceQuorum: boolean;
  /** LLM matematik sifiri: LLM'in sayi/istatistik uretmediginin dogrulamasi */
  zeroLlmMath: boolean;
  /** C2PA imzali: icerik provenance imzasi mevcut */
  c2paSigned: boolean;
  /** Devre kesici OK: circuit breaker tetiklenmemis */
  circuitBreakerOk: boolean;
}

/** Engelleme nedenleri - neden yayinlanamadi */
export type BlockingReason =
  | "SOURCE_QUORUM_FAILED"
  | "LLM_MATH_DETECTED"
  | "C2PA_MISSING"
  | "CIRCUIT_BREAKER_TRIPPED"
  | "MANUAL_HOLD"
  | "CONTENT_POLICY_VIOLATION"
  | "FACT_CHECK_PENDING";

/** QA kapisi sonuc tipi - admin media-pipeline sayfasi tarafindan kullanilir */
export interface MediaQaGateResult {
  /** Benzersiz QA sonuc kimlik numarasi */
  id: string;
  /** Kontrol edilen haber/icerik ID'si */
  contentId: string;
  /** Genel gecis durumu */
  passed: boolean;
  /** Her asamanin detayli durumu */
  stages: MediaQaStages;
  /** Engelleme nedenleri listesi (bos ise gecti) */
  blockingReasons: string[];
  /** QA puani (0-100) */
  score: number;
  /** Kontrol zamani */
  checkedAt: string;
  /** Kontrol suresi (ms) */
  durationMs: number;
  /** Opsiyonel notlar */
  notes?: string;
}

/** QA motoru konfigürasyonu */
export interface QaEngineConfig {
  /** Minimum kaynak sayisi (varsayilan: 2) */
  minSourceQuorum: number;
  /** LLM math tespit esigi */
  llmMathThreshold: number;
  /** C2PA zorunlu mu */
  requireC2pa: boolean;
  /** Circuit breaker aktif mi */
  circuitBreakerEnabled: boolean;
}

/* ---------- Varsayilan konfigürasyon ---------- */

const DEFAULT_CONFIG: QaEngineConfig = {
  minSourceQuorum: 2,
  llmMathThreshold: 0.85,
  requireC2pa: true,
  circuitBreakerEnabled: true,
};

/* ---------- QA kontrol fonksiyonlari ---------- */

/**
 * Kaynak cekirdegi kontrolu: icerik en az minSourceQuorum bagimsiz kaynakca dogrulanmis mi
 */
function checkSourceQuorum(
  sourceCount: number,
  config: QaEngineConfig
): boolean {
  return sourceCount >= config.minSourceQuorum;
}

/**
 * LLM matematik sifiri kontrolu: LLM'in sayi/istatistik uretip uretmedigini dogrular.
 * confidence 0-1 arasi; esik ustu = LLM math tespit edildi (basarisiz)
 */
function checkZeroLlmMath(llmMathConfidence: number, config: QaEngineConfig): boolean {
  return llmMathConfidence < config.llmMathThreshold;
}

/**
 * C2PA imza kontrolu
 */
function checkC2pa(hasC2paSignature: boolean, config: QaEngineConfig): boolean {
  if (!config.requireC2pa) return true;
  return hasC2paSignature;
}

/**
 * Circuit breaker kontrolu
 */
function checkCircuitBreaker(
  isTripped: boolean,
  config: QaEngineConfig
): boolean {
  if (!config.circuitBreakerEnabled) return true;
  return !isTripped;
}

/* ---------- Ana QA fonksiyonu ---------- */

export interface QaInput {
  contentId: string;
  sourceCount: number;
  llmMathConfidence: number;
  hasC2paSignature: boolean;
  circuitBreakerTripped: boolean;
  manualHold?: boolean;
  notes?: string;
}

/**
 * Medya icerigini QA kapisindan gecirir.
 * Tum asamalari kontrol eder ve MediaQaGateResult dondurur.
 */
export function runQaGate(
  input: QaInput,
  config: Partial<QaEngineConfig> = {}
): MediaQaGateResult {
  const startTime = Date.now();
  const cfg = { ...DEFAULT_CONFIG, ...config };

  const stages: MediaQaStages = {
    sourceQuorum: checkSourceQuorum(input.sourceCount, cfg),
    zeroLlmMath: checkZeroLlmMath(input.llmMathConfidence, cfg),
    c2paSigned: checkC2pa(input.hasC2paSignature, cfg),
    circuitBreakerOk: checkCircuitBreaker(input.circuitBreakerTripped, cfg),
  };

  const blockingReasons: string[] = [];

  if (!stages.sourceQuorum) blockingReasons.push("SOURCE_QUORUM_FAILED");
  if (!stages.zeroLlmMath) blockingReasons.push("LLM_MATH_DETECTED");
  if (!stages.c2paSigned) blockingReasons.push("C2PA_MISSING");
  if (!stages.circuitBreakerOk) blockingReasons.push("CIRCUIT_BREAKER_TRIPPED");
  if (input.manualHold) blockingReasons.push("MANUAL_HOLD");

  // Puan hesaplama: her asama 25 puan
  const stageValues = Object.values(stages);
  const passedStages = stageValues.filter(Boolean).length;
  const score = Math.round((passedStages / stageValues.length) * 100);

  const passed = blockingReasons.length === 0;
  const durationMs = Date.now() - startTime;

  return {
    id: `qa_${input.contentId}_${Date.now()}`,
    contentId: input.contentId,
    passed,
    stages,
    blockingReasons,
    score,
    checkedAt: new Date().toISOString(),
    durationMs,
    notes: input.notes,
  };
}

/**
 * Toplu QA kontrolu - birden fazla icerigi ayni anda kontrol eder
 */
export function runBatchQaGate(
  inputs: QaInput[],
  config: Partial<QaEngineConfig> = {}
): MediaQaGateResult[] {
  return inputs.map((input) => runQaGate(input, config));
}

/**
 * QA sonuclarina gore engelleme ozetini olusturur
 */
export function summarizeBlockingReasons(
  results: MediaQaGateResult[]
): Record<string, number> {
  const summary: Record<string, number> = {};
  for (const result of results) {
    for (const reason of result.blockingReasons) {
      summary[reason] = (summary[reason] || 0) + 1;
    }
  }
  return summary;
}
