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
