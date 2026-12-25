"use client";

import { TIMELINE } from "@/app/data/site";
import { useSectionInView } from "@/app/hooks/useSectionInView";
import Title from "../ui/Title";
import TimelineItem from "./TimelineItem";

export default function Timeline() {
  const ref = useSectionInView("experience", { threshold: 0.1 });

  return (
    <div ref={ref} id="experience" className="mt-24 scroll-mt-28 sm:mt-28 md:mt-36">
      <Title eyebrow="Career" index="03">
        Work experience
      </Title>

      <ol className="relative ml-2 flex flex-col gap-5 pl-8 sm:ml-5 sm:gap-6 sm:pl-14">
        <span
          aria-hidden="true"
          className="absolute bottom-6 left-0 top-6 w-px bg-gradient-to-b from-accent/80 via-white/20 to-sand/40"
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
