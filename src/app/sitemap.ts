import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://mukuberry.cv";
  const pages: [string, number][] = [["", 1], ["/shop", 0.9], ["/designer", 0.8], ["/events", 0.7], ["/help", 0.6], ["/policies", 0.5], ["/links", 0.5], ["/track", 0.4]];
  return pages.map(([p, priority]) => ({ url: base + p, changeFrequency: "weekly" as const, priority }));
}
