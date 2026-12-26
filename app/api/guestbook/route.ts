import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { GUESTBOOK_EMOJIS } from "@/app/data/guestbook";
import { escapeTelegramHtml, isBotUserAgent } from "@/app/lib/analytics";
import {
  sendTelegramMessageDetailed,
  telegramConfigured,
} from "@/app/lib/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Guestbook submission -> Telegram (@aidalc_bot) for approval.
 * Nothing is stored server-side and nothing is published automatically:
 * Aidrain reviews the Telegram message, then approved entries are added
 * to app/data/guestbook.ts and deployed. Same abuse guards as the
 * contact form: honeypot, bot user-agent filter, best-effort in-memory
 * rate limit keyed by hashed IP (raw IPs never stored or logged).
 */
const RATE_LIMIT_MAX = 2;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const recentSends = new Map<string, number[]>();

function reply(ok: boolean, status: number, error?: string) {
  return NextResponse.json(error ? { ok, error } : { ok }, { status });
}

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function rateLimited(ipHash: string, now: number): boolean {
  const sends = (recentSends.get(ipHash) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (sends.length >= RATE_LIMIT_MAX) {
    recentSends.set(ipHash, sends);
    return true;
  }
  sends.push(now);
  recentSends.set(ipHash, sends);
  if (recentSends.size > 1000) {
    recentSends.forEach((list, key) => {
      if (list.every((ts) => now - ts >= RATE_LIMIT_WINDOW_MS)) {
        recentSends.delete(key);
      }
    });
  }
  return false;
}

export async function POST(req: NextRequest) {
  try {
    if (isBotUserAgent(req.headers.get("user-agent"))) {
      return reply(false, 403, "blocked");
    }

    const body = (await req.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    if (!body || typeof body !== "object") {
      return reply(false, 400, "invalid_request");
    }

    // Honeypot: pretend success so bots don't learn they were caught.
    if (clean(body.website)) return reply(true, 200);

    const name = clean(body.name);
    const message = clean(body.message);
    const emojiRaw = clean(body.emoji);
    const emoji = (GUESTBOOK_EMOJIS as readonly string[]).includes(emojiRaw)
      ? emojiRaw
      : "";

    if (name.length < 2 || name.length > 40) {
      return reply(false, 400, "invalid_name");
    }
    if (message.length < 3 || message.length > 500) {
      return reply(false, 400, "invalid_message");
    }

    if (!telegramConfigured()) {
      return reply(false, 503, "not_configured");
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const ipHash = createHash("sha256").update(ip).digest("hex");
    if (rateLimited(ipHash, Date.now())) {
      return reply(false, 429, "rate_limited");
    }

    const country = req.headers.get("x-vercel-ip-country") || "";
    const time = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Taipei",
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date());

    const text = [
      "📖 <b>New guestbook message (pending approval)</b>",
      `👤 Name: ${escapeTelegramHtml(name)}${emoji ? ` ${emoji}` : ""}`,
      ...(country ? [`📍 Approx. country: ${escapeTelegramHtml(country)}`] : []),
      "",
      escapeTelegramHtml(message),
      "",
      `🕐 ${escapeTelegramHtml(time)} (Taipei)`,
      "✅ To publish it, reply to Muse: approve this guestbook message.",
    ].join("\n");

    const result = await sendTelegramMessageDetailed(text);
    if (!result.ok) {
      return reply(false, 502, "send_failed");
    }
    return reply(true, 200);
  } catch {
    return reply(false, 500, "error");
  }
}
