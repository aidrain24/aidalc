"use client";

import { CONTACT_LINKS } from "@/app/data/site";

/**
 * "Save my contact" (vCard) + calling card downloads for /contactme.
 * The vCard is generated in the browser from the same CONTACT_LINKS data
 * the buttons use, so it can never drift from the page. The calling card
 * front/back are static SVGs in public/ (3.5 x 2 in at 300 dpi, printable,
 * no binary asset needed); the back carries the QR code to this page.
 */

function escapeVCard(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

/** Fold long lines at 75 octets per RFC 6350, without splitting UTF-8. */
function foldLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;

  const chunks: string[] = [];
  let current = "";
  let currentBytes = 0;
  // Continuation lines start with a space, leaving 74 octets of payload.
  let limit = 75;
  for (const char of line) {
    const charBytes = encoder.encode(char).length;
    if (currentBytes + charBytes > limit) {
      chunks.push(current);
      current = char;
      currentBytes = charBytes;
      limit = 74;
    } else {
      current += char;
      currentBytes += charBytes;
    }
  }
  if (current) chunks.push(current);
  return chunks.join("\r\n ");
}

export function buildVCard(dormitoryAddress: string): string {
  const byPlatform = new Map(CONTACT_LINKS.map((link) => [link.platform, link]));
  const email = byPlatform.get("gmail")?.href.replace(/^mailto:/, "") ?? "";
  const whatsapp = byPlatform.get("whatsapp")?.href ?? "";
  const phoneDigits = whatsapp.replace(/\D/g, "");
  const phone = phoneDigits ? `+${phoneDigits}` : "";

  const socials = CONTACT_LINKS.filter(
    (link) => link.platform !== "gmail" && link.platform !== "whatsapp",
  );

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:Alcantara;Aidrain;;;",
    "FN:Aidrain Alcantara",
    `NICKNAME:${escapeVCard("坎塔拉")}`,
    "TITLE:RM / Technician",
    `ORG:${escapeVCard("Orient Semiconductor Electronics (OSE)")}`,
    ...(email ? [`EMAIL;TYPE=INTERNET:${escapeVCard(email)}`] : []),
    ...(phone ? [`TEL;TYPE=CELL:${phone}`] : []),
    "URL:https://www.aidra.in",
    "item1.URL:https://www.aidra.in/contactme",
    "item1.X-ABLabel:Contact page",
    ...socials.flatMap((link, index) => [
      `item${index + 2}.URL:${link.href}`,
      `item${index + 2}.X-ABLabel:${escapeVCard(link.label)}`,
    ]),
    `ADR;TYPE=HOME:;;${escapeVCard(dormitoryAddress)};;;;`,
    `NOTE:${escapeVCard(
      "Found something of mine? Thank you — please contact me. 撿到我的東西了嗎？謝謝你，請聯絡我。",
    )}`,
    "END:VCARD",
  ];

  return lines.map(foldLine).join("\r\n") + "\r\n";
}

export default function ContactDownloads({
  dormitoryAddress,
}: {
  dormitoryAddress: string;
}) {
  const saveContact = () => {
    const blob = new Blob([buildVCard(dormitoryAddress)], {
      type: "text/vcard;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "aidrain-alcantara.vcf";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const buttonClass =
    "flex min-h-14 items-center justify-center gap-2.5 rounded-2xl border border-white/15 bg-raised px-5 py-3 text-center font-semibold text-white shadow-card transition hover:border-accent/60 hover:text-accent active:bg-surface motion-reduce:transition-none";

  return (
    <section aria-labelledby="save-contact-heading" className="mt-9">
      <h2
        id="save-contact-heading"
        className="text-center text-sm font-semibold uppercase tracking-[0.18em] text-accent"
      >
        Save / download · <span lang="zh-Hant">儲存 / 下載</span>
      </h2>
      <div className="mt-4 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2">
        <button
          type="button"
          onClick={saveContact}
          aria-label="Save my contact — download vCard for Aidrain Alcantara"
          className={`${buttonClass} min-[480px]:col-span-2`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            className="h-5 w-5 shrink-0"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M19 8v6M22 11h-6" />
          </svg>
          <span>
            Save my contact
            <span lang="zh-Hant" className="block text-sm font-medium text-white/65">
              儲存聯絡人
            </span>
          </span>
        </button>

        <a
          href="/aidrain-calling-card-front.svg"
          download="aidrain-calling-card-front.svg"
          aria-label="Download calling card front for Aidrain Alcantara (SVG, for printing or sharing)"
          className={buttonClass}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            className="h-5 w-5 shrink-0"
          >
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <path d="M2 10h20" />
          </svg>
          <span>
            Calling card — front
            <span lang="zh-Hant" className="block text-sm font-medium text-white/65">
              名片正面
            </span>
          </span>
        </a>

        <a
          href="/aidrain-calling-card-back.svg"
          download="aidrain-calling-card-back.svg"
          aria-label="Download calling card back with QR code for Aidrain Alcantara (SVG, for printing or sharing)"
          className={buttonClass}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            className="h-5 w-5 shrink-0"
          >
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <path d="M2 10h20" />
          </svg>
          <span>
            Calling card — back (QR)
            <span lang="zh-Hant" className="block text-sm font-medium text-white/65">
              名片背面（QR）
            </span>
          </span>
        </a>
      </div>
    </section>
  );
}
