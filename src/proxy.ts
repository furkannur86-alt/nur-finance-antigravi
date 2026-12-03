import { NextRequest, NextResponse } from "next/server";
import {
  GEO_COUNTRY_COOKIE,
  GEO_LOCALE_COOKIE,
  resolveGeoLocale,
} from "@/lib/i18n/geoLocale";
import {
  checkSlidingWindowRateLimit,
  isAutomatedScraperClient,
  isCrossOriginCsrfViolation,
  isMaliciousProbe,
  isPaidOrRestrictedApi,
  isWebhookEndpoint,
  verifyPaidSubscriberSession,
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

export async function proxy(request: NextRequest) {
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

  const isProtectedPage = ANTI_SCRAPE_PROTECTED_PAGES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
  const needsAuthCheck =
    enforceProdGates &&
    !isWebhookEndpoint(pathname) &&
    ((pathname.startsWith("/api/") && (isPaidOrRestrictedApi(pathname) || isAutomatedScraperClient(userAgent))) ||
      (isProtectedPage && isAutomatedScraperClient(userAgent)));

  const authResult = needsAuthCheck
    ? await verifyPaidSubscriberSession({
        cookieHeader: request.headers.get("cookie"),
        authHeader: request.headers.get("authorization"),
        sovereignKeyHeader: request.headers.get("x-nur-sovereign-key"),
        expectedInternalKey: process.env.NUR_INTERNAL_API_KEY,
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
        supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      })
    : { authorized: false };

  // 2. Anti-Parasite Bot / Scraper Shield on protected pages & all non-webhook APIs
  if (
    enforceProdGates &&
    !authResult.authorized &&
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

  // 3. API-level anti-abuse, CSRF & Kale Modu Cryptographic Default-Deny Gate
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

    // 3c. Per-IP sliding-window rate limiter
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

    // 3d. KALE MODU DEFAULT-DENY: Cryptographically verified PAID subscriber required for EVERY data API
    if (enforceProdGates && isPaidOrRestrictedApi(pathname) && !authResult.authorized) {
      return NextResponse.json(
        {
          error: "No free API data access. Verified paid NUR Finance Terminal subscription required.",
          code: authResult.reason || "NO_FREE_DATA_ACCESS",
          upgradeUrl: "/pricing",
        },
        {
          status: 401,
          headers: {
            "Cache-Control": "no-store",
            "X-NUR-Shield": "fortress-locked",
          },
        }
      );
    }
  }

  const response = NextResponse.next();
  response.headers.set("X-NUR-Shield", "fortress-active");

  // 4. Zero-Cost Geo-IP Auto-Language Detection on page requests (Vercel x-vercel-ip-country / CF cf-ipcountry)
  if (!pathname.startsWith("/api/")) {
    const countryHeader =
      request.headers.get("x-vercel-ip-country") ||
      request.headers.get("cf-ipcountry") ||
      null;
    const geo = resolveGeoLocale({
      countryHeader,
      acceptLanguageHeader: request.headers.get("accept-language"),
    });
    response.headers.set("X-NUR-Geo-Locale", geo.locale);
    if (geo.country) {
      response.headers.set("X-NUR-Geo-Country", geo.country);
      response.cookies.set(GEO_COUNTRY_COOKIE, geo.country, {
        path: "/",
        sameSite: "lax",
        maxAge: 86_400,
      });
    }
    response.cookies.set(GEO_LOCALE_COOKIE, geo.locale, {
      path: "/",
      sameSite: "lax",
      maxAge: 86_400,
    });
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)",
  ],
};
