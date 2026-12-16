"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** UX-01: bottom bar with Call and a request button ("Get a call back": Dr Vybhav asked for clearer words than "Request"; the form leads to a call, not a booking). Respects safe areas; hidden while typing. */
export function MobileActionBar({ phoneE164 }: { phoneE164: string }) {
  const pathname = usePathname();
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const isField = (el: EventTarget | null) => el instanceof HTMLElement && el.matches("input, textarea, select, [contenteditable=true]");
    const onIn = (e: FocusEvent) => { if (isField(e.target)) setTyping(true); };
    const onOut = (e: FocusEvent) => { if (isField(e.target)) setTyping(false); };
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => { document.removeEventListener("focusin", onIn); document.removeEventListener("focusout", onOut); };
  }, []);

  if (pathname?.startsWith("/admin") || typing) return null;

  return (
    <div
      className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-2 border-t border-line bg-paper/95 p-2 backdrop-blur md:hidden"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      <a href={`tel:${phoneE164}`} className="btn btn-outline bg-white text-ink">Call the clinic</a>
      {pathname === "/contact-us" ? (
        <a href="#request" className="btn btn-primary">Get a call back</a>
      ) : (
        <Link href="/contact-us#request" className="btn btn-primary">Get a call back</Link>
      )}
    </div>
  );
}
