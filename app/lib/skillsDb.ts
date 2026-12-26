import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import {
  sanitizeCodingSkills,
  type CodingSkill,
} from "@/app/data/skillsGraph";

/**
 * Coding-skills graph storage (server-only). Reuses the existing
 * Neon key/value settings table (guestbook_settings) under key
 * 'coding_skills' so no new table/service is needed. Same
 * DATABASE_URL env as the guestbook; secret stays in Vercel only.
 * Callers fall back to DEFAULT_CODING_SKILLS when this returns null.
 */

function connectionString(): string {
  return (process.env.DATABASE_URL || process.env.POSTGRES_URL || "").trim();
}

export function skillsDbConfigured(): boolean {
  return Boolean(connectionString());
}

let client: NeonQueryFunction<false, false> | null = null;
let tableReady: Promise<void> | null = null;

function sql(): NeonQueryFunction<false, false> {
  if (!client) client = neon(connectionString());
  return client;
}

async function ensureSettingsTable(): Promise<void> {
  if (!tableReady) {
    tableReady = (async () => {
      await sql()`
        CREATE TABLE IF NOT EXISTS guestbook_settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
    })().catch((error) => {
      // Best-effort DDL (table normally exists); real errors surface
      // from the query itself. Mirrors guestbookDb.ensureTable.
      console.error(
        "skillsDb: ensureSettingsTable DDL failed, continuing",
        error instanceof Error ? `${error.name}: ${error.message}` : error
      );
    });
  }
  return tableReady;
}

export async function getCodingSkills(): Promise<CodingSkill[] | null> {
  await ensureSettingsTable();
  const rows = (await sql()`
    SELECT value FROM guestbook_settings WHERE key = 'coding_skills'
  `) as Array<{ value: string }>;
  if (!rows.length) return null;
  try {
    return sanitizeCodingSkills(JSON.parse(rows[0].value));
  } catch {
    return null;
  }
}

export async function saveCodingSkills(
  skills: CodingSkill[]
): Promise<CodingSkill[]> {
  await ensureSettingsTable();
  const value = JSON.stringify(skills);
  await sql()`
    INSERT INTO guestbook_settings (key, value, updated_at)
    VALUES ('coding_skills', ${value}, now())
    ON CONFLICT (key) DO UPDATE
      SET value = EXCLUDED.value, updated_at = now()
  `;
  return skills;
}
