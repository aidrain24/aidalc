"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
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
 * The sidebar/drawer adapts automatically. Entries without a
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

function GameButton({
  game,
  selected,
  onSelect,
  tabIndex,
}: {
  game: ArcadeEntry;
  selected: boolean;
  onSelect: (id: string) => void;
  tabIndex?: number;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      tabIndex={tabIndex}
      onClick={() => onSelect(game.id)}
      className={`flex min-h-[3.25rem] w-full items-center gap-3 rounded-2xl border px-3 py-2 text-left transition motion-reduce:transition-none ${
        selected
          ? "border-accent/50 bg-accent/15 text-white shadow-[inset_3px_0_0_rgb(147_197_200)]"
          : "border-white/10 bg-white/[0.04] text-white/75 hover:border-white/25 hover:bg-white/[0.07] hover:text-white"
      }`}
    >
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-lg"
        aria-hidden="true"
      >
        {game.emoji}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold">
          {game.label}
        </span>
        <span className="block truncate text-xs text-white/55">
          {game.blurb}
        </span>
      </span>
      {selected && (
        <span
          className="ml-auto h-2 w-2 shrink-0 rounded-full bg-accent"
          aria-hidden="true"
        />
      )}
    </button>
  );
}

export default function Arcade() {
  const [active, setActive] = useState<string>(GAMES[0].id);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const gamesButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wasDrawerOpenRef = useRef(false);

  const activeGame = GAMES.find((game) => game.id === active) ?? GAMES[0];
  const ActiveGame = activeGame.component;

  const selectGame = useCallback((id: string) => {
    setActive(id);
    setDrawerOpen(false);
  }, []);

  // Each game starts at the top of its panel, even if the previous
  // game needed the panel's internal scroll area.
  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [active]);

  // Mobile drawer: lock the page behind it, close with Escape, move
  // focus into the drawer, and return focus to the Games button.
  useEffect(() => {
    if (!drawerOpen) {
      if (wasDrawerOpenRef.current) {
        gamesButtonRef.current?.focus({ preventScroll: true });
      }
      wasDrawerOpenRef.current = false;
      return;
    }

    wasDrawerOpenRef.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  // If the viewport grows to the desktop sidebar while the drawer is
  // open, close it so the body scroll lock cannot linger.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setDrawerOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const trapDrawerFocus = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key !== "Tab" || !drawerRef.current) return;
    const focusable = Array.from(
      drawerRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      ),
    );
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="flex h-[calc(100dvh-10.25rem)] min-h-[500px] flex-col gap-3 lg:grid lg:h-[calc(100dvh-11.25rem)] lg:min-h-[520px] lg:grid-cols-[13.75rem_minmax(0,1fr)] lg:gap-4">
      {/* Desktop sidebar */}
      <aside className="glass-panel gradient-ring hidden min-h-0 flex-col rounded-[2rem] p-3 lg:flex">
        <div className="flex items-center justify-between px-2 pb-3 pt-1">
          <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            Games
          </h2>
          <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[11px] font-medium text-white/60">
            {GAMES.filter((game) => game.component).length} playable
          </span>
        </div>

        <nav
          className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain pr-1"
          role="tablist"
          aria-label="Choose a game"
          aria-orientation="vertical"
        >
          {GAMES.map((game) => (
            <GameButton
              key={game.id}
              game={game}
              selected={active === game.id}
              onSelect={selectGame}
            />
          ))}
        </nav>

        <p className="px-2 pb-1 pt-3 text-[11px] leading-relaxed text-white/45">
          Best scores are saved on your device only.
        </p>
      </aside>

      {/* Mobile current-game bar */}
      <div className="glass-panel gradient-ring flex min-h-14 shrink-0 items-center gap-3 rounded-3xl py-2 pl-4 pr-2 lg:hidden">
        <span className="text-xl" aria-hidden="true">
          {activeGame.emoji}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-white">
            {activeGame.label}
          </span>
          <span className="block truncate text-xs text-white/55">
            {activeGame.blurb}
          </span>
        </span>
        <button
          ref={gamesButtonRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={drawerOpen}
          aria-controls="arcade-games-drawer"
          onClick={() => setDrawerOpen(true)}
          className="btn-primary inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition hover:brightness-110 motion-reduce:transition-none"
        >
          <span aria-hidden="true">☰</span>
          Games
        </button>
      </div>

      {/* Game panel: the only part that scrolls, and only if a game
          is taller than the available screen height. */}
      <div
        ref={panelRef}
        className="glass-panel gradient-ring min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain rounded-[2rem] px-4 py-4 sm:px-6 sm:py-5 lg:px-8"
      >
        {ActiveGame ? (
          <ActiveGame />
        ) : (
          <div className="flex min-h-full flex-col items-center justify-center py-10 text-center">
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

      <p className="shrink-0 text-center text-[11px] text-white/45 lg:hidden">
        Best scores are saved on your device only.
      </p>

      {/* Mobile slide-in games drawer */}
      <div
        aria-hidden={!drawerOpen}
        className={`fixed inset-x-0 bottom-0 top-[calc(max(1rem,env(safe-area-inset-top))+5.25rem)] z-30 lg:hidden ${
          drawerOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <button
          type="button"
          aria-label="Close games menu"
          tabIndex={drawerOpen ? 0 : -1}
          onClick={() => setDrawerOpen(false)}
          className={`absolute inset-0 h-full w-full cursor-default bg-black/65 transition-opacity duration-300 motion-reduce:transition-none ${
            drawerOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          ref={drawerRef}
          id="arcade-games-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Choose a game"
          onKeyDown={trapDrawerFocus}
          className={`absolute inset-y-0 left-0 flex w-[min(84vw,20rem)] flex-col rounded-tr-3xl border-r border-t border-white/10 bg-[#17121f] p-3 shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none ${
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex min-h-11 items-center justify-between gap-3 px-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
                Mini arcade
              </p>
              <h2 className="text-lg font-bold text-white">Choose a game</h2>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close games menu"
              tabIndex={drawerOpen ? 0 : -1}
              onClick={() => setDrawerOpen(false)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-xl text-white/85 transition hover:border-accent/50 hover:text-accent motion-reduce:transition-none"
            >
              ×
            </button>
          </div>

          <nav
            className="mt-3 min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain pr-1"
            role="tablist"
            aria-label="Choose a game"
            aria-orientation="vertical"
          >
            {GAMES.map((game) => (
              <GameButton
                key={game.id}
                game={game}
                selected={active === game.id}
                onSelect={selectGame}
                tabIndex={drawerOpen ? 0 : -1}
              />
            ))}
          </nav>

          <p className="px-2 pb-1 pt-3 text-[11px] leading-relaxed text-white/45">
            Best scores are saved on your device only.
          </p>
        </aside>
      </div>
    </div>
  );
}
