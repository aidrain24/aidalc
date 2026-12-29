"use client";

import { AnimatePresence } from "framer-motion";
import { Icon } from "@iconify/react/dist/iconify.js";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_ITEMS, SOCIAL_LINKS } from "@/app/data/site";
import { useView } from "@/contexts/ViewContext";
import MobileMenu from "./MobileMenu";

export default function Header() {
  const { sectionInView } = useView();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    // Lock page scroll while the menu is open (scrollbar-gutter in
    // globals.css prevents a layout shift on Windows).
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  // Close the mobile menu if the viewport grows to the desktop nav.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  // The /contactme QR landing page is deliberately nav-free: a finder who
  // scans the code should see only who Aidrain is and how to reach him.
  // /myresume is likewise a clean document page with its own back link.
  // /dashboard is private and carries its own heading/back link.
  // /visited is an almost-fullscreen map with its own compact overlay bar.
  if (pathname === "/contactme" || pathname === "/myresume" || pathname === "/dashboard" || pathname === "/visited") return null;

  return (
    <header className="fixed left-1/2 top-[max(1rem,env(safe-area-inset-top))] z-40 w-[min(92%,1200px)] -translate-x-1/2 sm:top-[max(1.5rem,env(safe-area-inset-top))]">
      <div className="nav-rainbow-ring flex items-center justify-between gap-3 rounded-full bg-ink/90 py-2 pl-5 pr-2.5 shadow-soft sm:pl-6 sm:pr-3">
        <Link
          href={pathname === "/" ? "#home" : "/"}
          aria-label="Aidrain Alcantara 坎塔拉 — home"
          className="flex min-h-11 min-w-0 items-center gap-2.5 sm:gap-3"
        >
          <Image src="/aid-logo.svg" width={30} height={33} alt="" priority />
          <span className="hidden truncate text-[15px] font-semibold tracking-wide min-[400px]:block sm:text-base">
            Aidrain Alcantara
            <span
              lang="zh-Hant"
              className="ml-2 hidden font-medium text-sand min-[560px]:inline"
            >
              坎塔拉
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-5 text-[15px] text-white/75 xl:gap-8">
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
                    aria-current={active ? "true" : undefined}
                    className={`flex min-h-11 items-center whitespace-nowrap rounded-full px-3.5 py-2 transition hover:bg-white/[0.06] hover:text-white ${
                      active
                        ? "nav-active-glow bg-accent/15 font-semibold text-white"
                        : ""
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden flex-col items-end xl:flex">
          <div className="flex items-center gap-1">
          {SOCIAL_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.label}
              className="group flex h-10 w-10 items-center justify-center rounded-full border border-transparent text-xl text-white/80 transition duration-300 hover:-translate-y-0.5 hover:border-white/10 hover:bg-white/[0.06] hover:text-accent"
            >
              {link.image ? (
                <Image src={link.image} alt="" width={24} height={24} className="opacity-80 brightness-0 invert transition group-hover:opacity-100" />
              ) : (
                <Icon icon={link.icon ?? ""} />
              )}
            </Link>
          ))}
          </div>
          <Link
            href="/myresume"
            className="-mt-1 pr-2 text-[9px] font-medium uppercase tracking-[0.18em] text-white/15 transition hover:text-accent"
          >
            my resume
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-2xl text-white/90 transition hover:border-accent/50 hover:text-accent lg:hidden"
        >
          <Icon icon={menuOpen ? "gg:close" : "lucide:menu"} />
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} />}
      </AnimatePresence>
    </header>
  );
}
