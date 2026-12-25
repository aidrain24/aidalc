"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react/dist/iconify.js";
import Image from "next/image";
import { FACTS } from "@/app/data/site";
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

  // Pause the continuous name animation while the hero is off-screen so
  // the loop costs nothing when scrolled away. Starts visible so the
  // entrance plays immediately (and SSR/no-JS shows the final state).
  const nameRef = useRef<HTMLSpanElement>(null);
  const [nameVisible, setNameVisible] = useState(true);
  useEffect(() => {
    const el = nameRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setNameVisible(entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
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
        className="aurora-blob pointer-events-none absolute -left-32 top-24 -z-10 h-80 w-80 rounded-full bg-accent/10 blur-3xl"
      />

      <div className="min-w-0">
        <motion.p
          {...fadeUp(0)}
          className="mb-6 inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] py-2 pl-3.5 pr-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-white/80 backdrop-blur sm:text-[13px]"
        >
          <span aria-hidden="true" className="status-dot h-2 w-2 shrink-0 rounded-full bg-accent" />
          <span className="truncate">Taiwan · UTC+8 — personal portfolio</span>
        </motion.p>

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
          <span
            ref={nameRef}
            aria-hidden="true"
            className={`hero-name${nameVisible ? "" : " hero-name--paused"}`}
          >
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
          Previously a Junior Zoho Developer at The CRM Carpenters
          (Jan 2021–Jun 2025), where I built Zoho CRM and Creator solutions
          with Deluge automations and integrations, backed by JavaScript,
          TypeScript, React, and Next.js.
        </motion.p>

        <motion.p
          {...fadeUp(0.24)}
          className="mt-5 max-w-xl border-l-2 border-accent/50 pl-4 text-base leading-relaxed text-white/70 sm:text-lg"
        >
          This is my personal portfolio — a record of my work, my
          background, and the tools I&apos;ve used along the way.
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
            className="flex min-h-12 items-center justify-center rounded-full border border-white/25 bg-white/[0.03] px-7 py-3.5 text-center font-semibold text-white backdrop-blur transition hover:border-accent/70 hover:text-accent"
          >
            About me
          </a>
        </motion.div>

        <motion.dl
          {...fadeUp(0.4)}
          className="mt-12 grid grid-cols-1 gap-3 min-[560px]:grid-cols-3"
        >
          {FACTS.map((fact) => (
            <div
              key={fact.label}
              className="glass-panel rounded-2xl px-4 py-3.5"
            >
              <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent/90">
                {fact.label}
              </dt>
              <dd className="mt-1 font-medium leading-snug text-white/90">
                {fact.value}
              </dd>
            </div>
          ))}
        </motion.dl>
      </div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.7, ease: EASE }}
        className="relative mx-auto w-full max-w-[19rem] sm:max-w-sm lg:max-w-[26rem]"
      >
        {/* Orbital rings + glow behind the portrait frame. */}
        <div
          aria-hidden="true"
          className="aurora-blob pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[115%] w-[115%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(147_197_200/0.22),transparent_65%)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="orbit-ring pointer-events-none absolute -inset-3 rounded-full border border-dashed border-accent/25 min-[400px]:-inset-5 sm:-inset-8"
        >
          <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-sand" />
        </div>
        <div
          aria-hidden="true"
          className="orbit-ring-reverse pointer-events-none absolute -inset-10 hidden rounded-full border border-white/[0.07] sm:block"
        >
          <span className="absolute bottom-[12%] right-[6%] h-1.5 w-1.5 rounded-full bg-accent" />
        </div>

        <div className="gradient-ring relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-sand/90 via-sand/70 to-accent/40 shadow-soft">
          <Image
            src="/transparent-ade-min.png"
            alt="Portrait of Aidrain Alcantara"
            width={809}
            height={969}
            priority
            sizes="(min-width: 1024px) 416px, (min-width: 640px) 384px, 76vw"
            className="h-auto w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink/45 to-transparent"
          />
        </div>

        {/* Floating fact chips (decorative duplicates of hero facts). */}
        <div
          aria-hidden="true"
          className="chip-float absolute -left-3 top-8 rounded-2xl border border-white/10 bg-ink/85 px-3.5 py-2.5 shadow-card sm:-left-8"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
            Currently
          </p>
          <p className="mt-0.5 whitespace-nowrap text-sm font-semibold text-white">
            RM / Technician · OSE
          </p>
        </div>
        <div
          aria-hidden="true"
          className="chip-float-late absolute -right-2 bottom-10 rounded-2xl border border-white/10 bg-ink/85 px-3.5 py-2.5 shadow-card sm:-right-6"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-sand">
            Background
          </p>
          <p className="mt-0.5 whitespace-nowrap text-sm font-semibold text-white">
            Zoho Developer · 2021–2025
          </p>
        </div>
      </motion.div>

      <motion.a
        {...fadeUp(0.55)}
        href="#skills"
        aria-label="Scroll to skills"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-white/50 transition hover:text-accent lg:flex [@media(max-height:860px)]:lg:hidden"
      >
        Scroll
        <span aria-hidden="true" className="h-10 w-px bg-gradient-to-b from-accent/70 to-transparent" />
      </motion.a>
    </section>
  );
}
