"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type AnimatedBodyProps = {
  children: ReactNode;
  className?: string;
};

/** Gentle fade-up for body copy; static when reduced motion is preferred. */
export default function AnimatedBody({ children, className }: AnimatedBodyProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.p
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: [0.22, 0.61, 0.36, 1] }}
    >
      {children}
    </motion.p>
  );
}
