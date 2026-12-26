"use client";

import { motion, useReducedMotion } from "framer-motion";

import { TIMELINE } from "@/app/data/site";
import { useSectionInView } from "@/app/hooks/useSectionInView";
import Title from "../ui/Title";
import TimelineItem from "./TimelineItem";

export default function Timeline() {
  const ref = useSectionInView("experience", { threshold: 0.1 });
  const reduceMotion = useReducedMotion();

  return (
    <div ref={ref} id="experience" className="mt-24 scroll-mt-28 sm:mt-28 md:mt-36">
      <Title eyebrow="Career" index="03">
        Work experience
      </Title>

      <ol className="relative ml-2 flex flex-col gap-5 pl-8 sm:ml-5 sm:gap-6 sm:pl-14">
        <motion.span
          aria-hidden="true"
          initial={reduceMotion ? false : { scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.4, ease: [0.22, 0.61, 0.36, 1] }}
          className="absolute bottom-6 left-0 top-6 w-px origin-top bg-gradient-to-b from-accent/80 via-white/20 to-sand/40"
        />
        {TIMELINE.map((entry, index) => (
          <TimelineItem
            key={`${entry.jobTitle}-${entry.duration}`}
            {...entry}
            current={index === 0}
          />
        ))}
      </ol>
    </div>
  );
}
