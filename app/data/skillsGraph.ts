/**
 * Coding-skills graph data. Defaults below are Aidrain's self-rated
 * proficiency, based on languages already claimed on the site
 * (Deluge + web stack from his Zoho role; Java/C#/C++ studied).
 * Aidrain can edit names/percentages anytime in /dashboard —
 * saved values live in Neon (guestbook_settings key 'coding_skills')
 * and override these defaults on the homepage.
 */
export type CodingSkill = {
  language: string;
  /** Self-rated proficiency, 0–100. */
  percent: number;
};

export const DEFAULT_CODING_SKILLS: CodingSkill[] = [
  { language: "Deluge", percent: 88 },
  { language: "JavaScript", percent: 82 },
  { language: "HTML", percent: 85 },
  { language: "CSS", percent: 80 },
  { language: "TypeScript", percent: 72 },
  { language: "Java", percent: 50 },
  { language: "C#", percent: 45 },
  { language: "C++", percent: 42 },
];

/** Validate/clamp untrusted skills data (DB JSON or dashboard POST). */
export function sanitizeCodingSkills(value: unknown): CodingSkill[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 16) {
    return null;
  }
  const skills: CodingSkill[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const { language, percent } = item as Record<string, unknown>;
    if (
      typeof language !== "string" ||
      !language.trim() ||
      language.trim().length > 32 ||
      typeof percent !== "number" ||
      !Number.isFinite(percent)
    ) {
      return null;
    }
    skills.push({
      language: language.trim(),
      percent: Math.min(100, Math.max(0, Math.round(percent))),
    });
  }
  return skills;
}
