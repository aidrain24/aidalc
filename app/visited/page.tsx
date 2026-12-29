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
    <main id="main-content" className="fixed inset-0 h-[100dvh] w-[100dvw] overflow-hidden bg-[#0b1620]">
      <section className="relative h-full w-full">
        {/* Compact floating bar — the map runs edge to edge underneath */}
        <div className="pointer-events-none absolute inset-x-2 top-[max(0.5rem,env(safe-area-inset-top))] z-40 flex items-center justify-between gap-1.5">
          <div className="pointer-events-auto flex min-h-10 min-w-0 max-w-[calc(100%-5.5rem)] items-center gap-2 rounded-full border border-white/20 bg-black/55 px-3 backdrop-blur-sm">
            <h1
              className={`${syne.className} truncate text-sm font-bold min-[420px]:text-base leading-tight tracking-tight text-white sm:text-lg`}
            >
              Places I&apos;ve <span className="text-gradient">Visited</span> 🗺️
            </h1>
            <p className="hidden shrink-0 text-xs text-white/70 md:block">
              {VISITED_PLACES.length} places · {cities.size} cities · {fmt(first)} – {fmt(last)}
            </p>
          </div>
          <Link
            href="/"
            className="pointer-events-auto inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full border border-white/20 bg-black/55 px-3 text-[13px] text-white/85 backdrop-blur-sm transition hover:bg-black/75 hover:text-accent motion-reduce:transition-none"
          >
            ← <span className="hidden min-[420px]:inline">Back to portfolio</span>
            <span className="min-[420px]:hidden">Back</span>
          </Link>
        </div>

        <VisitedMap places={VISITED_PLACES} />
      </section>
    </main>
  );
}
