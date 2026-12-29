import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://www.aidra.in",
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: "https://www.aidra.in/play",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: "https://www.aidra.in/visited",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: "https://www.aidra.in/guestbook",
      changeFrequency: "weekly",
      priority: 0.6,
    },
    // /contactme is intentionally omitted: it carries Aidrain's exact
    // dormitory address and is meant for QR-code/direct access only.
    // /myresume is likewise omitted: it contains personal information
    // and is meant for direct-link access only.
    // /dashboard is omitted too: private, password-protected, noindex.
  ];
}
