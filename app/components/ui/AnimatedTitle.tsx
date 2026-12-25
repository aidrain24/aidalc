"use client";

import { motion, useReducedMotion } from "framer-motion";

type AnimatedTitleProps = {
  children: string;
  className?: string;
};

/** Section heading with a single, calm reveal (no per-character motion). */
export default function AnimatedTitle({ children, className }: AnimatedTitleProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.h2
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: [0.22, 0.61, 0.36, 1] }}
    >
      {children}
    </motion.h2>
  );
}
