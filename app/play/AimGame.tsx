"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackEvent } from "@/app/lib/track";

const DURATION = 30;
const BEST_KEY = "aidra-aim-best";
const TARGET_SIZE = 56; // px, comfortable touch target

type Target = { x: number; y: number }; // percent of arena

function randomTarget(): Target {
  return { x: 8 + Math.random() * 84, y: 10 + Math.random() * 80 };
}

export default function AimGame() {
  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");
  const [target, setTarget] = useState<Target>(randomTarget);
  const [hits, setHits] = useState(0);
  const [shots, setShots] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [best, setBest] = useState(0);
  const timer = useRef<number | null>(null);
  const startedAt = useRef(0);
  const hitsRef = useRef(0);

  useEffect(() => {
    setBest(Number(localStorage.getItem(BEST_KEY)) || 0);
    return () => { if (timer.current) window.clearInterval(timer.current); };
  }, []);

  const finish = useCallback((finalHits: number) => {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
    setPhase("done");
    setTimeLeft(0);
    setBest((b) => {
      if (finalHits > b) {
        localStorage.setItem(BEST_KEY, String(finalHits));
        return finalHits;
      }
      return b;
    });
  }, []);

  function start() {
    trackEvent("game_played", { game: "aim" });
    setHits(0);
    hitsRef.current = 0;
    setShots(0);
    setTarget(randomTarget());
    setTimeLeft(DURATION);
    setPhase("running");
    startedAt.current = Date.now();
    if (timer.current) window.clearInterval(timer.current);
    timer.current = window.setInterval(() => {
      const left = DURATION - Math.ceil((Date.now() - startedAt.current) / 1000);
      setTimeLeft(Math.max(0, left));
      if (left <= 0) finish(hitsRef.current);
    }, 200);
  }

  function shoot(hit: boolean) {
    if (phase !== "running") return;
    setShots((s) => s + 1);
    if (hit) {
      hitsRef.current += 1;
      setHits(hitsRef.current);
      setTarget(randomTarget());
    }
  }

  const accuracy = shots ? Math.round((hits / shots) * 100) : 100;

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-center gap-2 sm:mb-4 sm:justify-between sm:gap-3">
        <div>
          <h3 className="hidden text-base font-semibold text-white sm:block sm:text-lg">Aim trainer 🎯</h3>
          <p className="hidden text-sm text-white/65 sm:block">Tap the targets as fast as you can for 30 seconds.</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 text-center sm:gap-2">
          {[
            ["Time", `${timeLeft}s`],
            ["Hits", String(hits)],
            ["Accuracy", `${accuracy}%`],
            ["Best", best ? String(best) : "—"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-white/10 bg-white/[0.04] px-2 py-1 sm:rounded-2xl sm:px-3 sm:py-1.5">
              <p className="text-[10px] uppercase tracking-widest text-white/55">{label}</p>
              <p className={`font-bold ${label === "Best" ? "text-sand" : "text-white"}`}>{value}</p>
            </div>
          ))}
        </div>
      </div>

      <div
        className="relative mx-auto h-[min(380px,calc(100dvh-17.5rem))] min-h-[240px] w-full max-w-[560px] touch-none select-none overflow-hidden rounded-3xl border border-white/10 bg-ink/50 sm:h-[420px]"
        onPointerDown={() => shoot(false)}
        role="application"
        aria-label="Aim trainer arena"
      >
        {phase === "running" && (
          <button
            type="button"
            aria-label="Target"
            onPointerDown={(e) => {
              e.stopPropagation();
              shoot(true);
            }}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-accent/70 bg-accent/25 text-2xl transition-transform duration-100 active:scale-90"
            style={{
              left: `${target.x}%`,
              top: `${target.y}%`,
              width: TARGET_SIZE,
              height: TARGET_SIZE,
            }}
          >
            🎯
          </button>
        )}
        {phase !== "running" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
            <p className="text-4xl" aria-hidden="true">🎯</p>
            <p aria-live="polite" className="hidden text-base font-semibold text-white sm:block sm:text-lg">
              {phase === "idle"
                ? "Ready to test your aim?"
                : `${hits} hits · ${accuracy}% accuracy${hits >= best && hits > 0 ? " — new best! 🎉" : ""}`}
            </p>
            <button
              type="button"
              onClick={start}
              className="btn-primary inline-flex min-h-11 items-center rounded-full px-7 py-2.5 font-semibold transition hover:brightness-110"
            >
              {phase === "idle" ? "Start" : "Play again"}
            </button>
          </div>
        )}
      </div>
      <p className="mt-2.5 hidden text-center text-xs text-white/50 sm:mt-3 sm:block">
        Misses count against accuracy — fast and precise wins.
      </p>
    </div>
  );
}
