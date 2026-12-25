import type { Metadata } from "next";
import Link from "next/link";
import { RESUME } from "./resumeData";
import ResumeActions from "./ResumeActions";

/**
 * /myresume — Aidrain's previous resume recreated as one printable
 * A4 sheet on this page only, with a PDF download below it.
 * Contains personal information, so like /contactme it is noindex
 * and excluded from the sitemap; reachable by direct link only.
 *
 * Layout safety: the sheet keeps the A4 ratio as a minimum height
 * but is allowed to grow taller on screen if the content needs it
 * (no fixed height, no overflow clipping), and all type is sized in
 * container units at a scale verified to fit inside A4 — so text
 * can never overlap or be cut off at any viewport width.
 */
export const metadata: Metadata = {
  title: "Resume — Aidrain Alcantara",
  description: "The resume of Aidrain Alcantara.",
  robots: {
    index: false,
    follow: false,
  },
};

function SectionHeading({
  index,
  children,
}: {
  index: string;
  children: string;
}) {
  return (
    <h3 className="flex items-baseline gap-[1.1cqw] border-b border-[#c9a86a]/70 pb-[0.55cqw]">
      <span
        aria-hidden="true"
        className="font-serif text-[1.5cqw] font-bold leading-none text-[#c9a86a]"
      >
        {index}
      </span>
      <span className="text-[1.42cqw] font-bold uppercase leading-tight tracking-[0.18em] text-[#296b73]">
        {children}
      </span>
    </h3>
  );
}

interface EntryProps {
  title: string;
  organization: string;
  location: string;
  dates: string;
  last?: boolean;
}

function Entry({ title, organization, location, dates, last }: EntryProps) {
  return (
    <li className="relative pl-[2.6cqw]">
      {/* Timeline: connecting line + node */}
      {!last ? (
        <span
          aria-hidden="true"
          className="absolute bottom-[-1.5cqw] left-[0.42cqw] top-[1.6cqw] w-px bg-[#ddd3bf]"
        />
      ) : null}
      <span
        aria-hidden="true"
        className="absolute left-0 top-[0.55cqw] h-[0.9cqw] w-[0.9cqw] rounded-full border-[0.28cqw] border-[#c9a86a] bg-[#fffdf7]"
      />
      <div className="flex flex-wrap items-baseline justify-between gap-x-[2cqw]">
        <p className="min-w-0 text-[1.52cqw] font-bold leading-[1.3]">{title}</p>
        {dates ? (
          <p className="shrink-0 text-[1.28cqw] font-bold leading-[1.3] tracking-wide text-[#296b73]">
            {dates}
          </p>
        ) : null}
      </div>
      {organization ? (
        <p className="mt-[0.25cqw] text-[1.36cqw] leading-[1.35]">{organization}</p>
      ) : null}
      {location ? (
        <p className="mt-[0.15cqw] text-[1.3cqw] leading-[1.35] text-[#5d585e]">
          {location}
        </p>
      ) : null}
    </li>
  );
}

const CONTACT_LABELS = ["Phone", "Email", "Location", "Website"] as const;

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

      {/* The printable sheet: A4 ratio as a floor, grows if needed —
          content is never clipped or overlapped. Type scales with
          the container, so the design is identical at every width. */}
      <div className="mx-auto w-full max-w-[820px] [container-type:inline-size]">
      <article
        aria-label={`Resume of ${RESUME.name}`}
        className="resume-sheet group relative min-h-[141.42cqw] w-full bg-[#fffdf7] text-[#211c22] shadow-[0_30px_80px_rgba(0,0,0,0.55)] transition-shadow duration-500 hover:shadow-[0_40px_100px_rgba(0,0,0,0.65)] motion-reduce:transition-none"
      >
        {/* Double-rule border with corner accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2.4%] border-[0.24cqw] border-[#a8874f]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3.5%] border border-[#296b73]/80"
        />
        {[
          "left-[2.4%] top-[2.4%] border-l-[0.55cqw] border-t-[0.55cqw]",
          "right-[2.4%] top-[2.4%] border-r-[0.55cqw] border-t-[0.55cqw]",
          "bottom-[2.4%] left-[2.4%] border-b-[0.55cqw] border-l-[0.55cqw]",
          "bottom-[2.4%] right-[2.4%] border-b-[0.55cqw] border-r-[0.55cqw]",
        ].map((pos) => (
          <span
            key={pos}
            aria-hidden="true"
            className={`pointer-events-none absolute h-[4.5cqw] w-[4.5cqw] border-[#296b73] ${pos}`}
          />
        ))}

        <div className="relative flex min-h-[141.42cqw] flex-col px-[7%] pb-[5.5%] pt-[6%]">
          <header className="text-center">
            <p
              aria-hidden="true"
              className="text-[1.25cqw] font-bold uppercase tracking-[0.5em] text-[#a8874f]"
            >
              Curriculum Vitae
            </p>
            <h2 className="mt-[1.2cqw] font-serif text-[5.4cqw] font-bold leading-[1.05] tracking-tight">
              {RESUME.name}
            </h2>
            <p className="mt-[1.5cqw] text-[1.45cqw] font-bold uppercase leading-snug tracking-[0.3em] text-[#296b73]">
              {RESUME.titleLine}
            </p>
            <div
              aria-hidden="true"
              className="mx-auto mt-[2.1cqw] flex w-[88%] items-center gap-[1.2cqw]"
            >
              <span className="h-[0.3cqw] flex-1 bg-gradient-to-r from-transparent via-[#296b73] to-[#296b73]" />
              <span className="h-[1cqw] w-[1cqw] rotate-45 bg-[#c9a86a]" />
              <span className="h-[0.3cqw] flex-1 bg-gradient-to-l from-transparent via-[#c9a86a] to-[#c9a86a]" />
            </div>
          </header>

          <div className="mt-[3cqw] flex flex-1 items-stretch">
            {/* Left sidebar */}
            <div className="relative flex w-[35%] shrink-0 flex-col justify-between gap-[2.4cqw] overflow-hidden bg-[#f6f1e6] px-[2.5cqw] py-[2.4cqw]">
              {/* Faint geometric motif */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-[6cqw] -top-[6cqw] h-[15cqw] w-[15cqw] rounded-full border border-[#c9a86a]/35"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-[3.5cqw] -top-[3.5cqw] h-[10cqw] w-[10cqw] rounded-full border border-[#296b73]/25"
              />

              <section aria-label="Contact" className="relative">
                <SectionHeading index="01">Contact</SectionHeading>
                <dl className="mt-[1.3cqw] space-y-[1cqw]">
                  {RESUME.contact.map((entry, i) => (
                    <div key={entry}>
                      <dt className="text-[1.15cqw] font-bold uppercase tracking-[0.22em] text-[#a8874f]">
                        {CONTACT_LABELS[i] ?? "Contact"}
                      </dt>
                      <dd className="mt-[0.2cqw] break-words text-[1.34cqw] leading-[1.35]">
                        {entry}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section aria-label="Objectives" className="relative">
                <SectionHeading index="02">Objectives</SectionHeading>
                <p className="mt-[1.3cqw] text-[1.34cqw] leading-[1.45]">
                  {RESUME.objectives}
                </p>
              </section>

              <section aria-label="Personal information" className="relative">
                <SectionHeading index="03">Personal Info</SectionHeading>
                <dl className="mt-[1.3cqw] space-y-[0.85cqw]">
                  {RESUME.personalInformation.map(([label, value]) => (
                    <div
                      key={label}
                      className="grid grid-cols-[42%_58%] items-baseline gap-x-[0.8cqw]"
                    >
                      <dt className="text-[1.24cqw] font-semibold leading-[1.3] text-[#5d585e]">
                        {label}
                      </dt>
                      <dd className="break-words text-[1.3cqw] leading-[1.3]">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section aria-label="Skills" className="relative">
                <SectionHeading index="04">Skills</SectionHeading>
                <ul className="mt-[1.3cqw] space-y-[0.85cqw]">
                  {RESUME.skills.map((skill) => (
                    <li
                      key={skill}
                      className="relative pl-[1.9cqw] text-[1.34cqw] leading-[1.35]"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-[0.62cqw] h-[0.68cqw] w-[0.68cqw] rotate-45 bg-[#296b73]"
                      />
                      {skill}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Right column */}
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-[2.1cqw] border-l border-[#ddd3bf] py-[2.4cqw] pl-[3.2cqw] pr-[0.4cqw]">
              <section aria-label="Education">
                <SectionHeading index="05">Education</SectionHeading>
                <ul className="mt-[1.45cqw] space-y-[1.25cqw]">
                  {RESUME.education.map((item, i) => (
                    <Entry
                      key={item.title}
                      {...item}
                      last={i === RESUME.education.length - 1}
                    />
                  ))}
                </ul>
              </section>

              <section aria-label="Work experience">
                <SectionHeading index="06">Work Experience</SectionHeading>
                <ul className="mt-[1.45cqw] space-y-[1.25cqw]">
                  {RESUME.workExperience.map((item, i) => (
                    <Entry
                      key={`${item.title}-${item.dates}`}
                      {...item}
                      last={i === RESUME.workExperience.length - 1}
                    />
                  ))}
                </ul>
              </section>

              <section aria-label="Seminars attended">
                <SectionHeading index="07">Seminars Attended</SectionHeading>
                <ul className="mt-[1.45cqw] space-y-[0.85cqw]">
                  {RESUME.seminars.map(([title, date]) => (
                    <li
                      key={title}
                      className="flex items-baseline gap-[1.2cqw] text-[1.36cqw] leading-[1.35]"
                    >
                      <span className="min-w-0">{title}</span>
                      <span
                        aria-hidden="true"
                        className="min-w-[2.5cqw] flex-1 -translate-y-[0.35cqw] border-b border-dotted border-[#c9a86a]"
                      />
                      <span className="shrink-0 font-bold text-[#296b73]">
                        {date}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>

          <footer className="mt-[2.4cqw] flex items-center justify-center gap-[1.6cqw]">
            <span aria-hidden="true" className="h-px w-[16%] bg-[#ddd3bf]" />
            <p className="text-[1.22cqw] uppercase tracking-[0.3em] text-[#5d585e]">
              aidra.in/myresume
            </p>
            <span aria-hidden="true" className="h-px w-[16%] bg-[#ddd3bf]" />
          </footer>
        </div>
      </article>
      </div>

      <ResumeActions />
    </main>
  );
}
