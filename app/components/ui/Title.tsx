"use client";

import { motion, useReducedMotion } from "framer-motion";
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
  const reduceMotion = useReducedMotion();
  return (
    <div className="mb-10 sm:mb-12 md:mb-16">
      <div className="mb-4 flex items-center gap-3 sm:gap-4">
        {index ? (
          <motion.span
            aria-hidden="true"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.6 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45, ease: [0.22, 0.61, 0.36, 1] }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/35 bg-accent/10 text-[12px] font-bold tracking-widest text-accent shadow-glow"
          >
            {index}
          </motion.span>
        ) : null}
        {eyebrow ? (
          <p className="shrink-0 text-[13px] font-semibold uppercase tracking-[0.24em] text-accent sm:text-sm">
            {eyebrow}
          </p>
        ) : null}
        <motion.span
          aria-hidden="true"
          initial={reduceMotion ? false : { scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 0.61, 0.36, 1] }}
          className="h-px min-w-8 flex-1 origin-left bg-gradient-to-r from-accent/60 via-white/15 to-transparent"
        />
        <span aria-hidden="true" className="diamond-spin hidden h-1.5 w-1.5 bg-sand/80 sm:block" />
      </div>
      <AnimatedTitle
        className={`${syne.className} break-words text-[2.1rem] font-bold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl`}
      >
        {children}
      </AnimatedTitle>
    </div>
  );
}
