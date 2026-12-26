/**
 * Send a message via the Telegram Bot API.
 * Credentials come only from server env vars; never exposed to the client.
 * Returns false (no-op) when not configured.
 */
// Aidrain's Telegram chat ID for @aidalc_bot alerts (not a secret; the
// bot token is the secret and lives only in Vercel env vars).
const DEFAULT_CHAT_ID = "8668730901";

function chatId(): string {
  return process.env.TELEGRAM_CHAT_ID || DEFAULT_CHAT_ID;
}

export type TelegramInlineButton = { text: string; url: string };

export async function sendTelegramMessageDetailed(
  html: string,
  options?: { inlineButtons?: TelegramInlineButton[] }
): Promise<{ ok: boolean; error?: string }> {
  const token = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const chatIdValue = chatId();
  if (!token || !chatIdValue) return { ok: false, error: "not_configured" };
  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatIdValue,
          text: html,
          parse_mode: "HTML",
          disable_web_page_preview: true,
          ...(options?.inlineButtons?.length
            ? {
                reply_markup: {
                  inline_keyboard: [
                    options.inlineButtons.map((button) => ({
                      text: button.text,
                      url: button.url,
                    })),
                  ],
                },
              }
            : {}),
        }),
      }
    );
    if (res.ok) return { ok: true };
    const data = (await res.json().catch(() => null)) as {
      description?: string;
    } | null;
    // Telegram error descriptions are safe to surface (no secrets).
    return {
      ok: false,
      error: (data?.description || `http_${res.status}`).slice(0, 160),
    };
  } catch {
    return { ok: false, error: "network_error" };
  }
}

export async function sendTelegramMessage(html: string): Promise<boolean> {
  return (await sendTelegramMessageDetailed(html)).ok;
}

export function telegramConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && chatId());
}
