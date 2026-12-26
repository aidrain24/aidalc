import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  createDashboardCookie,
  DASHBOARD_COOKIE,
  DASHBOARD_SESSION_MS,
  dashboardCookieOptions,
  dashboardPasswordConfigured,
  passwordMatches,
} from "@/app/lib/dashboardAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Best-effort login throttle: max 10 failed attempts per hashed IP
 * per 15 minutes (in-memory, per serverless instance). Raw IPs are
 * never stored.
 */
const failures = new Map<string, { count: number; windowStart: number }>();
const MAX_FAILURES = 10;
const WINDOW_MS = 15 * 60 * 1000;

function ipHash(req: NextRequest): string {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  return createHash("sha256").update(ip).digest("hex");
}

export async function POST(req: NextRequest) {
  if (!dashboardPasswordConfigured()) {
    return NextResponse.json(
      { ok: false, error: "not_configured" },
      { status: 503 }
    );
  }

  const key = ipHash(req);
  const now = Date.now();
  const entry = failures.get(key);
  if (entry && now - entry.windowStart < WINDOW_MS && entry.count >= MAX_FAILURES) {
    return NextResponse.json(
      { ok: false, error: "too_many_attempts" },
      { status: 429 }
    );
  }

  const body = (await req.json().catch(() => null)) as {
    password?: unknown;
  } | null;

  if (!passwordMatches(body?.password)) {
    if (!entry || now - entry.windowStart >= WINDOW_MS) {
      failures.set(key, { count: 1, windowStart: now });
    } else {
      entry.count += 1;
    }
    // Small delay so guessing is slow even across instances.
    await new Promise((resolve) => setTimeout(resolve, 400));
    return NextResponse.json(
      { ok: false, error: "wrong_password" },
      { status: 401 }
    );
  }

  failures.delete(key);
  const cookieValue = createDashboardCookie(now);
  if (!cookieValue) {
    return NextResponse.json(
      { ok: false, error: "not_configured" },
      { status: 503 }
    );
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(
    DASHBOARD_COOKIE,
    cookieValue,
    dashboardCookieOptions(Math.floor(DASHBOARD_SESSION_MS / 1000))
  );
  return res;
}
