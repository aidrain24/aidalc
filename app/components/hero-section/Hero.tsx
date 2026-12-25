"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { FACTS } from "@/app/data/site";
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
      className="grid items-center gap-10 pb-16 pt-32 sm:gap-12 sm:pb-20 sm:pt-40 lg:min-h-dvh lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:pb-24"
    >
      <div className="min-w-0">
        <motion.p
          {...fadeUp(0)}
          className="mb-4 text-[13px] font-semibold uppercase tracking-[0.22em] text-accent sm:mb-5 sm:text-sm"
        >
          Hello, I&apos;m
        </motion.p>

        <motion.h1
          {...fadeUp(0.08)}
          className={`${syne.className} text-[clamp(2.3rem,11vw,3.75rem)] font-bold leading-[1.08]`}
        >
          Aidrain Alcantara
          <span className="mt-3 block text-[clamp(1.35rem,6vw,2.3rem)] font-semibold leading-snug text-white/90">
            RM / Technician at OSE, Taiwan
          </span>
        </motion.h1>

        <motion.p
          {...fadeUp(0.16)}
          className="mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:mt-7 sm:text-lg md:text-xl"
        >
          Previously a Junior Zoho Developer at The CRM Carpenters
          (Jan 2021–Jun 2025), where I built Zoho CRM and Creator solutions
          with Deluge automations and integrations, backed by JavaScript,
          TypeScript, React, and Next.js.
        </motion.p>

        <motion.p
          {...fadeUp(0.24)}
          className="mt-5 inline-flex max-w-full items-center gap-2.5 rounded-full border border-accent/30 bg-accent/10 px-4 py-2 text-sm font-medium text-white sm:text-[15px]"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-accent"
          />
          Based in Taiwan · Open to remote Zoho freelance or part-time work
        </motion.p>

        <motion.div
          {...fadeUp(0.32)}
          className="mt-8 flex flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap sm:mt-9"
        >
          <a
            href="#services"
            className="flex min-h-12 items-center justify-center rounded-full bg-white px-6 py-3 text-center font-semibold text-ink transition hover:bg-sand"
          >
            What I can help with
          </a>
          <a
            href="#contact"
            className="flex min-h-12 items-center justify-center rounded-full border border-white/30 px-6 py-3 text-center font-semibold text-white transition hover:border-accent hover:text-accent"
          >
            Contact
          </a>
        </motion.div>

        <motion.dl
          {...fadeUp(0.4)}
          className="mt-10 grid grid-cols-1 gap-4 border-t border-white/10 pt-6 min-[560px]:grid-cols-3 min-[560px]:gap-6"
        >
          {FACTS.map((fact) => (
            <div
              key={fact.label}
              className="flex items-baseline justify-between gap-4 min-[560px]:flex-col min-[560px]:items-start min-[560px]:justify-start min-[560px]:gap-1"
            >
              <dt className="shrink-0 text-[12px] font-semibold uppercase tracking-[0.18em] text-white/55">
                {fact.label}
              </dt>
              <dd className="text-right font-medium text-white/90 min-[560px]:text-left">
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
        className="relative mx-auto w-full max-w-[19rem] sm:max-w-sm lg:max-w-none"
      >
        <div
          aria-hidden="true"
          className="absolute -inset-2 rounded-[2rem] border border-white/10 sm:-inset-3"
        />
        <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-gradient-to-b from-sand/90 via-sand/70 to-accent/40 shadow-soft">
          <Image
            src="/transparent-ade-min.png"
            alt="Portrait of Aidrain Alcantara"
            width={809}
            height={969}
            priority
            sizes="(min-width: 1024px) 420px, (min-width: 640px) 384px, 76vw"
            className="h-auto w-full object-cover"
          />
        </div>
      </motion.div>
    </section>
  );
}
