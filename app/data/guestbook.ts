/**
 * Approved guestbook entries shown on /guestbook, newest first.
 *
 * Approval flow (v1, no database): a visitor submits the form, Aidrain
 * gets the message on Telegram (@aidalc_bot), and if he approves he
 * tells Muse to add it here and deploy. Entries added here are public,
 * so only add messages Aidrain explicitly approved.
 *
 * Future upgrade: move entries to Vercel KV/Postgres with an approve
 * action, so publishing no longer needs a deploy.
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
