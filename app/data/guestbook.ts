/**
 * Guestbook types. No static messages show on /guestbook: the wall
 * shows only the host welcome Aidrain saved in /dashboard
 * (guestbook_settings, see app/lib/guestbookDb.ts) plus approved
 * database messages. HOST_GUESTBOOK_MESSAGE below is only the
 * dashboard editor prefill before first save. Submissions are stored in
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


export const GUESTBOOK_EMOJIS = ["👋", "😊", "🎮", "🌟", "🇹🇼", "🇵🇭", "❤️", "🚀"] as const;
