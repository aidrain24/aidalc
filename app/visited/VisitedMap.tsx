"use client";

import { useMemo, useState } from "react";
import type { VisitedPlace } from "@/app/data/visitedPlaces";

// Taiwan bounds for the schematic map projection.
const BOUNDS = { minLat: 21.85, maxLat: 25.35, minLon: 119.95, maxLon: 122.05 };

function project(lat: number, lon: number) {
  const x = ((lon - BOUNDS.minLon) / (BOUNDS.maxLon - BOUNDS.minLon)) * 100;
  const y = ((BOUNDS.maxLat - lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * 100;
  return { x, y };
}

// Rough Taiwan island outline (lon/lat pairs), schematic only.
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
  const [selected, setSelected] = useState<string | null>(null);

  const filtered = places.filter(
    (p) =>
      (city === "All" || p.city === city) &&
      (query.trim() === "" ||
        `${p.name} ${p.area}`.toLowerCase().includes(query.trim().toLowerCase()))
  );

  const outline = TAIWAN_OUTLINE.map(([lon, lat]) => {
    const { x, y } = project(lat, lon);
    return `${x},${y}`;
  }).join(" ");

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {cities.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCity(c)}
            aria-pressed={city === c}
            className={`min-h-11 rounded-full border px-4 text-sm font-medium transition motion-reduce:transition-none ${
              city === c
                ? "border-accent/70 bg-accent/20 text-white"
                : "border-white/15 bg-white/5 text-white/70 hover:text-white"
            }`}
          >
            {c}
          </button>
        ))}
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search places…"
          aria-label="Search visited places"
          className="min-h-11 min-w-0 flex-1 rounded-full border border-white/15 bg-white/5 px-4 text-base text-white placeholder:text-white/40 focus:border-accent/60 focus:outline-none sm:max-w-56"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="glass-panel relative mx-auto aspect-[3/4] w-full max-w-md overflow-hidden rounded-3xl lg:sticky lg:top-28">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <polygon points={outline} fill="rgba(147,197,200,0.10)" stroke="rgba(147,197,200,0.55)" strokeWidth="0.45" strokeLinejoin="round" />
          </svg>
          {filtered.map((p) => {
            const { x, y } = project(p.lat, p.lon);
            const key = `${p.name}-${p.lat}-${p.lon}`;
            const active = selected === key;
            return (
              <button
                key={key}
                type="button"
                title={`${p.name} · ${p.area}`}
                aria-label={`${p.name}, ${p.area}`}
                onClick={() => setSelected(active ? null : key)}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border transition motion-reduce:transition-none ${
                  active
                    ? "z-10 h-4 w-4 border-white bg-amber-300 shadow-[0_0_14px_rgba(252,211,77,0.9)]"
                    : "h-2.5 w-2.5 border-white/80 bg-accent shadow-[0_0_8px_rgba(147,197,200,0.8)] hover:h-3.5 hover:w-3.5"
                }`}
                style={{ left: `${x}%`, top: `${y}%` }}
              />
            );
          })}
          <p className="absolute bottom-3 left-0 right-0 text-center text-[11px] uppercase tracking-[0.22em] text-white/45">
            Taiwan · {filtered.length} places
          </p>
        </div>

        <ul className="grid content-start gap-3 sm:grid-cols-2">
          {filtered.map((p) => {
            const key = `${p.name}-${p.lat}-${p.lon}`;
            const active = selected === key;
            return (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => setSelected(active ? null : key)}
                  aria-pressed={active}
                  className={`glass-panel w-full rounded-3xl px-5 py-4 text-left transition motion-reduce:transition-none ${
                    active ? "gradient-ring" : "hover:border-accent/40"
                  }`}
                >
                  <span className="block font-semibold text-white">📍 {p.name}</span>
                  <span className="mt-1 block text-sm text-white/65">{p.area}</span>
                  <span className="mt-2 block text-xs text-white/45">
                    {p.visits} visit{p.visits === 1 ? "" : "s"} ·{" "}
                    {p.first === p.last
                      ? formatDate(p.first)
                      : `${formatDate(p.first)} – ${formatDate(p.last)}`}
                  </span>
                </button>
              </li>
            );
          })}
          {filtered.length === 0 && (
            <li className="text-sm text-white/60">No places match that search.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
