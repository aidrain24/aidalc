"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackEvent } from "@/app/lib/track";

const SIZE = 9;
const MINES = 10;
const BEST_KEY = "aidra-minesweeper-best";

type Cell = { mine: boolean; revealed: boolean; flagged: boolean; count: number };

function blankBoard(): Cell[] {
  return Array.from({ length: SIZE * SIZE }, () => ({
    mine: false, revealed: false, flagged: false, count: 0,
  }));
}
function neighbors(i: number): number[] {
  const r = Math.floor(i / SIZE), c = i % SIZE, out: number[] = [];
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) out.push(nr * SIZE + nc);
    }
  return out;
}
/** Place mines avoiding the first-clicked cell and its neighbors. */
function plantMines(board: Cell[], safe: number): Cell[] {
  const next = board.map((cell) => ({ ...cell }));
  const forbidden = new Set([safe, ...neighbors(safe)]);
  const spots = next.map((_, i) => i).filter((i) => !forbidden.has(i));
  for (let m = 0; m < MINES; m++) {
    const pick = Math.floor(Math.random() * spots.length);
    next[spots.splice(pick, 1)[0]].mine = true;
  }
  next.forEach((cell, i) => {
    cell.count = neighbors(i).filter((n) => next[n].mine).length;
  });
  return next;
}
/** Reveal a cell, flooding through zero-count areas. Returns new board. */
function reveal(board: Cell[], start: number): Cell[] {
  const next = board.map((cell) => ({ ...cell }));
  const stack = [start];
  while (stack.length) {
    const i = stack.pop()!;
    const cell = next[i];
    if (cell.revealed || cell.flagged) continue;
    cell.revealed = true;
    if (!cell.mine && cell.count === 0) stack.push(...neighbors(i));
  }
  return next;
}

const NUMBER_COLORS = ["", "text-sky-300", "text-emerald-300", "text-red-300", "text-violet-300", "text-amber-300", "text-teal-200", "text-white", "text-white/60"];

export default function MinesweeperGame() {
  const [board, setBoard] = useState<Cell[]>(blankBoard);
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState<"playing" | "won" | "lost">("playing");
  const [flagMode, setFlagMode] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [best, setBest] = useState<number | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const saved = Number(localStorage.getItem(BEST_KEY));
    if (saved > 0) setBest(saved);
    return () => { if (timer.current) window.clearInterval(timer.current); };
  }, []);

  const stopTimer = () => {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
  };

  const restart = useCallback(() => {
    stopTimer();
    setBoard(blankBoard());
    setStarted(false);
    setStatus("playing");
    setSeconds(0);
  }, []);

  function finish(next: Cell[], wonGame: boolean) {
    stopTimer();
    setStatus(wonGame ? "won" : "lost");
    setBoard(next.map((cell) => (cell.mine ? { ...cell, revealed: true } : cell)));
    if (wonGame && (!best || seconds < best) && seconds > 0) {
      setBest(seconds);
      localStorage.setItem(BEST_KEY, String(seconds));
    }
  }

  function tap(i: number, forceFlag = false) {
    if (status !== "playing") return;
    const cell = board[i];
    if (cell.revealed) return;
    if (forceFlag || flagMode) {
      setBoard(board.map((c, j) => (j === i ? { ...c, flagged: !c.flagged } : c)));
      return;
    }
    if (cell.flagged) return;

    let current = board;
    if (!started) {
      trackEvent("game_played", { game: "minesweeper" });
      current = plantMines(board, i);
      setStarted(true);
      setSeconds(0);
      stopTimer();
      timer.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    }
    if (current[i].mine) {
      finish(current, false);
      return;
    }
    const next = reveal(current, i);
    const revealedSafe = next.filter((c) => c.revealed && !c.mine).length;
    if (revealedSafe === SIZE * SIZE - MINES) finish(next, true);
    else setBoard(next);
  }

  const flags = board.filter((c) => c.flagged).length;

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-center gap-2 sm:mb-4 sm:justify-between sm:gap-3">
        <div>
          <h3 className="hidden text-base font-semibold text-white sm:block sm:text-lg">Minesweeper 💣</h3>
          <p className="hidden text-sm text-white/65 sm:block">
            Reveal safe squares, flag the 10 mines. First tap is always safe.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 text-center sm:gap-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-2 py-1 sm:rounded-2xl sm:px-3 sm:py-1.5">
            <p className="text-[10px] uppercase tracking-widest text-white/55">Mines</p>
            <p className="font-bold text-white">{MINES - flags}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-2 py-1 sm:rounded-2xl sm:px-3 sm:py-1.5">
            <p className="text-[10px] uppercase tracking-widest text-white/55">Time</p>
            <p className="font-bold text-white">{seconds}s</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-2 py-1 sm:rounded-2xl sm:px-3 sm:py-1.5">
            <p className="text-[10px] uppercase tracking-widest text-white/55">Best</p>
            <p className="font-bold text-sand">{best ? `${best}s` : "—"}</p>
          </div>
        </div>
      </div>

      <div className="mb-2.5 flex flex-nowrap justify-center gap-1.5 sm:mb-4 sm:gap-2">
        <button
          type="button"
          aria-pressed={!flagMode}
          onClick={() => setFlagMode(false)}
          className={`min-h-10 flex-1 rounded-full border px-3 py-2 text-sm font-semibold sm:min-h-11 sm:flex-none sm:px-5 sm:py-2.5 sm:text-base transition ${!flagMode ? "border-accent/50 bg-accent/15 text-white" : "border-white/15 text-white/75 hover:text-white"}`}
        >
          ⛏️ Dig
        </button>
        <button
          type="button"
          aria-pressed={flagMode}
          onClick={() => setFlagMode(true)}
          className={`min-h-10 flex-1 rounded-full border px-3 py-2 text-sm font-semibold sm:min-h-11 sm:flex-none sm:px-5 sm:py-2.5 sm:text-base transition ${flagMode ? "border-sand/60 bg-sand/20 text-white" : "border-white/15 text-white/75 hover:text-white"}`}
        >
          🚩 Flag
        </button>
        <button type="button" onClick={restart} className="btn-primary inline-flex min-h-10 flex-1 items-center justify-center rounded-full px-3 py-2 text-sm font-semibold sm:min-h-11 sm:flex-none sm:px-5 sm:py-2.5 sm:text-base transition hover:brightness-110">
          New game
        </button>
      </div>

      <div className="mx-auto grid w-full max-w-[min(420px,calc(100dvh-22.5rem))] select-none grid-cols-9 gap-1 sm:max-w-[420px]" role="grid" aria-label="Minesweeper board">
        {board.map((cell, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Row ${Math.floor(i / SIZE) + 1} column ${(i % SIZE) + 1}${cell.revealed ? cell.mine ? " mine" : ` ${cell.count} nearby` : cell.flagged ? " flagged" : ""}`}
            onClick={() => tap(i)}
            onContextMenu={(e) => { e.preventDefault(); tap(i, true); }}
            className={`flex aspect-square min-h-0 items-center justify-center rounded-md text-xs sm:rounded-lg sm:text-sm font-bold transition-colors sm:text-base ${
              cell.revealed
                ? cell.mine
                  ? "bg-red-500/35 text-white"
                  : "bg-white/[0.03]"
                : "border border-white/10 bg-white/[0.08] hover:bg-accent/20 active:bg-accent/30"
            } ${cell.revealed && !cell.mine ? NUMBER_COLORS[cell.count] : ""}`}
          >
            {cell.revealed ? (cell.mine ? "💣" : cell.count || "") : cell.flagged ? "🚩" : ""}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="mt-2.5 min-h-5 text-center text-xs text-white/70 sm:mt-4 sm:text-sm">
        {status === "won" && `You cleared the field in ${seconds}s! 🎉`}
        {status === "lost" && "Boom! 💥 Tap New game to try again."}
        {status === "playing" && (flagMode ? "Flag mode: tap a square to place/remove a flag." : "Dig mode: tap to reveal. Right-click flags on desktop.")}
      </p>
    </div>
  );
}
