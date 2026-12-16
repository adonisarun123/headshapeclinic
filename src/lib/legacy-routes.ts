/**
 * Legacy URL register (PRD pages 22-23). Only rules that are decided live here.
 * Keep exact paths at 200 by default; add a redirect only to a genuine equivalent.
 */
export const legacyRedirects: { source: string; target: string; reason: string }[] = [
  // Example once approved:
  // { source: "/positional-brachycephaly-1", target: "/positional-brachycephaly", reason: "Rename approved" },
];

/** Explicitly retired paths answer 410 Gone (see src/proxy.ts). */
export const goneRoutes: { source: string; reason: string }[] = [
  { source: "/ols/products", reason: "Stale GoDaddy shop listing. No replacement." },
  { source: "/ols", reason: "Stale GoDaddy shop root. No replacement." },
];

/** First path segments the root-level slug resolver must never claim. */
export const RESERVED_SEGMENTS = new Set([
  "admin", "api", "blog", "f", "the-team", "contact-us", "sitemap.xml", "robots.txt",
  "favicon.ico", "icon", "apple-icon", "opengraph-image", "_next", "brand", "v1",
]);
