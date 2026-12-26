"use client";

import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/app/lib/track";

type Phase = "idle" | "waiting" | "ready" | "done" | "early";

const BEST_KEY = "aidra-reaction-best";

function rank(ms: number): string {
  if (ms < 180) return "Lightning ⚡";
  if (ms < 230) return "Pro gamer 🎮";
  if (ms < 300) return "Sharp 👀";
  if (ms < 400) return "Warm-up done 🙂";
  return "Sleepy mode 😴";
}

export default function ReactionGame() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [ms, setMs] = useState<number | null>(null);
  const [best, setBest] = useState<number | null>(null);
  const timer = useRef<number | null>(null);
  const readyAt = useRef(0);

  useEffect(() => {
    const saved = Number(localStorage.getItem(BEST_KEY));
    if (saved > 0) setBest(saved);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  function start() {
    trackEvent("game_played", { game: "reaction" });
    setMs(null);
    setPhase("waiting");
    timer.current = window.setTimeout(() => {
      readyAt.current = performance.now();
      setPhase("ready");
    }, 1200 + Math.random() * 2800);
  }

  function tap() {
    if (phase === "idle" || phase === "done" || phase === "early") {
      start();
    } else if (phase === "waiting") {
      if (timer.current) window.clearTimeout(timer.current);
      setPhase("early");
    } else if (phase === "ready") {
      const result = Math.round(performance.now() - readyAt.current);
      setMs(result);
      setPhase("done");
      if (!best || result < best) {
        setBest(result);
        localStorage.setItem(BEST_KEY, String(result));
      }
    }
  }

  const styles: Record<Phase, string> = {
    idle: "bg-white/[0.04] border-white/10",
    waiting: "bg-red-500/15 border-red-400/40",
    ready: "bg-emerald-400/25 border-emerald-300/60",
    done: "bg-accent/15 border-accent/40",
    early: "bg-sand/15 border-sand/40",
  };

  return (
    <div>
      <button
        type="button"
        onClick={tap}
        aria-live="polite"
        className={`flex min-h-[min(16rem,44dvh)] w-full select-none flex-col items-center justify-center gap-2 rounded-3xl border px-6 py-6 sm:min-h-64 sm:py-10 text-center transition-colors duration-150 ${styles[phase]}`}
      >
        {phase === "idle" && (
          <>
            <span className="text-4xl" aria-hidden="true">⚡</span>
            <span className="text-xl font-semibold text-white">Tap to start</span>
            <span className="text-sm text-white/70">
              Wait for green, then tap as fast as you can.
            </span>
          </>
        )}
        {phase === "waiting" && (
          <>
            <span className="text-4xl" aria-hidden="true">🔴</span>
            <span className="text-xl font-semibold text-white">Wait for green…</span>
          </>
        )}
        {phase === "ready" && (
          <>
            <span className="text-4xl" aria-hidden="true">🟢</span>
            <span className="text-2xl font-bold text-white">TAP!</span>
          </>
        )}
        {phase === "early" && (
          <>
            <span className="text-4xl" aria-hidden="true">⏰</span>
            <span className="text-xl font-semibold text-white">Too early!</span>
            <span className="text-sm text-white/70">Tap to try again.</span>
          </>
        )}
        {phase === "done" && ms !== null && (
          <>
            <span className="text-5xl font-bold text-white">{ms} ms</span>
            <span className="text-base text-accent">{rank(ms)}</span>
            <span className="text-sm text-white/70">Tap to play again.</span>
          </>
        )}
      </button>
      <p className="mt-3 text-center text-sm text-white/60">
        {best ? `Your best: ${best} ms · ${rank(best)}` : "No score yet — set your best!"}
      </p>
    </div>
  );
}
