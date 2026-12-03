import { NextRequest, NextResponse } from "next/server";
import {
  checkSlidingWindowRateLimit,
  hasValidSessionOrKey,
  isAutomatedScraperClient,
  isCrossOriginCsrfViolation,
  isMaliciousProbe,
  isPaidOrRestrictedApi,
  isWebhookEndpoint,
} from "@/lib/security/edgeShield";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip") || "unknown";
}

const ANTI_SCRAPE_PROTECTED_PAGES = ["/terminal", "/earth", "/reports", "/admin", "/status"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const userAgent = request.headers.get("user-agent") || "";
  const ip = getClientIp(request);

  // 1. Instant block for vulnerability scanners, dotfile probes, SQLi/XSS & path traversal
  const probe = isMaliciousProbe(pathname, search, userAgent);
  if (probe.blocked) {
    return new NextResponse(JSON.stringify({ error: "Forbidden" }), {
      status: 403,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "X-NUR-Shield": "blocked",
      },
    });
  }

  const enforceProdGates =
    process.env.NODE_ENV === "production" || process.env.NUR_ENFORCE_API_GATE === "true";

  const authorized = hasValidSessionOrKey(
    request.headers.get("cookie"),
    request.headers.get("x-nur-sovereign-key"),
    process.env.NUR_INTERNAL_API_KEY
  );

  // 2. Anti-Parasite Bot / Scraper Shield on protected pages & all non-webhook APIs
  const isProtectedPage = ANTI_SCRAPE_PROTECTED_PAGES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
  if (
    enforceProdGates &&
    !authorized &&
    !isWebhookEndpoint(pathname) &&
    (pathname.startsWith("/api/") || isProtectedPage) &&
    isAutomatedScraperClient(userAgent)
  ) {
    return NextResponse.json(
      {
        error: "Automated data extraction and scraping are strictly prohibited.",
        code: "ANTI_PARASITE_BLOCKED",
      },
      {
        status: 403,
        headers: {
          "Cache-Control": "no-store",
          "X-NUR-Shield": "anti-parasite",
        },
      }
    );
  }

  // 3. API-level anti-abuse, CSRF & Default-Deny Zero Free Data Gate
  if (pathname.startsWith("/api/")) {
    // 3a. Strict same-origin CSRF protection for mutating API routes
    if (
      isCrossOriginCsrfViolation(
        request.method,
        pathname,
        request.headers.get("origin"),
        request.headers.get("host")
      )
    ) {
      return NextResponse.json(
        { error: "Cross-origin state mutation rejected", code: "CSRF_ORIGIN_MISMATCH" },
        { status: 403, headers: { "Cache-Control": "no-store", "X-NUR-Shield": "csrf-blocked" } }
      );
    }

    // 3b. Block cross-site browser data-leeching via Sec-Fetch-Site
    const fetchSite = (request.headers.get("sec-fetch-site") || "").toLowerCase();
    if (enforceProdGates && !isWebhookEndpoint(pathname) && fetchSite === "cross-site") {
      return NextResponse.json(
        { error: "Cross-site API access denied.", code: "CROSS_SITE_BLOCKED" },
        { status: 403, headers: { "Cache-Control": "no-store", "X-NUR-Shield": "cross-site-blocked" } }
      );
    }

    // 3c. Per-IP sliding-window rate limiter (tight anti-parasite cap)
    const isSensitiveWrite =
      request.method !== "GET" ||
      pathname.startsWith("/api/billing/") ||
      pathname.startsWith("/api/verify-");
    const rl = checkSlidingWindowRateLimit(
      ip,
      isSensitiveWrite ? "api-write" : "api-read",
      Date.now(),
      isSensitiveWrite ? 20 : 60,
      60_000
    );
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please retry later.", code: "RATE_LIMITED" },
        {
          status: 429,
          headers: {
            "Retry-After": String(rl.retryAfterSec),
            "Cache-Control": "no-store",
            "X-NUR-Shield": "rate-limited",
          },
        }
      );
    }

    // 3d. DEFAULT-DENY: Zero free data pulling! EVERY data API requires paid/authenticated session.
    if (enforceProdGates && isPaidOrRestrictedApi(pathname) && !authorized) {
      return NextResponse.json(
        {
          error: "No free API data access. Paid NUR Finance Terminal subscription required.",
          code: "NO_FREE_DATA_ACCESS",
          upgradeUrl: "/pricing",
        },
        {
          status: 401,
          headers: {
            "Cache-Control": "no-store",
            "X-NUR-Shield": "default-deny-locked",
          },
        }
      );
    }
  }

  const response = NextResponse.next();
  response.headers.set("X-NUR-Shield", "active");
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)",
  ],
};
