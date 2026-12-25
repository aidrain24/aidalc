"use client";

import { syne } from "@/app/fonts";
import AnimatedTitle from "./AnimatedTitle";

type TitleProps = {
  children: string;
  eyebrow?: string;
};

/** Consistent section heading: small accent eyebrow, then the title. */
export default function Title({ children, eyebrow }: TitleProps) {
  return (
    <div className="mb-8 sm:mb-10 md:mb-14">
      {eyebrow ? (
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.22em] text-accent">
          {eyebrow}
        </p>
      ) : null}
      <AnimatedTitle
        className={`${syne.className} break-words text-[2rem] font-bold leading-tight sm:text-4xl md:text-5xl`}
      >
        {children}
      </AnimatedTitle>
      <div aria-hidden="true" className="mt-5 h-px w-16 bg-accent/70" />
    </div>
  );
}
