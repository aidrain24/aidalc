import type { Metadata } from "next";
import Link from "next/link";
import { RESUME } from "./resumeData";
import ResumeActions from "./ResumeActions";

/**
 * /myresume — Aidrain's previous resume recreated as one printable
 * A4 sheet on this page only, with a PDF download below it.
 * Contains personal information, so like /contactme it is noindex
 * and excluded from the sitemap; reachable by direct link only.
 */
export const metadata: Metadata = {
  title: "Resume — Aidrain Alcantara",
  description: "The resume of Aidrain Alcantara.",
  robots: {
    index: false,
    follow: false,
  },
};

function SectionHeading({ children }: { children: string }) {
  return (
    <h3 className="border-b border-[#c9a86a] pb-[0.45cqw] text-[1.55cqw] font-bold uppercase tracking-[0.22em] text-[#296b73]">
      {children}
    </h3>
  );
}

interface EntryProps {
  title: string;
  organization: string;
  location: string;
  dates: string;
}

function Entry({ title, organization, location, dates }: EntryProps) {
  const meta = [location, dates].filter(Boolean).join("  ·  ");
  return (
    <li className="relative pl-[2cqw]">
      <span
        aria-hidden="true"
        className="absolute left-0 top-[0.75cqw] h-[0.85cqw] w-[0.85cqw] rounded-full bg-[#c9a86a]"
      />
      <p className="text-[1.58cqw] font-bold leading-snug">{title}</p>
      {organization ? (
        <p className="text-[1.45cqw] leading-snug">{organization}</p>
      ) : null}
      <p className="text-[1.38cqw] leading-snug text-[#5d585e]">{meta}</p>
    </li>
  );
}

export default function MyResumePage() {
  return (
    <main id="main-content" className="resume-page pb-16 pt-8 sm:pt-12">
      <div className="no-print mx-auto mb-6 flex w-full max-w-[820px] items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/12 bg-white/5 px-4 py-2 text-sm font-medium text-white/85 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93c5c8]"
        >
          <span aria-hidden="true">←</span> aidra.in
        </Link>
        <h1 className="text-right text-lg font-semibold tracking-wide text-white sm:text-xl">
          My Resume{" "}
          <span lang="zh-Hant" className="font-medium text-[#e3d3be]">
            · 我的履歷
          </span>
        </h1>
      </div>

      {/* The printable sheet: A4 ratio, scales with its container so
          the layout never breaks — type is sized in container units. */}
      <article
        aria-label={`Resume of ${RESUME.name}`}
        className="resume-sheet relative mx-auto aspect-[210/297] w-full max-w-[820px] overflow-hidden bg-[#fffdf7] text-[#211c22] shadow-[0_30px_80px_rgba(0,0,0,0.55)] [container-type:inline-size]"
      >
        {/* Double-rule border with corner accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2.6%] border-[0.22cqw] border-[#a8874f]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3.7%] border border-[#296b73]"
        />

        <div className="relative flex h-full flex-col px-[7.5%] pb-[6%] pt-[6.5%]">
          <header className="text-center">
            <h2 className="font-serif text-[4.9cqw] font-bold leading-none tracking-tight">
              {RESUME.name}
            </h2>
            <p className="mt-[1.6cqw] text-[1.5cqw] font-bold uppercase tracking-[0.34em] text-[#296b73]">
              {RESUME.titleLine}
            </p>
            <div
              aria-hidden="true"
              className="mx-auto mt-[2cqw] flex w-[86%] items-center gap-[1.2cqw]"
            >
              <span className="h-[0.28cqw] flex-1 bg-[#296b73]" />
              <span className="h-[0.9cqw] w-[0.9cqw] rounded-full bg-[#c9a86a]" />
              <span className="h-[0.28cqw] flex-1 bg-[#c9a86a]" />
            </div>
          </header>

          <div className="mt-[3.2cqw] flex min-h-0 flex-1">
            {/* Left sidebar */}
            <div className="w-[33%] shrink-0 bg-[#f6f1e6] px-[2.4cqw] py-[2.2cqw]">
              <section aria-label="Contact">
                <SectionHeading>Contact</SectionHeading>
                <ul className="mt-[1.4cqw] space-y-[0.72cqw] text-[1.38cqw] leading-snug">
                  {RESUME.contact.map((entry) => (
                    <li key={entry} className="break-words">
                      {entry}
                    </li>
                  ))}
                </ul>
              </section>

              <section aria-label="Objectives" className="mt-[2.1cqw]">
                <SectionHeading>Objectives</SectionHeading>
                <p className="mt-[1.4cqw] text-[1.38cqw] leading-[1.42]">
                  {RESUME.objectives}
                </p>
              </section>

              <section aria-label="Personal information" className="mt-[2.1cqw]">
                <SectionHeading>Personal Information</SectionHeading>
                <dl className="mt-[1.4cqw] space-y-[0.68cqw] text-[1.36cqw] leading-snug">
                  {RESUME.personalInformation.map(([label, value]) => (
                    <div key={label} className="flex items-baseline justify-between gap-[1cqw]">
                      <dt className="shrink-0 font-semibold text-[#5d585e]">{label}</dt>
                      <dd className="text-right">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section aria-label="Skills" className="mt-[2.1cqw]">
                <SectionHeading>Skills</SectionHeading>
                <ul className="mt-[1.4cqw] space-y-[0.72cqw] text-[1.38cqw] leading-snug">
                  {RESUME.skills.map((skill) => (
                    <li key={skill} className="relative pl-[1.8cqw]">
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-[0.7cqw] h-[0.7cqw] w-[0.7cqw] rounded-full bg-[#296b73]"
                      />
                      {skill}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Right column */}
            <div className="min-w-0 flex-1 border-l border-[#ddd3bf] py-[2.2cqw] pl-[3cqw] pr-[0.5cqw]">
              <section aria-label="Education">
                <SectionHeading>Education</SectionHeading>
                <ul className="mt-[1.6cqw] space-y-[1.45cqw]">
                  {RESUME.education.map((item) => (
                    <Entry key={item.title} {...item} />
                  ))}
                </ul>
              </section>

              <section aria-label="Work experience" className="mt-[2.3cqw]">
                <SectionHeading>Work Experience</SectionHeading>
                <ul className="mt-[1.6cqw] space-y-[1.45cqw]">
                  {RESUME.workExperience.map((item) => (
                    <Entry key={`${item.title}-${item.dates}`} {...item} />
                  ))}
                </ul>
              </section>

              <section aria-label="Seminars attended" className="mt-[2.3cqw]">
                <SectionHeading>Seminars Attended</SectionHeading>
                <ul className="mt-[1.6cqw] space-y-[0.95cqw]">
                  {RESUME.seminars.map(([title, date]) => (
                    <li
                      key={title}
                      className="flex items-baseline justify-between gap-[2cqw] text-[1.45cqw] leading-snug"
                    >
                      <span>{title}</span>
                      <span className="shrink-0 font-bold text-[#296b73]">{date}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>

          <p className="mt-[2cqw] text-center text-[1.3cqw] uppercase tracking-[0.28em] text-[#5d585e]">
            aidra.in/myresume
          </p>
        </div>
      </article>

      <ResumeActions />
    </main>
  );
}
