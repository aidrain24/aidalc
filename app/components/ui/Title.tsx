"use client";

import { syne } from "@/app/fonts";
import AnimatedTitle from "./AnimatedTitle";

type TitleProps = {
  children: string;
  eyebrow?: string;
  index?: string;
};

/**
 * Section heading: numbered eyebrow with a fading rule, then the title.
 * The number is decorative (aria-hidden); the heading text carries meaning.
 */
export default function Title({ children, eyebrow, index }: TitleProps) {
  return (
    <div className="mb-10 sm:mb-12 md:mb-16">
      <div className="mb-4 flex items-center gap-3 sm:gap-4">
        {index ? (
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/35 bg-accent/10 text-[12px] font-bold tracking-widest text-accent"
          >
            {index}
          </span>
        ) : null}
        {eyebrow ? (
          <p className="shrink-0 text-[13px] font-semibold uppercase tracking-[0.24em] text-accent sm:text-sm">
            {eyebrow}
          </p>
        ) : null}
        <span
          aria-hidden="true"
          className="h-px min-w-8 flex-1 bg-gradient-to-r from-accent/50 via-white/15 to-transparent"
        />
        <span
          aria-hidden="true"
          className="hidden h-1.5 w-1.5 rotate-45 bg-sand/80 sm:block"
        />
      </div>
      <AnimatedTitle
        className={`${syne.className} break-words text-[2.1rem] font-bold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl`}
      >
        {children}
      </AnimatedTitle>
    </div>
  );
}
