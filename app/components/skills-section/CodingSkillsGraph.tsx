"use client";

import { useEffect, useRef, useState } from "react";
import type { CodingSkill } from "@/app/data/skillsGraph";

/**
 * Animated coding-skills graph: futuristic gradient bars that fill
 * when scrolled into view, with counting percentages. Transform/
 * width animation only, no backdrop blur, fixed row heights so
 * there is no layout shift. Reduced motion shows final values.
 * Data is editable in /dashboard (see app/lib/skillsDb.ts).
 */
export default function CodingSkillsGraph({
  skills,
}: {
  skills: CodingSkill[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const duration = 1300;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // easeOutCubic
      setProgress(1 - Math.pow(1 - t, 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView]);

  return (
    <div
      ref={ref}
      className="glass-panel gradient-ring relative overflow-hidden rounded-[1.75rem] p-6 sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgb(147_197_200/0.14),transparent_65%)]"
      />
      <div className="relative flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-xl font-bold leading-tight sm:text-2xl">
          Coding skills by language
        </h3>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
          Self-rated proficiency
        </p>
      </div>

      <ul className="relative mt-7 grid gap-x-10 gap-y-5 md:grid-cols-2">
        {skills.map((skill, index) => {
          const shown = Math.round(skill.percent * progress);
          return (
            <li key={`${skill.language}-${index}`}>
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <span className="font-semibold text-white/90">
                  {skill.language}
                </span>
                <span className="text-sm font-bold tabular-nums text-accent">
                  {shown}
                  <span className="text-white/50">%</span>
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`${skill.language} proficiency`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={skill.percent}
                className="relative h-2.5 overflow-hidden rounded-full bg-white/[0.07]"
              >
                {/* Futuristic tick marks */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0,transparent_calc(10%-1px),rgb(255_255_255/0.14)_calc(10%-1px),rgb(255_255_255/0.14)_10%)]"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-accent via-accent to-sand shadow-[0_0_14px_rgb(147_197_200/0.55)]"
                  style={{
                    width: `${skill.percent * progress}%`,
                    transitionDelay: `${index * 70}ms`,
                  }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
