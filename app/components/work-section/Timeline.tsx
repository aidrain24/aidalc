"use client";

import { TIMELINE } from "@/app/data/site";
import { useSectionInView } from "@/app/hooks/useSectionInView";
import Title from "../ui/Title";
import TimelineItem from "./TimelineItem";

export default function Timeline() {
  const ref = useSectionInView("experience", { threshold: 0.1 });

  return (
    <div ref={ref} id="experience" className="mt-20 scroll-mt-28 sm:mt-24 md:mt-32">
      <Title eyebrow="Career">Work experience</Title>

      <ol className="relative ml-1 flex flex-col gap-10 border-l border-white/10 pl-7 sm:ml-4 sm:gap-12 sm:pl-12">
        {TIMELINE.map((entry) => (
          <TimelineItem key={`${entry.jobTitle}-${entry.duration}`} {...entry} />
        ))}
      </ol>
    </div>
  );
}
