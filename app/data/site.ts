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
  { href: "/play", label: "Play 🎮", section: "play" },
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
    href: "https://www.tiktok.com/@aidrain24",
    label: "Aidrain Alcantara on TikTok",
    shortLabel: "TikTok",
    icon: "hugeicons:tiktok",
  },
  {
    href: "https://www.instagram.com/aidra.inc",
    label: "Aidrain Alcantara on Instagram",
    shortLabel: "Instagram",
    icon: "hugeicons:instagram",
  },
  {
    href: "https://www.onlinejobs.ph/jobseekers/info/3848380",
    label: "Aidrain Alcantara on OnlineJobs.ph",
    shortLabel: "OnlineJobs.ph",
    image: "/onlinejobsph.png",
  },
];

export const PROFILE_LINKS = SOCIAL_LINKS.filter((link) =>
  ["Facebook", "Messenger", "TikTok", "Instagram", "OnlineJobs.ph"].includes(link.shortLabel),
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
 * so a finder can reach him in one tap). These are Aidrain's real profile
 * links, provided by him. Sublabels show public handles where they help a
 * finder confirm they have the right person; the WhatsApp number itself is
 * not displayed as text.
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
    href: "https://line.me/ti/p/8YQWUKzdpB",
  },
  {
    platform: "whatsapp",
    label: "WhatsApp",
    sublabel: "Message me on WhatsApp",
    href: "https://wa.me/639957465801",
  },
  {
    platform: "telegram",
    label: "Telegram",
    sublabel: "@aid_alc",
    href: "https://t.me/aid_alc",
  },
  {
    platform: "gmail",
    label: "Gmail",
    sublabel: "aidrainalcantara@gmail.com",
    href: "mailto:aidrainalcantara@gmail.com",
  },
  {
    platform: "tiktok",
    label: "TikTok",
    sublabel: "@aidrain24",
    href: "https://www.tiktok.com/@aidrain24",
  },
  {
    platform: "instagram",
    label: "Instagram",
    sublabel: "@aidra.inc",
    href: "https://www.instagram.com/aidra.inc",
  },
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
      "Custom modules, fields, layouts, and pipelines that keep records organized.",
    icon: "lucide:sliders-horizontal",
    tags: ["Zoho CRM", "Layouts", "Pipelines"],
  },
  {
    title: "Zoho Creator apps",
    description:
      "Custom internal apps and forms that simplify daily operations.",
    icon: "lucide:app-window",
    tags: ["Zoho Creator", "Forms", "Custom apps"],
  },
  {
    title: "Deluge automation",
    description:
      "Workflows and custom functions that automate repetitive work.",
    icon: "lucide:workflow",
    tags: ["Deluge", "Workflows", "Custom functions"],
  },
  {
    title: "Integrations & APIs",
    description:
      "Connecting Zoho with third-party tools through APIs and webhooks.",
    icon: "lucide:cable",
    tags: ["REST APIs", "Webhooks", "Third-party tools"],
  },
  {
    title: "Reporting & data",
    description:
      "Reports and dashboards built on clean, consistent data.",
    icon: "lucide:bar-chart-3",
    tags: ["Reports", "Dashboards", "Data quality"],
  },
  {
    title: "Web development",
    description:
      "JavaScript, TypeScript, React, and Next.js — including this site.",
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
      "Understand the workflow and where it slows down before building.",
  },
  {
    title: "Build it simply",
    description:
      "Keep the structure simple to maintain and explain.",
  },
  {
    title: "Test with real data",
    description:
      "Test with realistic records and edge cases, then refine.",
  },
  {
    title: "Write it down",
    description:
      "Document what changed and how it works.",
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
