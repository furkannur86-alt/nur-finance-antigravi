/**
 * NUR Finance Sovereign Edge Anti-Hacking & Paid-API Shield
 * Pure, zero-dependency security evaluation logic shared by Next.js 16 src/proxy.ts
 * and Vitest security verification suites.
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

/**
 * Paid / Proprietary / Internal API prefixes that MUST NEVER return data to
 * anonymous public website visitors.
 */
export const PAID_OR_RESTRICTED_API_PREFIXES: readonly string[] = [
  "/api/verticals",
  "/api/fcds",
  "/api/quant",
  "/api/ai",
  "/api/media/distribute",
  "/api/media/pipeline",
  "/api/backtest",
  "/api/trading",
  "/api/execute",
  "/api/ingest-all",
  "/api/graphify",
  "/api/alerts",
  "/api/cyber-threats",
  "/api/conflicts",
  "/api/nuclear-seismic",
  "/api/youtube",
  "/api/credits",
  "/api/screener",
  "/api/fundamentals",
  "/api/indicators",
  "/api/historical-data",
  "/api/research",
  "/api/social",
];

/** Webhook endpoints verified by cryptographic signature rather than browser Origin */
const CSRF_EXEMPT_PREFIXES: readonly string[] = [
  "/api/webhooks/stripe",
];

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

export function isPaidOrRestrictedApi(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  return PAID_OR_RESTRICTED_API_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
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
  if (CSRF_EXEMPT_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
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
    // Evict oldest entry to prevent memory exhaustion under DDoS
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
