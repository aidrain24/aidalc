import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Aidrain Alcantara",
    short_name: "Aidrain",
    description:
      "Personal portfolio of Aidrain Alcantara — RM / Technician at OSE, Taiwan, previously a Junior Zoho Developer.",
    start_url: "/",
    display: "standalone",
    background_color: "#171218",
    theme_color: "#171218",
    icons: [
      {
        src: "/aid-logo.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
