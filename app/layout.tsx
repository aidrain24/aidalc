import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Script from "next/script";
import "./globals.css";
import Header from "./components/header-section/Header";
import { ViewProvider } from "@/contexts/ViewContext";
import { kumbhSans } from "./fonts";
import { SOCIAL_LINKS } from "./data/site";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#171218",
};

const PERSON_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Aidrain Alcantara",
  url: "https://www.aidra.in",
  image: "https://www.aidra.in/transparent-ade-min.png",
  jobTitle: "RM / Technician",
  worksFor: {
    "@type": "Organization",
    name: "Orient Semiconductor Electronics (OSE)",
  },
  description:
    "RM / Technician at Orient Semiconductor Electronics (OSE) in Taiwan, with previous experience as a Junior Zoho Developer (Jan 2021 - Jun 2025) building Zoho CRM and Creator solutions with Deluge automations and integrations. Open to remote Zoho freelance or part-time work.",
  address: {
    "@type": "PostalAddress",
    addressCountry: "TW",
  },
  knowsAbout: [
    "Zoho CRM",
    "Zoho Creator",
    "Deluge",
    "CRM automation",
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
  ],
  sameAs: SOCIAL_LINKS.map((link) => link.href),
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.aidra.in"),
  title: "Aidrain Alcantara — RM / Technician at OSE, Taiwan",
  description:
    "Aidrain Alcantara is an RM / Technician at Orient Semiconductor Electronics (OSE) in Taiwan, with previous experience as a Junior Zoho Developer building Zoho CRM and Creator solutions with Deluge automations and integrations. Open to remote Zoho freelance or part-time work.",
  keywords: [
    "Zoho CRM",
    "Zoho Creator",
    "Deluge",
    "former Zoho developer",
    "Zoho freelance",
    "RM technician",
    "OSE Taiwan",
    "CRM automation",
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "developer portfolio",
  ],
  openGraph: {
    title: "Aidrain Alcantara — RM / Technician at OSE, Taiwan",
    description:
      "RM / Technician at OSE in Taiwan, previously a Junior Zoho Developer working with Zoho CRM, Creator, and Deluge. Open to remote Zoho freelance or part-time work.",
    url: "https://www.aidra.in",
    siteName: "aidra.in",
    images: [
      {
        url: "/transparent-ade-min.png",
        alt: "Aidrain Alcantara",
      },
    ],
    locale: "en-US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aidrain Alcantara — RM / Technician at OSE, Taiwan",
    description:
      "RM / Technician at OSE in Taiwan, previously a Junior Zoho Developer working with Zoho CRM, Creator, and Deluge. Open to remote Zoho freelance or part-time work.",
    images: ["/transparent-ade-min.png"],
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      "max-image-preview": "large",
    },
  },
  category: "technology",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${kumbhSans.className} overflow-x-hidden`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(PERSON_JSON_LD),
          }}
        />
        <a
          href="#home"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <div className="mx-auto w-[min(92%,1200px)]">
          <ViewProvider>
            <Header />
            {children}
          </ViewProvider>
        </div>
        <Analytics />
        <SpeedInsights />

        {/* Tawk.to live chat */}
        <Script id="tawk-script" strategy="afterInteractive">
          {`
            var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();
            (function(){
              var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];
              s1.async=true;
              s1.src='https://embed.tawk.to/690fcab3aadb9719591b6463/1j9iqvk1s';
              s1.charset='UTF-8';
              s1.setAttribute('crossorigin','*');
              s0.parentNode.insertBefore(s1,s0);
            })();
          `}
        </Script>
      </body>
    </html>
  );
}
