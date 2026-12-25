"use client";

import { Icon } from "@iconify/react/dist/iconify.js";
import Link from "next/link";
import { PROFILE_LINKS } from "@/app/data/site";
import { useView } from "@/contexts/ViewContext";

export default function Footer() {
  const { setSectionInView } = useView();
  const year = new Date().getFullYear();

  return (
    <footer
      id="footer"
      className="flex flex-col items-center justify-center gap-x-8 gap-y-3 border-t border-white/10 py-8 text-center text-[15px] text-white/75 md:flex-row md:flex-wrap md:justify-between md:text-left"
    >
      <p>
        © {year} Aidrain Alcantara. All rights reserved.
      </p>

      <nav aria-label="Profiles">
        <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
          {PROFILE_LINKS.map((link) => (
            <li key={link.shortLabel}>
              <Link
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center px-1 underline decoration-white/30 underline-offset-4 transition hover:text-white hover:decoration-accent"
              >
                {link.shortLabel}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/contactme"
              className="inline-flex min-h-11 items-center px-1 underline decoration-white/30 underline-offset-4 transition hover:text-white hover:decoration-accent"
            >
              Contact Me
            </Link>
          </li>
        </ul>
      </nav>

      <Link
        href="#home"
        onClick={() => setSectionInView("home")}
        className="hidden min-h-11 items-center gap-1.5 font-medium uppercase tracking-wide transition hover:text-white md:inline-flex"
      >
        <Icon icon="mdi:arrow-top" className="text-xl" aria-hidden="true" />
        Scroll to top
      </Link>
    </footer>
  );
}
