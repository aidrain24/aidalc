"use client";

import { CERTIFICATES } from "@/app/data/site";
import { useSectionInView } from "@/app/hooks/useSectionInView";
import Title from "../ui/Title";
import FolioCard from "./FolioCard";
import Timeline from "./Timeline";

export default function Works() {
  const ref = useSectionInView("work", { threshold: 0.1 });

  return (
    <section
      ref={ref}
      id="work"
      className="relative border-t border-white/5 py-16 sm:py-20 md:py-24"
    >
      <Title eyebrow="Credentials" index="02">
        Certificates
      </Title>

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
        {CERTIFICATES.map((certificate, index) => (
          <FolioCard
            key={certificate.title}
            {...certificate}
            featured={index === 0}
          />
        ))}
      </div>

      <Timeline />
    </section>
  );
}
