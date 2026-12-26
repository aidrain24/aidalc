/**
 * Static guestbook seed entries shown on /guestbook: Aidrain's host
 * welcome note plus the first approved message (from the v1
 * Telegram-only flow). New submissions are stored in Neon Postgres
 * (app/lib/guestbookDb.ts), Aidrain approves/rejects them in the
 * private /dashboard, and approved ones merge into the wall at
 * request time — no deploy needed. These seeds always show, including
 * before the database is connected.
 */
export type GuestbookEntry = {
  name: string;
  message: string;
  /** ISO date, e.g. "2026-12-26" */
  date: string;
  emoji?: string;
  country?: string;
  /** True for Aidrain's own welcome note, styled as the host card. */
  host?: boolean;
};

export const GUESTBOOK_ENTRIES: GuestbookEntry[] = [
  {
    name: "aid from you heart",
    message: "tebab tetststs",
    date: "2026-12-26",
    emoji: "🇹🇼",
    country: "TW",
  },
  {
    name: "Aidrain",
    message:
      "Welcome to my guestbook! 👋 Thanks for stopping by aidra.in — leave a hello, tell me where you're from, or share your best arcade score. Messages appear here after I review them.",
    date: "2026-12-26",
    emoji: "👋",
    country: "Taiwan",
    host: true,
  },
];

export const GUESTBOOK_EMOJIS = ["👋", "😊", "🎮", "🌟", "🇹🇼", "🇵🇭", "❤️", "🚀"] as const;
