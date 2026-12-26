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

      <section className="relative mx-auto w-full max-w-[1180px] pb-4 pt-[5.75rem] sm:pt-24 lg:pt-[6.5rem]">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <div className="flex min-w-0 items-baseline gap-3">
            <p className="hidden shrink-0 text-[11px] font-semibold uppercase tracking-[0.24em] text-accent sm:block">
              Playground
            </p>
            <h1
              className={`${syne.className} truncate text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl`}
            >
              Mini <span className="text-gradient">arcade</span> 🎮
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

        <div className="mt-3">
          <Arcade />
        </div>
      </section>
    </main>
  );
}
