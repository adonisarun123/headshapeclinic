/**
 * Accepts the env value with or without a scheme ("theheadshapeclinic.com" or "https://…").
 * A bare host used to make `new URL(SITE_URL)` throw, which broke the contact form API.
 */
export function normalizeSiteUrl(raw: string | undefined, fallback = "https://theheadshapeclinic.com") {
  const value = (raw ?? "").trim().replace(/\/+$/, "");
  if (!value) return fallback;
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    return new URL(withScheme).origin;
  } catch {
    return fallback;
  }
}

export const SITE_URL = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
/** Search engines may index only a production deployment that has explicitly been opened at cutover. */
export const SITE_INDEXABLE =
  process.env.SITE_INDEXABLE === "true" && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production");
export const CANONICAL_ORIGIN = "https://theheadshapeclinic.com";
export const CLINIC_NAME = "The Head Shape Clinic";
export const CLINIC_ID = `${CANONICAL_ORIGIN}/#clinic`;
export const WEBSITE_ID = `${CANONICAL_ORIGIN}/#website`;
export const LOCALE = "en-IN";
export const TIMEZONE = "Asia/Kolkata";

export function absoluteUrl(path: string) {
  return path === "/" ? `${CANONICAL_ORIGIN}/` : `${CANONICAL_ORIGIN}${path}`;
}

/**
 * Neutral share image (the clinic logo) for pages without one of their own. A page that sets its own
 * openGraph object replaces the root layout's, so every page passes this explicitly (website review, Dec 2026).
 */
export const DEFAULT_OG_IMAGES = [{ url: "/brand/logo.jpg", width: 1080, height: 1080, alt: "The Head Shape Clinic" }];

export const HERO_IMAGE = "https://img1.wsimg.com/isteam/stock/QzNG8WQ/:/rs=w:1600,m";
export const FOUNDER_PORTRAIT = "https://img1.wsimg.com/isteam/ip/810d5675-8575-48ce-87c6-ab2bbe60a0c5/blob-91effb5.png/:/cr=t:26.14%25,l:43.43%25,w:44.25%25,h:35.4%25/rs=w:600,h:600,cg:true,m";

/**
 * Google Tag Manager container (Arun, 18 Dec 2026). NEXT_PUBLIC_GTM_ID overrides it; on Vercel it
 * loads only in production, so preview deployments and local runs send no data.
 */
export const GTM_ID: string | undefined =
  process.env.NEXT_PUBLIC_GTM_ID?.trim() || (process.env.VERCEL_ENV === "production" ? "GTM-ND5RT952" : undefined);
