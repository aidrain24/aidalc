"use client";

import { useEffect } from "react";
import { useInView } from "react-intersection-observer";
import { useView } from "@/contexts/ViewContext";

/** Marks `section` as the active nav item while it is on screen. */
export function useSectionInView(
  section: string,
  options?: { threshold?: number; rootMargin?: string },
) {
  const { setSectionInView } = useView();
  const { ref, inView } = useInView({
    threshold: options?.threshold ?? 0.2,
    rootMargin: options?.rootMargin ?? "-100px 0px",
  });

  useEffect(() => {
    if (inView) setSectionInView(section);
  }, [inView, section, setSectionInView]);

  return ref;
}
