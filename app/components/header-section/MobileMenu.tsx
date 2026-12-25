"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react/dist/iconify.js";
import Image from "next/image";
import Link from "next/link";
import { NAV_ITEMS, SOCIAL_LINKS } from "@/app/data/site";
import { useView } from "@/contexts/ViewContext";

export default function MobileMenu({ onClose }: { onClose: () => void }) {
  const { sectionInView } = useView();
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      id="mobile-menu"
      initial={reduceMotion ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="mt-3 rounded-2xl border border-white/10 bg-surface/95 p-5 shadow-soft backdrop-blur sm:hidden"
    >
      <nav aria-label="Primary">
        <ul className="flex flex-col">
          {NAV_ITEMS.map((item) => {
            const active = sectionInView === item.section;
            return (
              <li key={item.section}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  aria-current={active ? "true" : undefined}
                  className={`block rounded-xl px-3 py-3 text-lg transition hover:bg-white/5 ${
                    active ? "font-semibold text-white" : "text-white/80"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-4 flex gap-2 border-t border-white/10 pt-4">
        {SOCIAL_LINKS.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.label}
            className="flex h-12 flex-1 items-center justify-center rounded-xl bg-white/5 text-2xl text-white/90 transition hover:bg-white/10"
          >
            {link.image ? (
              <Image src={link.image} alt="" width={28} height={28} />
            ) : (
              <Icon icon={link.icon ?? ""} />
            )}
          </Link>
        ))}
      </div>
    </motion.div>
  );
}
