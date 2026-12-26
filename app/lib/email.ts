/**
 * Contact-form auto-reply email via Resend (server-only).
 *
 * No SDK dependency: one fetch to the Resend API. The API key lives
 * only in the RESEND_API_KEY env var (Vercel, Secret) — never in code
 * or the browser. Without the key this is a graceful no-op and the
 * contact form still succeeds via Telegram.
 *
 * Sending from hello@aidra.in requires the aidra.in domain to be
 * verified in Resend (DNS records added in Vercel DNS). Until then
 * Resend only delivers to the Resend account owner's own address.
 */

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const DEFAULT_FROM = "Aidrain Alcantara <hello@aidra.in>";
const REPLY_TO = "aidrainalcantara@gmail.com";

export type AutoReplyResult =
  | { sent: true }
  | { sent: false; reason: "not_configured" | "send_failed" };

export function emailConfigured(): boolean {
  return Boolean((process.env.RESEND_API_KEY || "").trim());
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function autoReplyBodies(name: string): { html: string; text: string } {
  const safeName = escapeHtml(name);
  const text = [
    `Hi ${name},`,
    "",
    "Thanks for your message — I received it through my website (aidra.in) and I'll get back to you soon. Please wait for my reply; you can also just reply to this email.",
    "",
    "Meanwhile, you can reach me faster through my contact links:",
    "https://www.aidra.in/contactme",
    "",
    "Or sign my guestbook:",
    "https://www.aidra.in/guestbook",
    "",
    "— Aidrain Alcantara 坎塔拉",
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#171218;font-family:Arial,Helvetica,sans-serif;color:#f5f1ea;">
    <div style="max-width:560px;margin:0 auto;background:#211a26;border:1px solid rgba(255,255,255,0.12);border-radius:20px;padding:32px;">
      <p style="margin:0 0 16px;font-size:13px;letter-spacing:0.18em;text-transform:uppercase;color:#93c5c8;">aidra.in</p>
      <h1 style="margin:0 0 16px;font-size:26px;line-height:1.2;">Thanks for your message, ${safeName}!</h1>
      <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:rgba(245,241,234,0.85);">
        I received your message through my website and I&rsquo;ll get back to you soon.
        Please wait for my reply &mdash; you can also just reply to this email.
      </p>
      <p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:rgba(245,241,234,0.85);">
        Meanwhile, you can reach me faster through my
        <a href="https://www.aidra.in/contactme" style="color:#93c5c8;">contact links</a>,
        or sign my
        <a href="https://www.aidra.in/guestbook" style="color:#93c5c8;">guestbook</a>.
      </p>
      <p style="margin:0;font-size:16px;color:rgba(245,241,234,0.85);">&mdash; Aidrain Alcantara 坎塔拉</p>
    </div>
  </body>
</html>`;

  return { html, text };
}

/**
 * Send the confirmation auto-reply to a contact-form sender.
 * Never throws: callers treat email as best-effort so a Resend
 * problem can't fail a message that already reached Telegram.
 */
export async function sendContactAutoReply(
  name: string,
  email: string
): Promise<AutoReplyResult> {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  if (!apiKey) return { sent: false, reason: "not_configured" };

  const from = (process.env.CONTACT_FROM_EMAIL || "").trim() || DEFAULT_FROM;
  const { html, text } = autoReplyBodies(name);

  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [email],
        reply_to: REPLY_TO,
        subject: "Thanks for your message — Aidrain Alcantara",
        html,
        text,
      }),
    });
    if (!res.ok) {
      // Log status only — never the key or sender details.
      console.error(`email: Resend auto-reply failed with HTTP ${res.status}`);
      return { sent: false, reason: "send_failed" };
    }
    return { sent: true };
  } catch (error) {
    console.error(
      "email: Resend auto-reply request failed",
      error instanceof Error ? `${error.name}: ${error.message}` : error
    );
    return { sent: false, reason: "send_failed" };
  }
}
