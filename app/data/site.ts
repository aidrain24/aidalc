export type NavItem = {
  href: string;
  label: string;
  section: string;
};

export type SocialLink = {
  href: string;
  label: string;
  shortLabel: string;
  icon?: string;
  image?: string;
};

export type Certificate = {
  title: string;
  about: string;
  stack: string[];
  img: string;
  gitLink?: string;
  liveLink?: string;
};

export type TimelineEntry = {
  companyImg: string;
  jobTitle: string;
  company: string;
  jobType: string;
  duration: string;
  highlights: string[];
};

export const NAV_ITEMS: NavItem[] = [
  { href: "#home", label: "Home", section: "home" },
  { href: "#skills", label: "Skills", section: "skills" },
  { href: "#work", label: "Certificates", section: "work" },
  { href: "#experience", label: "Experience", section: "experience" },
  { href: "#about", label: "About", section: "about" },
  { href: "#contact", label: "Contact", section: "contact" },
];

export const SOCIAL_LINKS: SocialLink[] = [
  {
    href: "https://m.me/aidrain24",
    label: "Message Aidrain on Messenger",
    shortLabel: "Messenger",
    icon: "hugeicons:messenger",
  },
  {
    href: "https://facebook.com/aidrain24",
    label: "Aidrain Alcantara on Facebook",
    shortLabel: "Facebook",
    icon: "entypo-social:facebook",
  },
  {
    href: "https://github.com/aidrain24",
    label: "Aidrain Alcantara on GitHub",
    shortLabel: "GitHub",
    icon: "hugeicons:github",
  },
];

export const PROFILE_LINKS = SOCIAL_LINKS.filter((link) =>
  ["GitHub", "Facebook", "Messenger"].includes(link.shortLabel),
);

export type ContactPlatform =
  | "messenger"
  | "line"
  | "whatsapp"
  | "telegram"
  | "gmail"
  | "tiktok"
  | "instagram";

export type ContactLink = {
  platform: ContactPlatform;
  label: string;
  sublabel: string;
  href: string;
};

/**
 * Links for the /contactme QR landing page (printed on Aidrain's belongings
 * so a finder can reach him in one tap).
 *
 * TEMPORARY PLACEHOLDERS: except Messenger (Aidrain's real link, shared with
 * SOCIAL_LINKS above), every href below is just the platform's official
 * homepage. Replace each one with Aidrain's real profile/handle link when he
 * provides them — do not invent handles, phone numbers, or email addresses.
 * When the real links land, also flip `robots.index` to true in
 * app/contactme/page.tsx and add /contactme to app/sitemap.ts.
 */
export const CONTACT_LINKS: ContactLink[] = [
  {
    platform: "messenger",
    label: "Messenger",
    sublabel: "Message me on Messenger",
    href: "https://m.me/aidrain24",
  },
  {
    platform: "line",
    label: "LINE",
    sublabel: "Message me on LINE",
    href: "https://line.me", // TODO: replace with Aidrain's real LINE link
  },
  {
    platform: "whatsapp",
    label: "WhatsApp",
    sublabel: "Message me on WhatsApp",
    href: "https://www.whatsapp.com", // TODO: replace with Aidrain's real WhatsApp link
  },
  {
    platform: "telegram",
    label: "Telegram",
    sublabel: "Message me on Telegram",
    href: "https://telegram.org", // TODO: replace with Aidrain's real Telegram link
  },
  {
    platform: "gmail",
    label: "Gmail",
    sublabel: "Email me",
    href: "https://mail.google.com", // TODO: replace with a mailto: to Aidrain's real email
  },
  {
    platform: "tiktok",
    label: "TikTok",
    sublabel: "Find me on TikTok",
    href: "https://www.tiktok.com", // TODO: replace with Aidrain's real TikTok profile
  },
  {
    platform: "instagram",
    label: "Instagram",
    sublabel: "Find me on Instagram",
    href: "https://www.instagram.com", // TODO: replace with Aidrain's real Instagram profile
  },
];

export type Fact = {
  label: string;
  value: string;
};

/** Derived facts only — location, current role, and past Zoho role dates. */
export const FACTS: Fact[] = [
  { label: "Based in", value: "Taiwan (UTC+8)" },
  { label: "Currently", value: "RM / Technician at OSE" },
  { label: "Zoho background", value: "Jan 2021 – Jun 2025" },
];

export type Skill = {
  title: string;
  description: string;
  icon: string;
  tags: string[];
};

/**
 * Tools and areas from my previous Zoho role and web background,
 * presented as experience — this is a personal portfolio, not a service offering.
 */
export const SKILLS: Skill[] = [
  {
    title: "Zoho CRM",
    description:
      "Customizing modules, fields, layouts, and pipelines so records and processes stayed organized and easy to follow.",
    icon: "lucide:sliders-horizontal",
    tags: ["Zoho CRM", "Layouts", "Pipelines"],
  },
  {
    title: "Zoho Creator apps",
    description:
      "Building custom internal apps and forms in Zoho Creator to streamline everyday business operations.",
    icon: "lucide:app-window",
    tags: ["Zoho Creator", "Forms", "Custom apps"],
  },
  {
    title: "Deluge automation",
    description:
      "Writing workflows, custom functions, and scheduled actions in Deluge to automate repetitive steps.",
    icon: "lucide:workflow",
    tags: ["Deluge", "Workflows", "Custom functions"],
  },
  {
    title: "Integrations & APIs",
    description:
      "Connecting Zoho CRM and other Zoho tools with third-party applications through APIs and webhooks.",
    icon: "lucide:cable",
    tags: ["REST APIs", "Webhooks", "Third-party tools"],
  },
  {
    title: "Reporting & data",
    description:
      "Creating and optimizing reports and dashboards, and keeping records complete, consistent, and trustworthy.",
    icon: "lucide:bar-chart-3",
    tags: ["Reports", "Dashboards", "Data quality"],
  },
  {
    title: "Web development",
    description:
      "Building for the web with JavaScript, TypeScript, React, and Next.js — including this site.",
    icon: "lucide:code",
    tags: ["JavaScript", "TypeScript", "React", "Next.js"],
  },
];

export type ProcessStep = {
  title: string;
  description: string;
};

export const PROCESS_STEPS: ProcessStep[] = [
  {
    title: "Understand first",
    description:
      "I like to understand how the work actually flows — who does what, and where things slow down — before building anything.",
  },
  {
    title: "Build it simply",
    description:
      "I set up modules, apps, or automations keeping the structure simple enough to maintain and explain later.",
  },
  {
    title: "Test with real data",
    description:
      "I walk through realistic records and edge cases, then adjust fields, rules, and permissions as needed.",
  },
  {
    title: "Write it down",
    description:
      "I keep short notes on what changed and how it works, so future me — or anyone else — can pick it up with confidence.",
  },
];

export const CERTIFICATES: Certificate[] = [
  {
    title: "Zoho CRM",
    about:
      "A Zoho CRM Certified Administrator is a professional accredited by Zoho to manage, customize, and optimize Zoho CRM systems, ensuring efficient operations and alignment with business needs.",
    stack: ["Zoho CRM", "Deluge"],
    img: "/img2.png",
  },
  {
    title: "JavaScript",
    about:
      "JavaScript fundamentals — variables, data types, loops, and functions — through DOM manipulation, events, and APIs, applied in hands-on projects that build interactive web applications.",
    stack: ["JavaScript", "TypeScript", "Next.js", "React", "Node.js"],
    img: "/img1.png",
  },
  {
    title: "Zoho CRM Partner",
    about:
      "The Zoho CRM Partner Training Program Certificate of Accreditation is awarded for completing Zoho's partner training program, covering how to implement, customize, and manage Zoho CRM solutions.",
    stack: ["Training", "Zoho CRM"],
    img: "/img3.png",
  },
  {
    title: "HTML, CSS, JS",
    about:
      "A responsive portfolio website built with HTML, CSS, and JavaScript that adapts to various screen sizes and showcases skills, projects, and contact information.",
    stack: ["HTML", "CSS", "JavaScript"],
    img: "/img4.png",
  },
  {
    title: "Deluge Scripting",
    about:
      "Zoho's Deluge scripting language, used to automate and customize workflows across Zoho applications such as CRM and Creator.",
    stack: ["Deluge", "Zoho Creator"],
    img: "/img5.png",
  },
];

export const TIMELINE: TimelineEntry[] = [
  {
    companyImg: "/work.svg",
    jobTitle: "RM / Technician",
    company: "Orient Semiconductor Electronics (OSE)",
    jobType: "Taiwan",
    duration: "Jun 2025 – Present",
    highlights: ["Machine maintenance."],
  },
  {
    companyImg: "/work.svg",
    jobTitle: "Junior Zoho Developer",
    company: "The CRM Carpenters",
    jobType: "Previous role",
    duration: "Jan 2021 – Jun 2025",
    highlights: [
      "Assisted in designing and developing custom applications using Zoho Creator to streamline business operations.",
      "Integrated Zoho CRM and other Zoho tools with third-party applications to enhance workflow efficiency.",
      "Created and optimized workflows, automations, and reports to support day-to-day business needs.",
      "Provided technical support and troubleshooting for Zoho platform issues to ensure seamless functionality.",
      "Collaborated with cross-functional teams to deliver tailored solutions and improve user experience.",
    ],
  },
  {
    companyImg: "/work.svg",
    jobTitle: "Machine Operator",
    company: "Grand Alpha Tech Int'l Corp.",
    jobType: "Contractual, then Regular",
    duration: "Aug 2013 – Aug 2020",
    highlights: [
      "Progressed from a contractual role (Aug 2013 – Jan 2014) to a regular role (Feb 2014 – Aug 2020).",
      "Operated and maintained high-performance production machinery to ensure efficient manufacturing of Chips Delight cookies and Smileys biscuits.",
      "Monitored production processes to meet quality standards and achieve daily output targets.",
      "Conducted routine equipment checks and troubleshooting to minimize downtime and maintain smooth operations.",
      "Ensured compliance with safety and hygiene protocols in a fast-paced food manufacturing environment.",
    ],
  },
  {
    companyImg: "/work1.svg",
    jobTitle: "Grinding Operator",
    company: "Cybermate Industrial Corporation",
    jobType: "Blow Moulding",
    duration: "Feb 2013 – Jul 2013",
    highlights: [
      "Operated and maintained grinding machines for the production of plastic bottles, including those for products like Rexona, shampoo, and engine oil.",
      "Performed regular maintenance and troubleshooting, and ensured compliance with safety protocols and quality standards.",
    ],
  },
  {
    companyImg: "/paint-brush.svg",
    jobTitle: "Painter",
    company: "GSEHVA",
    jobType: "Labour",
    duration: "Jun 2011 – Dec 2011",
    highlights: [
      "Prepared surfaces by cleaning, sanding, and priming, then applied paint to interior and exterior walls, ceilings, and other surfaces.",
      "Mixed and matched colors to match the requested finish for each job.",
    ],
  },
];
