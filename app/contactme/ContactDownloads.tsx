"use client";

import { useState } from "react";
import { CONTACT_LINKS } from "@/app/data/site";
import { buildCallingCardPdf, type CardImage } from "./callingCardPdf";

/**
 * Calling card preview + downloads and "Save my contact" (vCard) for
 * /contactme — preview first, then choose a download, all on one page.
 * The vCard is generated in the browser from the same CONTACT_LINKS data
 * the buttons use, so it can never drift from the page. The calling card
 * front/back are static SVGs in public/ (3.5 x 2 in, printable, no
 * binary asset needed); the back carries the QR code to this page. The
 * one-page PDF is generated in the browser from those same SVGs (see
 * callingCardPdf.ts), so it always matches the preview.
 */

const CARD_FRONT = "/aidrain-calling-card-front.svg";
const CARD_BACK = "/aidrain-calling-card-back.svg";

/** Rasterize a card SVG to JPEG bytes at 600 dpi print resolution. */
async function rasterizeCard(url: string): Promise<CardImage> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url}`);
  const svgBlob = await response.blob();
  const objectUrl = URL.createObjectURL(svgBlob);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error(`Could not render ${url}`));
      image.src = objectUrl;
    });
    const width = 2100; // 3.5 in at 600 dpi
    const height = 1200; // 2 in at 600 dpi
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is not available");
    context.fillStyle = "#171218";
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    const jpegBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.92),
    );
    if (!jpegBlob) throw new Error("Could not encode card image");
    return {
      jpeg: new Uint8Array(await jpegBlob.arrayBuffer()),
      width,
      height,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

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

type CardSide = "front" | "back";

export default function ContactDownloads({
  dormitoryAddress,
}: {
  dormitoryAddress: string;
}) {
  const [side, setSide] = useState<CardSide>("front");
  const [pdfState, setPdfState] = useState<"idle" | "working" | "error">(
    "idle",
  );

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

  const downloadPdf = async () => {
    if (pdfState === "working") return;
    setPdfState("working");
    try {
      const [front, back] = await Promise.all([
        rasterizeCard(CARD_FRONT),
        rasterizeCard(CARD_BACK),
      ]);
      const pdf = buildCallingCardPdf(front, back);
      const blob = new Blob([pdf.buffer as ArrayBuffer], {
        type: "application/pdf",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "aidrain-calling-card.pdf";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setPdfState("idle");
    } catch {
      setPdfState("error");
    }
  };

  const buttonClass =
    "flex min-h-14 items-center justify-center gap-2.5 rounded-2xl border border-white/15 bg-raised px-5 py-3 text-center font-semibold text-white shadow-card transition hover:border-accent/60 hover:text-accent active:bg-surface motion-reduce:transition-none";

  const toggleButtonClass = (active: boolean) =>
    `flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-center font-semibold transition motion-reduce:transition-none ${
      active
        ? "bg-accent text-[#171218]"
        : "text-white/70 hover:text-white active:bg-white/5"
    }`;

  const downloadIcon = (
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
      <path d="M12 3v12m0 0 4.5-4.5M12 15 7.5 10.5" />
      <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
    </svg>
  );

  return (
    <section aria-labelledby="save-contact-heading" className="mt-9">
      <h2
        id="save-contact-heading"
        className="text-center text-sm font-semibold uppercase tracking-[0.18em] text-accent"
      >
        My calling card · <span lang="zh-Hant">我的名片</span>
      </h2>
      <p className="mt-2 text-center text-sm text-white/60">
        Preview it, then download the side you want — or both on one page.
        <span lang="zh-Hant" className="block">
          先預覽，再下載想要的那一面，或一頁下載正反兩面。
        </span>
      </p>

      {/* Preview: both sides stacked, crossfading with the toggle. */}
      <figure className="mt-4">
        <div className="relative aspect-[7/4] w-full overflow-hidden rounded-2xl border border-white/15 shadow-card">
          {/* Plain <img>: these are the downloadable SVGs themselves, so
              the preview always matches the file. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={CARD_FRONT}
            alt="Preview of Aidrain Alcantara's calling card, front"
            width={1050}
            height={600}
            aria-hidden={side !== "front"}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 motion-reduce:transition-none ${
              side === "front" ? "opacity-100" : "opacity-0"
            }`}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={CARD_BACK}
            alt="Preview of Aidrain Alcantara's calling card, back, with QR code to aidra.in/contactme"
            width={1050}
            height={600}
            aria-hidden={side !== "back"}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 motion-reduce:transition-none ${
              side === "back" ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
        <figcaption aria-live="polite" className="mt-2 text-center text-sm text-white/55">
          {side === "front" ? (
            <>
              Front · <span lang="zh-Hant">正面</span>
            </>
          ) : (
            <>
              Back (QR) · <span lang="zh-Hant">背面（QR）</span>
            </>
          )}
        </figcaption>
      </figure>

      <div
        role="group"
        aria-label="Preview calling card side"
        className="mt-3 flex gap-1 rounded-2xl border border-white/10 bg-surface p-1"
      >
        <button
          type="button"
          aria-pressed={side === "front"}
          onClick={() => setSide("front")}
          className={toggleButtonClass(side === "front")}
        >
          Front · <span lang="zh-Hant">正面</span>
        </button>
        <button
          type="button"
          aria-pressed={side === "back"}
          onClick={() => setSide("back")}
          className={toggleButtonClass(side === "back")}
        >
          Back (QR) · <span lang="zh-Hant">背面</span>
        </button>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2">
        <a
          href={CARD_FRONT}
          download="aidrain-calling-card-front.svg"
          aria-label="Download calling card front for Aidrain Alcantara (SVG, for printing or sharing)"
          className={buttonClass}
        >
          {downloadIcon}
          <span>
            Download front
            <span lang="zh-Hant" className="block text-sm font-medium text-white/65">
              下載正面
            </span>
          </span>
        </a>

        <a
          href={CARD_BACK}
          download="aidrain-calling-card-back.svg"
          aria-label="Download calling card back with QR code for Aidrain Alcantara (SVG, for printing or sharing)"
          className={buttonClass}
        >
          {downloadIcon}
          <span>
            Download back (QR)
            <span lang="zh-Hant" className="block text-sm font-medium text-white/65">
              下載背面（QR）
            </span>
          </span>
        </a>

        <button
          type="button"
          onClick={downloadPdf}
          disabled={pdfState === "working"}
          aria-label="Download one-page PDF with both sides of Aidrain Alcantara's calling card at print size"
          className={`${buttonClass} min-[480px]:col-span-2 disabled:cursor-wait disabled:opacity-70`}
        >
          {downloadIcon}
          <span>
            {pdfState === "working"
              ? "Preparing PDF…"
              : "Download one-page PDF (front + back)"}
            <span lang="zh-Hant" className="block text-sm font-medium text-white/65">
              {pdfState === "working" ? "準備中…" : "下載一頁 PDF（正反面）"}
            </span>
          </span>
        </button>
      </div>

      {pdfState === "error" ? (
        <p role="alert" className="mt-3 text-center text-sm text-white/75">
          The PDF could not be made on this device — please download the
          front and back above instead.
          <span lang="zh-Hant" className="block">
            此裝置無法產生 PDF，請改下載上方的正面與背面。
          </span>
        </p>
      ) : null}

      <button
        type="button"
        onClick={saveContact}
        aria-label="Save my contact — download vCard for Aidrain Alcantara"
        className={`${buttonClass} mt-3 w-full`}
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
    </section>
  );
}
