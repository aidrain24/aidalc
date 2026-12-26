import { createHash, createHmac, timingSafeEqual } from "crypto";

/**
 * Private dashboard auth (server-only).
 *
 * - Password comes only from the DASHBOARD_PASSWORD env var. If it is
 *   not set, the dashboard stays locked (setup instructions, never
 *   open access).
 * - A correct password sets an httpOnly cookie holding an expiry
 *   timestamp signed with HMAC-SHA256 (key: CRON_SECRET if set,
 *   otherwise the dashboard password itself). The password never
 *   reaches the browser; the cookie cannot be forged without the key.
 * - Sessions last 7 days. Changing DASHBOARD_PASSWORD (or
 *   CRON_SECRET) invalidates existing cookies.
 */

export const DASHBOARD_COOKIE = "aidra_dashboard";
export const DASHBOARD_SESSION_MS = 7 * 24 * 60 * 60 * 1000;

export function dashboardPasswordConfigured(): boolean {
  return Boolean(process.env.DASHBOARD_PASSWORD);
}

function signingKey(): string | null {
  return process.env.CRON_SECRET || process.env.DASHBOARD_PASSWORD || null;
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/** Timing-safe password check (compares hashes, so length leaks nothing). */
export function passwordMatches(candidate: unknown): boolean {
  const expected = process.env.DASHBOARD_PASSWORD;
  if (!expected || typeof candidate !== "string" || !candidate) return false;
  return timingSafeEqual(sha256(candidate), sha256(expected));
}

function base64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function sign(payload: string, key: string): string {
  return base64url(createHmac("sha256", key).update(payload).digest());
}

/** Create a signed session cookie value expiring in 7 days. */
export function createDashboardCookie(now = Date.now()): string | null {
  const key = signingKey();
  if (!key || !dashboardPasswordConfigured()) return null;
  const payload = base64url(
    JSON.stringify({ v: 1, exp: now + DASHBOARD_SESSION_MS })
  );
  return `${payload}.${sign(payload, key)}`;
}

/** Verify a session cookie value: signature + expiry. */
export function verifyDashboardCookie(
  value: string | undefined | null,
  now = Date.now()
): boolean {
  const key = signingKey();
  if (!key || !dashboardPasswordConfigured() || !value) return false;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return false;
  const expected = sign(payload, key);
  const givenBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expected);
  if (givenBuf.length !== expectedBuf.length) return false;
  if (!timingSafeEqual(givenBuf, expectedBuf)) return false;
  try {
    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { v?: number; exp?: number };
    return data.v === 1 && typeof data.exp === "number" && data.exp > now;
  } catch {
    return false;
  }
}

/** Cookie attributes shared by login (set) and logout (clear). */
export function dashboardCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
