"use client";

import { Icon } from "@iconify/react/dist/iconify.js";
import { useCallback, useEffect, useRef, useState } from "react";
import { trackEvent } from "@/app/lib/track";

const SYMBOLS = [
  "lucide:rocket",
  "lucide:moon-star",
  "lucide:zap",
  "lucide:heart",
  "lucide:star",
  "lucide:gem",
  "lucide:gamepad-2",
  "lucide:sparkles",
];
const BEST_KEY = "aidra-memory-best";

type Card = { id: number; symbol: string };

function shuffledDeck(): Card[] {
  const deck = [...SYMBOLS, ...SYMBOLS].map((symbol, id) => ({ id, symbol }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export default function MemoryGame() {
  const [deck, setDeck] = useState<Card[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const [best, setBest] = useState<{ moves: number; seconds: number } | null>(null);
  const lock = useRef(false);
  const won = deck.length > 0 && matched.size === SYMBOLS.length;

  const reset = useCallback(() => {
    setDeck(shuffledDeck());
    setOpen([]);
    setMatched(new Set());
    setMoves(0);
    setSeconds(0);
    setStarted(false);
    lock.current = false;
  }, []);

  useEffect(() => {
    reset();
    try {
      const saved = JSON.parse(localStorage.getItem(BEST_KEY) || "null");
      if (saved?.moves) setBest(saved);
    } catch {
      // ignore corrupt storage
    }
  }, [reset]);

  useEffect(() => {
    if (!started || won) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [started, won]);

  useEffect(() => {
    if (!won) return;
    if (!best || moves < best.moves || (moves === best.moves && seconds < best.seconds)) {
      const record = { moves, seconds };
      setBest(record);
      localStorage.setItem(BEST_KEY, JSON.stringify(record));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [won]);

  function flip(index: number) {
    if (lock.current || won) return;
    const card = deck[index];
    if (!card || matched.has(card.symbol) || open.includes(index)) return;
    if (!started) {
      setStarted(true);
      trackEvent("game_played", { game: "memory" });
    }
    const next = [...open, index];
    setOpen(next);
    if (next.length < 2) return;
    setMoves((m) => m + 1);
    const [a, b] = next;
    if (deck[a].symbol === deck[b].symbol) {
      setMatched((prev) => new Set(prev).add(card.symbol));
      setOpen([]);
    } else {
      lock.current = true;
      window.setTimeout(() => {
        setOpen([]);
        lock.current = false;
      }, 700);
    }
  }

  return (
    <div>
      <div className="mb-2.5 flex flex-nowrap items-center justify-center gap-x-3 overflow-hidden whitespace-nowrap text-xs text-white/70 sm:mb-4 sm:gap-x-5 sm:text-sm">
        <span>Moves: <strong className="text-white">{moves}</strong></span>
        <span>Time: <strong className="text-white">{seconds}s</strong></span>
        <span>Pairs: <strong className="text-white">{matched.size}/{SYMBOLS.length}</strong></span>
        {best && <span>Best: <strong className="text-accent">{best.moves} moves · {best.seconds}s</strong></span>}
      </div>

      <div className="mx-auto grid w-full max-w-[min(28rem,calc(100dvh-19.5rem))] grid-cols-4 gap-2 sm:gap-3">
        {deck.map((card, index) => {
          const faceUp = open.includes(index) || matched.has(card.symbol);
          const isMatched = matched.has(card.symbol);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => flip(index)}
              aria-label={faceUp ? "Card face up" : "Flip card"}
              className="aspect-square min-h-11 [perspective:600px]"
            >
              <span
                className={`relative block h-full w-full transition-transform duration-300 [transform-style:preserve-3d] motion-reduce:transition-none ${
                  faceUp ? "[transform:rotateY(180deg)]" : ""
                }`}
              >
                <span className="absolute inset-0 flex items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-xl text-accent/70 [backface-visibility:hidden]">
                  ?
                </span>
                <span
                  className={`absolute inset-0 flex items-center justify-center rounded-2xl border text-3xl [backface-visibility:hidden] [transform:rotateY(180deg)] ${
                    isMatched
                      ? "border-accent/50 bg-accent/20 text-accent"
                      : "border-sand/40 bg-sand/15 text-sand"
                  }`}
                >
                  <Icon icon={card.symbol} aria-hidden="true" />
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {won && (
        <p className="mt-3 text-center text-base font-semibold sm:mt-5 sm:text-lg text-white" aria-live="polite">
          🎉 You matched all pairs in {moves} moves · {seconds}s!
        </p>
      )}
      <div className="mt-3 text-center sm:mt-5">
        <button
          type="button"
          onClick={reset}
          className="btn-primary inline-flex min-h-11 items-center justify-center rounded-full px-7 py-2.5 sm:min-h-12 sm:py-3 font-semibold transition hover:brightness-110"
        >
          {won ? "Play again" : "Shuffle / restart"}
        </button>
      </div>
    </div>
  );
}
