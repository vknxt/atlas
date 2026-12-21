import type { MetadataRoute } from "next";
import { slugs, pageUrl } from "./public-guide";
export default function sitemap(): MetadataRoute.Sitemap {
  return slugs.map((page) => ({
    url: pageUrl(page),
    lastModified: "2026-12-17",
  }));
}
