"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackEvent } from "@/app/lib/track";

const SIZE = 4;
const BEST_KEY = "aidra-2048-best";
type Board = number[];
type Dir = "left" | "right" | "up" | "down";

function emptyBoard(): Board {
  return Array(SIZE * SIZE).fill(0);
}
function addRandom(board: Board): Board {
  const empty = board.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0);
  if (!empty.length) return board;
  const next = [...board];
  next[empty[Math.floor(Math.random() * empty.length)]] =
    Math.random() < 0.9 ? 2 : 4;
  return next;
}
function newBoard(): Board {
  return addRandom(addRandom(emptyBoard()));
}
/** Slide one line toward index 0, merging each pair at most once. */
function slideLine(line: number[]): { line: number[]; gained: number } {
  const tiles = line.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i] === tiles[i + 1]) {
      const merged = tiles[i] * 2;
      out.push(merged);
      gained += merged;
      i++; // merged tile cannot merge again this move
    } else {
      out.push(tiles[i]);
    }
  }
  while (out.length < SIZE) out.push(0);
  return { line: out, gained };
}
function move(board: Board, dir: Dir): { board: Board; gained: number; moved: boolean } {
  const next = emptyBoard();
  let gained = 0;
  for (let k = 0; k < SIZE; k++) {
    // indices of the k-th line, ordered toward the move direction
    const idx: number[] = [];
    for (let j = 0; j < SIZE; j++) {
      if (dir === "left") idx.push(k * SIZE + j);
      if (dir === "right") idx.push(k * SIZE + (SIZE - 1 - j));
      if (dir === "up") idx.push(j * SIZE + k);
      if (dir === "down") idx.push((SIZE - 1 - j) * SIZE + k);
    }
    const { line, gained: g } = slideLine(idx.map((i) => board[i]));
    gained += g;
    idx.forEach((cell, j) => (next[cell] = line[j]));
  }
  const moved = next.some((v, i) => v !== board[i]);
  return { board: next, gained, moved };
}
function isGameOver(board: Board): boolean {
  if (board.some((v) => v === 0)) return false;
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++) {
      const v = board[r * SIZE + c];
      if (c + 1 < SIZE && board[r * SIZE + c + 1] === v) return false;
      if (r + 1 < SIZE && board[(r + 1) * SIZE + c] === v) return false;
    }
  return true;
}

const TILE_STYLES: Record<number, string> = {
  2: "bg-white/[0.07] text-white/85",
  4: "bg-accent/15 text-white",
  8: "bg-accent/30 text-white",
  16: "bg-accent/45 text-white",
  32: "bg-sand/35 text-white",
  64: "bg-sand/55 text-ink",
  128: "bg-sand/75 text-ink",
  256: "bg-sand text-ink",
  512: "bg-amber-300 text-ink",
  1024: "bg-amber-400 text-ink",
  2048: "bg-emerald-300 text-ink shadow-[0_0_24px_rgb(110_231_183/0.55)]",
};

export default function Game2048() {
  const [board, setBoard] = useState<Board>(() => newBoard());
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [over, setOver] = useState(false);
  const [won, setWon] = useState(false);
  const [keepGoing, setKeepGoing] = useState(false);
  const started = useRef(false);
  const touch = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setBest(Number(localStorage.getItem(BEST_KEY)) || 0);
  }, []);

  const restart = useCallback(() => {
    trackEvent("game_played", { game: "2048" });
    started.current = true;
    setBoard(newBoard());
    setScore(0);
    setOver(false);
    setWon(false);
    setKeepGoing(false);
  }, []);

  const doMove = useCallback(
    (dir: Dir) => {
      if (over || (won && !keepGoing)) return;
      if (!started.current) {
        trackEvent("game_played", { game: "2048" });
        started.current = true;
      }
      const { board: movedBoard, gained, moved } = move(board, dir);
      if (!moved) return;
      const next = addRandom(movedBoard);
      const total = score + gained;
      setBoard(next);
      setScore(total);
      if (total > best) {
        setBest(total);
        localStorage.setItem(BEST_KEY, String(total));
      }
      if (next.includes(2048)) setWon(true);
      if (isGameOver(next)) setOver(true);
    },
    [board, score, best, over, won, keepGoing]
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const map: Record<string, Dir> = {
        ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right",
        ArrowUp: "up", w: "up", ArrowDown: "down", s: "down",
      };
      const dir = map[e.key];
      if (dir) {
        e.preventDefault();
        doMove(dir);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doMove]);

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between gap-2 sm:mb-4 sm:gap-3">
        <div>
          <h3 className="text-base font-semibold text-white sm:text-lg">2048 🔢</h3>
          <p className="hidden text-sm text-white/65 sm:block">
            Swipe or use arrow keys. Merge tiles to reach 2048!
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 text-center sm:gap-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-2 py-1 sm:rounded-2xl sm:px-3 sm:py-1.5">
            <p className="text-[10px] uppercase tracking-widest text-white/55">Score</p>
            <p className="font-bold text-white">{score}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-2 py-1 sm:rounded-2xl sm:px-3 sm:py-1.5">
            <p className="text-[10px] uppercase tracking-widest text-white/55">Best</p>
            <p className="font-bold text-sand">{best}</p>
          </div>
          <button type="button" onClick={restart} className="btn-primary inline-flex min-h-10 items-center rounded-full px-4 py-2 text-sm font-semibold sm:min-h-11 sm:px-5 sm:py-2.5 sm:text-base transition hover:brightness-110">
            New game
          </button>
        </div>
      </div>

      <div
        className="relative mx-auto grid w-full max-w-[min(420px,calc(100dvh-16.5rem))] touch-none sm:max-w-[420px] select-none grid-cols-4 gap-2 rounded-3xl border border-white/10 bg-ink/50 p-2 sm:gap-2.5 sm:p-3"
        onTouchStart={(e) => {
          const t = e.touches[0];
          touch.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchMove={(e) => e.preventDefault()}
        onTouchEnd={(e) => {
          if (!touch.current) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - touch.current.x;
          const dy = t.clientY - touch.current.y;
          touch.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          doMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
        }}
        aria-label="2048 board"
      >
        {board.map((value, i) => (
          <div
            key={i}
            className={`flex aspect-square items-center justify-center rounded-2xl font-bold transition-colors duration-150 ${
              value === 0 ? "bg-white/[0.04]" : TILE_STYLES[value] ?? "bg-emerald-400 text-ink"
            } ${value >= 1024 ? "text-lg sm:text-2xl" : value >= 128 ? "text-xl sm:text-3xl" : "text-2xl sm:text-4xl"}`}
          >
            {value !== 0 && value}
          </div>
        ))}

        {(over || (won && !keepGoing)) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl bg-ink/80 px-6 text-center">
            <p className="text-2xl font-bold text-white">
              {won && !over ? "You reached 2048! 🎉" : "Game over"}
            </p>
            <p className="text-sm text-white/70">Score {score} · Best {best}</p>
            <div className="flex flex-wrap justify-center gap-2">
              {won && !over && (
                <button type="button" onClick={() => setKeepGoing(true)} className="btn-primary inline-flex min-h-10 items-center rounded-full px-4 py-2 text-sm font-semibold sm:min-h-11 sm:px-5 sm:py-2.5 sm:text-base transition hover:brightness-110">
                  Keep going
                </button>
              )}
              <button type="button" onClick={restart} className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-5 py-2.5 font-semibold text-white transition hover:border-accent/60 hover:text-accent">
                Play again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
