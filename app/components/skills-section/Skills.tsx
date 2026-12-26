"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react/dist/iconify.js";
import { PROCESS_STEPS, SKILLS } from "@/app/data/site";
import { useSectionInView } from "@/app/hooks/useSectionInView";
import AnimatedBody from "../ui/AnimatedBody";
import Title from "../ui/Title";

const EASE = [0.22, 0.61, 0.36, 1] as const;

// Bento rhythm on large screens: first and last cards span wider.
const BENTO_SPAN = [
  "lg:col-span-2",
  "",
  "",
  "",
  "",
  "lg:col-span-2",
] as const;

export default function Skills() {
  const ref = useSectionInView("skills", { threshold: 0.1 });
  const reduceMotion = useReducedMotion();

  return (
    <section
      ref={ref}
      id="skills"
      className="relative border-t border-white/5 py-20 sm:py-24 md:py-32"
    >
      <Title eyebrow="Skills & tools" index="01">
        What I&apos;ve worked with
      </Title>

      <AnimatedBody className="-mt-4 mb-12 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg md:-mt-8 md:mb-14">
        Most of these come from my previous role as a Junior Zoho
        Developer (Jan 2021 – Jun 2025), alongside the web tools I studied
        and still enjoy building with. This is simply a record of the
        tools I know and the kind of work I&apos;ve done.
      </AnimatedBody>

      <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {SKILLS.map((skill, index) => (
          <motion.li
            key={skill.title}
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{
              duration: 0.55,
              delay: reduceMotion ? 0 : (index % 4) * 0.07,
              ease: EASE,
            }}
            className={`group glass-panel relative flex flex-col overflow-hidden rounded-[1.75rem] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-7 ${BENTO_SPAN[index] ?? ""}`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgb(147_197_200/0.16),transparent_65%)] opacity-0 transition duration-500 group-hover:opacity-100"
            />
            <div className="relative mb-6 flex items-start justify-between gap-4">
              <span
                aria-hidden="true"
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/30 bg-accent/10 text-2xl text-accent shadow-glow transition duration-300 group-hover:scale-105"
              >
                <Icon icon={skill.icon} />
              </span>
              <span
                aria-hidden="true"
                className="text-sm font-bold tracking-[0.2em] text-white/30"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="relative text-xl font-bold leading-tight">
              {skill.title}
            </h3>
            <p className="relative mt-3 flex-1 leading-relaxed text-white/80">
              {skill.description}
            </p>
            <ul
              className="relative mt-6 flex flex-wrap gap-2"
              aria-label={`${skill.title} includes`}
            >
              {skill.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[13px] font-medium text-white/85 transition group-hover:border-accent/25"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </motion.li>
        ))}
      </ul>

      <div className="relative mt-20 md:mt-24">
        <div className="flex items-center gap-4">
          <h3 className="shrink-0 text-2xl font-bold leading-tight sm:text-3xl">
            How I like to build
          </h3>
          <span
            aria-hidden="true"
            className="h-px min-w-8 flex-1 bg-gradient-to-r from-accent/50 via-white/15 to-transparent"
          />
        </div>

        <ol className="relative mt-10 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          <span
            aria-hidden="true"
            className="absolute left-0 right-0 top-10 hidden h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent lg:block"
          />
          {PROCESS_STEPS.map((step, index) => (
            <motion.li
              key={step.title}
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.55,
                delay: reduceMotion ? 0 : index * 0.08,
                ease: EASE,
              }}
              className="glass-panel relative rounded-[1.75rem] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <p
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-sand/40 bg-ink text-[13px] font-bold tracking-widest text-sand shadow-glow"
              >
                {String(index + 1).padStart(2, "0")}
              </p>
              <h4 className="mt-5 text-lg font-bold leading-snug">
                {step.title}
              </h4>
              <p className="mt-2 leading-relaxed text-white/80">
                {step.description}
              </p>
            </motion.li>
          ))}
        </ol>

        <a
          href="#experience"
          className="mt-12 flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-ink/40 px-7 py-3.5 font-semibold text-white transition hover:border-accent/70 hover:text-accent min-[480px]:inline-flex min-[480px]:w-auto"
        >
          See my experience
          <Icon icon="lucide:arrow-down" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
