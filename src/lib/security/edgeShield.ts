/**
 * NUR Finance Sovereign Edge Anti-Hacking, Anti-Parasite & Kale Modu (Fortress) Shield
 *
 * Security Model: DEFAULT-DENY + CRYPTOGRAPHIC SUPABASE JWT VERIFICATION!
 * - Zero free data scraping / zero API leeching: anonymous visitors CANNOT pull ANY
 *   market, news, macro, quant, vertical, AI, cyber, or system-health data from `/api/*`.
 * - Forged `sb-*-auth-token` cookies are REJECTED: the JWT access_token is extracted and
 *   cryptographically verified live against Supabase Auth (`/auth/v1/user`), AND checked
 *   for an active paid tier (`pro` / `quant_pro` / `institutional` / `enterprise_team` / `sovereign`).
 */

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

export interface VerifiedSubscriberResult {
  authorized: boolean;
  tier?: string;
  reason?: string;
}

const PAID_TIERS = new Set([
  "pro",
  "quant_pro",
  "institutional",
  "enterprise_team",
  "sovereign",
  "admin",
]);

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
  /\b(gptbot|ccbot|claudebot|bytespider|ahrefsbot|semrushbot|mj12bot|dotbot|petalbot|dataforseobot|amazonbot|applebot-extended|omgili|diffbot)\b/i,
];

/**
 * STRICT ALLOWLIST — ONLY non-data billing, auth & license verification routes
 * are allowed without an authenticated paid subscriber session.
 * EVERY OTHER `/api/*` ROUTE IS DEFAULT-DENIED (401 NO_FREE_DATA_ACCESS).
 */
export const PUBLIC_NON_DATA_API_ALLOWLIST: readonly string[] = [
  "/api/billing/checkout",
  "/api/billing/cancel",
  "/api/billing/providers",
  "/api/webhooks/stripe",
  "/api/webhooks/paddle",
  "/api/webhooks/lemonsqueezy",
  "/api/webhooks/iyzico",
  "/api/webhooks/paypal",
  "/api/webhooks/komoju",
  "/api/verify-invitation",
  "/api/verify-payment",
  "/api/verify-sovereign-key",
];

const WEBHOOK_EXEMPT_PREFIXES: readonly string[] = [
  "/api/webhooks/stripe",
  "/api/webhooks/paddle",
  "/api/webhooks/lemonsqueezy",
  "/api/webhooks/iyzico",
  "/api/webhooks/paypal",
  "/api/webhooks/komoju",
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

export function isAutomatedScraperClient(userAgent: string | null | undefined): boolean {
  const ua = (userAgent || "").trim();
  if (ua.length < 8) return true;
  return PARASITE_SCRAPER_UAS.some((pat) => pat.test(ua));
}

export function isPaidOrRestrictedApi(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  if (!normalized.startsWith("/api/")) return false;
  const isPublicAllowlisted = PUBLIC_NON_DATA_API_ALLOWLIST.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
  return !isPublicAllowlisted;
}

export function constantTimeEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function decodeBase64Url(input: string): string {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return atob(normalized + pad);
}

/**
 * Extracts a structurally valid 3-segment JWT (`header.payload.signature`) from
 * either an `Authorization: Bearer <jwt>` header or `@supabase/ssr` cookies
 * (raw, chunked `.0`/`.1`, URL-encoded JSON, or `base64-` prefixed).
 */
export function extractSupabaseJwt(
  cookieHeader: string | null | undefined,
  authHeader?: string | null | undefined
): string | null {
  const jwtPattern = /^[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}$/;

  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (jwtPattern.test(bearer)) return bearer;
  }

  if (!cookieHeader) return null;

  // Assemble potential chunked Supabase SSR auth cookies (`sb-<ref>-auth-token.0`, `.1`, ...)
  const chunkMap = new Map<string, Array<{ idx: number; val: string }>>();
  const singleValues: string[] = [];

  for (const raw of cookieHeader.split(";")) {
    const eq = raw.indexOf("=");
    if (eq <= 0) continue;
    const name = raw.slice(0, eq).trim();
    const val = raw.slice(eq + 1).trim();
    const m = /^sb-[a-z0-9-]+-auth-token(?:\.(\d+))?$/i.exec(name);
    if (!m) continue;
    if (m[1] !== undefined) {
      const base = name.slice(0, name.lastIndexOf("."));
      const list = chunkMap.get(base) ?? [];
      list.push({ idx: Number(m[1]), val });
      chunkMap.set(base, list);
    } else {
      singleValues.push(val);
    }
  }

  for (const list of chunkMap.values()) {
    list.sort((a, b) => a.idx - b.idx);
    singleValues.push(list.map((c) => c.val).join(""));
  }

  for (const rawVal of singleValues) {
    let candidate = rawVal;
    try {
      candidate = decodeURIComponent(rawVal);
    } catch {
      // keep raw
    }
    if (jwtPattern.test(candidate)) return candidate;
    if (candidate.startsWith("base64-")) {
      try {
        candidate = decodeBase64Url(candidate.slice(7));
      } catch {
        continue;
      }
    }
    if (jwtPattern.test(candidate)) return candidate;
    try {
      const parsed = JSON.parse(candidate) as unknown;
      if (Array.isArray(parsed) && typeof parsed[0] === "string" && jwtPattern.test(parsed[0])) {
        return parsed[0];
      }
      if (
        parsed &&
        typeof parsed === "object" &&
        "access_token" in parsed &&
        typeof (parsed as { access_token?: unknown }).access_token === "string"
      ) {
        const tok = (parsed as { access_token: string }).access_token;
        if (jwtPattern.test(tok)) return tok;
      }
    } catch {
      // ignore non-JSON garbage / forged cookies
    }
  }
  return null;
}

/** Legacy synchronous structural check kept for non-async callers */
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
  return extractSupabaseJwt(cookieHeader) !== null;
}

interface CachedJwtCheck {
  result: VerifiedSubscriberResult;
  expiresAtMs: number;
}

const verifiedJwtCache = new Map<string, CachedJwtCheck>();

export function resetVerifiedJwtCache(): void {
  verifiedJwtCache.clear();
}

/**
 * KALE MODU — Cryptographic Supabase Auth JWT + Paid Tier Verification.
 * Rejects forged, expired, revoked, OR free-Observer-tier sessions with 401!
 */
export async function verifyPaidSubscriberSession(params: {
  cookieHeader: string | null | undefined;
  authHeader?: string | null | undefined;
  sovereignKeyHeader: string | null | undefined;
  expectedInternalKey: string | null | undefined;
  supabaseUrl: string | null | undefined;
  supabaseAnonKey: string | null | undefined;
  fetchImpl?: typeof fetch;
}): Promise<VerifiedSubscriberResult> {
  // 1. Constant-time internal sovereign key bypass (server-to-server / owner automation)
  if (params.expectedInternalKey && params.sovereignKeyHeader) {
    if (constantTimeEqual(params.sovereignKeyHeader.trim(), params.expectedInternalKey.trim())) {
      return { authorized: true, tier: "sovereign" };
    }
  }

  // 2. Extract real 3-segment JWT (forged garbage cookies fail immediately here)
  const jwt = extractSupabaseJwt(params.cookieHeader, params.authHeader);
  if (!jwt) {
    return { authorized: false, reason: "MISSING_OR_MALFORMED_JWT" };
  }

  if (!params.supabaseUrl || !params.supabaseAnonKey) {
    return { authorized: false, reason: "AUTH_BACKEND_UNCONFIGURED" };
  }

  // 3. Short 15-second cache to keep latency near 0ms for valid subscribers
  const now = Date.now();
  const cached = verifiedJwtCache.get(jwt);
  if (cached && cached.expiresAtMs > now) {
    return cached.result;
  }

  try {
    const doFetch = params.fetchImpl ?? fetch;
    const base = params.supabaseUrl.replace(/\/+$/, "");
    const res = await doFetch(`${base}/auth/v1/user`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${jwt}`,
        apikey: params.supabaseAnonKey,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      const fail: VerifiedSubscriberResult = { authorized: false, reason: "INVALID_OR_EXPIRED_JWT" };
      return fail;
    }

    const user = (await res.json()) as {
      id?: string;
      app_metadata?: { tier?: string; role?: string };
      user_metadata?: { tier?: string };
    };
    if (!user?.id) {
      return { authorized: false, reason: "INVALID_USER_PAYLOAD" };
    }

    // Only accept paid tier from trusted server-managed app_metadata (NEVER client-editable user_metadata alone!)
    const trustedTier = (user.app_metadata?.tier || "").toLowerCase().trim();
    const isAdmin = (user.app_metadata?.role || "").toLowerCase().trim() === "admin";
    const isPaid = isAdmin || PAID_TIERS.has(trustedTier);

    const result: VerifiedSubscriberResult = isPaid
      ? { authorized: true, tier: isAdmin ? "sovereign" : trustedTier }
      : { authorized: false, tier: trustedTier || "observer", reason: "FREE_OBSERVER_NO_API_ACCESS" };

    if (verifiedJwtCache.size >= 1000) {
      const oldest = verifiedJwtCache.keys().next().value;
      if (oldest) verifiedJwtCache.delete(oldest);
    }
    verifiedJwtCache.set(jwt, { result, expiresAtMs: now + 15_000 });
    return result;
  } catch {
    return { authorized: false, reason: "AUTH_VERIFICATION_ERROR" };
  }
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
