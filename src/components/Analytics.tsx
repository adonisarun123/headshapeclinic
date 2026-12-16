"use client";

import Script from "next/script";
import { useEffect } from "react";

declare global {
  interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void }
}

/**
 * Google Analytics 4. Renders nothing unless NEXT_PUBLIC_GA_ID is set (e.g. "G-XXXXXXXXXX"),
 * so previews and local runs send no data. Clicks on elements marked `data-event`
 * (calls to action, phone and WhatsApp links) are sent as GA events with their data-* details.
 * Only the event name and those attributes are sent: never form contents.
 */
export function Analytics({ id }: { id?: string }) {
  useEffect(() => {
    if (!id) return;
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-event]");
      if (!el || !window.gtag) return;
      const { event, ...rest } = el.dataset;
      if (event) window.gtag("event", event, { ...rest, link_url: el.getAttribute("href") ?? undefined });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [id]);

  if (!id) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config',${JSON.stringify(id)});`}
      </Script>
    </>
  );
}
