/**
 * Contact-form emails via Resend (server-only): a confirmation
 * auto-reply to the sender, plus an owner copy to Aidrain's Gmail
 * with Reply-To set to the sender so he can answer from Gmail.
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
const DEFAULT_OWNER_EMAIL = "aidrainalcantara@gmail.com";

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

async function sendResendEmail(
  label: string,
  payload: {
    to: string;
    replyTo: string;
    subject: string;
    html: string;
    text: string;
  }
): Promise<AutoReplyResult> {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  if (!apiKey) return { sent: false, reason: "not_configured" };

  const from = (process.env.CONTACT_FROM_EMAIL || "").trim() || DEFAULT_FROM;

  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [payload.to],
        reply_to: payload.replyTo,
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
      }),
    });
    if (!res.ok) {
      // Log status only — never the key or sender details.
      console.error(`email: Resend ${label} failed with HTTP ${res.status}`);
      return { sent: false, reason: "send_failed" };
    }
    return { sent: true };
  } catch (error) {
    console.error(
      `email: Resend ${label} request failed`,
      error instanceof Error ? `${error.name}: ${error.message}` : error
    );
    return { sent: false, reason: "send_failed" };
  }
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
  const { html, text } = autoReplyBodies(name);
  return sendResendEmail("auto-reply", {
    to: email,
    replyTo: REPLY_TO,
    subject: "Thanks for your message — Aidrain Alcantara",
    html,
    text,
  });
}

function ownerCopyBodies(
  name: string,
  email: string,
  message: string,
  time: string
): { html: string; text: string } {
  const text = [
    "New message from aidra.in",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Time: ${time} (Taipei)`,
    "",
    message,
    "",
    "Tap Reply in Gmail to answer the sender directly.",
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#171218;font-family:Arial,Helvetica,sans-serif;color:#f5f1ea;">
    <div style="max-width:560px;margin:0 auto;background:#211a26;border:1px solid rgba(255,255,255,0.12);border-radius:20px;padding:32px;">
      <p style="margin:0 0 16px;font-size:13px;letter-spacing:0.18em;text-transform:uppercase;color:#93c5c8;">aidra.in contact form</p>
      <h1 style="margin:0 0 16px;font-size:24px;line-height:1.2;">New message from ${escapeHtml(name)}</h1>
      <p style="margin:0 0 8px;font-size:15px;line-height:1.6;color:rgba(245,241,234,0.85);">
        <strong>Name:</strong> ${escapeHtml(name)}<br>
        <strong>Email:</strong> ${escapeHtml(email)}<br>
        <strong>Time:</strong> ${escapeHtml(time)} (Taipei)
      </p>
      <div style="margin:16px 0;padding:16px;background:rgba(255,255,255,0.05);border-radius:12px;font-size:16px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(message)}</div>
      <p style="margin:0;font-size:14px;color:rgba(245,241,234,0.65);">Tap Reply in Gmail to answer the sender directly.</p>
    </div>
  </body>
</html>`;

  return { html, text };
}

/**
 * Send Aidrain an owner copy of a contact-form message. Reply-To is
 * the sender's email, so tapping Reply in Gmail answers the visitor
 * directly. Best-effort, never throws (same contract as auto-reply).
 */
export async function sendContactOwnerCopy(
  name: string,
  email: string,
  message: string,
  time: string
): Promise<AutoReplyResult> {
  const owner =
    (process.env.CONTACT_OWNER_EMAIL || "").trim() || DEFAULT_OWNER_EMAIL;
  const { html, text } = ownerCopyBodies(name, email, message, time);
  return sendResendEmail("owner copy", {
    to: owner,
    replyTo: email,
    subject: `New message from ${name} — aidra.in`,
    html,
    text,
  });
}
