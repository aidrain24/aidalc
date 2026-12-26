import { randomUUID } from "crypto";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import type { HostGuestbookMessage } from "@/app/data/guestbook";

/**
 * Guestbook storage: Neon Postgres (server-only).
 *
 * Connection string comes from DATABASE_URL (added automatically by
 * the Vercel Neon integration) with POSTGRES_URL as a fallback name.
 * It is a secret: it lives only in Vercel env vars, never in code or
 * chat, and is never sent to the browser.
 *
 * When no database is connected, guestbookDbConfigured() is false and
 * callers fall back gracefully: submissions still go to Telegram
 * (v1 behavior), the wall shows the static seed entries, and the
 * dashboard shows a "database not connected" setup panel.
 *
 * All queries are parameterized (tagged-template values become bind
 * parameters), so visitor text can never become SQL.
 */

export type GuestbookStatus = "pending" | "approved" | "hidden" | "rejected";

export type GuestbookRecord = {
  id: string;
  name: string;
  message: string;
  emoji: string | null;
  country: string | null;
  status: GuestbookStatus;
  /** ISO timestamp */
  createdAt: string;
  /** ISO timestamp, set when Aidrain approves/rejects/hides/shows/removes */
  decidedAt: string | null;
};

type Row = {
  id: string;
  name: string;
  message: string;
  emoji: string | null;
  country: string | null;
  status: GuestbookStatus;
  created_at: string | Date;
  decided_at: string | Date | null;
};

function connectionString(): string {
  return (process.env.DATABASE_URL || process.env.POSTGRES_URL || "").trim();
}

export function guestbookDbConfigured(): boolean {
  return Boolean(connectionString());
}

let client: NeonQueryFunction<false, false> | null = null;
let tableReady: Promise<void> | null = null;

function sql(): NeonQueryFunction<false, false> {
  if (!client) client = neon(connectionString());
  return client;
}

async function ensureTable(): Promise<void> {
  if (!tableReady) {
    tableReady = (async () => {
      await sql()`
        CREATE TABLE IF NOT EXISTS guestbook_entries (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          message TEXT NOT NULL,
          emoji TEXT,
          country TEXT,
          status TEXT NOT NULL DEFAULT 'pending'
            CHECK (status IN ('pending', 'approved', 'hidden', 'rejected')),
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          decided_at TIMESTAMPTZ
        )
      `;
      // Tables created before the 'hidden' status existed have a CHECK
      // constraint without it; widen it in place (idempotent).
      await sql()`
        DO $$
        BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM pg_constraint
            WHERE conname = 'guestbook_entries_status_check'
              AND pg_get_constraintdef(oid) LIKE '%hidden%'
          ) THEN
            ALTER TABLE guestbook_entries
              DROP CONSTRAINT IF EXISTS guestbook_entries_status_check;
            ALTER TABLE guestbook_entries
              ADD CONSTRAINT guestbook_entries_status_check
              CHECK (status IN ('pending', 'approved', 'hidden', 'rejected'));
          END IF;
        END $$
      `;
      await sql()`
        CREATE INDEX IF NOT EXISTS guestbook_entries_status_created_idx
          ON guestbook_entries (status, created_at DESC)
      `;
      // Key/value settings; currently holds the editable host welcome
      // message under key 'host_message' (JSON value).
      await sql()`
        CREATE TABLE IF NOT EXISTS guestbook_settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
    })().catch((error) => {
      // Best-effort DDL: if the tables already exist (the normal
      // production case), a DDL hiccup — e.g. concurrent cold starts
      // racing CREATE TABLE/INDEX — must not break reads/writes.
      // Log and proceed; the actual query below will surface any
      // real connection/permission problem. Keep tableReady resolved
      // so we don't re-run DDL on every request in this instance.
      console.error(
        "guestbookDb: ensureTable DDL failed, continuing",
        error instanceof Error ? `${error.name}: ${error.message}` : error
      );
    });
  }
  return tableReady;
}

function toRecord(row: Row): GuestbookRecord {
  return {
    id: row.id,
    name: row.name,
    message: row.message,
    emoji: row.emoji,
    country: row.country,
    status: row.status,
    createdAt: new Date(row.created_at).toISOString(),
    decidedAt: row.decided_at ? new Date(row.decided_at).toISOString() : null,
  };
}

export async function insertPendingGuestbook(input: {
  name: string;
  message: string;
  emoji: string;
  country: string;
}): Promise<GuestbookRecord> {
  await ensureTable();
  const rows = (await sql()`
    INSERT INTO guestbook_entries (id, name, message, emoji, country, status)
    VALUES (
      ${randomUUID()},
      ${input.name},
      ${input.message},
      ${input.emoji || null},
      ${input.country || null},
      'pending'
    )
    RETURNING id, name, message, emoji, country, status, created_at, decided_at
  `) as Row[];
  return toRecord(rows[0]);
}

async function listByStatus(
  status: GuestbookStatus,
  limit: number
): Promise<GuestbookRecord[]> {
  await ensureTable();
  const rows = (await sql()`
    SELECT id, name, message, emoji, country, status, created_at, decided_at
    FROM guestbook_entries
    WHERE status = ${status}
    ORDER BY created_at DESC
    LIMIT ${limit}
  `) as Row[];
  return rows.map(toRecord);
}

export function listApprovedGuestbook(limit = 100): Promise<GuestbookRecord[]> {
  return listByStatus("approved", limit);
}

/** Oldest first, so Aidrain reviews in the order messages arrived. */
export async function listPendingGuestbook(
  limit = 100
): Promise<GuestbookRecord[]> {
  await ensureTable();
  const rows = (await sql()`
    SELECT id, name, message, emoji, country, status, created_at, decided_at
    FROM guestbook_entries
    WHERE status = 'pending'
    ORDER BY created_at ASC
    LIMIT ${limit}
  `) as Row[];
  return rows.map(toRecord);
}

/**
 * Approve, reject, hide, show again, or remove (status 'rejected' on
 * an approved entry). 'hidden' takes an approved message off the
 * public wall while keeping it in the database; showing it again is
 * status 'approved'. Returns the updated record, or null when the id
 * does not exist.
 */
export async function decideGuestbook(
  id: string,
  status: "approved" | "hidden" | "rejected"
): Promise<GuestbookRecord | null> {
  await ensureTable();
  const rows = (await sql()`
    UPDATE guestbook_entries
    SET status = ${status}, decided_at = now()
    WHERE id = ${id}
    RETURNING id, name, message, emoji, country, status, created_at, decided_at
  `) as Row[];
  return rows.length ? toRecord(rows[0]) : null;
}

export function listRejectedGuestbook(limit = 50): Promise<GuestbookRecord[]> {
  return listByStatus("rejected", limit);
}

/** Hidden: was approved, taken off the wall but kept in the database. */
export function listHiddenGuestbook(limit = 50): Promise<GuestbookRecord[]> {
  return listByStatus("hidden", limit);
}

/** Hard delete. Returns true when a row was actually removed. */
export async function deleteGuestbook(id: string): Promise<boolean> {
  await ensureTable();
  const rows = (await sql()`
    DELETE FROM guestbook_entries
    WHERE id = ${id}
    RETURNING id
  `) as Array<{ id: string }>;
  return rows.length > 0;
}

export async function guestbookCounts(): Promise<
  Record<GuestbookStatus, number>
> {
  await ensureTable();
  const rows = (await sql()`
    SELECT status, COUNT(*)::int AS count
    FROM guestbook_entries
    GROUP BY status
  `) as Array<{ status: GuestbookStatus; count: number }>;
  const counts: Record<GuestbookStatus, number> = {
    pending: 0,
    approved: 0,
    hidden: 0,
    rejected: 0,
  };
  for (const row of rows) counts[row.status] = row.count;
  return counts;
}

export type StoredHostMessage = HostGuestbookMessage & {
  /** ISO timestamp of the last dashboard edit */
  updatedAt: string;
};

/**
 * The host welcome message Aidrain saved in the dashboard, or null
 * when he has not edited it yet (callers fall back to the static
 * seed in app/data/guestbook.ts).
 */
export async function getHostGuestbookMessage(): Promise<StoredHostMessage | null> {
  await ensureTable();
  const rows = (await sql()`
    SELECT value, updated_at
    FROM guestbook_settings
    WHERE key = 'host_message'
  `) as Array<{ value: string; updated_at: string | Date }>;
  if (!rows.length) return null;
  try {
    const parsed = JSON.parse(rows[0].value) as Partial<HostGuestbookMessage>;
    if (
      typeof parsed.name !== "string" ||
      !parsed.name.trim() ||
      typeof parsed.message !== "string" ||
      !parsed.message.trim()
    ) {
      return null;
    }
    return {
      name: parsed.name,
      message: parsed.message,
      emoji: typeof parsed.emoji === "string" ? parsed.emoji : undefined,
      country:
        typeof parsed.country === "string" ? parsed.country : undefined,
      updatedAt: new Date(rows[0].updated_at).toISOString(),
    };
  } catch {
    return null;
  }
}

/** Save (insert or overwrite) the host welcome message. */
export async function saveHostGuestbookMessage(
  host: HostGuestbookMessage
): Promise<StoredHostMessage> {
  await ensureTable();
  const value = JSON.stringify({
    name: host.name,
    message: host.message,
    emoji: host.emoji || undefined,
    country: host.country || undefined,
  });
  const rows = (await sql()`
    INSERT INTO guestbook_settings (key, value, updated_at)
    VALUES ('host_message', ${value}, now())
    ON CONFLICT (key) DO UPDATE
      SET value = EXCLUDED.value, updated_at = now()
    RETURNING updated_at
  `) as Array<{ updated_at: string | Date }>;
  return {
    ...host,
    updatedAt: new Date(rows[0].updated_at).toISOString(),
  };
}
