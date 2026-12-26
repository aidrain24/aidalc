"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react/dist/iconify.js";
import Image from "next/image";
import Link from "next/link";
import { NAV_ITEMS, SOCIAL_LINKS } from "@/app/data/site";
import { useView } from "@/contexts/ViewContext";
import { usePathname } from "next/navigation";

export default function MobileMenu({ onClose }: { onClose: () => void }) {
  const { sectionInView } = useView();
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      id="mobile-menu"
      initial={reduceMotion ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="gradient-ring mt-3 max-h-[calc(100dvh-7.5rem)] overflow-y-auto overscroll-contain rounded-[1.75rem] bg-ink/95 p-4 shadow-soft sm:p-5 lg:hidden"
    >
      <nav aria-label="Primary">
        <ul className="flex flex-col">
          {NAV_ITEMS.map((item) => {
            const active =
              item.section === "play"
                ? pathname === "/play"
                : pathname === "/" && sectionInView === item.section;
            const href =
              item.href.startsWith("#") && pathname !== "/"
                ? `/${item.href}`
                : item.href;
            return (
              <li key={item.section}>
                <Link
                  href={href}
                  onClick={onClose}
                  aria-current={active ? "true" : undefined}
                  className={`flex min-h-12 items-center justify-between gap-3 rounded-2xl px-4 py-3 text-lg transition hover:bg-white/[0.06] ${
                    active
                      ? "bg-accent/15 font-semibold text-white shadow-[inset_0_0_0_1px_rgb(147_197_200/0.35)]"
                      : "text-white/80"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full bg-accent"
                    />
                  )}
                </Link>
              </li>
            );
          })}
          <li>
            <Link
              href="/guestbook"
              onClick={onClose}
              className="flex min-h-12 items-center justify-between gap-3 rounded-2xl px-4 py-3 text-lg text-white/80 transition hover:bg-white/[0.06]"
            >
              Guestbook 📖
            </Link>
          </li>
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
            className="flex h-12 flex-1 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-2xl text-white/90 transition hover:border-accent/50 hover:text-accent"
          >
            {link.image ? (
              <Image src={link.image} alt="" width={28} height={28} className="opacity-80 brightness-0 invert transition group-hover:opacity-100" />
            ) : (
              <Icon icon={link.icon ?? ""} />
            )}
          </Link>
        ))}
      </div>
      <Link
        href="/myresume"
        onClick={onClose}
        className="mt-2 block text-center text-[9px] font-medium uppercase tracking-[0.18em] text-white/15 transition hover:text-accent"
      >
        my resume
      </Link>
    </motion.div>
  );
}
