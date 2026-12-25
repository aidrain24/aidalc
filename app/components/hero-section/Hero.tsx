"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { syne } from "@/app/fonts";
import { useSectionInView } from "@/app/hooks/useSectionInView";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export default function Hero() {
  const ref = useSectionInView("home", { threshold: 0.4 });
  const reduceMotion = useReducedMotion();

  const fadeUp = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.6, ease: EASE },
  });

  return (
    <section
      ref={ref}
      id="home"
      className="grid items-center gap-12 pb-20 pt-36 sm:pt-40 lg:min-h-dvh lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:pb-24"
    >
      <div>
        <motion.p
          {...fadeUp(0)}
          className="mb-5 text-sm font-semibold uppercase tracking-[0.22em] text-accent"
        >
          Hello, I&apos;m
        </motion.p>

        <motion.h1
          {...fadeUp(0.08)}
          className={`${syne.className} text-4xl font-bold leading-[1.08] sm:text-5xl xl:text-6xl`}
        >
          Aidrain Alcantara
          <span className="mt-3 block text-[0.62em] font-semibold leading-snug text-white/90">
            RM / Technician at OSE, Taiwan
          </span>
        </motion.h1>

        <motion.p
          {...fadeUp(0.16)}
          className="mt-7 max-w-xl text-lg leading-relaxed text-white/80 md:text-xl"
        >
          Previously a Junior Zoho Developer at The CRM Carpenters
          (Jan 2021–Jun 2025), where I built Zoho CRM and Creator solutions
          with Deluge automations and integrations, backed by JavaScript,
          TypeScript, React, and Next.js.
        </motion.p>

        <motion.p
          {...fadeUp(0.24)}
          className="mt-5 inline-flex items-center gap-2.5 rounded-full border border-accent/30 bg-accent/10 px-4 py-2 text-[15px] font-medium text-white"
        >
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
          Based in Taiwan · Open to remote Zoho freelance or part-time work
        </motion.p>

        <motion.div {...fadeUp(0.32)} className="mt-9 flex flex-wrap gap-3">
          <a
            href="#work"
            className="rounded-full bg-white px-6 py-3 font-semibold text-ink transition hover:bg-sand"
          >
            See past Zoho work
          </a>
          <a
            href="#contact"
            className="rounded-full border border-white/30 px-6 py-3 font-semibold text-white transition hover:border-accent hover:text-accent"
          >
            Contact
          </a>
        </motion.div>
      </div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.7, ease: EASE }}
        className="relative mx-auto w-full max-w-sm lg:max-w-none"
      >
        <div
          aria-hidden="true"
          className="absolute -inset-3 rounded-[2rem] border border-white/10"
        />
        <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-gradient-to-b from-sand/90 via-sand/70 to-accent/40 shadow-soft">
          <Image
            src="/transparent-ade-min.png"
            alt="Portrait of Aidrain Alcantara"
            width={809}
            height={969}
            priority
            sizes="(min-width: 1024px) 420px, 80vw"
            className="h-auto w-full object-cover"
          />
        </div>
      </motion.div>
    </section>
  );
}
