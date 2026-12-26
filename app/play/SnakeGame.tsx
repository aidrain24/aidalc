"use client";

import { Icon } from "@iconify/react/dist/iconify.js";
import { useCallback, useEffect, useRef, useState } from "react";
import { trackEvent } from "@/app/lib/track";

const GRID = 17;
const BEST_KEY = "aidra-snake-best";
type Point = { x: number; y: number };
type Phase = "idle" | "playing" | "paused" | "over";

function randomFood(snake: Point[]): Point {
  while (true) {
    const food = {
      x: Math.floor(Math.random() * GRID),
      y: Math.floor(Math.random() * GRID),
    };
    if (!snake.some((p) => p.x === food.x && p.y === food.y)) return food;
  }
}

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const state = useRef({
    snake: [{ x: 8, y: 8 }] as Point[],
    dir: { x: 1, y: 0 } as Point,
    queued: { x: 1, y: 0 } as Point,
    food: { x: 12, y: 8 } as Point,
    speed: 160,
    score: 0,
  });
  const touchStart = useRef<Point | null>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const size = canvas.width;
    const cell = size / GRID;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "rgba(255,255,255,0.03)";
    for (let i = 0; i < GRID; i++) {
      for (let j = 0; j < GRID; j++) {
        if ((i + j) % 2 === 0) ctx.fillRect(i * cell, j * cell, cell, cell);
      }
    }
    const { snake, food } = state.current;
    ctx.fillStyle = "#e3d3be";
    ctx.beginPath();
    ctx.arc((food.x + 0.5) * cell, (food.y + 0.5) * cell, cell * 0.34, 0, Math.PI * 2);
    ctx.fill();
    snake.forEach((p, i) => {
      ctx.fillStyle = i === 0 ? "#bfe3e5" : "#93c5c8";
      const pad = i === 0 ? 1 : 2;
      ctx.beginPath();
      ctx.roundRect(p.x * cell + pad, p.y * cell + pad, cell - pad * 2, cell - pad * 2, 4);
      ctx.fill();
    });
  }, []);

  const reset = useCallback(() => {
    state.current = {
      snake: [
        { x: 8, y: 8 },
        { x: 7, y: 8 },
        { x: 6, y: 8 },
      ],
      dir: { x: 1, y: 0 },
      queued: { x: 1, y: 0 },
      food: { x: 12, y: 8 },
      speed: 160,
      score: 0,
    };
    setScore(0);
    draw();
  }, [draw]);

  useEffect(() => {
    setBest(Number(localStorage.getItem(BEST_KEY)) || 0);
    reset();
  }, [reset]);

  const step = useCallback(() => {
    const s = state.current;
    s.dir = s.queued;
    const head = { x: s.snake[0].x + s.dir.x, y: s.snake[0].y + s.dir.y };
    const hitWall = head.x < 0 || head.y < 0 || head.x >= GRID || head.y >= GRID;
    const hitSelf = s.snake.some((p) => p.x === head.x && p.y === head.y);
    if (hitWall || hitSelf) {
      setPhase("over");
      setBest((prev) => {
        const next = Math.max(prev, s.score);
        localStorage.setItem(BEST_KEY, String(next));
        return next;
      });
      return;
    }
    s.snake.unshift(head);
    if (head.x === s.food.x && head.y === s.food.y) {
      s.score += 1;
      s.speed = Math.max(80, s.speed - 4);
      s.food = randomFood(s.snake);
      setScore(s.score);
    } else {
      s.snake.pop();
    }
    draw();
  }, [draw]);

  useEffect(() => {
    if (phase !== "playing") return;
    let timeout: number;
    const loop = () => {
      step();
      timeout = window.setTimeout(loop, state.current.speed);
    };
    timeout = window.setTimeout(loop, state.current.speed);
    return () => window.clearTimeout(timeout);
  }, [phase, step]);

  const setDirection = useCallback((x: number, y: number) => {
    const { dir } = state.current;
    if (dir.x === -x && dir.y === -y) return; // no reversing
    state.current.queued = { x, y };
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const map: Record<string, [number, number]> = {
        arrowup: [0, -1], w: [0, -1],
        arrowdown: [0, 1], s: [0, 1],
        arrowleft: [-1, 0], a: [-1, 0],
        arrowright: [1, 0], d: [1, 0],
      };
      const dir = map[key];
      if (dir) {
        e.preventDefault();
        setDirection(dir[0], dir[1]);
      }
    };
    const onVisibility = () => {
      if (document.hidden) setPhase("paused");
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [phase, setDirection]);

  function start() {
    reset();
    trackEvent("game_played", { game: "snake" });
    setPhase("playing");
  }

  function onTouchStart(e: React.TouchEvent) {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  }
  function onTouchMove(e: React.TouchEvent) {
    if (phase !== "playing" || !touchStart.current) return;
    e.preventDefault();
    const t = e.touches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) setDirection(Math.sign(dx), 0);
    else setDirection(0, Math.sign(dy));
    touchStart.current = { x: t.clientX, y: t.clientY };
  }

  const dpadBtn =
    "flex h-11 w-11 items-center justify-center rounded-2xl sm:h-14 sm:w-14 border border-white/10 bg-white/[0.05] text-2xl text-white/90 transition active:border-accent/60 active:text-accent";

  return (
    <div>
      <div className="mb-2.5 flex flex-nowrap items-center justify-center gap-x-3 overflow-hidden whitespace-nowrap text-xs text-white/70 sm:mb-4 sm:gap-x-5 sm:text-sm">
        <span>Score: <strong className="text-white">{score}</strong></span>
        <span>Best: <strong className="text-accent">{best}</strong></span>
        <span className="hidden sm:inline">Arrow keys / WASD</span>
        <span className="sm:hidden">Swipe or use buttons</span>
      </div>

      <div className="relative mx-auto w-full max-w-[min(28rem,calc(100dvh-23.5rem))] sm:max-w-md">
        <canvas
          ref={canvasRef}
          width={510}
          height={510}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          className="aspect-square w-full touch-none rounded-3xl border border-white/10 bg-ink/60"
          aria-label="Snake game board"
        />
        {phase === "playing" && (
          <button
            type="button"
            onClick={() => setPhase("paused")}
            className="absolute right-2 top-2 inline-flex min-h-9 items-center rounded-full border border-white/15 bg-ink/70 px-3.5 py-1.5 text-xs text-white/85 transition hover:border-accent/50 hover:text-accent sm:min-h-11 sm:px-5 sm:py-2 sm:text-sm"
          >
            Pause
          </button>
        )}
        {phase !== "playing" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl bg-ink/70 px-6 text-center">
            {phase === "over" && (
              <>
                <span className="text-4xl" aria-hidden="true">🐍</span>
                <p className="text-xl font-semibold text-white">Game over — score {score}</p>
              </>
            )}
            {phase === "paused" && (
              <p className="text-xl font-semibold text-white">Paused</p>
            )}
            {phase === "idle" && (
              <>
                <span className="text-4xl" aria-hidden="true">🐍</span>
                <p className="text-xl font-semibold text-white">Snake</p>
                <p className="text-sm text-white/70">Eat the sand dots, don’t bite yourself.</p>
              </>
            )}
            <button
              type="button"
              onClick={phase === "paused" ? () => setPhase("playing") : start}
              className="btn-primary inline-flex min-h-12 items-center justify-center rounded-full px-7 py-3 font-semibold transition hover:brightness-110"
            >
              {phase === "paused" ? "Resume" : phase === "over" ? "Play again" : "Start game"}
            </button>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-col items-center gap-1.5 sm:hidden" aria-label="Snake controls">
        <button type="button" aria-label="Move up" className={dpadBtn} onClick={() => setDirection(0, -1)}>
          <Icon icon="lucide:chevron-up" aria-hidden="true" />
        </button>
        <div className="flex gap-1.5">
          <button type="button" aria-label="Move left" className={dpadBtn} onClick={() => setDirection(-1, 0)}>
            <Icon icon="lucide:chevron-left" aria-hidden="true" />
          </button>
          <button type="button" aria-label="Move down" className={dpadBtn} onClick={() => setDirection(0, 1)}>
            <Icon icon="lucide:chevron-down" aria-hidden="true" />
          </button>
          <button type="button" aria-label="Move right" className={dpadBtn} onClick={() => setDirection(1, 0)}>
            <Icon icon="lucide:chevron-right" aria-hidden="true" />
          </button>
        </div>
      </div>

    </div>
  );
}
