import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { formatVisitMessage, isBotUserAgent } from "@/app/lib/analytics";
import { sendTelegramMessage, telegramConfigured } from "@/app/lib/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * In-memory dedupe: hashed IP -> last alert time. Serverless instances
 * don't share memory, so this is a best-effort throttle on top of the
 * client-side 30-minute session flag. Raw IPs are never stored or logged.
 */
const recentAlerts = new Map<string, number>();
const DEDUPE_MS = 30 * 60 * 1000;

function clean(value: unknown, max = 80): string {
  return typeof value === "string" ? value.slice(0, max).trim() : "";
}

export async function POST(req: NextRequest) {
  const noContent = new NextResponse(null, { status: 204 });
  try {
    if (!telegramConfigured()) return noContent;
    if (isBotUserAgent(req.headers.get("user-agent"))) return noContent;

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return noContent;

    const pathname = clean((body as Record<string, unknown>).pathname, 120);
    if (!pathname.startsWith("/")) return noContent;

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const ipHash = createHash("sha256").update(ip).digest("hex");
    const now = Date.now();
    const last = recentAlerts.get(ipHash) || 0;
    if (now - last < DEDUPE_MS) return noContent;
    recentAlerts.set(ipHash, now);
    // Keep the map small.
    if (recentAlerts.size > 1000) {
      recentAlerts.forEach((ts, key) => {
        if (now - ts > DEDUPE_MS) recentAlerts.delete(key);
      });
    }

    const country = req.headers.get("x-vercel-ip-country") || "";
    const cityRaw = req.headers.get("x-vercel-ip-city") || "";
    let city = "";
    try {
      city = decodeURIComponent(cityRaw);
    } catch {
      city = cityRaw;
    }

    const message = formatVisitMessage({
      pathname,
      country: clean(country, 40),
      city: clean(city, 60),
      device: clean((body as Record<string, unknown>).device, 40),
      referrerHost: clean(
        (body as Record<string, unknown>).referrerHost,
        80
      ),
      language: clean((body as Record<string, unknown>).language, 20),
    });

    await sendTelegramMessage(message);
    return noContent;
  } catch {
    // Never break the site because of an alert failure.
    return noContent;
  }
}
