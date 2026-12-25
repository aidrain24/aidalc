"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import type { TimelineEntry } from "@/app/data/site";

export default function TimelineItem({
  companyImg,
  jobTitle,
  company,
  jobType,
  duration,
  highlights,
}: TimelineEntry) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.li
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
      className="relative"
    >
      <span
        aria-hidden="true"
        className="absolute -left-7 top-2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-ink bg-accent sm:-left-12"
      />

      <div className="flex items-start gap-4 sm:gap-5">
        <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-surface sm:flex">
          <Image src={companyImg} width={34} height={34} alt="" />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <h3 className="min-w-0 break-words text-lg font-bold leading-tight sm:text-2xl">
              {jobTitle}
            </h3>
            <p className="whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[13px] font-medium text-white/80 sm:text-sm">
              {duration}
            </p>
          </div>

          <p className="mt-2 break-words font-medium text-white/90">
            {company}
            <span className="text-white/60"> · {jobType}</span>
          </p>

          <ul className="mt-4 flex max-w-prose flex-col gap-2.5 break-words leading-relaxed text-white/80">
            {highlights.map((highlight) => (
              <li key={highlight} className="relative pl-5">
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-[0.65em] h-1.5 w-1.5 rounded-full bg-accent/70"
                />
                {highlight}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.li>
  );
}
