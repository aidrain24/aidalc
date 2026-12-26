/**
 * Static guestbook seeds shown on /guestbook. The host welcome note
 * below is only the fallback/default: once the database is connected,
 * Aidrain edits it in the private /dashboard and the saved version
 * (guestbook_settings, see app/lib/guestbookDb.ts) is what the wall
 * shows. The first approved message (from the v1 Telegram-only flow)
 * is a static seed and always shows. New submissions are stored in
 * Neon Postgres, Aidrain approves/rejects/hides them in /dashboard,
 * and approved ones merge into the wall at request time — no deploy
 * needed.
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

/** Editable in /dashboard once the database is connected. */
export type HostGuestbookMessage = {
  name: string;
  message: string;
  emoji?: string;
  country?: string;
};

export const HOST_GUESTBOOK_MESSAGE: HostGuestbookMessage = {
  name: "Aidrain",
  message:
    "Welcome to my guestbook! 👋 Thanks for stopping by aidra.in — leave a hello, tell me where you're from, or share your best arcade score. Messages appear here after I review them.",
  emoji: "👋",
  country: "Taiwan",
};

export const HOST_GUESTBOOK_DATE = "2026-12-26";

export const GUESTBOOK_ENTRIES: GuestbookEntry[] = [
  {
    name: "aid from you heart",
    message: "tebab tetststs",
    date: "2026-12-26",
    emoji: "🇹🇼",
    country: "TW",
  },
  { ...HOST_GUESTBOOK_MESSAGE, date: HOST_GUESTBOOK_DATE, host: true },
];

export const GUESTBOOK_EMOJIS = ["👋", "😊", "🎮", "🌟", "🇹🇼", "🇵🇭", "❤️", "🚀"] as const;
