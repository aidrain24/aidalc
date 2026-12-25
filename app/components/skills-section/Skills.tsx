"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react/dist/iconify.js";
import { PROCESS_STEPS, SKILLS } from "@/app/data/site";
import { useSectionInView } from "@/app/hooks/useSectionInView";
import AnimatedBody from "../ui/AnimatedBody";
import Title from "../ui/Title";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export default function Skills() {
  const ref = useSectionInView("skills", { threshold: 0.1 });
  const reduceMotion = useReducedMotion();

  return (
    <section
      ref={ref}
      id="skills"
      className="border-t border-white/5 py-16 sm:py-20 md:py-28"
    >
      <Title eyebrow="Skills & tools">What I&apos;ve worked with</Title>

      <AnimatedBody className="-mt-4 mb-10 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg md:-mt-6 md:mb-12">
        Most of these come from my previous role as a Junior Zoho
        Developer (Jan 2021 – Jun 2025), alongside the web tools I studied
        and still enjoy building with. This is simply a record of the
        tools I know and the kind of work I&apos;ve done.
      </AnimatedBody>

      <ul className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {SKILLS.map((skill, index) => (
          <motion.li
            key={skill.title}
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{
              duration: 0.5,
              delay: reduceMotion ? 0 : (index % 3) * 0.08,
              ease: EASE,
            }}
            className="flex flex-col rounded-3xl border border-white/10 bg-surface p-6 shadow-card transition-colors hover:border-accent/40"
          >
            <span
              aria-hidden="true"
              className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10 text-2xl text-accent"
            >
              <Icon icon={skill.icon} />
            </span>
            <h3 className="text-xl font-bold leading-tight">
              {skill.title}
            </h3>
            <p className="mt-3 flex-1 leading-relaxed text-white/80">
              {skill.description}
            </p>
            <ul
              className="mt-5 flex flex-wrap gap-2"
              aria-label={`${skill.title} includes`}
            >
              {skill.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[13px] font-medium text-white/85"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </motion.li>
        ))}
      </ul>

      <div className="mt-16 md:mt-20">
        <h3 className="text-2xl font-bold leading-tight sm:text-3xl">
          How I like to build
        </h3>
        <div aria-hidden="true" className="mt-4 h-px w-16 bg-accent/70" />

        <ol className="mt-8 grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {PROCESS_STEPS.map((step, index) => (
            <motion.li
              key={step.title}
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.5,
                delay: reduceMotion ? 0 : index * 0.08,
                ease: EASE,
              }}
              className="rounded-3xl border border-white/10 bg-white/[0.03] p-6"
            >
              <p
                aria-hidden="true"
                className="text-sm font-bold tracking-[0.2em] text-accent"
              >
                {String(index + 1).padStart(2, "0")}
              </p>
              <h4 className="mt-3 text-lg font-bold leading-snug">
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
          className="mt-10 flex min-h-12 w-full items-center justify-center rounded-full border border-white/30 px-7 py-3.5 font-semibold text-white transition hover:border-accent hover:text-accent min-[480px]:w-auto min-[480px]:inline-flex"
        >
          See my experience
        </a>
      </div>
    </section>
  );
}
