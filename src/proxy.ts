import { NextRequest, NextResponse } from "next/server";
import {
  checkSlidingWindowRateLimit,
  hasValidSessionOrKey,
  isCrossOriginCsrfViolation,
  isMaliciousProbe,
  isPaidOrRestrictedApi,
} from "@/lib/security/edgeShield";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip") || "unknown";
}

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

  // 2. API-level anti-abuse, CSRF & Paid Entitlement Enforcement
  if (pathname.startsWith("/api/")) {
    // 2a. Strict same-origin CSRF protection for mutating API routes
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

    // 2b. Per-IP sliding-window rate limiter (stricter for auth/billing/write endpoints)
    const isSensitiveWrite =
      request.method !== "GET" ||
      pathname.startsWith("/api/billing/") ||
      pathname.startsWith("/api/verify-");
    const rl = checkSlidingWindowRateLimit(
      ip,
      isSensitiveWrite ? "api-write" : "api-read",
      Date.now(),
      isSensitiveWrite ? 25 : 90,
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

    // 2c. Server-side Paid/Proprietary API Lock (never leak paid terminal data anonymously!)
    // Enforced in production (or whenever NUR_ENFORCE_API_GATE=true); local dev remains ergonomic unless enabled.
    const enforceApiGate =
      process.env.NODE_ENV === "production" || process.env.NUR_ENFORCE_API_GATE === "true";

    if (enforceApiGate && isPaidOrRestrictedApi(pathname)) {
      const authorized = hasValidSessionOrKey(
        request.headers.get("cookie"),
        request.headers.get("x-nur-sovereign-key"),
        process.env.NUR_INTERNAL_API_KEY
      );
      if (!authorized) {
        return NextResponse.json(
          {
            error: "Paid NUR Finance Terminal subscription required for this endpoint.",
            code: "PAYWALL_LOCKED",
            upgradeUrl: "/pricing",
          },
          {
            status: 401,
            headers: {
              "Cache-Control": "no-store",
              "X-NUR-Shield": "paywall-locked",
            },
          }
        );
      }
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
