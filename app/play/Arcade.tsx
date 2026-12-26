"use client";

import { useState } from "react";
import ReactionGame from "./ReactionGame";
import MemoryGame from "./MemoryGame";
import SnakeGame from "./SnakeGame";

const GAMES = [
  { id: "reaction", label: "Reaction", emoji: "⚡", blurb: "Wait for green, tap fast" },
  { id: "memory", label: "Memory", emoji: "🧠", blurb: "Match all the pairs" },
  { id: "snake", label: "Snake", emoji: "🐍", blurb: "Eat, grow, survive" },
] as const;

type GameId = (typeof GAMES)[number]["id"];

export default function Arcade() {
  const [active, setActive] = useState<GameId>("reaction");

  return (
    <div>
      <div className="mb-6 grid grid-cols-3 gap-2.5 sm:gap-3" role="tablist" aria-label="Choose a game">
        {GAMES.map((game) => {
          const selected = active === game.id;
          return (
            <button
              key={game.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(game.id)}
              className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-3xl border px-2 py-3 text-center transition ${
                selected
                  ? "border-accent/50 bg-accent/15 text-white"
                  : "border-white/10 bg-white/[0.04] text-white/75 hover:border-white/25 hover:text-white"
              }`}
            >
              <span className="text-2xl" aria-hidden="true">{game.emoji}</span>
              <span className="text-sm font-semibold sm:text-base">{game.label}</span>
              <span className="hidden text-xs text-white/60 sm:block">{game.blurb}</span>
            </button>
          );
        })}
      </div>

      <div className="glass-panel gradient-ring rounded-[2rem] px-4 py-6 sm:px-8 sm:py-8">
        {active === "reaction" && <ReactionGame />}
        {active === "memory" && <MemoryGame />}
        {active === "snake" && <SnakeGame />}
      </div>

      <p className="mt-5 text-center text-xs text-white/50">
        Best scores are saved on your device only.
      </p>
    </div>
  );
}
