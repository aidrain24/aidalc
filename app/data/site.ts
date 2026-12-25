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
  { href: "#services", label: "Services", section: "services" },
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
  {
    href: "https://www.onlinejobs.ph/jobseekers/info/3848380",
    label: "Aidrain Alcantara on OnlineJobs.ph",
    shortLabel: "OnlineJobs.ph",
    image: "/onlinejobsph.png",
  },
];

export const PROFILE_LINKS = SOCIAL_LINKS.filter((link) =>
  ["GitHub", "OnlineJobs.ph", "Messenger"].includes(link.shortLabel),
);

export const RESUME_URL =
  "https://drive.google.com/file/d/17unARTHuw7C2vbVsC96wRYgVl4SX7xvu/view?usp=sharing";

export type Fact = {
  label: string;
  value: string;
};

/** Derived facts only — location, past Zoho role dates, and availability. */
export const FACTS: Fact[] = [
  { label: "Based in", value: "Taiwan (UTC+8)" },
  { label: "Zoho experience", value: "Jan 2021 – Jun 2025" },
  { label: "Availability", value: "Remote freelance or part-time" },
];

export type Service = {
  title: string;
  description: string;
  icon: string;
  tags: string[];
};

/**
 * Services offered for remote freelance / part-time work, grounded in the
 * Zoho CRM, Creator, and Deluge experience described on this site.
 */
export const SERVICES: Service[] = [
  {
    title: "Zoho CRM customization",
    description:
      "Modules, fields, layouts, and pipelines shaped around how your team actually sells and supports customers.",
    icon: "lucide:sliders-horizontal",
    tags: ["Zoho CRM", "Layouts", "Pipelines"],
  },
  {
    title: "Zoho Creator apps",
    description:
      "Custom internal apps and forms in Zoho Creator for processes that spreadsheets and email threads no longer handle well.",
    icon: "lucide:app-window",
    tags: ["Zoho Creator", "Forms", "Portals"],
  },
  {
    title: "Deluge automation",
    description:
      "Workflows, custom functions, and scheduled actions in Deluge that remove repetitive manual steps from your day.",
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
    title: "Reporting & data cleanup",
    description:
      "Reports and dashboards you can trust, plus tidying duplicate, incomplete, or inconsistent records.",
    icon: "lucide:bar-chart-3",
    tags: ["Reports", "Dashboards", "Data quality"],
  },
  {
    title: "Support & troubleshooting",
    description:
      "Help tracking down Zoho platform issues, broken automations, and permissions that do not behave as expected.",
    icon: "lucide:life-buoy",
    tags: ["Troubleshooting", "Permissions", "Fixes"],
  },
];

export type ProcessStep = {
  title: string;
  description: string;
};

export const PROCESS_STEPS: ProcessStep[] = [
  {
    title: "Understand the workflow",
    description:
      "We start with how the work flows today — who does what, where it slows down, and what a good result looks like.",
  },
  {
    title: "Build and configure",
    description:
      "I set up the modules, apps, or automations in Zoho, keeping the structure simple enough to maintain later.",
  },
  {
    title: "Test with real data",
    description:
      "We walk through realistic records and edge cases together, then adjust fields, rules, and permissions as needed.",
  },
  {
    title: "Hand over with notes",
    description:
      "You get a short summary of what changed and how it works, so your team can use and extend it with confidence.",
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
      "The Zoho CRM Partner Training Program Certificate of Accreditation is an official credential awarded to individuals or organizations that complete Zoho's partner training program. This program equips participants with in-depth knowledge and skills to implement, customize, and manage Zoho CRM solutions for clients. It demonstrates expertise in Zoho CRM functionalities and affirms the participant's capability to provide professional CRM services as an accredited Zoho partner.",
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
      "Created and optimized workflows, automations, and reports to meet client requirements.",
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
      "Mixed and matched colors to meet client preferences and project requirements.",
    ],
  },
];
