import type { Metadata } from "next";
import Link from "next/link";
import { syne } from "@/app/fonts";
import Arcade from "./Arcade";

export const metadata: Metadata = {
  title: "Playground — Mini Games | Aidrain Alcantara",
  description:
    "A little mini arcade on Aidrain Alcantara's personal portfolio: reaction, memory, snake, 2048, minesweeper, typing, and aim. Quick games, best scores saved on your device.",
  openGraph: {
    title: "Playground — Mini Games | Aidrain Alcantara",
    description:
      "Seven mini games — a mini arcade built into aidra.in.",
    url: "https://www.aidra.in/play",
    siteName: "aidra.in",
    type: "website",
  },
};

export default function PlayPage() {
  return (
    <main id="main-content" className="home-shell">
      {/* Ambient animated background layers (decorative only). */}
      <div aria-hidden="true" className="home-bg">
        <span className="home-bg__glow home-bg__glow--teal" />
        <span className="home-bg__glow home-bg__glow--sand" />
        <span className="home-bg__glow home-bg__glow--deep" />
        <span className="home-bg__horizon" />
        <span className="home-bg__sweep" />
      </div>

      <section className="relative mx-auto w-[min(94%,760px)] pb-10 pt-24 sm:pt-28">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 text-sm text-white/70 transition hover:text-accent"
        >
          ← Back to portfolio
        </Link>
        <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-accent">
          Playground
        </p>
        <h1
          className={`${syne.className} mt-1 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl`}
        >
          Mini <span className="text-gradient">arcade</span> 🎮
        </h1>
        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-white/75">
          Quick games built into my portfolio. Pick one and beat your best
          score.
        </p>

        <div className="mt-4">
          <Arcade />
        </div>
      </section>
    </main>
  );
}
