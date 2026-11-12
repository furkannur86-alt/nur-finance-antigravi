import { AlertRule, HUDNotification } from "@/types";

export const ALLOWED_ALERT_CATEGORIES = new Set<AlertRule["category"]>([
  "PRICE",
  "VIX_REGIME",
  "ACLED_CONFLICT",
  "MACRO_SURPRISE",
]);

export const ALLOWED_ALERT_CONDITIONS = new Set<AlertRule["condition"]>([
  "GREATER_THAN",
  "LESS_THAN",
  "CROSS_ABOVE",
  "CROSS_BELOW",
  "PROXIMITY_KM",
]);

const SYMBOL_RE = /^[A-Za-z0-9.\-=^/]{1,24}$/;

export const alertStore = new Map<string, AlertRule>();

const DEFAULT_RULES: AlertRule[] = [
  {
    id: "vix-critical",
    name: "VIX Critical Level",
    category: "VIX_REGIME",
    condition: "GREATER_THAN",
    threshold: 30,
    enabled: true,
    soundEnabled: true,
  },
  {
    id: "vix-elevated",
    name: "VIX Elevated",
    category: "VIX_REGIME",
    condition: "GREATER_THAN",
    threshold: 20,
    enabled: true,
    soundEnabled: false,
  },
  {
    id: "spx-macro-drop",
    name: "S&P 500 Daily Drop",
    category: "PRICE",
    targetSymbol: "SPY",
    condition: "LESS_THAN",
    threshold: -2,
    enabled: true,
    soundEnabled: true,
  },
];

for (const rule of DEFAULT_RULES) {
  alertStore.set(rule.id, rule);
}

export function makeAlertId(): string {
  return `rule-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function makeNotificationId(): string {
  return `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function sanitizeAlertSymbol(raw: unknown): { ok: true; value?: string } | { ok: false; error: string } {
  if (raw === undefined || raw === null || raw === "") {
    return { ok: true, value: undefined };
  }
  if (typeof raw !== "string") {
    return { ok: false, error: "targetSymbol must be a string" };
  }
  const trimmed = raw.trim().toUpperCase();
  if (!SYMBOL_RE.test(trimmed)) {
    return { ok: false, error: "targetSymbol contains invalid characters or exceeds 24 chars" };
  }
  return { ok: true, value: trimmed };
}

export function validateAlertFields(
  input: Record<string, unknown>,
  requireAll: boolean
):
  | {
      ok: true;
      data: {
        name?: string;
        category?: AlertRule["category"];
        targetSymbol?: string;
        condition?: AlertRule["condition"];
        threshold?: number;
        enabled?: boolean;
        soundEnabled?: boolean;
      };
    }
  | { ok: false; error: string } {
  const data: {
    name?: string;
    category?: AlertRule["category"];
    targetSymbol?: string;
    condition?: AlertRule["condition"];
    threshold?: number;
    enabled?: boolean;
    soundEnabled?: boolean;
  } = {};

  if (requireAll || input.name !== undefined) {
    if (typeof input.name !== "string" || input.name.trim().length === 0 || input.name.trim().length > 120) {
      return { ok: false, error: "name must be a non-empty string (<= 120 chars)" };
    }
    data.name = input.name.trim();
  }

  if (requireAll || input.category !== undefined) {
    if (
      typeof input.category !== "string" ||
      !ALLOWED_ALERT_CATEGORIES.has(input.category as AlertRule["category"])
    ) {
      return {
        ok: false,
        error: `Invalid category. Allowed: ${Array.from(ALLOWED_ALERT_CATEGORIES).join(", ")}`,
      };
    }
    data.category = input.category as AlertRule["category"];
  }

  if (requireAll || input.condition !== undefined) {
    if (
      typeof input.condition !== "string" ||
      !ALLOWED_ALERT_CONDITIONS.has(input.condition as AlertRule["condition"])
    ) {
      return {
        ok: false,
        error: `Invalid condition. Allowed: ${Array.from(ALLOWED_ALERT_CONDITIONS).join(", ")}`,
      };
    }
    data.condition = input.condition as AlertRule["condition"];
  }

  if (requireAll || input.threshold !== undefined) {
    if (typeof input.threshold !== "number" || !Number.isFinite(input.threshold)) {
      return { ok: false, error: "threshold must be a finite number" };
    }
    data.threshold = input.threshold;
  }

  if (input.targetSymbol !== undefined) {
    const symCheck = sanitizeAlertSymbol(input.targetSymbol);
    if (!symCheck.ok) return symCheck;
    data.targetSymbol = symCheck.value;
  }

  if (input.enabled !== undefined) {
    if (typeof input.enabled !== "boolean") {
      return { ok: false, error: "enabled must be a boolean" };
    }
    data.enabled = input.enabled;
  }

  if (input.soundEnabled !== undefined) {
    if (typeof input.soundEnabled !== "boolean") {
      return { ok: false, error: "soundEnabled must be a boolean" };
    }
    data.soundEnabled = input.soundEnabled;
  }

  return { ok: true, data };
}

interface EodhdQuote {
  code: string;
  close: number;
  change_p: number;
}

async function fetchQuote(symbol: string): Promise<EodhdQuote | null> {
  const token = process.env.EODHD_API_TOKEN;
  if (!token) return null;

  const [ticker, exchange = "US"] = symbol.split(".");
  if (!ticker) return null;

  const safeTicker = encodeURIComponent(ticker);
  const safeExchange = encodeURIComponent(exchange);
  const safeToken = encodeURIComponent(token);
  const url = `https://eodhd.com/api/real-time/${safeTicker}.${safeExchange}?api_token=${safeToken}&fmt=json`;

  try {
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const data = (await res.json()) as { close: number; change_p: number };
    if (!Number.isFinite(data.close) || !Number.isFinite(data.change_p)) return null;
    return { code: symbol, close: data.close, change_p: data.change_p };
  } catch {
    return null;
  }
}

async function fetchVix(): Promise<number | null> {
  const token = process.env.EODHD_API_TOKEN;
  if (!token) return null;

  const url = `https://eodhd.com/api/real-time/VIX.INDX?api_token=${encodeURIComponent(token)}&fmt=json`;
  try {
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const data = (await res.json()) as { close: number };
    return Number.isFinite(data.close) ? data.close : null;
  } catch {
    return null;
  }
}

interface MarketSnapshot {
  vix?: number;
  quotes: Map<string, EodhdQuote>;
}

function evaluateRule(rule: AlertRule, snap: MarketSnapshot): HUDNotification | null {
  if (!rule.enabled) return null;

  let triggered = false;
  let title = rule.name;
  let message = "";
  let severity: HUDNotification["severity"] = "INFO";

  if (rule.category === "VIX_REGIME") {
    const vix = snap.vix;
    if (vix == null) return null;

    if (rule.condition === "GREATER_THAN" && vix > rule.threshold) {
      triggered = true;
      severity = vix > 35 ? "CRITICAL" : "WARNING";
      message = `VIX at ${vix.toFixed(2)} exceeds threshold ${rule.threshold}. Market fear elevated.`;
    } else if (rule.condition === "LESS_THAN" && vix < rule.threshold) {
      triggered = true;
      severity = "INFO";
      message = `VIX at ${vix.toFixed(2)} is below ${rule.threshold}. Low volatility regime.`;
    }
  }

  if (rule.category === "PRICE" && rule.targetSymbol) {
    const quote = snap.quotes.get(rule.targetSymbol);
    if (!quote) return null;

    const value = rule.condition.includes("CHANGE") ? quote.change_p : quote.close;
    const compare =
      rule.condition === "GREATER_THAN" || rule.condition === "CROSS_ABOVE"
        ? value > rule.threshold
        : value < rule.threshold;

    if (compare) {
      triggered = true;
      const isNegative = rule.condition === "LESS_THAN" || rule.condition === "CROSS_BELOW";
      severity = isNegative ? (Math.abs(quote.change_p) > 3 ? "CRITICAL" : "WARNING") : "INFO";
      title = `${rule.targetSymbol}: ${rule.name}`;
      message = `${rule.targetSymbol} at $${quote.close.toFixed(2)} (${quote.change_p > 0 ? "+" : ""}${quote.change_p.toFixed(2)}%). Threshold: ${rule.condition.replace(/_/g, " ")} ${rule.threshold}.`;
    }
  }

  if (rule.category === "MACRO_SURPRISE" || rule.category === "ACLED_CONFLICT") {
    return null;
  }

  if (!triggered) return null;

  return {
    id: makeNotificationId(),
    title,
    message,
    severity,
    category: rule.category,
    timestamp: new Date().toISOString(),
    read: false,
  };
}

/**
 * Evaluates all enabled AlertRules in alertStore against live market snapshots.
 */
export async function evaluateAllEnabledRules(): Promise<{
  notifications: HUDNotification[];
  evaluated: number;
  triggered: number;
}> {
  const rules = Array.from(alertStore.values()).filter((r) => r.enabled);

  const symbols = new Set<string>();
  let needVix = false;
  for (const r of rules) {
    if (r.category === "VIX_REGIME") needVix = true;
    if (r.category === "PRICE" && r.targetSymbol) symbols.add(r.targetSymbol);
  }

  const symbolArr = Array.from(symbols);
  const [vix, ...quoteResults] = await Promise.all([
    needVix ? fetchVix() : Promise.resolve<number | null>(null),
    ...symbolArr.map((s) => fetchQuote(s)),
  ]);

  const quoteMap = new Map<string, EodhdQuote>();
  quoteResults.forEach((q, i) => {
    if (q) quoteMap.set(symbolArr[i], q);
  });

  const snap: MarketSnapshot = { vix: vix ?? undefined, quotes: quoteMap };
  const notifications: HUDNotification[] = [];

  for (const rule of rules) {
    const notif = evaluateRule(rule, snap);
    if (notif) {
      notifications.push(notif);
      alertStore.set(rule.id, { ...rule, lastTriggered: notif.timestamp });
    }
  }

  return {
    notifications,
    evaluated: rules.length,
    triggered: notifications.length,
  };
}
