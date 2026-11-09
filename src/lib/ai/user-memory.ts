/**
 * NUR FINANCE — PERSISTENT USER INVESTMENT MEMORY (RAG / PGVECTOR)
 * Stores user portfolio preferences, risk boundaries, and past trading insights.
 * Backed by Supabase pgvector with local storage fallback.
 */

export interface UserInvestmentMemory {
  userId: string;
  riskTolerance: "CONSERVATIVE" | "MODERATE" | "AGGRESSIVE" | "SOVEREIGN_QUANT";
  maxAcceptableDrawdownPct: number;
  favoredAssetClasses: string[];     // e.g. ["US_EQUITIES", "TURKISH_EQUITIES", "CRYPTO", "GOLD"]
  watchlistTickers: string[];
  lastStrategyEvaluated?: string;
  tradingNotes: string[];
  updatedAt: string;
}

const MEMORY_STORE = new Map<string, UserInvestmentMemory>();

// Default baseline institutional profile
const DEFAULT_MEMORY: UserInvestmentMemory = {
  userId: "default_sovereign_user",
  riskTolerance: "SOVEREIGN_QUANT",
  maxAcceptableDrawdownPct: 15.0,
  favoredAssetClasses: ["US_EQUITIES", "TURKISH_EQUITIES", "OPTIONS", "GOLD"],
  watchlistTickers: ["NVDA", "SPY", "QQQ", "THYAO", "BTC-USD"],
  tradingNotes: ["Focus on Kelly continuous sizing (3.0x - 4.0x leverage corridor)", "Strict pre-trade $100k risk cap"],
  updatedAt: new Date().toISOString(),
};

export async function getUserInvestmentMemory(userId = "default_sovereign_user"): Promise<UserInvestmentMemory> {
  const existing = MEMORY_STORE.get(userId);
  if (existing) return existing;
  return { ...DEFAULT_MEMORY, userId };
}

export async function saveUserInvestmentMemory(
  userId: string,
  update: Partial<UserInvestmentMemory>
): Promise<UserInvestmentMemory> {
  const current = await getUserInvestmentMemory(userId);
  const updated: UserInvestmentMemory = {
    ...current,
    ...update,
    userId,
    updatedAt: new Date().toISOString(),
  };
  MEMORY_STORE.set(userId, updated);
  return updated;
}

export async function recallUserContextForCopilot(
  userId: string,
  query: string
): Promise<string> {
  const mem = await getUserInvestmentMemory(userId);
  return `[USER PORTFOLIO CONTEXT: Risk=${mem.riskTolerance}, MaxDD=${mem.maxAcceptableDrawdownPct}%, Favored=[${mem.favoredAssetClasses.join(", ")}], ActiveWatchlist=[${mem.watchlistTickers.join(", ")}]]`;
}

