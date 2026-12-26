"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { trackEvent } from "@/app/lib/track";

const DURATION = 30;
const BEST_KEY = "aidra-typing-best";
const WORDS = (
  "the of and a to in is you that it he was for on are as with his they i at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part over new sound take only little work know place year live me back give most very after thing our just name good sentence man think say great where help through much before line right too mean old any same tell boy follow came want show also around form three small set put end does another large must big even such because turn here why ask went men read need land different home us move try kind hand picture again change off play spell air away animal house point page letter mother answer found study still learn should world high every near add food between own below country plant last school father keep tree never start city earth eye light thought head under story saw left few while along might close something seem next hard open example begin life always those both paper together got group often run"
).split(" ");

function randomWords(count: number): string[] {
  return Array.from({ length: count }, () => WORDS[Math.floor(Math.random() * WORDS.length)]);
}

export default function TypingGame() {
  const [words, setWords] = useState<string[]>(() => randomWords(60));
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [best, setBest] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<number | null>(null);
  const startedAt = useRef(0);

  useEffect(() => {
    setBest(Number(localStorage.getItem(BEST_KEY)) || 0);
    return () => { if (timer.current) window.clearInterval(timer.current); };
  }, []);

  const target = useMemo(() => words.join(" "), [words]);
  const correctChars = useMemo(() => {
    let n = 0;
    for (let i = 0; i < typed.length && i < target.length; i++)
      if (typed[i] === target[i]) n++;
    return n;
  }, [typed, target]);
  const elapsed = phase === "done" ? DURATION : DURATION - timeLeft;
  const wpm = elapsed > 0 ? Math.round(correctChars / 5 / (elapsed / 60)) : 0;
  const accuracy = typed.length ? Math.round((correctChars / typed.length) * 100) : 100;

  const finish = useCallback(() => {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
    setPhase("done");
    setTimeLeft(0);
  }, []);

  useEffect(() => {
    if (phase === "done" && wpm > best) {
      setBest(wpm);
      localStorage.setItem(BEST_KEY, String(wpm));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function restart() {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
    setWords(randomWords(60));
    setTyped("");
    setPhase("idle");
    setTimeLeft(DURATION);
    window.setTimeout(() => inputRef.current?.focus(), 50);
  }

  function onChange(value: string) {
    if (phase === "done") return;
    if (phase === "idle" && value.length > 0) {
      trackEvent("game_played", { game: "typing" });
      setPhase("running");
      startedAt.current = Date.now();
      timer.current = window.setInterval(() => {
        const left = DURATION - Math.floor((Date.now() - startedAt.current) / 1000);
        setTimeLeft(Math.max(0, left));
        if (left <= 0) finish();
      }, 200);
    }
    setTyped(value.slice(0, target.length));
  }

  // Show a window of words around the current position
  const currentWord = typed.split(" ").length - 1;
  const windowStart = Math.max(0, currentWord - 4);
  const visibleWords = words.slice(windowStart, windowStart + 28);
  let charIndex = words.slice(0, windowStart).join(" ").length + (windowStart > 0 ? 1 : 0);

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-center gap-2 sm:mb-4 sm:justify-between sm:gap-3">
        <div>
          <h3 className="hidden text-base font-semibold text-white sm:block sm:text-lg">Typing test ⌨️</h3>
          <p className="hidden text-sm text-white/65 sm:block">Type the words for 30 seconds. Timer starts on your first key.</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 text-center sm:gap-2">
          {[
            ["Time", `${timeLeft}s`],
            ["WPM", String(wpm)],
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
        className="rounded-3xl border border-white/10 bg-ink/50 px-4 py-4 text-lg leading-relaxed sm:px-5 sm:py-6 sm:text-2xl"
        aria-label="Words to type"
        onClick={() => inputRef.current?.focus()}
      >
        {visibleWords.map((word, wi) => {
          const start = charIndex;
          charIndex += word.length + 1;
          return (
            <span key={windowStart + wi} className="mr-[0.45em] inline-block">
              {word.split("").map((ch, ci) => {
                const pos = start + ci;
                const state = pos >= typed.length ? "pending" : typed[pos] === ch ? "correct" : "wrong";
                return (
                  <span
                    key={ci}
                    className={
                      state === "correct"
                        ? "text-accent"
                        : state === "wrong"
                          ? "rounded bg-red-500/25 text-red-200"
                          : pos === typed.length
                            ? "rounded bg-white/15 text-white"
                            : "text-white/45"
                    }
                  >
                    {ch}
                  </span>
                );
              })}
            </span>
          );
        })}
      </div>

      <input
        ref={inputRef}
        value={typed}
        onChange={(e) => onChange(e.target.value)}
        disabled={phase === "done"}
        placeholder={phase === "done" ? "Time up!" : "Start typing here…"}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        aria-label="Type the words here"
        className="mt-3 min-h-11 w-full rounded-2xl sm:mt-4 sm:min-h-12 border border-white/15 bg-ink/60 px-4 py-3 text-base text-white placeholder:text-white/45 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15 disabled:opacity-60"
      />

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:mt-4 sm:gap-3">
        <button type="button" onClick={restart} className="btn-primary inline-flex min-h-11 items-center rounded-full px-6 py-2.5 font-semibold transition hover:brightness-110">
          {phase === "done" ? "Try again" : "Restart"}
        </button>
        <p aria-live="polite" className="text-sm text-white/70">
          {phase === "done" &&
            `Done! ${wpm} WPM at ${accuracy}% accuracy${wpm >= best && wpm > 0 ? " — new best! 🎉" : ""}`}
        </p>
      </div>
    </div>
  );
}
