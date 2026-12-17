"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Mark a section with this attribute to keep the bar out of the way while that section is on screen. */
export const HIDE_MOBILE_BAR_ATTR = "data-hide-mobile-bar";

/**
 * UX-01: bottom bar with Call and a request button ("Get a call back": Dr Vybhav asked for clearer words than "Request"; the form leads to a call, not a booking).
 * Respects safe areas; hidden while typing.
 * Website review (Dec 2026): on the first screen the bar covered the second concern link, so a first tap could start a call.
 * The bar now waits until every section marked with `data-hide-mobile-bar` (the homepage hero) has scrolled away.
 */
export function MobileActionBar({ phoneE164 }: { phoneE164: string }) {
  const pathname = usePathname();
  const [typing, setTyping] = useState(false);
  // Path on which a marked section is on screen; null when none is. Keyed by path so a new page starts uncovered.
  const [coveredOn, setCoveredOn] = useState<string | null>(null);
  const covered = coveredOn !== null && coveredOn === pathname;

  useEffect(() => {
    const isField = (el: EventTarget | null) => el instanceof HTMLElement && el.matches("input, textarea, select, [contenteditable=true]");
    const onIn = (e: FocusEvent) => { if (isField(e.target)) setTyping(true); };
    const onOut = (e: FocusEvent) => { if (isField(e.target)) setTyping(false); };
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => { document.removeEventListener("focusin", onIn); document.removeEventListener("focusout", onOut); };
  }, []);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll(`[${HIDE_MOBILE_BAR_ATTR}]`));
    if (!targets.length || typeof IntersectionObserver === "undefined") return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); }
      setCoveredOn(visible.size > 0 ? pathname : null);
    });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [pathname]);

  if (pathname?.startsWith("/admin") || typing || covered) return null;

  return (
    <div
      className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-2 border-t border-line bg-paper/95 p-2 backdrop-blur md:hidden"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      <a href={`tel:${phoneE164}`} className="btn btn-outline bg-white text-ink">Call the clinic</a>
      {pathname === "/contact-us" ? (
        <a href="#request" className="btn btn-primary">Get a call back</a>
      ) : pathname === "/international-families" ? (
        <Link href="/contact-us?from=abroad#request" className="btn btn-primary">Send an enquiry</Link>
      ) : (
        <Link href="/contact-us#request" className="btn btn-primary">Get a call back</Link>
      )}
    </div>
  );
}
