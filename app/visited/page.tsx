import type { Metadata } from "next";
import Link from "next/link";
import { VISITED_PLACES } from "@/app/data/visitedPlaces";
import { syne } from "@/app/fonts";
import VisitedMap from "./VisitedMap";

export const metadata: Metadata = {
  title: "Places I've Visited in Taiwan | Aidrain Alcantara",
  description:
    "A map of places Aidrain Alcantara has visited around Taiwan — Kaohsiung, Tainan, Pingtung, Nantou and more.",
  openGraph: {
    title: "Places I've Visited in Taiwan | Aidrain Alcantara",
    description: "Aidrain's Taiwan visited-places map.",
    url: "https://www.aidra.in/visited",
    siteName: "aidra.in",
    type: "website",
  },
};

export default function VisitedPage() {
  const cities = new Set(VISITED_PLACES.map((p) => p.city));
  const first = VISITED_PLACES.reduce(
    (min, p) => (p.first < min ? p.first : min),
    VISITED_PLACES[0]?.first ?? ""
  );
  const last = VISITED_PLACES.reduce(
    (max, p) => (p.last > max ? p.last : max),
    VISITED_PLACES[0]?.last ?? ""
  );
  const fmt = (iso: string) =>
    new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" }).format(
      new Date(`${iso}T00:00:00`)
    );

  return (
    <main id="main-content" className="home-shell">
      <div aria-hidden="true" className="home-bg">
        <span className="home-bg__glow home-bg__glow--teal" />
        <span className="home-bg__glow home-bg__glow--sand" />
        <span className="home-bg__glow home-bg__glow--deep" />
        <span className="home-bg__horizon" />
        <span className="home-bg__sweep" />
      </div>

      <section className="relative mx-auto flex h-[100dvh] w-[min(96%,1200px)] flex-col pb-3 pt-[6.25rem] sm:pt-28">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <div className="flex min-w-0 items-baseline gap-3">
            <p className="hidden shrink-0 text-[11px] font-semibold uppercase tracking-[0.24em] text-accent sm:block">
              Taiwan travels
            </p>
            <h1
              className={`${syne.className} truncate text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl`}
            >
              Places I&apos;ve <span className="text-gradient">Visited</span> 🗺️
            </h1>
          </div>
          <Link
            href="/"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm text-white/70 transition hover:text-accent motion-reduce:transition-none"
          >
            ← <span className="hidden min-[420px]:inline">Back to portfolio</span>
            <span className="min-[420px]:hidden">Back</span>
          </Link>
        </div>
        <p className="mt-1 truncate text-sm text-white/70">
          {VISITED_PLACES.length} places · {cities.size} cities · {fmt(first)} – {fmt(last)}
        </p>

        <div className="mt-3 flex min-h-0 flex-1 flex-col">
          <VisitedMap places={VISITED_PLACES} />
        </div>
      </section>
    </main>
  );
}
