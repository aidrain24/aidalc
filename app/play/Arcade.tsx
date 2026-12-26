"use client";

import { useState, type ComponentType } from "react";
import ReactionGame from "./ReactionGame";
import MemoryGame from "./MemoryGame";
import SnakeGame from "./SnakeGame";
import Game2048 from "./Game2048";
import MinesweeperGame from "./MinesweeperGame";
import TypingGame from "./TypingGame";
import AimGame from "./AimGame";

/**
 * Mini arcade registry — to add a game or mini app later:
 *   1. Create its component in app/play/ (e.g. TetrisGame.tsx)
 *   2. Add one entry to GAMES below with its component
 * The tab grid and panel adapt automatically. Entries without a
 * component render as a "Coming soon" card.
 */
type ArcadeEntry = {
  id: string;
  label: string;
  emoji: string;
  blurb: string;
  component?: ComponentType;
};

const GAMES: ArcadeEntry[] = [
  {
    id: "reaction",
    label: "Reaction",
    emoji: "⚡",
    blurb: "Wait for green, tap fast",
    component: ReactionGame,
  },
  {
    id: "memory",
    label: "Memory",
    emoji: "🧠",
    blurb: "Match all the pairs",
    component: MemoryGame,
  },
  {
    id: "snake",
    label: "Snake",
    emoji: "🐍",
    blurb: "Eat, grow, survive",
    component: SnakeGame,
  },
  {
    id: "2048",
    label: "2048",
    emoji: "🔢",
    blurb: "Merge tiles, reach 2048",
    component: Game2048,
  },
  {
    id: "minesweeper",
    label: "Mines",
    emoji: "💣",
    blurb: "Flag the hidden mines",
    component: MinesweeperGame,
  },
  {
    id: "typing",
    label: "Typing",
    emoji: "⌨️",
    blurb: "30-second speed test",
    component: TypingGame,
  },
  {
    id: "aim",
    label: "Aim",
    emoji: "🎯",
    blurb: "Tap targets, 30 seconds",
    component: AimGame,
  },
  {
    id: "coming-soon",
    label: "More soon",
    emoji: "✨",
    blurb: "New games & mini apps",
  },
];

export default function Arcade() {
  const [active, setActive] = useState<string>(GAMES[0].id);
  const ActiveGame = GAMES.find((game) => game.id === active)?.component;

  return (
    <div>
      <div
        className="mb-6 grid grid-cols-4 gap-2 sm:gap-3"
        role="tablist"
        aria-label="Choose a game"
      >
        {GAMES.map((game) => {
          const selected = active === game.id;
          return (
            <button
              key={game.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(game.id)}
              className={`flex min-h-[4.5rem] flex-col items-center justify-center gap-1 rounded-3xl border px-1 py-2.5 text-center transition sm:min-h-20 sm:px-2 sm:py-3 ${
                selected
                  ? "border-accent/50 bg-accent/15 text-white"
                  : "border-white/10 bg-white/[0.04] text-white/75 hover:border-white/25 hover:text-white"
              }`}
            >
              <span className="text-xl sm:text-2xl" aria-hidden="true">
                {game.emoji}
              </span>
              <span className="text-xs font-semibold sm:text-base">
                {game.label}
              </span>
              <span className="hidden text-xs text-white/60 sm:block">
                {game.blurb}
              </span>
            </button>
          );
        })}
      </div>

      <div className="glass-panel gradient-ring rounded-[2rem] px-4 py-6 sm:px-8 sm:py-8">
        {ActiveGame ? (
          <ActiveGame />
        ) : (
          <div className="py-10 text-center">
            <p className="text-4xl" aria-hidden="true">
              ✨
            </p>
            <p className="mt-4 text-lg font-semibold text-white">
              More games &amp; mini apps coming soon
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-white/65">
              This arcade is built to grow — new games and little tools will
              appear here. Check back soon!
            </p>
          </div>
        )}
      </div>

      <p className="mt-5 text-center text-xs text-white/50">
        Best scores are saved on your device only.
      </p>
    </div>
  );
}
