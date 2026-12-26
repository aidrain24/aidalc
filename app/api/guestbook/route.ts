import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { GUESTBOOK_EMOJIS } from "@/app/data/guestbook";
import { escapeTelegramHtml, isBotUserAgent } from "@/app/lib/analytics";
import {
  getHostGuestbookMessage,
  guestbookDbConfigured,
  insertPendingGuestbook,
  listApprovedGuestbook,
} from "@/app/lib/guestbookDb";
import {
  sendTelegramMessageDetailed,
  telegramConfigured,
} from "@/app/lib/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Guestbook submission -> saved as "pending" in Neon Postgres (when
 * DATABASE_URL is connected) + Telegram (@aidalc_bot) alert with a
 * dashboard link. Nothing is published automatically: Aidrain approves
 * or rejects in the private /dashboard. Without a database it falls
 * back to the v1 Telegram-only flow. Same abuse guards as the contact
 * form: honeypot, bot user-agent filter, best-effort in-memory rate
 * limit keyed by hashed IP (raw IPs never stored or logged).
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

/**
 * Diagnostic: counts/booleans only — no message contents, names, or
 * secrets. Lets us tell apart "env missing on this deployment" vs
 * "DB read failing" vs "data present but wall rendering wrong".
 */
export async function GET() {
  const dbConfigured = guestbookDbConfigured();
  let approvedCount: number | null = null;
  let hostSaved = false;
  let hostUpdatedAt: string | null = null;
  const errors: Record<string, string> = {};
  if (dbConfigured) {
    try {
      approvedCount = (await listApprovedGuestbook()).length;
    } catch (error) {
      errors.approved =
        error instanceof Error ? `${error.name}: ${error.message}` : "unknown";
    }
    try {
      const host = await getHostGuestbookMessage();
      hostSaved = Boolean(host);
      hostUpdatedAt = host?.updatedAt ?? null;
    } catch (error) {
      errors.host =
        error instanceof Error ? `${error.name}: ${error.message}` : "unknown";
    }
  }
  return NextResponse.json(
    {
      ok: dbConfigured && Object.keys(errors).length === 0,
      dbConfigured,
      approvedCount,
      hostSaved,
      hostUpdatedAt,
      ...(Object.keys(errors).length ? { errors } : {}),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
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

    const dbConfigured = guestbookDbConfigured();
    if (!dbConfigured && !telegramConfigured()) {
      return reply(false, 503, "not_configured");
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const ipHash = createHash("sha256").update(ip).digest("hex");
    if (rateLimited(ipHash, Date.now())) {
      return reply(false, 429, "rate_limited");
    }

    const country = req.headers.get("x-vercel-ip-country") || "";

    // Save first so the message is never lost, even if Telegram is down.
    let stored = false;
    if (dbConfigured) {
      try {
        await insertPendingGuestbook({ name, message, emoji, country });
        stored = true;
      } catch {
        stored = false; // fall through to Telegram-only delivery
      }
    }
    const time = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Taipei",
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date());

    const text = [
      "📖 <b>New guestbook message waiting for approval</b>",
      `👤 Name: ${escapeTelegramHtml(name)}${emoji ? ` ${emoji}` : ""}`,
      ...(country ? [`📍 Approx. country: ${escapeTelegramHtml(country)}`] : []),
      "",
      escapeTelegramHtml(message),
      "",
      `🕐 ${escapeTelegramHtml(time)} (Taipei)`,
      stored
        ? "👉 Approve or reject it in your dashboard: https://www.aidra.in/dashboard"
        : "⚠️ Database not connected yet, so this message is only in Telegram. To publish it, reply to Muse: approve this guestbook message.",
    ].join("\n");

    const result = telegramConfigured()
      ? await sendTelegramMessageDetailed(
          text,
          stored
            ? {
                inlineButtons: [
                  {
                    text: "Open dashboard to approve",
                    url: "https://www.aidra.in/dashboard",
                  },
                ],
              }
            : undefined
        )
      : { ok: false };
    if (!result.ok && !stored) {
      return reply(false, 502, "send_failed");
    }
    return NextResponse.json({ ok: true, stored }, { status: 200 });
  } catch {
    return reply(false, 500, "error");
  }
}
