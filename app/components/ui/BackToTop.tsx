"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useEffect, useState } from "react";

/**
 * Floating back-to-top button, shown after scrolling. Sits above the
 * Crisp chat bubble in the bottom-right corner (bottom-24 clears its
 * height plus margin) so the two never overlap.
 */
export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 640);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          aria-label="Back to top"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: reduceMotion ? "auto" : "smooth",
            })
          }
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: 12 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="fixed bottom-24 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-accent/30 bg-ink/80 text-xl text-white shadow-glow backdrop-blur-lg transition hover:-translate-y-0.5 hover:border-accent hover:text-accent sm:right-6"
          style={{
            marginBottom: "env(safe-area-inset-bottom)",
            marginRight: "env(safe-area-inset-right)",
          }}
        >
          <Icon icon="lucide:arrow-up" aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
