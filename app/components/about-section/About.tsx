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
    <section ref={ref} id="about" className="relative border-t border-white/5 py-20 sm:py-24 md:py-32">
      <Title eyebrow="About" index="04">A little about me</Title>

      <div className="grid gap-8 sm:gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
        <div className="glass-panel flex max-w-prose flex-col gap-5 break-words rounded-[1.75rem] p-6 text-base leading-relaxed text-white/85 sm:gap-6 sm:p-8 sm:text-lg md:text-xl md:leading-relaxed">
          <AnimatedBody>
            I&apos;m currently an RM / Technician at Orient Semiconductor
            Electronics (OSE) in Taiwan. Previously, I worked as a Junior
            Zoho Developer at The CRM Carpenters (Jan 2021 – Jun 2025),
            where I assisted in designing and developing custom applications
            using Zoho Creator, integrated Zoho CRM and other Zoho tools
            with third-party applications, and created and optimized
            workflows, automations, and reports to support day-to-day
            business needs.
            I also provided technical support and troubleshooting for Zoho
            platform issues.
          </AnimatedBody>
          <AnimatedBody>
            My background is in computer science: I pursued a Bachelor of
            Science in Computer Science and was recognized as Best in Program
            Developer during my studies. Alongside Deluge, my web background
            includes JavaScript, TypeScript, React, Next.js, and Node.js, and
            I have also studied HTML, CSS, C++, C#, and Java.
          </AnimatedBody>
          <AnimatedBody>
            I value collaboration and problem-solving, whether in technical
            operations or software. This site is my personal portfolio — a
            place to keep track of where I&apos;ve worked, what I&apos;ve
            learned, and the tools I&apos;ve used along the way.
          </AnimatedBody>
        </div>

        <div className="flex flex-col gap-5">
          {BACKGROUND.map((item) => (
            <div
              key={item.heading}
              className="glass-panel group relative overflow-hidden rounded-[1.75rem] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-7"
            >
              <p aria-hidden="true" className="mb-4 h-1 w-10 rounded-full bg-gradient-to-r from-accent to-sand" />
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
