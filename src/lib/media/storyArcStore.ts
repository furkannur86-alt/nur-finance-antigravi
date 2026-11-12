/**
 * Story Arc Store
 * Sprint 3, SS7.4 - Haber hikaye yay yasam dongusu yonetimi
 *
 * Bir haber hikayesinin ACTIVE -> COOLING -> CLOSED yasam dongusunu takip eder.
 * Iliskili ticker'lar, bolge bilgisi ve olay gecmisi icerir.
 */

/* ---------- Tip tanimlari ---------- */

export type StoryArcStatus = "ACTIVE" | "COOLING" | "CLOSED";

export interface StoryArcEvent {
  id: string;
  timestamp: string;
  type: "CREATED" | "UPDATED" | "ESCALATED" | "DEESCALATED" | "CLOSED";
  summary: string;
  source?: string;
  /** Olay onem derecesi (1-5) */
  severity?: number;
}

export interface StoryArc {
  id: string;
  status: StoryArcStatus;
  title: string;
  events: StoryArcEvent[];
  relatedTickers: string[];
  region: string;
  createdAt: string;
  updatedAt: string;
  /** COOLING'e gecis zamani */
  coolingStartedAt?: string;
  /** CLOSED'a gecis zamani */
  closedAt?: string;
  /** Otomatik cooling suresi (ms) - varsayilan 24 saat */
  coolingDurationMs?: number;
  tags?: string[];
}

/* ---------- Konfigürasyon ---------- */

/** Varsayilan cooling suresi: 24 saat */
const DEFAULT_COOLING_DURATION_MS = 24 * 60 * 60 * 1000;

/** Cooling sonrasi otomatik kapanma suresi: 72 saat */
const AUTO_CLOSE_AFTER_COOLING_MS = 72 * 60 * 60 * 1000;

/* ---------- Store ---------- */

const arcs = new Map<string, StoryArc>();

/* ---------- Yasam dongusu fonksiyonlari ---------- */

/** Yeni bir hikaye yay'i olusturur (ACTIVE durumda) */
export function createArc(params: {
  id: string;
  title: string;
  relatedTickers: string[];
  region: string;
  initialEvent?: Omit<StoryArcEvent, "id" | "timestamp" | "type">;
  tags?: string[];
}): StoryArc {
  const now = new Date().toISOString();
  const arc: StoryArc = {
    id: params.id,
    status: "ACTIVE",
    title: params.title,
    events: [],
    relatedTickers: params.relatedTickers,
    region: params.region,
    createdAt: now,
    updatedAt: now,
    coolingDurationMs: DEFAULT_COOLING_DURATION_MS,
    tags: params.tags,
  };

  if (params.initialEvent) {
    arc.events.push({
      id: `${params.id}_evt_0`,
      timestamp: now,
      type: "CREATED",
      summary: params.initialEvent.summary,
      source: params.initialEvent.source,
      severity: params.initialEvent.severity,
    });
  }

  arcs.set(params.id, arc);
  return arc;
}

/** Hikaye yay'ina olay ekler */
export function addEvent(
  arcId: string,
  event: Omit<StoryArcEvent, "id" | "timestamp">
): StoryArc | null {
  const arc = arcs.get(arcId);
  if (!arc) return null;

  const now = new Date().toISOString();
  arc.events.push({
    id: `${arcId}_evt_${arc.events.length}`,
    timestamp: now,
    ...event,
  });
  arc.updatedAt = now;

  // ESCALATED olayi COOLING'deki arc'i tekrar ACTIVE yapar
  if (event.type === "ESCALATED" && arc.status === "COOLING") {
    arc.status = "ACTIVE";
    arc.coolingStartedAt = undefined;
  }

  return arc;
}

/** Hikaye yay'ini COOLING durumuna gecirir */
export function coolDown(arcId: string): StoryArc | null {
  const arc = arcs.get(arcId);
  if (!arc || arc.status !== "ACTIVE") return null;

  const now = new Date().toISOString();
  arc.status = "COOLING";
  arc.coolingStartedAt = now;
  arc.updatedAt = now;
  arc.events.push({
    id: `${arcId}_evt_${arc.events.length}`,
    timestamp: now,
    type: "DEESCALATED",
    summary: "Hikaye soguma fazina gecti",
  });

  return arc;
}

/** Hikaye yay'ini CLOSED durumuna gecirir */
export function closeArc(arcId: string): StoryArc | null {
  const arc = arcs.get(arcId);
  if (!arc || arc.status === "CLOSED") return null;

  const now = new Date().toISOString();
  arc.status = "CLOSED";
  arc.closedAt = now;
  arc.updatedAt = now;
  arc.events.push({
    id: `${arcId}_evt_${arc.events.length}`,
    timestamp: now,
    type: "CLOSED",
    summary: "Hikaye kapandi",
  });

  return arc;
}

/* ---------- Sorgulama fonksiyonlari ---------- */

/** ID ile hikaye yay'i getirir */
export function getArc(arcId: string): StoryArc | undefined {
  return arcs.get(arcId);
}

/** Belirli durumdaki tum hikaye yay'larini getirir */
export function getArcsByStatus(status: StoryArcStatus): StoryArc[] {
  return Array.from(arcs.values()).filter((a) => a.status === status);
}

/** Belirli bir ticker ile iliskili aktif hikaye yay'larini getirir */
export function getArcsByTicker(ticker: string): StoryArc[] {
  return Array.from(arcs.values()).filter(
    (a) => a.status !== "CLOSED" && a.relatedTickers.includes(ticker)
  );
}

/** Belirli bir bolgedeki aktif hikaye yay'larini getirir */
export function getArcsByRegion(region: string): StoryArc[] {
  return Array.from(arcs.values()).filter(
    (a) => a.status !== "CLOSED" && a.region === region
  );
}

/** Tum aktif (ACTIVE + COOLING) hikaye yay'larini getirir */
export function getActiveArcs(): StoryArc[] {
  return Array.from(arcs.values()).filter((a) => a.status !== "CLOSED");
}

/** Store'u temizler (test icin) */
export function clearStore(): void {
  arcs.clear();
}

/* ---------- Otomatik yasam dongusu kontrol ---------- */

/**
 * Zamana dayali gecisleri kontrol eder:
 * - COOLING suresi dolan arc'lari otomatik CLOSED yapar
 * Periyodik olarak cagirilmalidir (orn: setInterval ile).
 */
export function tickLifecycle(): number {
  let closedCount = 0;
  const now = Date.now();

  for (const arc of arcs.values()) {
    if (arc.status === "COOLING" && arc.coolingStartedAt) {
      const coolingStart = new Date(arc.coolingStartedAt).getTime();
      const coolingDuration = arc.coolingDurationMs ?? DEFAULT_COOLING_DURATION_MS;
      if (now - coolingStart > coolingDuration + AUTO_CLOSE_AFTER_COOLING_MS) {
        closeArc(arc.id);
        closedCount++;
      }
    }
  }

  return closedCount;
}
