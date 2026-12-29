"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { VisitedPlace } from "@/app/data/visitedPlaces";

// Real slippy-map tiles, no API key:
// - Streets/blocks: OpenStreetMap standard tiles
// - Satellite: Esri World Imagery (note tile order is z/y/x)
const TILE_URLS = {
  streets: (z: number, x: number, y: number) =>
    `https://tile.openstreetmap.org/${z}/${x}/${y}.png`,
  satellite: (z: number, x: number, y: number) =>
    `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`,
} as const;
type Layer = keyof typeof TILE_URLS;

const TAIWAN = { lat: 23.75, lon: 120.95, zoom: 7.3 };
const PLACE_ZOOM = 15;
const MIN_ZOOM = 6;
const MAX_ZOOM = 17;
const TILE = 256;

type View = { lat: number; lon: number; zoom: number };

// Web Mercator: lat/lon -> world pixels at a given (possibly fractional) zoom.
function worldPx(lat: number, lon: number, zoom: number) {
  const size = TILE * 2 ** zoom;
  const x = ((lon + 180) / 360) * size;
  const sin = Math.sin((Math.max(-85.05, Math.min(85.05, lat)) * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size;
  return { x, y, size };
}

function latLonFromWorld(x: number, y: number, zoom: number) {
  const size = TILE * 2 ** zoom;
  const lon = (x / size) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / size;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat, lon };
}

function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" }).format(d);
}

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

export default function VisitedMap({ places }: { places: VisitedPlace[] }) {
  const cities = useMemo(
    () => ["All", ...Array.from(new Set(places.map((p) => p.city))).sort()],
    [places]
  );
  const [city, setCity] = useState("All");
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [layer, setLayer] = useState<Layer>("streets");
  const [overview, setOverview] = useState(true);
  const [settled, setSettled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [view, setView] = useState<View>(TAIWAN);
  const [stage, setStage] = useState({ w: 800, h: 600 });

  const stageRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef(view);
  viewRef.current = view;
  const rafRef = useRef<number | null>(null);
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

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() =>
      setStage({ w: el.clientWidth, h: el.clientHeight })
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Fly the camera: interpolate center in Mercator space + zoom, with a
  // zoom-out arc on longer hops so it feels like flying between places.
  const flyTo = useCallback((target: View, duration = 1600) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reduced ? 150 : duration;
    const from = viewRef.current;
    const a = worldPx(from.lat, from.lon, 0);
    const b = worldPx(target.lat, target.lon, 0);
    const dist = Math.hypot(b.x - a.x, b.y - a.y) / TILE; // in zoom-0 tiles
    const dip = Math.min(3.2, Math.max(0, Math.log2(dist * 40 + 1) - 1));
    setSettled(false);
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const e = easeInOut(t);
      const wx = a.x + (b.x - a.x) * e;
      const wy = a.y + (b.y - a.y) * e;
      const { lat, lon } = latLonFromWorld(wx, wy, 0);
      const zoom =
        from.zoom + (target.zoom - from.zoom) * e - Math.sin(Math.PI * t) * dip;
      setView({ lat, lon, zoom: Math.max(MIN_ZOOM, zoom) });
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setView(target);
        setSettled(true);
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const goTo = useCallback(
    (next: number) => {
      if (!filtered.length) return;
      const target = ((next % filtered.length) + filtered.length) % filtered.length;
      setIndex(target);
      setOverview(false);
      const p = filtered[target];
      flyTo({ lat: p.lat, lon: p.lon, zoom: PLACE_ZOOM });
    },
    [filtered, flyTo]
  );

  const step = useCallback((dir: number) => goTo(safeIndex + dir), [goTo, safeIndex]);

  // Opening shot: whole Taiwan, then fly into the first place.
  useEffect(() => {
    const t = setTimeout(() => {
      if (places[0]) {
        setOverview(false);
        flyTo({ lat: places[0].lat, lon: places[0].lon, zoom: PLACE_ZOOM }, 1900);
      }
    }, 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!playing || filtered.length < 2) return;
    const t = setInterval(() => step(1), 4600);
    return () => clearInterval(t);
  }, [playing, step, filtered.length]);

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    []
  );

  const pickCity = (c: string) => {
    setCity(c);
    setIndex(0);
    setOverview(true);
    flyTo(TAIWAN, 1200);
    const first = places.find((p) => c === "All" || p.city === c);
    if (first) {
      setTimeout(() => {
        setOverview(false);
        flyTo({ lat: first.lat, lon: first.lon, zoom: PLACE_ZOOM }, 1700);
      }, 1250);
    }
  };

  const toggleOverview = () => {
    if (overview && current) {
      setOverview(false);
      flyTo({ lat: current.lat, lon: current.lon, zoom: PLACE_ZOOM }, 1700);
    } else {
      setOverview(true);
      flyTo(TAIWAN, 1500);
    }
  };

  const zoomBy = (delta: number) => {
    const v = viewRef.current;
    flyTo(
      { ...v, zoom: Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(v.zoom) + delta)) },
      450
    );
  };

  // --- Tile grid for the current view ---
  const tz = Math.max(3, Math.min(18, Math.round(view.zoom)));
  const scale = 2 ** (view.zoom - tz);
  const center = worldPx(view.lat, view.lon, tz);
  const halfW = stage.w / 2 / scale;
  const halfH = stage.h / 2 / scale;
  const x0 = Math.floor((center.x - halfW) / TILE);
  const x1 = Math.floor((center.x + halfW) / TILE);
  const y0 = Math.floor((center.y - halfH) / TILE);
  const y1 = Math.floor((center.y + halfH) / TILE);
  const maxTile = 2 ** tz;
  const tiles: { key: string; url: string; left: number; top: number }[] = [];
  for (let ty = y0; ty <= y1; ty++) {
    if (ty < 0 || ty >= maxTile) continue;
    for (let tx = x0; tx <= x1; tx++) {
      const wrapped = ((tx % maxTile) + maxTile) % maxTile;
      tiles.push({
        key: `${layer}-${tz}-${tx}-${ty}`,
        url: TILE_URLS[layer](tz, wrapped, ty),
        left: stage.w / 2 + (tx * TILE - center.x) * scale,
        top: stage.h / 2 + (ty * TILE - center.y) * scale,
      });
    }
  }

  const screenPos = (lat: number, lon: number) => {
    const p = worldPx(lat, lon, tz);
    return {
      x: stage.w / 2 + (p.x - center.x) * scale,
      y: stage.h / 2 + (p.y - center.y) * scale,
    };
  };

  const btn =
    "flex min-h-10 min-w-10 items-center justify-center rounded-full border border-white/20 bg-black/55 px-2.5 text-[13px] text-white backdrop-blur-sm transition hover:bg-black/75 motion-reduce:transition-none";

  return (
    <div className="absolute inset-0">
      <style>{`
        @keyframes visited-pin-pulse { 0% { transform: translate(-50%,-50%) scale(0.5); opacity: 0.9; } 100% { transform: translate(-50%,-50%) scale(2.4); opacity: 0; } }
        .visited-pin-pulse { animation: visited-pin-pulse 1.6s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) { .visited-pin-pulse { animation-duration: 1ms; } }
      `}</style>

      {/* Filter row — one line, sideways scroll on phone */}
      <div className="absolute inset-x-2 top-[calc(3.25rem+env(safe-area-inset-top))] z-30 flex items-center gap-1.5">
        <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {cities.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => pickCity(c)}
              aria-pressed={city === c}
              className={`min-h-10 shrink-0 rounded-full border px-2.5 text-[13px] font-medium backdrop-blur-sm transition motion-reduce:transition-none ${
                city === c
                  ? "border-accent/70 bg-accent/35 text-white"
                  : "border-white/20 bg-black/55 text-white/80 hover:text-white"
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
          className="min-h-10 w-[4.5rem] shrink-0 rounded-full min-[420px]:w-24 border border-white/20 bg-black/55 px-3 text-base text-white backdrop-blur-sm placeholder:text-white/50 focus:border-accent/60 focus:outline-none sm:w-36"
        />
        <button type="button" onClick={() => setListOpen(true)} aria-label="Open list of places" className={`${btn} shrink-0`}>
          ☰<span className="hidden min-[420px]:inline">&nbsp;List</span>
        </button>
      </div>

      {/* Stage: real map, selected pin flies to exact center */}
      <div
        ref={stageRef}
        className="absolute inset-0 touch-pan-y overflow-hidden bg-[#0b1620]"
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 56) step(dx < 0 ? 1 : -1);
        }}
      >
        {/* Tiles */}
        <div className="absolute inset-0" aria-hidden="true">
          {tiles.map((t) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={t.key}
              src={t.url}
              alt=""
              draggable={false}
              className="absolute select-none"
              style={{
                left: t.left,
                top: t.top,
                width: TILE * scale + 1,
                height: TILE * scale + 1,
                maxWidth: "none",
              }}
            />
          ))}
        </div>

        {/* Other place pins */}
        {filtered.map((p, i) => {
          if (i === safeIndex && !overview) return null;
          const { x, y } = screenPos(p.lat, p.lon);
          if (x < -30 || y < -30 || x > stage.w + 30 || y > stage.h + 30) return null;
          return (
            <button
              key={`${p.name}-${p.lat}-${p.lon}`}
              type="button"
              title={`${p.name} · ${p.area}`}
              aria-label={`${p.name}, ${p.area}`}
              onClick={() => goTo(i)}
              className="absolute z-10 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
              style={{ left: x, top: y }}
            >
              <span className="block h-2.5 w-2.5 rounded-full border border-white bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.9)]" />
            </button>
          );
        })}

        {/* Active pin — ends exactly at stage center */}
        {current && !overview && (
          <div
            className="pointer-events-none absolute z-20"
            style={{
              left: screenPos(current.lat, current.lon).x,
              top: screenPos(current.lat, current.lon).y,
            }}
            aria-hidden="true"
          >
            <span className="visited-pin-pulse absolute left-0 top-0 h-9 w-9 rounded-full border-2 border-amber-300/90" />
            <span className="absolute left-0 top-0 -translate-x-1/2 -translate-y-full text-4xl drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]">
              📍
            </span>
          </div>
        )}

        {/* Card anchored on the center pin, pointer tail to the pin */}
        {current && !overview && (
          <div
            key={`${current.name}-${current.lat}-${current.lon}`}
            className={`absolute left-1/2 top-1/2 z-30 w-[min(300px,calc(100vw-1.5rem))] transition-all duration-500 motion-reduce:transition-none ${
              settled
                ? "-translate-x-1/2 -translate-y-[calc(100%+3.25rem)] opacity-100"
                : "-translate-x-1/2 -translate-y-[calc(100%+2.25rem)] opacity-0"
            }`}
          >
            <div className="glass-panel gradient-ring relative max-h-[38dvh] overflow-hidden rounded-2xl bg-black/60 px-3.5 py-2.5 backdrop-blur-md">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
                {current.city} · {safeIndex + 1} / {filtered.length}
              </p>
              <h2 className="mt-0.5 line-clamp-2 text-[15px] font-bold leading-snug text-white">
                {current.name}
              </h2>
              <p className="mt-0.5 truncate text-sm text-white/70">{current.area}</p>
              <p className="mt-1.5 text-xs text-white/50">
                {current.visits} visit{current.visits === 1 ? "" : "s"} ·{" "}
                {current.first === current.last
                  ? formatDate(current.first)
                  : `${formatDate(current.first)} – ${formatDate(current.last)}`}
              </p>
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-full h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border-b border-r border-white/25 bg-black/60"
              />
            </div>
          </div>
        )}
        {!current && (
          <p className="absolute inset-x-0 top-1/2 z-20 text-center text-sm text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.9)]">
            No places match that search.
          </p>
        )}

        {/* Layer toggle: blocks/streets vs satellite */}
        <div className="absolute left-2 top-[calc(6.25rem+env(safe-area-inset-top))] z-30 flex overflow-hidden rounded-full border border-white/20 bg-black/55 backdrop-blur-sm [@media(max-height:700px)]:bottom-[4.75rem] [@media(max-height:700px)]:top-auto">
          {(
            [
              ["streets", "🗺️ Streets"],
              ["satellite", "🛰️ Satellite"],
            ] as [Layer, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setLayer(value)}
              aria-pressed={layer === value}
              className={`min-h-10 px-2.5 text-[13px] font-medium transition motion-reduce:transition-none ${
                layer === value ? "bg-accent/35 text-white" : "text-white/70 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Overview + zoom controls */}
        <div className="absolute right-2 top-1/2 z-30 flex -translate-y-1/2 flex-col items-end gap-1.5">
          <button type="button" onClick={toggleOverview} className={btn}>
            {overview ? "🔍 Zoom in" : "🇹🇼 Taiwan"}
          </button>
          <div className="flex flex-col divide-y divide-white/15 overflow-hidden rounded-full border border-white/20 bg-black/55 backdrop-blur-sm">
            <button type="button" onClick={() => zoomBy(1)} aria-label="Zoom in" className="flex min-h-10 min-w-10 items-center justify-center text-[15px] text-white transition hover:bg-black/75 motion-reduce:transition-none">
              ＋
            </button>
            <button type="button" onClick={() => zoomBy(-1)} aria-label="Zoom out" className="flex min-h-10 min-w-10 items-center justify-center text-[15px] text-white transition hover:bg-black/75 motion-reduce:transition-none">
              －
            </button>
          </div>
        </div>

        {/* Attribution (required by tile providers) */}
        <p className="absolute bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-2 z-20 max-w-[55vw] truncate rounded bg-black/45 px-1 py-px text-[9px] text-white/75 [@media(max-height:700px)]:bottom-[calc(7.5rem+env(safe-area-inset-bottom))]">
          {layer === "streets" ? (
            <>
              ©{" "}
              <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">
                OpenStreetMap
              </a>{" "}
              contributors
            </>
          ) : (
            "Imagery © Esri, Maxar, Earthstar Geographics"
          )}
        </p>

        {/* Controls */}
        <div className="absolute inset-x-0 bottom-0 z-30 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <div
            className="mx-auto mb-1.5 h-1 w-[min(28rem,calc(100vw-1rem))] overflow-hidden rounded-full bg-white/25"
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
          <div className="flex justify-center">
            <div className="flex divide-x divide-white/15 overflow-hidden rounded-full border border-white/20 bg-black/55 backdrop-blur-sm">
              <button type="button" onClick={() => step(-1)} aria-label="Previous place" className="flex min-h-11 items-center justify-center px-3.5 text-sm text-white transition hover:bg-black/75 motion-reduce:transition-none">
                ← Prev
              </button>
              <button
                type="button"
                onClick={() => setPlaying((v) => !v)}
                aria-pressed={playing}
                aria-label={playing ? "Pause auto tour" : "Play auto tour"}
                className="flex min-h-11 items-center justify-center bg-accent/30 px-3.5 text-sm font-medium text-white transition hover:bg-accent/45 motion-reduce:transition-none"
              >
                {playing ? "⏸ Pause" : "▶ Tour"}
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next place" className="flex min-h-11 items-center justify-center px-3.5 text-sm text-white transition hover:bg-black/75 motion-reduce:transition-none">
                Next →
              </button>
            </div>
          </div>
        </div>

        {/* List drawer — scrolls inside itself, page never scrolls */}
        {listOpen && (
          <div className="absolute inset-0 z-50 flex flex-col bg-black/70 pt-[env(safe-area-inset-top)] backdrop-blur-md">
            <div className="flex items-center justify-between px-3 py-2">
              <p className="text-sm font-semibold text-white">
                {filtered.length} places{city !== "All" ? ` · ${city}` : ""}
              </p>
              <button
                type="button"
                onClick={() => setListOpen(false)}
                aria-label="Close list"
                className="flex min-h-10 min-w-10 items-center justify-center rounded-full border border-white/20 text-white"
              >
                ✕
              </button>
            </div>
            <ul className="grid min-h-0 flex-1 content-start gap-1.5 overflow-y-auto px-3 pb-3 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p, i) => (
                <li key={`${p.name}-${p.lat}-${p.lon}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setListOpen(false);
                      goTo(i);
                    }}
                    aria-pressed={i === safeIndex}
                    className={`w-full rounded-xl border px-3 py-2.5 text-left transition motion-reduce:transition-none ${
                      i === safeIndex
                        ? "border-amber-300/70 bg-amber-300/15"
                        : "border-white/10 bg-white/5 hover:border-accent/40"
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

    </div>
  );
}
