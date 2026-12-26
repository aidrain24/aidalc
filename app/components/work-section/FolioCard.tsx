"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react/dist/iconify.js";
import Image from "next/image";
import Link from "next/link";
import type { Certificate } from "@/app/data/site";
import Tag from "./Tag";

type FolioCardProps = Certificate & { featured?: boolean };

export default function FolioCard({
  title,
  img,
  gitLink,
  liveLink,
  about,
  stack,
  featured = false,
}: FolioCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, ease: [0.22, 0.61, 0.36, 1] }}
      className={`group glass-panel fx-card relative flex flex-col overflow-hidden rounded-[1.75rem] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-6 ${
        featured ? "lg:col-span-2 lg:grid lg:grid-cols-12 lg:gap-8 lg:p-7" : ""
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -top-20 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgb(147_197_200/0.16),transparent_65%)] opacity-0 transition duration-500 group-hover:opacity-100"
      />
      <div
        className={`relative aspect-[16/10] overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] ${
          featured ? "lg:col-span-5 lg:aspect-auto lg:min-h-[17rem]" : ""
        }`}
      >
        <Image
          src={img}
          alt={`${title} certificate`}
          fill
          sizes={
            featured
              ? "(min-width: 1024px) 460px, 88vw"
              : "(min-width: 1024px) 540px, 88vw"
          }
          className="object-contain p-4 transition duration-500 group-hover:scale-[1.03]"
        />
        <span
          aria-hidden="true"
          className="absolute left-4 top-4 rounded-full border border-white/15 bg-ink/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-sand"
        >
          Certificate
        </span>
      </div>

      <div
        className={`relative flex flex-1 flex-col justify-center gap-4 pt-6 ${
          featured ? "lg:col-span-7 lg:pt-0" : ""
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <h3 className="min-w-0 break-words text-[1.55rem] font-bold leading-tight sm:text-3xl">
            {title}
          </h3>
          {(liveLink || gitLink) && (
            <div className="flex shrink-0 gap-2">
              {liveLink && (
                <Link
                  href={liveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${title} live demo`}
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 text-xl transition hover:border-accent hover:text-accent"
                >
                  <Icon icon="line-md:external-link-rounded" />
                </Link>
              )}
              {gitLink && (
                <Link
                  href={gitLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${title} GitHub repository`}
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 text-xl transition hover:border-accent hover:text-accent"
                >
                  <Icon icon="mingcute:github-line" />
                </Link>
              )}
            </div>
          )}
        </div>

        <p className="max-w-prose break-words leading-relaxed text-white/80">{about}</p>

        <ul className="mt-auto flex flex-wrap gap-2 pt-1" aria-label={`${title} skills`}>
          {stack.map((tech) => (
            <Tag key={tech}>{tech}</Tag>
          ))}
        </ul>
      </div>
    </motion.article>
  );
}
