import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://www.aidra.in",
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
