import type { MetadataRoute } from "next";
import { CANONICAL_ORIGIN, SITE_INDEXABLE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Preview deployments must never be indexed (PRD Vercel deployment row), and production
  // stays closed until the domain cutover sets SITE_INDEXABLE=true.
  if (!SITE_INDEXABLE) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: `${CANONICAL_ORIGIN}/sitemap.xml`,
    host: CANONICAL_ORIGIN,
  };
}
