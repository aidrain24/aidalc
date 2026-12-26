import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { formatVisitMessage, isBotUserAgent } from "@/app/lib/analytics";
import {
  sendTelegramMessage,
  sendTelegramMessageDetailed,
  telegramConfigured,
} from "@/app/lib/telegram";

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

let lastTestAt = 0;

/** Diagnostic: reports configuration status only, never secrets.
 *  ?test=1 sends one test Telegram message (rate-limited to 1/minute). */
export async function GET(req: NextRequest) {
  if (req.nextUrl.searchParams.get("test") === "1") {
    const now = Date.now();
    if (now - lastTestAt < 60_000) {
      return NextResponse.json({ ok: false, status: "test_rate_limited" });
    }
    lastTestAt = now;
    if (!telegramConfigured()) {
      return NextResponse.json({ ok: false, status: "not_configured" });
    }
    const result = await sendTelegramMessageDetailed(
      "✅ <b>Test alert from aidra.in</b>\nYour Telegram visitor notifications are working."
    );
    return NextResponse.json({
      ok: result.ok,
      status: result.ok ? "test_sent" : "telegram_error",
      error: result.error || null,
      telegramConfigured: true,
    });
  }
  return NextResponse.json({
    ok: true,
    telegramConfigured: telegramConfigured(),
    gaConfigured: true,
  });
}

export async function POST(req: NextRequest) {
  const reply = (status: string) =>
    NextResponse.json({ ok: status === "sent", status });
  try {
    if (!telegramConfigured()) return reply("not_configured");
    if (isBotUserAgent(req.headers.get("user-agent"))) return reply("bot_filtered");

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return reply("bad_payload");

    const pathname = clean((body as Record<string, unknown>).pathname, 120);
    if (!pathname.startsWith("/")) return reply("bad_path");

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const ipHash = createHash("sha256").update(ip).digest("hex");
    const now = Date.now();
    const last = recentAlerts.get(ipHash) || 0;
    if (now - last < DEDUPE_MS) return reply("deduped");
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

    const sent = await sendTelegramMessage(message);
    if (!sent) recentAlerts.delete(ipHash);
    return reply(sent ? "sent" : "telegram_error");
  } catch {
    // Never break the site because of an alert failure.
    return reply("error");
  }
}
