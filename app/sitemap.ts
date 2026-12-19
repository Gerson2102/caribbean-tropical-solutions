import type { MetadataRoute } from "next";
import { CATEGORY_PAGES, PRODUCTS, fichaHref } from "@/lib/constants";

// Bump this when site content changes substantively. A static value avoids
// emitting a fresh `lastmod` on every crawl, which trains Google to ignore the field.
const LAST_UPDATED = "2026-12-18";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://www.caribbeantropicalsolutions.com",
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 1,
    },
    ...Object.keys(CATEGORY_PAGES).map((slug) => ({
      url: `https://www.caribbeantropicalsolutions.com/productos/${slug}`,
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    // Fichas técnicas go live from the CMS, so a fixed date would be wrong: no lastModified.
    ...PRODUCTS.filter((p) => p.fichaSlug).map((p) => ({
      url: `https://www.caribbeantropicalsolutions.com${fichaHref(p)}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
