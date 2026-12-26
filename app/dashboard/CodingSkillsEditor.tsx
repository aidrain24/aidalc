"use client";

import { useEffect, useState } from "react";

type CodingSkill = { language: string; percent: number };

const inputClassName =
  "min-h-11 rounded-xl border border-white/15 bg-ink/60 px-3 py-2 text-base text-white placeholder:text-white/40 focus:border-accent focus:outline-none";

/**
 * Dashboard editor for the homepage coding-skills graph.
 * Rows: language name + percent slider/number + remove; add row;
 * Save posts to /api/dashboard/skills (cookie-authenticated) which
 * revalidates the homepage so edits appear on next load.
 */
export default function CodingSkillsEditor() {
  const [skills, setSkills] = useState<CodingSkill[] | null>(null);
  const [configured, setConfigured] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/dashboard/skills", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data?.ok && Array.isArray(data.skills)) {
          setSkills(data.skills);
          setConfigured(Boolean(data.configured));
        } else {
          setMessage("Could not load coding skills.");
        }
      })
      .catch(() => {
        if (!cancelled) setMessage("Could not load coding skills.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function update(index: number, patch: Partial<CodingSkill>) {
    setSkills((prev) =>
      prev
        ? prev.map((skill, i) => (i === index ? { ...skill, ...patch } : skill))
        : prev
    );
    setMessage("");
  }

  async function save() {
    if (!skills || saving) return;
    const cleaned = skills
      .map((skill) => ({
        language: skill.language.trim(),
        percent: Math.min(100, Math.max(0, Math.round(skill.percent) || 0)),
      }))
      .filter((skill) => skill.language);
    if (!cleaned.length) {
      setMessage("Add at least one language.");
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/dashboard/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skills: cleaned }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) throw new Error(data?.error || "save_failed");
      setSkills(data.skills);
      setMessage("Saved — live on your homepage ✅");
    } catch {
      setMessage("Save failed. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="glass-panel min-w-0 rounded-3xl p-5 sm:p-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
        📊 Homepage
      </p>
      <h2 className="mt-1 text-lg font-semibold text-white">
        Coding skills graph
      </h2>
      <div className="mt-4">
        <p className="text-sm leading-relaxed text-white/65">
          Edit the languages and percentages shown in the animated graph
          on your homepage. Percentages are your self-rated proficiency.
        </p>

        {!configured ? (
          <p className="mt-4 rounded-2xl border border-sand/30 bg-sand/[0.06] px-4 py-3 text-sm text-white/80">
            Database not connected on this deployment, so the homepage
            shows the default graph and edits cannot be saved here yet.
          </p>
        ) : null}

        {skills === null ? (
          <p className="mt-4 text-sm text-white/55">
            {message || "Loading…"}
          </p>
        ) : (
          <>
            <ul className="mt-5 flex flex-col gap-3">
              {skills.map((skill, index) => (
                <li
                  key={index}
                  className="flex flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3"
                >
                  <input
                    aria-label={`Language ${index + 1} name`}
                    value={skill.language}
                    maxLength={32}
                    onChange={(event) =>
                      update(index, { language: event.target.value })
                    }
                    placeholder="Language"
                    className={`${inputClassName} w-full min-w-0 sm:w-40`}
                  />
                  <input
                    aria-label={`${skill.language || "Language"} percent slider`}
                    type="range"
                    min={0}
                    max={100}
                    value={skill.percent}
                    onChange={(event) =>
                      update(index, { percent: Number(event.target.value) })
                    }
                    className="h-11 min-w-0 flex-1 accent-[#93c5c8]"
                  />
                  <span className="flex items-center gap-1">
                    <input
                      aria-label={`${skill.language || "Language"} percent`}
                      type="number"
                      min={0}
                      max={100}
                      value={skill.percent}
                      onChange={(event) =>
                        update(index, {
                          percent: Math.min(
                            100,
                            Math.max(0, Number(event.target.value) || 0)
                          ),
                        })
                      }
                      className={`${inputClassName} w-20 text-center tabular-nums`}
                    />
                    <span className="text-sm text-white/55">%</span>
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${skill.language || "language"}`}
                    onClick={() => {
                      setSkills(skills.filter((_, i) => i !== index));
                      setMessage("");
                    }}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-lg text-white/70 transition hover:border-red-300/50 hover:text-red-200"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={skills.length >= 16}
                onClick={() => {
                  setSkills([...skills, { language: "", percent: 50 }]);
                  setMessage("");
                }}
                className="min-h-11 rounded-full border border-white/20 px-5 py-2.5 font-semibold text-white transition hover:border-accent/60 hover:text-accent disabled:opacity-40"
              >
                + Add language
              </button>
              <button
                type="button"
                disabled={saving || !configured}
                onClick={save}
                className="btn-primary min-h-11 rounded-full px-6 py-2.5 font-semibold transition hover:brightness-110 disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save skills graph"}
              </button>
              {message ? (
                <p role="status" className="text-sm text-white/75">
                  {message}
                </p>
              ) : null}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
