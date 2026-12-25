"use client";

import { CERTIFICATES } from "@/app/data/site";
import { useSectionInView } from "@/app/hooks/useSectionInView";
import Title from "../ui/Title";
import FolioCard from "./FolioCard";
import Timeline from "./Timeline";

export default function Works() {
  const ref = useSectionInView("work", { threshold: 0.1 });

  return (
    <section ref={ref} id="work" className="border-t border-white/5 py-16 sm:py-20 md:py-28">
      <Title eyebrow="Credentials">Certificates</Title>

      <div className="flex flex-col gap-5 sm:gap-6 md:gap-8">
        {CERTIFICATES.map((certificate) => (
          <FolioCard key={certificate.title} {...certificate} />
        ))}
      </div>

      <Timeline />
    </section>
  );
}
