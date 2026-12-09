import { NextResponse, type NextRequest } from "next/server";
import { goneRoutes } from "@/lib/legacy-routes";

const GONE = new Set(goneRoutes.map((g) => g.source));

/**
 * - 410 Gone for explicitly retired legacy paths (MIG-03).
 * - Strip tracking parameters with one permanent hop so they never become canonical (SEO-03).
 * - Optimistic admin check: redirect to sign-in when there is no session cookie.
 *   Every admin read and write is still authorised on the server.
 */
export function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  if (GONE.has(pathname) || [...GONE].some((g) => pathname.startsWith(g + "/"))) {
    return new NextResponse(
      "<!doctype html><html lang=\"en-IN\"><head><meta charset=\"utf-8\"><meta name=\"robots\" content=\"noindex\"><title>Page removed | The Head Shape Clinic</title></head><body style=\"font-family:system-ui;max-width:40rem;margin:4rem auto;padding:0 1rem\"><h1>This page has been removed</h1><p>It is no longer available. <a href=\"/\">Go to the home page</a> or <a href=\"/contact-us\">contact the clinic</a>.</p></body></html>",
      { status: 410, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=3600" } },
    );
  }

  const tracking = [...searchParams.keys()].filter((k) => /^(utm_|fbclid$|gclid$|msclkid$|mc_)/i.test(k));
  if (tracking.length && req.method === "GET" && !pathname.startsWith("/api")) {
    const url = req.nextUrl.clone();
    tracking.forEach((k) => url.searchParams.delete(k));
    return NextResponse.redirect(url, 308);
  }

  if (pathname.startsWith("/admin") && pathname !== "/admin/login" && !req.cookies.get("hsc_staff")) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|brand/|favicon.ico).*)"],
};
