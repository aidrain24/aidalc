"use client";

import Link from "next/link";
import { RESUME_URL } from "@/app/data/site";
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
    <section ref={ref} id="about" className="border-t border-white/5 py-16 sm:py-20 md:py-28">
      <Title eyebrow="About">Current Role and Zoho Background</Title>

      <div className="grid gap-8 sm:gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
        <div className="flex max-w-prose flex-col gap-5 break-words text-base leading-relaxed text-white/85 sm:gap-6 sm:text-lg md:text-xl md:leading-relaxed">
          <AnimatedBody>
            I&apos;m currently an RM / Technician at Orient Semiconductor
            Electronics (OSE) in Taiwan. Previously, I worked as a Junior
            Zoho Developer at The CRM Carpenters (Jan 2021 – Jun 2025),
            where I assisted in designing and developing custom applications
            using Zoho Creator, integrated Zoho CRM and other Zoho tools
            with third-party applications, and created and optimized
            workflows, automations, and reports to meet client requirements.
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
            I value collaboration and problem-solving in both technical
            operations and software projects, and I&apos;m open to remote
            Zoho freelance or part-time work. To learn more, see{" "}
            <Link
              href={RESUME_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent underline decoration-accent/50 underline-offset-4 transition hover:decoration-accent"
            >
              my résumé
            </Link>
            .
          </AnimatedBody>
        </div>

        <div className="flex flex-col gap-5">
          {BACKGROUND.map((item) => (
            <div
              key={item.heading}
              className="rounded-3xl border border-white/10 bg-surface p-5 shadow-card sm:p-6"
            >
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
