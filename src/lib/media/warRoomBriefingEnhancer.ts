/**
 * NUR FINANCE — War-Room Briefing Enhancer (Digital Twin to Script Bridge)
 * Bridges the G29 Digital Twin shock simulation (worldModelEngine.ts)
 * directly into the 45-second broadcast script engine.
 */

import {
  propagateShockBFS,
  resolveCanonicalChokepointId,
} from "../geo/worldModelEngine";
import { createG29WorldSnapshot } from "../geo/worldModelSeed";
import type { ShockPropagationResult } from "../geo/worldModelTypes";
import { normalizeScriptForTTS } from "../audio/numberToSpokenWord";

export interface EnhancedBriefingRequest {
  eventId: string;
  shockIntensity?: number; // 0-100, default 80
  language?: string; // "tr", "en", "de", etc.
  studioCity?: string;
  headline?: string;
}

export interface EnhancedBriefingScript {
  eventId: string;
  canonicalChokepoint: string;
  language: string;
  rawScript: string;
  spokenScript: string; // Passed through numberToSpokenWord
  sections: {
    hook: string;
    hardFacts: string;
    digitalTwinImpact: string;
    outro: string;
  };
  metrics: {
    topHeadwinds: string[];
    topTailwinds: string[];
    affectedCommodities: string[];
    estimatedDurationSec: number;
  };
}

/**
 * Generates an enhanced 4-part 45-second broadcast script connected to G29 shock dynamics.
 */
export function generateWarRoomBriefingScript(
  request: EnhancedBriefingRequest,
  customPropagation?: ShockPropagationResult,
): EnhancedBriefingScript {
  const lang = (request.language || "tr").toLowerCase().slice(0, 2);
  const intensity = request.shockIntensity ?? 80;
  const canonicalChoke = resolveCanonicalChokepointId(request.eventId);

  const propagation =
    customPropagation ||
    propagateShockBFS(createG29WorldSnapshot(), canonicalChoke, intensity);

  const topHeadwinds = propagation.headwinds.slice(0, 3).map((h) => h.label);
  const topTailwinds = propagation.tailwinds.slice(0, 2).map((t) => t.label);

  const targetSnapshot = propagation.mutatedSnapshot;
  const affectedCommodities = targetSnapshot?.supplyEdges
    ? Array.from(
        new Set(
          targetSnapshot.supplyEdges
            .filter((e) => e.chokepointIds.includes(canonicalChoke))
            .map((e) => e.commodityOrInput),
        ),
      )
    : [];

  let hook = "";
  let hardFacts = "";
  let digitalTwinImpact = "";
  let outro = "";

  if (lang === "tr") {
    hook =
      request.headline ||
      `Küresel piyasalar ${canonicalChoke.replace("choke-", "").toUpperCase()} hattındaki kritik jeopolitik şoku fiyatlıyor.`;

    hardFacts = `Yoğunluğu yüzde ${intensity} seviyesine ulaşan bu kriz, ${
      affectedCommodities.join(" ve ") || "enerji"
    } sevkiyatında derin bir tıkanıklık oluşturdu.`;

    const impactList = [
      topHeadwinds.length ? `${topHeadwinds.join(", ")} sektörlerinde aşağı yönlü baskı` : "",
      topTailwinds.length ? `${topTailwinds.join(", ")} kalemlerinde volatilite artışı` : "",
    ]
      .filter(Boolean)
      .join(" ve ");

    digitalTwinImpact = `NUR G29 Dijital İkiz simülasyonumuz, bu dalgalanmanın ${
      impactList || "küresel ticaret koridorlarında kalıcı fiyatlama"
    } yaratacağını hesaplıyor.`;

    outro = "Tüm canlı simülasyonlar ve şok haritası NUR Terminalinde. Piyasalarla kalın.";
  } else if (lang === "de") {
    hook =
      request.headline ||
      `Die globalen Finanzmärkte preisen einen akuten geopolitischen Schock im ${canonicalChoke} ein.`;

    hardFacts = `Mit einer simulierten Schockintensität von ${intensity} Prozent geraten die Lieferketten für ${
      affectedCommodities.join(" und ") || "Rohstoffe"
    } unter Druck.`;

    digitalTwinImpact = `Unser NUR G29 Digital-Twin-Modell prognostiziert erhebliche Abwärtsrisiken für ${
      topHeadwinds.join(", ") || "Kernbranchen"
    }.`;

    outro = "Ausführliche Risikobewertungen live im NUR Terminal. Bleiben Sie informiert.";
  } else {
    // English default
    hook =
      request.headline ||
      `Global markets are pricing in a critical supply-chain shock at the ${canonicalChoke.replace(
        "choke-",
        "",
      )} corridor.`;

    hardFacts = `Reaching an intensity of ${intensity} percent, this disruption has bottlenecked major flows in ${
      affectedCommodities.join(" and ") || "key commodities"
    }.`;

    digitalTwinImpact = `The NUR G29 Digital Twin shock propagation engine projects heightened headwinds across ${
      topHeadwinds.join(", ") || "systemic sectors"
    }.`;

    outro = "Full live telemetry and shock surfaces inside the NUR Terminal. Stay sharp.";
  }

  const rawScript = `${hook} ${hardFacts} ${digitalTwinImpact} ${outro}`;
  const spokenScript = normalizeScriptForTTS(rawScript, lang);

  // Estimate duration: ~2.3 words per second
  const wordCount = spokenScript.split(/\s+/).length;
  const estimatedDurationSec = Math.round(wordCount / 2.3);

  return {
    eventId: request.eventId,
    canonicalChokepoint: canonicalChoke,
    language: lang,
    rawScript,
    spokenScript,
    sections: {
      hook,
      hardFacts,
      digitalTwinImpact,
      outro,
    },
    metrics: {
      topHeadwinds,
      topTailwinds,
      affectedCommodities,
      estimatedDurationSec,
    },
  };
}
