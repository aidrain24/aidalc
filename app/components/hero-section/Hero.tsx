"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react/dist/iconify.js";
import Image from "next/image";
import { syne } from "@/app/fonts";
import { useSectionInView } from "@/app/hooks/useSectionInView";

const EASE = [0.22, 0.61, 0.36, 1] as const;

// Split once at module level so the hero name can animate letter by letter
// (see .hero-name-* in globals.css) without re-creating arrays per render.
const NAME_WORDS = "Aidrain Alcantara".split(" ");
let letterIndex = 0;
const NAME_LETTERS = NAME_WORDS.map((word) =>
  word.split("").map((letter) => ({ letter, index: letterIndex++ })),
);

export default function Hero() {
  const ref = useSectionInView("home", { threshold: 0.4 });
  const reduceMotion = useReducedMotion();

  // Orbital rings are driven by requestAnimationFrame, not CSS, so
  // they keep rotating while scrolling (CSS animations were stopping
  // on Aidrain's phone in both Messenger and Chrome, likely due to
  // the OS "remove animations" / reduced-motion setting killing the
  // CSS animation). Aidrain explicitly wants this animation, so the
  // rAF loop runs regardless; it only stops on unmount, and the
  // browser naturally pauses rAF while the tab is hidden, resuming
  // on return (dt is clamped so there is no angle jump).
  const ringOuterRef = useRef<HTMLDivElement>(null);
  const ringInnerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const outer = ringOuterRef.current;
    const inner = ringInnerRef.current;
    if (!outer || !inner) return;
    // JS takes over rotation; CSS animation remains the no-JS fallback.
    outer.style.animation = "none";
    inner.style.animation = "none";
    let raf = 0;
    let last = performance.now();
    let angleOuter = 0;
    let angleInner = 0;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      angleOuter = (angleOuter + (dt / 14000) * 360) % 360;
      angleInner = (angleInner - (dt / 20000) * 360) % 360;
      outer.style.transform = `rotate(${angleOuter}deg)`;
      inner.style.transform = `rotate(${angleInner}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const fadeUp = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.6, ease: EASE },
  });

  return (
    <section
      ref={ref}
      id="home"
      className="relative grid items-center gap-14 pb-20 pt-32 sm:gap-16 sm:pb-24 sm:pt-40 lg:min-h-dvh lg:grid-cols-[1.12fr_0.88fr] lg:gap-14 lg:pb-24 lg:pt-36 xl:pt-40"
    >
      {/* Decorative aurora glow behind the copy column. */}
      <div
        aria-hidden="true"
        className="aurora-blob pointer-events-none absolute -left-32 top-24 -z-10 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgb(147_197_200/0.16),transparent_65%)]"
      />

      <div className="min-w-0">
        <motion.p
          {...fadeUp(0.05)}
          className="mb-4 text-[13px] font-semibold uppercase tracking-[0.28em] text-accent sm:mb-5 sm:text-sm"
        >
          Hello, I&apos;m
        </motion.p>

        {/*
          Plain h1 (no JS-driven fade) so the name is visible in SSR/no-JS;
          the signature animation is pure CSS. Screen readers get the
          sr-only text; the animated letters are aria-hidden decoration.
        */}
        <h1
          className={`${syne.className} text-[clamp(2.45rem,11.5vw,4.4rem)] lg:text-6xl xl:text-[4.4rem] font-bold leading-[1.04] tracking-tight`}
        >
          <span className="sr-only">
            Aidrain Alcantara 坎塔拉 — RM / Technician at OSE, Taiwan
          </span>
          <span aria-hidden="true" className="hero-name">
            {NAME_LETTERS.map((word, wordIndex) => (
              <span key={wordIndex}>
                <span className="hero-name-word">
                  {word.map(({ letter, index }) => (
                    <span
                      key={index}
                      className="hero-name-letter"
                      style={{ "--i": index } as CSSProperties}
                    >
                      {letter}
                    </span>
                  ))}
                </span>
                {wordIndex < NAME_LETTERS.length - 1 ? " " : null}
              </span>
            ))}{" "}
            <span lang="zh-Hant" className="hero-name-chinese">
              坎塔拉
            </span>
            <span className="hero-name-line" />
          </span>
          <span
            aria-hidden="true"
            className="text-gradient mt-4 block text-[clamp(1.4rem,6.2vw,2.5rem)] font-semibold leading-snug"
          >
            RM / Technician at OSE, Taiwan
          </span>
        </h1>

        <motion.p
          {...fadeUp(0.16)}
          className="mt-7 max-w-xl text-base leading-relaxed text-white/80 sm:mt-8 sm:text-lg md:text-xl"
        >
          Before this, I was a Junior Zoho Developer at The CRM
          Carpenters (2021–2025), building CRM and Creator solutions with
          Deluge, JavaScript, and TypeScript.
        </motion.p>

        <motion.p
          {...fadeUp(0.24)}
          className="mt-5 max-w-xl border-l-2 border-accent/50 pl-4 text-base leading-relaxed text-white/70 sm:text-lg"
        >
          This is my personal portfolio: my work, my background, and the
          tools I use.
        </motion.p>

        <motion.div
          {...fadeUp(0.32)}
          className="mt-9 flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap sm:mt-10"
        >
          <a
            href="#skills"
            className="btn-primary flex min-h-12 items-center justify-center gap-2 rounded-full px-7 py-3.5 text-center font-semibold transition hover:brightness-110"
          >
            Explore my work
            <Icon icon="lucide:arrow-down-right" aria-hidden="true" className="text-lg" />
          </a>
          <a
            href="#about"
            className="flex min-h-12 items-center justify-center rounded-full border border-white/25 bg-ink/40 px-7 py-3.5 text-center font-semibold text-white transition hover:border-accent/70 hover:text-accent"
          >
            About me
          </a>
        </motion.div>

      </div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.7, ease: EASE }}
        className="relative mx-auto w-full max-w-[19rem] px-3 py-3 sm:max-w-sm sm:px-5 sm:py-5 lg:max-w-[28rem]"
      >
        {/* Aurora glow + orbital rings restored around the portrait. */}
        <div aria-hidden="true" className="portrait-glow pointer-events-none absolute inset-6 rounded-full bg-[radial-gradient(circle,rgb(147_197_200/0.28),rgb(227_211_190/0.12)_55%,transparent_72%)]" />
        {/* Square, centered rings so rotation is a true circular orbit
            around the portrait (the wrapper is taller than wide, so
            inset-0 rings were ellipses that wobbled/clipped). */}
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[106%] -translate-x-1/2 -translate-y-1/2">
          <div ref={ringOuterRef} className="orbit-ring absolute inset-0 rounded-full border border-dashed border-accent/30 will-change-transform">
            <span className="orbit-dot absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-glow" />
            <span className="orbit-dot absolute bottom-[14.6%] right-[14.6%] h-2.5 w-2.5 translate-x-1/2 translate-y-1/2 rounded-full bg-sand" />
          </div>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[97%] -translate-x-1/2 -translate-y-1/2">
          <div ref={ringInnerRef} className="orbit-ring-reverse absolute inset-0 rounded-full border border-white/10 will-change-transform">
            <span className="orbit-dot absolute right-[14.6%] top-[14.6%] h-2.5 w-2.5 -translate-y-1/2 translate-x-1/2 rounded-full bg-sand shadow-glow" />
          </div>
        </div>

        <div className="portrait-float relative">
          <div className="gradient-ring gradient-ring-animated relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-sand/90 via-sand/70 to-accent/40 shadow-soft">
            <Image
              src="/transparent-ade-min.png"
              alt="Portrait of Aidrain Alcantara"
              width={809}
              height={969}
              priority
              sizes="(min-width: 1024px) 416px, (min-width: 640px) 384px, 76vw"
              className="h-auto w-full object-cover"
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink/45 to-transparent" />
          </div>

          {/* Floating fact chips (role/skills only — no clock). */}
          <div className="chip-float absolute -left-1 top-8 flex items-center gap-2 rounded-full border border-white/15 bg-ink/85 px-3.5 py-2 text-[13px] font-semibold text-white shadow-soft sm:-left-4">
            <span aria-hidden="true" className="status-dot h-2 w-2 rounded-full bg-accent" />
            RM / Technician · OSE
          </div>
          <div className="chip-float-late absolute -right-1 bottom-10 rounded-full border border-white/15 bg-ink/85 px-3.5 py-2 text-[13px] font-semibold text-white shadow-soft sm:-right-4">
            Deluge · JavaScript · TypeScript
          </div>
        </div>
      </motion.div>

      {/* Scroll cue: desktop tall screens only (CSS-gated). */}
      <a href="#skills" aria-label="Scroll to skills" className="scroll-cue absolute bottom-6 left-1/2 -translate-x-1/2 flex-col items-center gap-1 text-accent/80 transition hover:text-accent">
        <span className="text-[11px] font-semibold uppercase tracking-[0.28em]">Scroll</span>
        <Icon icon="lucide:chevron-down" aria-hidden="true" className="text-xl" />
      </a>
    </section>
  );
}
