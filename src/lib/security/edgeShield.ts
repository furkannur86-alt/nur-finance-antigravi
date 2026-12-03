/**
 * NUR Finance Sovereign Edge Anti-Hacking, Anti-Parasite & Zero-Trust API Shield
 *
 * Security Model: DEFAULT-DENY for ALL `/api/*` data endpoints!
 * - Zero free data scraping / zero API leeching: anonymous visitors CANNOT pull ANY
 *   market, news, macro, quant, vertical, AI, cyber, or system-health data from `/api/*`.
 * - ONLY checkout, subscription verification, and cryptographically-signed Stripe webhooks
 *   are reachable without an authenticated subscriber session or internal sovereign key.
 */

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

const MALICIOUS_PATH_PATTERNS: readonly RegExp[] = [
  /\/\.(env|git|hg|svn|htaccess|htpasswd|aws|ssh|docker|npmrc|DS_Store)/i,
  /\/(wp-admin|wp-login\.php|wp-content|wp-includes|xmlrpc\.php|wlwmanifest\.xml)/i,
  /\/(phpinfo|phpmyadmin|pma|adminer|cgi-bin|server-status|actuator|swagger|graphql-playground)/i,
  /(\.\.%2f|\.\.%5c|\.\.\/|\.\.\\|%2e%2e)/i,
  /(\/etc\/passwd|\/proc\/self|cmd\.exe|powershell\.exe)/i,
];

const MALICIOUS_QUERY_PATTERNS: readonly RegExp[] = [
  /(union\s+select|select\s+.*\s+from|drop\s+table|insert\s+into|waitfor\s+delay|benchmark\s*\(|sleep\s*\()/i,
  /(<script|javascript:|onerror\s*=|onload\s*=|%3cscript)/i,
  /(\.\.\/|\.\.\\|%2e%2e%2f)/i,
];

const BLOCKED_SCANNER_UAS: readonly RegExp[] = [
  /\b(sqlmap|nikto|nmap|dirbuster|gobuster|masscan|zgrab|wpscan|acunetix|nessus|nuclei|hydra|wfuzz|ffuf|havij|netsparker|burpsuite)\b/i,
];

/** Automated data-harvesting, scraper, CLI & AI-training bots blocked from APIs & terminal routes */
const PARASITE_SCRAPER_UAS: readonly RegExp[] = [
  /\b(curl|wget|python-requests|python-urllib|httpx|aiohttp|scrapy|axios|node-fetch|undici|go-http-client|libwww-perl|postmanruntime|insomnia|httpie)\b/i,
  /\b(headlesschrome|puppeteer|playwright|phantomjs|selenium|webdriver)\b/i,
  /\b(gptbot|ccbot|claudebot|bytespider|ahrefsbot|semrushbot|mj12bot|dotbot|petalbot|dataforseobot|amazonbot|applebot-extended|omgili|diffbot|scrapy)\b/i,
];

/**
 * STRICT ALLOWLIST — ONLY non-data billing, auth & license verification routes
 * are allowed without an authenticated subscriber session.
 * EVERY OTHER `/api/*` ROUTE IS DEFAULT-DENIED (401 NO_FREE_DATA_ACCESS).
 */
export const PUBLIC_NON_DATA_API_ALLOWLIST: readonly string[] = [
  "/api/billing/checkout",
  "/api/billing/cancel",
  "/api/webhooks/stripe",
  "/api/verify-invitation",
  "/api/verify-payment",
  "/api/verify-sovereign-key",
];

/** Webhook endpoints verified by cryptographic signature rather than browser Origin/UA */
const WEBHOOK_EXEMPT_PREFIXES: readonly string[] = [
  "/api/webhooks/stripe",
];

export function isWebhookEndpoint(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  return WEBHOOK_EXEMPT_PREFIXES.some((p) => normalized === p || normalized.startsWith(`${p}/`));
}

export function isMaliciousProbe(pathname: string, search: string, userAgent: string): {
  blocked: boolean;
  reason?: string;
} {
  let decodedPath = pathname;
  let decodedSearch = search;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    return { blocked: true, reason: "MALFORMED_URI_ENCODING" };
  }
  try {
    decodedSearch = decodeURIComponent(search);
  } catch {
    return { blocked: true, reason: "MALFORMED_QUERY_ENCODING" };
  }

  for (const pat of MALICIOUS_PATH_PATTERNS) {
    if (pat.test(pathname) || pat.test(decodedPath)) {
      return { blocked: true, reason: "SCANNER_OR_TRAVERSAL_PATH" };
    }
  }
  for (const pat of MALICIOUS_QUERY_PATTERNS) {
    if (pat.test(search) || pat.test(decodedSearch)) {
      return { blocked: true, reason: "INJECTION_PAYLOAD" };
    }
  }
  if (userAgent) {
    for (const pat of BLOCKED_SCANNER_UAS) {
      if (pat.test(userAgent)) {
        return { blocked: true, reason: "BLOCKED_SCANNER_UA" };
      }
    }
  }
  return { blocked: false };
}

/** Detects non-browser scraping tools, headless bots & AI crawlers attempting to leech data */
export function isAutomatedScraperClient(userAgent: string | null | undefined): boolean {
  const ua = (userAgent || "").trim();
  if (ua.length < 8) return true;
  return PARASITE_SCRAPER_UAS.some((pat) => pat.test(ua));
}

/**
 * Default-Deny check: returns true for EVERY `/api/*` route EXCEPT the strict
 * public non-data billing/verification allowlist.
 */
export function isPaidOrRestrictedApi(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  if (!normalized.startsWith("/api/")) return false;
  const isPublicAllowlisted = PUBLIC_NON_DATA_API_ALLOWLIST.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
  return !isPublicAllowlisted;
}

/** Constant-time string comparison safe for Edge runtime */
export function constantTimeEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Verifies whether an incoming request carries either:
 * 1) A Supabase authenticated session cookie (`sb-<ref>-auth-token` / `.0` chunk), OR
 * 2) A valid `x-nur-sovereign-key` header matching server env `NUR_INTERNAL_API_KEY`.
 */
export function hasValidSessionOrKey(
  cookieHeader: string | null | undefined,
  sovereignKeyHeader: string | null | undefined,
  expectedInternalKey: string | null | undefined
): boolean {
  if (expectedInternalKey && sovereignKeyHeader) {
    if (constantTimeEqual(sovereignKeyHeader.trim(), expectedInternalKey.trim())) {
      return true;
    }
  }
  if (!cookieHeader) return false;
  const cookies = cookieHeader.split(";");
  for (const raw of cookies) {
    const idx = raw.indexOf("=");
    if (idx <= 0) continue;
    const name = raw.slice(0, idx).trim();
    const val = raw.slice(idx + 1).trim();
    if (/^sb-[a-z0-9-]+-auth-token(\.\d+)?$/i.test(name) && val.length >= 32) {
      return true;
    }
  }
  return false;
}

export function isCrossOriginCsrfViolation(
  method: string,
  pathname: string,
  originHeader: string | null | undefined,
  hostHeader: string | null | undefined
): boolean {
  const upperMethod = method.toUpperCase();
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(upperMethod)) {
    return false;
  }
  if (!pathname.startsWith("/api/")) {
    return false;
  }
  if (isWebhookEndpoint(pathname)) {
    return false;
  }
  if (!originHeader || !hostHeader) {
    return false;
  }
  try {
    const originHost = new URL(originHeader).host.toLowerCase();
    const targetHost = hostHeader.toLowerCase();
    return originHost !== targetHost;
  } catch {
    return true;
  }
}

const MAX_TRACKED_KEYS = 5000;
const rateBuckets = new Map<string, number[]>();

export function resetRateLimitStore(): void {
  rateBuckets.clear();
}

export function checkSlidingWindowRateLimit(
  ip: string,
  bucket: string,
  nowMs: number = Date.now(),
  maxRequests: number = 60,
  windowMs: number = 60_000
): RateLimitResult {
  const key = `${bucket}:${ip || "unknown"}`;
  if (!rateBuckets.has(key) && rateBuckets.size >= MAX_TRACKED_KEYS) {
    const oldestKey = rateBuckets.keys().next().value;
    if (oldestKey) rateBuckets.delete(oldestKey);
  }
  const cutoff = nowMs - windowMs;
  const existing = rateBuckets.get(key) ?? [];
  const active = existing.filter((ts) => ts > cutoff);

  if (active.length >= maxRequests) {
    const oldestActive = active[0] ?? nowMs;
    const retryAfterSec = Math.max(1, Math.ceil((oldestActive + windowMs - nowMs) / 1000));
    rateBuckets.set(key, active);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  active.push(nowMs);
  rateBuckets.set(key, active);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - active.length),
    retryAfterSec: 0,
  };
}
