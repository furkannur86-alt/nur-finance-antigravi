/**
 * NUR FINANCE — HeyGen Avatar & Voice Registry
 * Official Anchor & Presenter configuration for 5 Trading Desk Core Anchors
 * and 8 Regional Moderators across 17 Global Studios.
 *
 * Grounded in docs/NUR_CHARACTER_NETWORK_STRATEGY.md v1.0
 */

import type { MediaLanguageCode } from "./omnichannelCatalog";

export interface HeyGenAvatarProfile {
  id: string;
  anchorName: string;
  isGlobalChief?: boolean;
  role: string;
  languages: string[];
  primaryLanguage: MediaLanguageCode;
  individualChannel?: string;
  avatarId: string; // HeyGen avatar ID (dashboard configurable)
  voiceId: string; // ElevenLabs voice clone or HeyGen voice ID
  voiceProvider: "elevenlabs" | "heygen" | "edge";
  emotionPreset: "Broadcaster" | "Serious" | "Analytical";
  signatureStyle: string;
  studioCity: string;
  appearancePrompt: string;
}

export const HEYGEN_AVATAR_REGISTRY: Record<string, HeyGenAvatarProfile> = {
  // ── 5 TRADING DESK CORE ANCHORS (Global Faces) ─────────────────────────────
  "umay-nur": {
    id: "umay-nur",
    anchorName: "Umay Nur",
    isGlobalChief: true,
    role: "Chief Anchor & Global Face // EM & FX Strategist",
    languages: ["TR", "EN", "FR"],
    primaryLanguage: "TR",
    individualChannel: "@NURUmayNur",
    avatarId: process.env.HEYGEN_AVATAR_UMAY || "avatar-umay-nur-lead",
    voiceId: process.env.ELEVENLABS_VOICE_UMAY || "21m00Tcm4TlvDq8ikWAM",
    voiceProvider: "elevenlabs",
    emotionPreset: "Broadcaster",
    signatureStyle: "Krem/fildişi bespoke takım, zümrüt yeşili gözler (#00C853), İsviçre altın saat",
    studioCity: "New York & Istanbul",
    appearancePrompt:
      "Stunning Turkish female lead anchor, 30-34 years old, 178cm, luminous emerald green eyes, dark chestnut brown cascading wavy hair, warm olive skin. High-neck cream-white bespoke tailored suit with structured shoulders.",
  },

  "victoria-ashworth": {
    id: "victoria-ashworth",
    anchorName: "Victoria Ashworth",
    role: "Global Macro Strategist & Central Banks Analyst",
    languages: ["EN", "FR", "DE"],
    primaryLanguage: "EN",
    individualChannel: "@NURVictoria",
    avatarId: process.env.HEYGEN_AVATAR_VICTORIA || "avatar-victoria-ashworth",
    voiceId: process.env.ELEVENLABS_VOICE_VICTORIA || "EXAVITQu4vr4xnSDxMaL",
    voiceProvider: "elevenlabs",
    emotionPreset: "Broadcaster",
    signatureStyle: "Lacivert blazer, zümrüt ipek bluz, imza inci sallantılı küpeler",
    studioCity: "London & New York",
    appearancePrompt:
      "Professional British female anchor, 34-38, 180cm, green eyes, platinum blonde sleek bob, fair porcelain skin, tailored navy blazer with emerald silk blouse, signature pearl drop earrings.",
  },

  "nadia-haddad": {
    id: "nadia-haddad",
    anchorName: "Nadia Haddad",
    role: "Energy & Commodities Senior Strategist",
    languages: ["AR", "EN", "FR", "TR"],
    primaryLanguage: "AR",
    individualChannel: "@NURNadia",
    avatarId: process.env.HEYGEN_AVATAR_NADIA || "avatar-nadia-haddad",
    voiceId: process.env.ELEVENLABS_VOICE_NADIA || "AZnzlk1XvdvUeBnXmlld",
    voiceProvider: "elevenlabs",
    emotionPreset: "Serious",
    signatureStyle: "Siyah blazer, geometrik altın statement küpeler, zümrüt broş",
    studioCity: "Dubai & Riyadh",
    appearancePrompt:
      "Professional Lebanese-Emirati female anchor, 31-35, 176cm, green eyes, dark brown hair in elegant low bun, warm olive skin, black blazer with gold geometric statement earrings.",
  },

  "maya-rivera": {
    id: "maya-rivera",
    anchorName: "Maya Rivera",
    role: "Tech, Semiconductor & Digital Assets Quant",
    languages: ["EN", "ES", "ZH"],
    primaryLanguage: "EN",
    individualChannel: "@NURMaya",
    avatarId: process.env.HEYGEN_AVATAR_MAYA || "avatar-maya-rivera",
    voiceId: process.env.ELEVENLABS_VOICE_MAYA || "ThT5KcBeYPX3keUQqHPh",
    voiceProvider: "elevenlabs",
    emotionPreset: "Analytical",
    signatureStyle: "Modern minimalist arduvaz gri takım, sade altın kolye ucu",
    studioCity: "Chicago & San Francisco",
    appearancePrompt:
      "Professional mixed-heritage female anchor, 29-33, 174cm, green eyes, jet black straight sleek hair, modern slate grey blazer with minimalist gold pendant necklace.",
  },

  "katharina-vogt": {
    id: "katharina-vogt",
    anchorName: "Katharina Vogt",
    role: "European Fixed Income, Bundesbank & EZB Specialist",
    languages: ["DE", "EN", "FR"],
    primaryLanguage: "DE",
    individualChannel: "@NURKatharina",
    avatarId: process.env.HEYGEN_AVATAR_KATHARINA || "avatar-katharina-vogt",
    voiceId: process.env.ELEVENLABS_VOICE_KATHARINA || "onwK4e9ZLuTAKqWW03F9",
    voiceProvider: "elevenlabs",
    emotionPreset: "Analytical",
    signatureStyle: "Koyu gri yapısal takım, çerçevesiz okuma gözlüğü, zarif French twist",
    studioCity: "Frankfurt & Zurich",
    appearancePrompt:
      "Professional German female anchor, 36-40, 182cm, green eyes, ash brown hair in elegant French twist, fair skin, structured dark grey blazer with subtle pearl earrings, rimless glasses.",
  },

  // ── REGIONAL MODERATORS ─────────────────────────────────────────────────────
  "defne-aras": {
    id: "defne-aras",
    anchorName: "Defne Aras",
    role: "Türkiye BIST 100 & Eurasia Macro Moderator",
    languages: ["TR", "EN", "DE"],
    primaryLanguage: "TR",
    individualChannel: "@NURDefne",
    avatarId: process.env.HEYGEN_AVATAR_DEFNE || "avatar-defne-aras",
    voiceId: process.env.ELEVENLABS_VOICE_DEFNE || "tr-TR-EmelNeural",
    voiceProvider: "elevenlabs",
    emotionPreset: "Broadcaster",
    signatureStyle: "Bordo/şarap tonları kruvaze ceket, bakır-kızıl dalgalı saç",
    studioCity: "Istanbul Maslak",
    appearancePrompt:
      "Professional Turkish female anchor, 28-32, 177cm, green eyes, copper-auburn shoulder-length wavy hair, light olive skin, high-neck burgundy tailored blazer.",
  },

  "serena-blake": {
    id: "serena-blake",
    anchorName: "Serena Blake",
    role: "US Equities & Wall Street Power Desk",
    languages: ["EN", "ZH"],
    primaryLanguage: "EN",
    individualChannel: "@NURSerena",
    avatarId: process.env.HEYGEN_AVATAR_SERENA || "avatar-serena-blake",
    voiceId: process.env.ELEVENLABS_VOICE_SERENA || "21m00Tcm4TlvDq8ikWAM",
    voiceProvider: "elevenlabs",
    emotionPreset: "Broadcaster",
    signatureStyle: "Siyah güç takımı, deniz mavisi (teal) ipek fular",
    studioCity: "New York Wall Street",
    appearancePrompt:
      "Professional American female anchor, 33-37, 178cm, green eyes, honey blonde layered long hair, black tailored power suit with teal accent scarf.",
  },

  "eloise-dupont": {
    id: "eloise-dupont",
    anchorName: "Éloïse Dupont",
    role: "France CAC 40 & Luxury Sector Moderator",
    languages: ["FR", "EN", "AR"],
    primaryLanguage: "EN",
    individualChannel: "@NUREloïse",
    avatarId: process.env.HEYGEN_AVATAR_ELOISE || "avatar-eloise-dupont",
    voiceId: process.env.ELEVENLABS_VOICE_ELOISE || "fr-FR-DeniseNeural",
    voiceProvider: "elevenlabs",
    emotionPreset: "Broadcaster",
    signatureStyle: "Gece mavisi kruvaze ceket, ipek fular, Paris zarafeti",
    studioCity: "Paris & Frankfurt",
    appearancePrompt:
      "Professional French female anchor, 34-38, 179cm, green eyes, walnut brown hair in chignon, midnight blue tailored blazer with silk neckerchief.",
  },

  "misaki-tanaka": {
    id: "misaki-tanaka",
    anchorName: "Misaki Tanaka",
    role: "Japan Nikkei 225 & BoJ Policy Moderator",
    languages: ["JA", "EN", "KO"],
    primaryLanguage: "JA",
    individualChannel: "@NURMisaki",
    avatarId: process.env.HEYGEN_AVATAR_MISAKI || "avatar-misaki-tanaka",
    voiceId: process.env.ELEVENLABS_VOICE_MISAKI || "ja-JP-NanamiNeural",
    voiceProvider: "elevenlabs",
    emotionPreset: "Analytical",
    signatureStyle: "Koyu lacivert ceket, yeşim taşı (jade) broş",
    studioCity: "Tokyo Kabutocho",
    appearancePrompt:
      "Professional Japanese female anchor, 32-36, 175cm, green eyes, raven straight long hair, porcelain skin, dark navy blazer with jade brooch.",
  },

  "mingyu-li": {
    id: "mingyu-li",
    anchorName: "Mingyu Li",
    role: "China Mainland & Hong Kong Cross-Border Moderator",
    languages: ["ZH", "EN"],
    primaryLanguage: "ZH",
    individualChannel: "@NURMingyu",
    avatarId: process.env.HEYGEN_AVATAR_MINGYU || "avatar-mingyu-li",
    voiceId: process.env.ELEVENLABS_VOICE_MINGYU || "zh-CN-XiaoxiaoNeural",
    voiceProvider: "elevenlabs",
    emotionPreset: "Analytical",
    signatureStyle: "İmparatorluk yeşimi (jade) tonunda yapısal takım",
    studioCity: "Shanghai & Hong Kong",
    appearancePrompt:
      "Professional Chinese female anchor, 30-34, 176cm, green eyes, black styled hair, jade green structured suit, modern Shanghai panoramic backdrop.",
  },

  "lucia-fernandez": {
    id: "lucia-fernandez",
    anchorName: "Lucia Fernandez",
    role: "Iberian IBEX 35 & Latin America Commodities",
    languages: ["ES", "EN", "PT"],
    primaryLanguage: "ES",
    individualChannel: "@NURLucia",
    avatarId: process.env.HEYGEN_AVATAR_LUCIA || "avatar-lucia-fernandez",
    voiceId: process.env.ELEVENLABS_VOICE_LUCIA || "es-ES-ElviraNeural",
    voiceProvider: "elevenlabs",
    emotionPreset: "Broadcaster",
    signatureStyle: "Terrakotta/kiremit rengi modern blazer, altın halka küpe",
    studioCity: "Madrid & São Paulo",
    appearancePrompt:
      "Professional Spanish female anchor, 31-35, 178cm, green eyes, warm chestnut brown wavy hair, terracotta blazer with gold hoop earrings.",
  },

  "ananya-sharma": {
    id: "ananya-sharma",
    anchorName: "Ananya Sharma",
    role: "India Nifty 50 & South Asia Tech Flows Moderator",
    languages: ["HI", "EN"],
    primaryLanguage: "HI",
    individualChannel: "@NURAnanya",
    avatarId: process.env.HEYGEN_AVATAR_ANANYA || "avatar-ananya-sharma",
    voiceId: process.env.ELEVENLABS_VOICE_ANANYA || "hi-IN-SwaraNeural",
    voiceProvider: "elevenlabs",
    emotionPreset: "Analytical",
    signatureStyle: "Zümrüt yeşili ipek modern fusion ceket, minimal altın takılar",
    studioCity: "Mumbai BKC & Bangalore",
    appearancePrompt:
      "Professional Indian female anchor, 29-33, 176cm, green eyes, rich black hair in elegant styling, emerald green silk fusion structured jacket with subtle gold accents.",
  },

  "rania-al-sayed": {
    id: "rania-al-sayed",
    anchorName: "Rania Al-Sayed",
    role: "Gulf Capital Flows & Tadawul Moderator",
    languages: ["AR", "EN"],
    primaryLanguage: "AR",
    individualChannel: "@NURRania",
    avatarId: process.env.HEYGEN_AVATAR_RANIA || "avatar-rania-al-sayed",
    voiceId: process.env.ELEVENLABS_VOICE_RANIA || "ar-SA-ZariyahNeural",
    voiceProvider: "elevenlabs",
    emotionPreset: "Broadcaster",
    signatureStyle: "Petrol yeşili kaftan-blazer füzyonu, altın manşetler",
    studioCity: "Dubai & Riyadh",
    appearancePrompt:
      "Professional Emirati female anchor, 30-34, 175cm, green eyes, dark hair, deep petroleum green structured kaftan-blazer fusion with subtle gold trim.",
  },
};

/**
 * Retrieves an avatar profile by ID or studio city
 */
export function getAvatarProfile(idOrCity: string): HeyGenAvatarProfile {
  const key = idOrCity.toLowerCase().trim();
  if (HEYGEN_AVATAR_REGISTRY[key]) {
    return HEYGEN_AVATAR_REGISTRY[key];
  }

  // Search by city matching
  const match = Object.values(HEYGEN_AVATAR_REGISTRY).find((p) =>
    p.studioCity.toLowerCase().includes(key) || p.anchorName.toLowerCase().includes(key),
  );

  return match || HEYGEN_AVATAR_REGISTRY["umay-nur"];
}

/**
 * Returns the 5 core Trading Desk anchors
 */
export function getDeskCoreAnchors(): HeyGenAvatarProfile[] {
  return [
    HEYGEN_AVATAR_REGISTRY["umay-nur"],
    HEYGEN_AVATAR_REGISTRY["victoria-ashworth"],
    HEYGEN_AVATAR_REGISTRY["nadia-haddad"],
    HEYGEN_AVATAR_REGISTRY["maya-rivera"],
    HEYGEN_AVATAR_REGISTRY["katharina-vogt"],
  ];
}

/**
 * Returns all regional moderators
 */
export function getRegionalModerators(): HeyGenAvatarProfile[] {
  return [
    HEYGEN_AVATAR_REGISTRY["defne-aras"],
    HEYGEN_AVATAR_REGISTRY["serena-blake"],
    HEYGEN_AVATAR_REGISTRY["eloise-dupont"],
    HEYGEN_AVATAR_REGISTRY["misaki-tanaka"],
    HEYGEN_AVATAR_REGISTRY["mingyu-li"],
    HEYGEN_AVATAR_REGISTRY["ananya-sharma"],
    HEYGEN_AVATAR_REGISTRY["lucia-fernandez"],
    HEYGEN_AVATAR_REGISTRY["rania-al-sayed"],
  ];
}

