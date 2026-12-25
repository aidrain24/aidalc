/**
 * Content of Aidrain's resume for /myresume: based on his previous
 * resume (the Canva PDF formerly linked from the site), updated
 * 2026-12-26 with his current work (RM / Technician at Orient
 * Semiconductor Electronics (OSE), Taiwan, Jun 2025 - Present;
 * Junior Zoho Developer Jan 2021 - Jun 2025), matching the timeline
 * on the portfolio homepage.
 *
 * Two deliberate corrections from the source document:
 * - Date of birth printed "December 24, 2024" alongside "Age: 30" —
 *   the year was an obvious typo, so only "December 24" is shown and
 *   the stale age is omitted rather than guessing a birth year.
 * - Label typos fixed ("Javascript" -> "JavaScript") without
 *   changing any facts, employers, or dates.
 *
 * This data is personal information: it is rendered only on
 * /myresume (noindex, excluded from the sitemap) and in the PDF
 * downloaded from that page. Do not reuse it in homepage content,
 * metadata, or structured data.
 */

export const RESUME = {
  name: "Aidrain M. Alcantara",
  titleLine: "RM / Technician · OSE, Taiwan · Zoho Developer Background",
  contact: [
    "+63 995-746-5801 / +63 994-975-1190",
    "aidrainalcantara@gmail.com",
    "Kaohsiung, Taiwan",
    "https://www.aidra.in",
  ],
  objectives:
    "RM / Technician based in Kaohsiung, Taiwan, with 7+ years in manufacturing and 4 years as a Zoho Developer, combining hands-on machine maintenance expertise with software development experience. Proven ability to maintain machinery, optimize workflows, and build custom automation solutions, applying both practical and digital skills to improve production and efficiency.",
  personalInformation: [
    ["Date of Birth", "December 24"],
    ["Place of Birth", "Acle, Tuy, Batangas"],
    ["Sex", "Male"],
    ["Civil Status", "Single"],
    ["Citizenship", "Filipino"],
    ["Religion", "Iglesia ni Cristo"],
    ["Language", "English / Tagalog"],
    ["Height", "5'5\" / 165 cm"],
    ["Weight", "64 kgs. / 141 lbs."],
  ] as const,
  skills: [
    "Semiconductor machine maintenance and troubleshooting",
    "Production monitoring and quality control",
    "Blow molding and grinding machine experience",
    "Workflow optimization and safety compliance",
    "Zoho Creator and Zoho CRM development",
    "Workflow automation and custom report creation",
    "API integrations and webhook handling",
    "Technical support and issue resolution",
    "Strong attention to detail and problem-solving skills",
    "Effective team collaboration and time management",
  ],
  education: [
    {
      title: "Bachelor of Science in Computer Science",
      organization: "Dr. Francisco L. Calingasan Memorial Colleges Foundation Inc.",
      location: "Camp Avejar, Nasugbo, Batangas",
      dates: "2020 - 2024",
    },
    {
      title: "Jose Lopez Manzano Tuy Nat'l High School",
      organization: "",
      location: "Barangay Mataywanac, Tuy, Batangas",
      dates: "2007 - 2011",
    },
    {
      title: "Gregorio Agoncillo Elementary School",
      organization: "",
      location: "Barangay Tuyon-Tuyon, Tuy, Batangas",
      dates: "2000 - 2007",
    },
  ],
  workExperience: [
    {
      title: "RM / Technician",
      organization: "Orient Semiconductor Electronics (OSE) | Taiwan",
      location: "Machine maintenance in semiconductor manufacturing.",
      dates: "Jun 2025 - Present",
    },
    {
      title: "Junior Zoho Developer",
      organization: "The CRM Carpenters | Developer",
      location: "",
      dates: "Jan 2021 - Jun 2025",
    },
    {
      title: "Machine Operator",
      organization: "Grand Alpha Tech Int'l Corp. | Regular",
      location: "Brgy. Mayapa, Calamba, Laguna",
      dates: "Feb. 07, 2014 - Aug. 31, 2020",
    },
    {
      title: "Machine Operator",
      organization: "Grand Alpha Tech Int'l Corp. | Contractual",
      location: "Brgy. Mayapa, Calamba, Laguna",
      dates: "Aug. 28, 2013 - Jan. 27, 2014",
    },
    {
      title: "Grinding Operator",
      organization: "Cybermate Industrial Corporation | Blow Moulding",
      location: "Carmelray, Canlubang, Laguna",
      dates: "Feb. 07, 2013 - July 07, 2013",
    },
    {
      title: "Painter",
      organization: "GSEHVA | Labour",
      location: "Batangas City, Batangas",
      dates: "June 27, 2011 - Dec. 10, 2011",
    },
  ],
  seminars: [
    ["Emergency First Responder Training Course", "August 2024"],
    ["Make a Responsive Portfolio Website: JavaScript, HTML, CSS", "June 15, 2021"],
    ["Learning JavaScript for Beginners", "June 12, 2021"],
    ["Zoho CRM and Zoho Creator Masterclass", "Feb. 01, 2021"],
    ["Deluge on a Luge: Learn Zoho Programming", "Jan. 20, 2021"],
    ["Good Manufacturing Practices", "Aug. 20, 2018"],
    ["Motorcycle Safety Riding and LTO Traffic Rules and Regulation Seminar", "Dec. 10, 2017"],
    ["Korean Language Training", "Nov. 21 - Dec. 23, 2016"],
  ] as const,
} as const;
