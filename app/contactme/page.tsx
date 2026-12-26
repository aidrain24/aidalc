import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CONTACT_LINKS, type ContactPlatform } from "@/app/data/site";
import { syne } from "@/app/fonts";
import ContactDownloads from "./ContactDownloads";
import TrackedExternalLink from "@/app/components/ui/TrackedExternalLink";

/**
 * QR landing page: printed on Aidrain's belongings so anyone who finds
 * something of his can reach him in one tap. Deliberately minimal —
 * no site navigation, just who he is and the contact buttons.
 * Real contact links live in CONTACT_LINKS (app/data/site.ts).
 */
export const metadata: Metadata = {
  title: "Contact Aidrain Alcantara",
  description:
    "Found something belonging to Aidrain Alcantara? Thank you — reach him here on Messenger, LINE, WhatsApp, Telegram, Gmail, TikTok, or Instagram.",
  // Not promoted to search engines: this page carries Aidrain's exact
  // dormitory address, meant for QR-code finders and direct links only.
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: "Contact Aidrain Alcantara",
    description:
      "Found something of mine? Thank you for helping it find its way back — please contact me here.",
    url: "https://www.aidra.in/contactme",
    siteName: "aidra.in",
    images: [
      {
        url: "/transparent-ade-min.png",
        alt: "Aidrain Alcantara",
      },
    ],
    type: "website",
  },
};

/** Tasteful brand tint per platform, used for the icon chip only. */
const PLATFORM_TINT: Record<ContactPlatform, string> = {
  messenger: "#4db8ff",
  line: "#3ddc84",
  whatsapp: "#3fd68f",
  telegram: "#4db8e8",
  gmail: "#f28b82",
  tiktok: "#f2f2f2",
  instagram: "#f08ac0",
};

function PlatformIcon({ platform }: { platform: ContactPlatform }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    focusable: false,
    className: "h-6 w-6",
  };

  switch (platform) {
    case "messenger":
      return (
        <svg {...common}>
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
          <path d="m13 7-3.2 4h2.4L10.8 15 15 10.6h-2.5L13 7Z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "line":
      return (
        <svg {...common}>
          <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5Z" />
          <path d="M8 10.5h8M8 13.5h5" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg {...common}>
          <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5Z" />
          <path d="M9.2 8.8c.2-.5.5-.5.8-.5h.6c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .4-.1.6l-.5.6a6.6 6.6 0 0 0 2.5 2.5l.6-.5c.2-.1.4-.2.6-.1l1.5.6c.3.1.4.3.4.5v.6c0 .3-.2.6-.5.7-3.4.9-7.9-3.6-7-7Z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "telegram":
      return (
        <svg {...common}>
          <path d="m22 2-7 20-4-9-9-4Z" />
          <path d="M22 2 11 13" />
        </svg>
      );
    case "gmail":
      return (
        <svg {...common}>
          <rect x="2.5" y="5" width="19" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      );
    case "tiktok":
      return (
        <svg {...common}>
          <path d="M9 18V5l10-2v12" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="16" cy="15" r="3" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}

const DORMITORY_ADDRESS = "高雄市仁武區綠園新村38-1號";

export default function ContactMePage() {
  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-xl pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-10 sm:pt-14"
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative h-32 w-32 overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-sand/25 via-surface to-accent/20 shadow-card sm:h-36 sm:w-36">
          <Image
            src="/transparent-ade-min.png"
            alt="Portrait of Aidrain Alcantara"
            fill
            priority
            sizes="144px"
            className="object-cover object-top"
          />
        </div>

        <h1
          className={`${syne.className} mt-6 text-[clamp(1.9rem,8vw,2.6rem)] font-bold leading-tight`}
        >
          Aidrain Alcantara
        </h1>
        <p lang="zh-Hant" className="mt-1 text-xl font-medium text-white/85">
          坎塔拉
        </p>
        <p className="mt-1.5 text-[15px] font-medium uppercase tracking-[0.18em] text-accent">
          Taiwan · <span lang="zh-Hant">台灣</span>
        </p>

        <p className="mt-6 max-w-md text-base leading-relaxed text-white/85 sm:text-lg">
          Found something of mine? Thank you for helping it find its way
          back — please contact me below, whichever app is easiest for you.
        </p>
        <p
          lang="zh-Hant"
          className="mt-3 max-w-md text-base leading-relaxed text-white/70"
        >
          撿到我的東西了嗎？謝謝你幫它找回主人——請透過以下任何一個方式聯絡我都可以。
        </p>
      </div>

      <nav aria-label="Contact Aidrain" className="mt-9">
        <ul className="flex flex-col gap-3">
          {CONTACT_LINKS.map((link) => (
            <li key={link.platform}>
              <TrackedExternalLink
                href={link.href}
                eventName="contact_tap"
                eventParams={{ method: link.platform }}
                ariaLabel={
                  link.href.startsWith("mailto:")
                    ? `${link.label}: ${link.sublabel}`
                    : `${link.label}: ${link.sublabel} (opens in a new tab)`
                }
                className="group flex min-h-16 items-center gap-4 rounded-2xl border border-white/10 bg-surface px-5 py-3 shadow-card transition hover:border-accent/50 hover:bg-raised active:bg-raised motion-reduce:transition-none"
              >
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/5"
                  style={{ color: PLATFORM_TINT[link.platform] }}
                >
                  <PlatformIcon platform={link.platform} />
                </span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="block text-lg font-semibold leading-snug text-white">
                    {link.label}
                  </span>
                  <span className="block truncate text-sm text-white/65">
                    {link.sublabel}
                  </span>
                </span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                  className="h-5 w-5 shrink-0 text-white/40 transition group-hover:translate-x-0.5 group-hover:text-accent motion-reduce:transition-none"
                >
                  <path d="m9 6 6 6-6 6" />
                </svg>
              </TrackedExternalLink>
            </li>
          ))}
        </ul>
      </nav>

      <ContactDownloads dormitoryAddress={DORMITORY_ADDRESS} />

      <section aria-labelledby="dormitory-heading" className="mt-9">
        <Link
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(DORMITORY_ADDRESS)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Dormitory address ${DORMITORY_ADDRESS} — open in Google Maps (opens in a new tab)`}
          className="group block rounded-2xl border border-white/10 bg-surface px-5 py-5 text-center shadow-card transition hover:border-accent/50 hover:bg-raised active:bg-raised motion-reduce:transition-none"
        >
          <h2
            id="dormitory-heading"
            className="text-sm font-semibold uppercase tracking-[0.18em] text-accent"
          >
            Dormitory · <span lang="zh-Hant">宿舍地址</span>
          </h2>
          <p
            lang="zh-Hant"
            className="mt-2 break-words text-xl font-semibold leading-relaxed text-white"
          >
            {DORMITORY_ADDRESS}
          </p>
          <p className="mt-2 text-sm text-white/60">
            Tap to open in Maps · <span lang="zh-Hant">點按開啟地圖</span>
          </p>
        </Link>
      </section>

      <p className="mt-9 text-center text-sm text-white/55">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center px-2 underline decoration-white/30 underline-offset-4 transition hover:text-white hover:decoration-accent"
        >
          aidra.in — my personal portfolio
        </Link>
      </p>
    </main>
  );
}
