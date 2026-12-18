import type { NextConfig } from "next";
import { legacyRedirects } from "./src/lib/legacy-routes";

/**
 * Cache Components is intentionally left off. Public pages use classic ISR
 * (`revalidate` + on-demand `revalidatePath`) so an unknown or unpublished path
 * returns a real 404 status instead of a streamed fallback (PRD: GET /{path}).
 */
// GA4 and Google Tag Manager need these hosts, and only when an ID is configured (GTM: see GTM_ID in src/lib/site.ts).
const gtm = Boolean(process.env.NEXT_PUBLIC_GTM_ID?.trim()) || process.env.VERCEL_ENV === "production";
const ga = Boolean(process.env.NEXT_PUBLIC_GA_ID?.trim()) || gtm;
const GTM_FRAME = gtm ? " https://www.googletagmanager.com" : "";
const GA_SCRIPT = ga ? " https://*.googletagmanager.com" : "";
const GA_IMG = ga ? " https://*.google-analytics.com https://*.googletagmanager.com" : "";
const GA_CONNECT = ga ? " https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com" : "";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "img-src 'self' data: https://img1.wsimg.com https://i.ytimg.com" + GA_IMG,
      "script-src 'self' 'unsafe-inline'" + GA_SCRIPT + (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""),
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self'",
      "frame-src https://www.youtube-nocookie.com https://www.google.com" + GTM_FRAME,
      "connect-src 'self'" + GA_CONNECT,
      "form-action 'self'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
      "object-src 'none'",
    ].join("; "),
  },
];

const indexable =
  process.env.SITE_INDEXABLE === "true" && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production");

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  trailingSlash: false,
  turbopack: {
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "img1.wsimg.com" },
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Keep every non-cutover deployment out of search results.
      ...(indexable ? [] : [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }]),
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "no-store" }] },
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "no-store" }] },
    ];
  },
  async redirects() {
    return [
      // SEO-03: one permanent hop from www to the apex host.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.theheadshapeclinic.com" }],
        destination: "https://theheadshapeclinic.com/:path*",
        permanent: true,
      },
      // Legacy blog category filters on the root.
      {
        source: "/",
        has: [{ type: "query", key: "blogcategory", value: "Flat Head" }],
        destination: "/blog?topic=flat-head",
        permanent: true,
      },
      {
        source: "/",
        has: [{ type: "query", key: "blogcategory", value: "Helmet Therapy" }],
        destination: "/blog?topic=helmet-therapy",
        permanent: true,
      },
      ...legacyRedirects.map((r) => ({ source: r.source, destination: r.target, permanent: true })),
    ];
  },
};

export default nextConfig;
