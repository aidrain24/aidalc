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

export async function sendTelegramMessage(html: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatIdValue = chatId();
  if (!token || !chatIdValue) return false;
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
        }),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export function telegramConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && chatId());
}
