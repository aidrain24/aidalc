import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Aidrain Alcantara",
    short_name: "Aidrain",
    description:
      "RM / Technician at OSE, Taiwan. Previously a Junior Zoho Developer; open to remote Zoho freelance or part-time work.",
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
