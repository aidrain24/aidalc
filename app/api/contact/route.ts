import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { escapeTelegramHtml, isBotUserAgent } from "@/app/lib/analytics";
import { sendContactAutoReply, sendContactOwnerCopy } from "@/app/lib/email";
import {
  sendTelegramMessageDetailed,
  telegramConfigured,
} from "@/app/lib/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Homepage contact form -> Telegram (@aidalc_bot).
 * Replaces the old EmailJS flow, which needed NEXT_PUBLIC_* keys in the
 * browser and silently failed when they were missing. The bot token stays
 * server-side in TELEGRAM_BOT_TOKEN (same setup as visitor alerts).
 *
 * Abuse guards: honeypot field, bot user-agent filter, and a best-effort
 * in-memory rate limit keyed by hashed IP (raw IPs are never stored or
 * logged; serverless instances don't share memory).
 *
 * After Telegram accepts the message, a confirmation auto-reply email
 * is sent to the sender and an owner copy to Aidrain's Gmail (Reply-To
 * = sender) via Resend (app/lib/email.ts) — only at that
 * point, so honeypot/validation/rate-limit failures never trigger an
 * email to an arbitrary address. Email is best-effort: if Resend is
 * not configured or fails, the request still succeeds and the
 * response simply reports emailSent: false.
 */
const RATE_LIMIT_MAX = 3;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const recentSends = new Map<string, number[]>();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
  // Keep the map small.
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

    // Honeypot: real visitors never see or fill this field. Pretend
    // success so bots don't learn they were caught.
    if (clean(body.website)) return reply(true, 200);

    const name = clean(body.name);
    const email = clean(body.email);
    const message = clean(body.message);

    if (name.length < 2 || name.length > 80) {
      return reply(false, 400, "invalid_name");
    }
    if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
      return reply(false, 400, "invalid_email");
    }
    if (message.length < 5 || message.length > 2000) {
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

    const time = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Taipei",
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date());

    const text = [
      "💬 <b>New message from aidra.in</b>",
      `👤 Name: ${escapeTelegramHtml(name)}`,
      `📧 Email: ${escapeTelegramHtml(email)}`,
      "",
      escapeTelegramHtml(message),
      "",
      `🕐 ${escapeTelegramHtml(time)} (Taipei)`,
    ].join("\n");

    const result = await sendTelegramMessageDetailed(text);
    if (!result.ok) {
      // Don't leak Telegram's error description to the browser.
      return reply(false, 502, "send_failed");
    }

    // Best-effort emails: confirmation to the sender + owner copy to
    // Aidrain's Gmail. Never fail the request over them, and don't
    // leak Resend error details. emailSent reports the auto-reply
    // result so the form toast is unchanged.
    const [autoReply] = await Promise.all([
      sendContactAutoReply(name, email),
      sendContactOwnerCopy(name, email, message, time),
    ]);
    return NextResponse.json(
      { ok: true, emailSent: autoReply.sent },
      { status: 200 }
    );
  } catch {
    return reply(false, 500, "error");
  }
}
