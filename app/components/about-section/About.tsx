"use client";

import { useSectionInView } from "@/app/hooks/useSectionInView";
import AnimatedBody from "../ui/AnimatedBody";
import Title from "../ui/Title";

const BACKGROUND = [
  {
    heading: "Zoho Background",
    body: "Zoho CRM, Zoho Creator, Deluge, workflows and automations, reports, third-party integrations, technical support and troubleshooting.",
  },
  {
    heading: "Web Background",
    body: "JavaScript (ES6+), TypeScript, React, Next.js, Node.js, HTML5, CSS3, Tailwind CSS, Git/GitHub.",
  },
];

export default function About() {
  const ref = useSectionInView("about", { threshold: 0.2 });

  return (
    <section ref={ref} id="about" className="relative border-t border-white/5 py-16 sm:py-20 md:py-24">
      <Title eyebrow="About" index="04">A little about me</Title>

      <div className="grid gap-8 sm:gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
        <div className="glass-panel fx-card flex max-w-prose flex-col gap-5 break-words rounded-[1.75rem] p-6 text-base leading-relaxed text-white/85 sm:gap-6 sm:p-8 sm:text-lg md:text-xl md:leading-relaxed">
          <AnimatedBody>
            I&apos;m an RM / Technician at Orient Semiconductor
            Electronics (OSE) in Taiwan. Before that, I was a Junior Zoho
            Developer at The CRM Carpenters (2021–2025), building Creator
            apps, CRM integrations, automations, and reports, and
            supporting users on the Zoho platform.
          </AnimatedBody>
          <AnimatedBody>
            I studied Computer Science and was recognized as Best in
            Program Developer. Beyond Deluge, I work with JavaScript,
            TypeScript, React, Next.js, and Node.js, and have studied
            HTML, CSS, C++, C#, and Java.
          </AnimatedBody>
          <AnimatedBody>
            Whether in technical operations or software, I value clear
            problem-solving and teamwork. This site is my personal record
            of where I&apos;ve worked and what I&apos;ve learned.
          </AnimatedBody>
        </div>

        <div className="flex flex-col gap-5">
          {BACKGROUND.map((item) => (
            <div
              key={item.heading}
              className="glass-panel fx-card group relative overflow-hidden rounded-[1.75rem] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-7"
            >
              <p aria-hidden="true" className="mb-4 h-1 w-10 origin-left rounded-full bg-gradient-to-r from-accent to-sand transition duration-500 group-hover:scale-x-[2.2]" />
              <h3 className="mb-3 text-lg font-bold">{item.heading}</h3>
              <AnimatedBody className="leading-relaxed text-white/80">
                {item.body}
              </AnimatedBody>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
