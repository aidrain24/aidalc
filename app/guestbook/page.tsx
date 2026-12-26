import type { Metadata } from "next";
import Link from "next/link";
import {
  GUESTBOOK_ENTRIES,
  HOST_GUESTBOOK_DATE,
  HOST_GUESTBOOK_MESSAGE,
  type GuestbookEntry,
} from "@/app/data/guestbook";
import {
  getHostGuestbookMessage,
  guestbookDbConfigured,
  listApprovedGuestbook,
} from "@/app/lib/guestbookDb";
import { syne } from "@/app/fonts";
import GuestbookForm from "./GuestbookForm";

export const metadata: Metadata = {
  title: "Guestbook | Aidrain Alcantara",
  description:
    "Sign the guestbook on Aidrain Alcantara's personal portfolio — leave a hello and see messages from visitors around the world.",
  openGraph: {
    title: "Guestbook | Aidrain Alcantara",
    description: "Leave a hello in the aidra.in guestbook.",
    url: "https://www.aidra.in/guestbook",
    siteName: "aidra.in",
    type: "website",
  },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

function formatDate(iso: string): string {
  const date = new Date(iso.includes("T") ? iso : `${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
  }).format(date);
}

async function loadEntries(): Promise<GuestbookEntry[]> {
  // Host welcome is pinned first: the version Aidrain saved in the
  // dashboard when the database is connected, otherwise the static
  // seed. Database-approved messages merge with the static first
  // message, newest first. If the database is not connected or
  // errors, the wall simply shows the seeds.
  let approved: GuestbookEntry[] = [];
  let host: GuestbookEntry = {
    ...HOST_GUESTBOOK_MESSAGE,
    date: HOST_GUESTBOOK_DATE,
    host: true,
  };
  if (guestbookDbConfigured()) {
    // Separate try/catch per query: one failing read must not nuke
    // the other (previously Promise.all + one catch silently fell
    // back to seeds for both approved messages and the host edit).
    try {
      const records = await listApprovedGuestbook();
      approved = records.map((record) => ({
        name: record.name,
        message: record.message,
        date: record.createdAt,
        emoji: record.emoji ?? undefined,
        country: record.country ?? undefined,
      }));
    } catch (error) {
      console.error(
        "guestbook wall: listApprovedGuestbook failed",
        error instanceof Error ? `${error.name}: ${error.message}` : error
      );
    }
    try {
      const savedHost = await getHostGuestbookMessage();
      if (savedHost) {
        host = {
          name: savedHost.name,
          message: savedHost.message,
          emoji: savedHost.emoji,
          country: savedHost.country,
          date: savedHost.updatedAt,
          host: true,
        };
      }
    } catch (error) {
      console.error(
        "guestbook wall: getHostGuestbookMessage failed",
        error instanceof Error ? `${error.name}: ${error.message}` : error
      );
    }
  }
  const seeds = GUESTBOOK_ENTRIES.filter((entry) => !entry.host);
  const rest = [...approved, ...seeds].sort((a, b) =>
    b.date.localeCompare(a.date)
  );
  return [host, ...rest];
}

export default async function GuestbookPage() {
  const entries = await loadEntries();

  return (
    <main id="main-content" className="home-shell">
      <div aria-hidden="true" className="home-bg">
        <span className="home-bg__glow home-bg__glow--teal" />
        <span className="home-bg__glow home-bg__glow--sand" />
        <span className="home-bg__glow home-bg__glow--deep" />
        <span className="home-bg__horizon" />
        <span className="home-bg__sweep" />
      </div>

      <section className="relative mx-auto w-[min(94%,760px)] pb-16 pt-[7rem] sm:pt-28">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <div className="flex min-w-0 items-baseline gap-3">
            <p className="hidden shrink-0 text-[11px] font-semibold uppercase tracking-[0.24em] text-accent sm:block">
              Say hello
            </p>
            <h1
              className={`${syne.className} truncate text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl`}
            >
              Guest<span className="text-gradient">book</span> 📖
            </h1>
          </div>
          <Link
            href="/"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm text-white/70 transition hover:text-accent motion-reduce:transition-none"
          >
            ← <span className="hidden min-[420px]:inline">Back to portfolio</span>
            <span className="min-[420px]:hidden">Back</span>
          </Link>
        </div>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
          A little wall of hellos from visitors. Leave yours below — it
          appears here after I review it.
        </p>

        <div className="mt-6">
          <GuestbookForm />
        </div>

        <h2 className="mt-10 text-lg font-bold text-white">
          Messages from visitors
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {entries.map((entry, index) => (
            <article
              key={`${entry.name}-${entry.date}-${index}`}
              className={`glass-panel rounded-3xl px-5 py-4 ${
                entry.host ? "gradient-ring sm:col-span-2" : ""
              }`}
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {entry.emoji && <span aria-hidden="true">{entry.emoji}</span>}
                <span className="font-semibold text-white">{entry.name}</span>
                {entry.host && (
                  <span className="rounded-full border border-accent/40 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-accent">
                    Host
                  </span>
                )}
                {entry.country && (
                  <span className="text-xs text-white/55">{entry.country}</span>
                )}
                <span className="ml-auto text-xs text-white/45">
                  {formatDate(entry.date)}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-white/85">
                {entry.message}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
