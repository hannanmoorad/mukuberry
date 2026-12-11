import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://mukuberry.cv", changeFrequency: "weekly", priority: 1 }];
}
