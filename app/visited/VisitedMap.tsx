"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { VisitedPlace } from "@/app/data/visitedPlaces";

const BOUNDS = { minLat: 21.85, maxLat: 25.35, minLon: 119.95, maxLon: 122.05 };
const ZOOM_OVERVIEW = 1;
const ZOOM_PULLBACK = 1.7;
const ZOOM_PLACE = 3.4;

function project(lat: number, lon: number) {
  const x = ((lon - BOUNDS.minLon) / (BOUNDS.maxLon - BOUNDS.minLon)) * 100;
  const y = ((BOUNDS.maxLat - lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * 100;
  return { x, y };
}

const TAIWAN_OUTLINE: [number, number][] = [
  [121.0, 25.3], [121.55, 25.25], [121.9, 25.05], [121.85, 24.6],
  [121.75, 24.1], [121.65, 23.6], [121.45, 23.1], [121.25, 22.65],
  [121.05, 22.25], [120.85, 21.95], [120.75, 22.0], [120.55, 22.35],
  [120.25, 22.6], [120.1, 23.0], [120.05, 23.45], [120.15, 23.9],
  [120.35, 24.25], [120.65, 24.6], [120.95, 24.95], [121.0, 25.3],
];

function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" }).format(d);
}

export default function VisitedMap({ places }: { places: VisitedPlace[] }) {
  const cities = useMemo(
    () => ["All", ...Array.from(new Set(places.map((p) => p.city))).sort()],
    [places]
  );
  const [city, setCity] = useState("All");
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(ZOOM_OVERVIEW);
  const [playing, setPlaying] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [direction, setDirection] = useState(1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const touchX = useRef<number | null>(null);

  const filtered = useMemo(
    () =>
      places.filter(
        (p) =>
          (city === "All" || p.city === city) &&
          (query.trim() === "" ||
            `${p.name} ${p.area}`.toLowerCase().includes(query.trim().toLowerCase()))
      ),
    [places, city, query]
  );
  const safeIndex = filtered.length ? Math.min(index, filtered.length - 1) : 0;
  const current = filtered[safeIndex];
  const pos = current ? project(current.lat, current.lon) : { x: 50, y: 50 };

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  // Zoom out a little, swap place, then zoom in on the new pin.
  const goTo = useCallback(
    (next: number, dir = 1) => {
      if (!filtered.length) return;
      clearTimers();
      setDirection(dir);
      const target = ((next % filtered.length) + filtered.length) % filtered.length;
      setZoom(ZOOM_PULLBACK);
      timers.current.push(
        setTimeout(() => {
          setIndex(target);
          timers.current.push(setTimeout(() => setZoom(ZOOM_PLACE), 60));
        }, 380)
      );
    },
    [filtered.length]
  );

  const step = useCallback(
    (dir: number) => goTo(safeIndex + dir, dir),
    [goTo, safeIndex]
  );

  // Opening shot: whole Taiwan, then zoom into the first place.
  useEffect(() => {
    const t = setTimeout(() => setZoom(ZOOM_PLACE), 700);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!playing || filtered.length < 2) return;
    const t = setInterval(() => step(1), 4200);
    return () => clearInterval(t);
  }, [playing, step, filtered.length]);

  useEffect(() => () => clearTimers(), []);

  const pickCity = (c: string) => {
    setCity(c);
    setIndex(0);
    setZoom(ZOOM_OVERVIEW);
    clearTimers();
    timers.current.push(setTimeout(() => setZoom(ZOOM_PLACE), 650));
  };

  const outline = TAIWAN_OUTLINE.map(([lon, lat]) => {
    const { x, y } = project(lat, lon);
    return `${x},${y}`;
  }).join(" ");

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <style>{`
        @keyframes visited-card-in-right { from { opacity: 0; transform: translateX(28px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes visited-card-in-left { from { opacity: 0; transform: translateX(-28px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes visited-pin-pulse { 0% { transform: scale(0.6); opacity: 0.9; } 100% { transform: scale(2.6); opacity: 0; } }
        .visited-card-in-right { animation: visited-card-in-right 520ms cubic-bezier(0.22,1,0.36,1) both; }
        .visited-card-in-left { animation: visited-card-in-left 520ms cubic-bezier(0.22,1,0.36,1) both; }
        .visited-pin-pulse { animation: visited-pin-pulse 1.6s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .visited-card-in-right, .visited-card-in-left, .visited-pin-pulse { animation-duration: 1ms; }
        }
      `}</style>

      {/* Filter row — one line, sideways scroll on phone */}
      <div className="flex items-center gap-2">
        <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {cities.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => pickCity(c)}
              aria-pressed={city === c}
              className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium transition motion-reduce:transition-none ${
                city === c
                  ? "border-accent/70 bg-accent/20 text-white"
                  : "border-white/15 bg-white/5 text-white/70 hover:text-white"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIndex(0);
          }}
          placeholder="Search…"
          aria-label="Search visited places"
          className="min-h-11 w-28 shrink-0 rounded-full border border-white/15 bg-white/5 px-4 text-base text-white placeholder:text-white/40 focus:border-accent/60 focus:outline-none sm:w-44"
        />
        <button
          type="button"
          onClick={() => setListOpen(true)}
          className="min-h-11 shrink-0 rounded-full border border-white/15 bg-white/5 px-4 text-sm font-medium text-white/80 transition hover:text-white motion-reduce:transition-none"
        >
          ☰ List
        </button>
      </div>

      {/* Stage: map fills the screen, one place at a time */}
      <div
        className="glass-panel relative mt-3 min-h-0 flex-1 touch-pan-y overflow-hidden rounded-3xl"
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
        }}
      >
        <div
          className="absolute inset-0 transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-150"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: `${pos.x}% ${pos.y}%`,
          }}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <polygon
              points={outline}
              fill="rgba(147,197,200,0.10)"
              stroke="rgba(147,197,200,0.55)"
              strokeWidth="0.35"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {filtered.map((p, i) => {
            const { x, y } = project(p.lat, p.lon);
            const active = i === safeIndex;
            return (
              <button
                key={`${p.name}-${p.lat}-${p.lon}`}
                type="button"
                title={`${p.name} · ${p.area}`}
                aria-label={`${p.name}, ${p.area}`}
                onClick={() => goTo(i, i >= safeIndex ? 1 : -1)}
                className="absolute flex items-center justify-center transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-150"
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  width: 28,
                  height: 28,
                  transform: `translate(-50%,-50%) scale(${1 / zoom})`,
                  zIndex: active ? 10 : 1,
                }}
              >
                {active && (
                  <span className="visited-pin-pulse absolute h-5 w-5 rounded-full border-2 border-amber-300/80" />
                )}
                <span
                  className={`block rounded-full border ${
                    active
                      ? "h-4 w-4 border-white bg-amber-300 shadow-[0_0_16px_rgba(252,211,77,0.95)]"
                      : "h-2.5 w-2.5 border-white/80 bg-accent shadow-[0_0_8px_rgba(147,197,200,0.8)]"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Overview / zoom toggle */}
        <button
          type="button"
          onClick={() => setZoom(zoom === ZOOM_OVERVIEW ? ZOOM_PLACE : ZOOM_OVERVIEW)}
          aria-label={zoom === ZOOM_OVERVIEW ? "Zoom in to place" : "Zoom out to whole Taiwan"}
          className="absolute right-3 top-3 z-20 flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/20 bg-black/45 px-3 text-sm text-white backdrop-blur-sm transition hover:bg-black/65 motion-reduce:transition-none"
        >
          {zoom === ZOOM_OVERVIEW ? "🔍 Zoom in" : "🗺️ Taiwan"}
        </button>

        {/* Place card */}
        {current ? (
          <div
            key={`${current.name}-${current.lat}-${current.lon}`}
            className={`absolute inset-x-3 bottom-[5.25rem] z-20 sm:inset-x-auto sm:bottom-auto sm:left-4 sm:top-4 sm:w-80 ${
              direction >= 0 ? "visited-card-in-right" : "visited-card-in-left"
            }`}
          >
            <div className="glass-panel gradient-ring rounded-3xl bg-black/55 px-5 py-4 backdrop-blur-md">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
                {current.city} · {safeIndex + 1} / {filtered.length}
              </p>
              <h2 className="mt-1 text-xl font-bold leading-snug text-white">
                📍 {current.name}
              </h2>
              <p className="mt-1 text-sm text-white/70">{current.area}</p>
              <p className="mt-2 text-xs text-white/50">
                {current.visits} visit{current.visits === 1 ? "" : "s"} ·{" "}
                {current.first === current.last
                  ? formatDate(current.first)
                  : `${formatDate(current.first)} – ${formatDate(current.last)}`}
              </p>
            </div>
          </div>
        ) : (
          <p className="absolute inset-x-0 top-1/2 z-20 text-center text-sm text-white/70">
            No places match that search.
          </p>
        )}

        {/* Controls */}
        <div className="absolute inset-x-0 bottom-0 z-20 px-3 pb-3">
          <div
            className="mb-2 h-1 overflow-hidden rounded-full bg-white/15"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={filtered.length}
            aria-valuenow={safeIndex + 1}
            aria-label="Place progress"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent to-amber-300 transition-all duration-500 motion-reduce:transition-none"
              style={{
                width: filtered.length
                  ? `${((safeIndex + 1) / filtered.length) * 100}%`
                  : "0%",
              }}
            />
          </div>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous place"
              className="flex min-h-12 min-w-12 items-center justify-center rounded-full border border-white/20 bg-black/50 px-4 text-base text-white backdrop-blur-sm transition hover:bg-black/70 motion-reduce:transition-none"
            >
              ← Prev
            </button>
            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              aria-pressed={playing}
              aria-label={playing ? "Pause auto tour" : "Play auto tour"}
              className="flex min-h-12 min-w-12 items-center justify-center rounded-full border border-accent/60 bg-accent/25 px-4 text-base font-medium text-white backdrop-blur-sm transition hover:bg-accent/40 motion-reduce:transition-none"
            >
              {playing ? "⏸ Pause" : "▶ Tour"}
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next place"
              className="flex min-h-12 min-w-12 items-center justify-center rounded-full border border-white/20 bg-black/50 px-4 text-base text-white backdrop-blur-sm transition hover:bg-black/70 motion-reduce:transition-none"
            >
              Next →
            </button>
          </div>
        </div>

        {/* List drawer — scrolls inside itself, page never scrolls */}
        {listOpen && (
          <div className="absolute inset-0 z-30 flex flex-col bg-black/70 backdrop-blur-md">
            <div className="flex items-center justify-between px-4 py-3">
              <p className="text-sm font-semibold text-white">
                {filtered.length} places{city !== "All" ? ` · ${city}` : ""}
              </p>
              <button
                type="button"
                onClick={() => setListOpen(false)}
                aria-label="Close list"
                className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/20 text-white"
              >
                ✕
              </button>
            </div>
            <ul className="grid min-h-0 flex-1 content-start gap-2 overflow-y-auto px-4 pb-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p, i) => (
                <li key={`${p.name}-${p.lat}-${p.lon}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setListOpen(false);
                      goTo(i, i >= safeIndex ? 1 : -1);
                    }}
                    aria-pressed={i === safeIndex}
                    className={`w-full rounded-2xl border px-4 py-3 text-left transition motion-reduce:transition-none ${
                      i === safeIndex
                        ? "border-amber-300/70 bg-amber-300/15"
                        : "border-white/12 bg-white/5 hover:border-accent/40"
                    }`}
                  >
                    <span className="block truncate text-sm font-semibold text-white">
                      📍 {p.name}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-white/60">
                      {p.area} · {p.visits} visit{p.visits === 1 ? "" : "s"}
                    </span>
                  </button>
                </li>
              ))}
              {filtered.length === 0 && (
                <li className="text-sm text-white/60">No places match that search.</li>
              )}
            </ul>
          </div>
        )}
      </div>

      <p className="mt-2 text-center text-[11px] uppercase tracking-[0.22em] text-white/40">
        Swipe or tap Next · home &amp; work left off the map
      </p>
    </div>
  );
}
