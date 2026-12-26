"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import type { TimelineEntry } from "@/app/data/site";

type TimelineItemProps = TimelineEntry & { current?: boolean };

export default function TimelineItem({
  companyImg,
  jobTitle,
  company,
  jobType,
  duration,
  highlights,
  current = false,
}: TimelineItemProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.li
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: [0.22, 0.61, 0.36, 1] }}
      className="relative"
    >
      <span
        aria-hidden="true"
        className={`absolute -left-8 top-8 z-10 flex h-4 w-4 -translate-x-1/2 items-center justify-center rounded-full border-2 sm:-left-14 ${
          current
            ? "node-halo border-accent bg-accent shadow-glow"
            : "border-white/30 bg-ink"
        }`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${current ? "bg-ink" : "bg-accent/80"}`} />
      </span>

      <article
        className={`glass-panel fx-card rounded-[1.75rem] p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-lift sm:p-7 ${
          current ? "gradient-ring" : ""
        }`}
      >
        <div className="flex items-start gap-4 sm:gap-5">
          <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] sm:flex">
            <Image src={companyImg} width={34} height={34} alt="" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h3 className="min-w-0 break-words text-lg font-bold leading-tight sm:text-2xl">
                {jobTitle}
              </h3>
              {current ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
                  <span aria-hidden="true" className="status-dot h-1.5 w-1.5 rounded-full bg-accent" />
                  Current
                </span>
              ) : null}
              <p className="whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[13px] font-medium text-white/80 sm:ml-auto sm:text-sm">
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
                    className="absolute left-0 top-[0.62em] h-1.5 w-1.5 rotate-45 bg-accent/80"
                  />
                  {highlight}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </article>
    </motion.li>
  );
}
