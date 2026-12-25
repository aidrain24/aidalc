"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react/dist/iconify.js";
import Image from "next/image";
import Link from "next/link";
import type { Certificate } from "@/app/data/site";
import Tag from "./Tag";

export default function FolioCard({
  title,
  img,
  gitLink,
  liveLink,
  about,
  stack,
}: Certificate) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, ease: [0.22, 0.61, 0.36, 1] }}
      className="group grid gap-5 rounded-3xl border border-white/10 bg-surface p-5 shadow-card transition-colors hover:border-accent/40 sm:gap-6 sm:p-7 lg:grid-cols-12 lg:gap-10"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-white/5 sm:aspect-[4/3] lg:col-span-5">
        <Image
          src={img}
          alt={`${title} certificate`}
          fill
          sizes="(min-width: 1024px) 460px, (min-width: 640px) 88vw, 84vw"
          className="object-contain p-3 transition duration-500 group-hover:scale-[1.02]"
        />
      </div>

      <div className="flex flex-col justify-center gap-4 lg:col-span-7">
        <div className="flex items-start justify-between gap-4">
          <h3 className="min-w-0 break-words text-[1.65rem] font-bold leading-tight sm:text-3xl">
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

        <ul className="flex flex-wrap gap-2" aria-label={`${title} skills`}>
          {stack.map((tech) => (
            <Tag key={tech}>{tech}</Tag>
          ))}
        </ul>
      </div>
    </motion.article>
  );
}
