"use client";

import Script from "next/script";
import { useEffect } from "react";
import { gaEvent } from "@/lib/ga-event";

/**
 * Google Tag Manager (Arun, 18 Dec 2026: container GTM-ND5RT952). Renders nothing without an id,
 * so previews and local runs send no data. Tags (GA4 and others) are configured inside GTM, not here.
 * Clicks on elements marked `data-event` (calls to action, phone and WhatsApp links) are pushed to the
 * dataLayer as custom events with their data-* details, for GTM triggers to use. Never form contents.
 */
export function TagManager({ id }: { id?: string }) {
  useEffect(() => {
    if (!id) return;
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-event]");
      if (!el) return;
      const { event, ...rest } = el.dataset;
      if (!event) return;
      const link_url = el.getAttribute("href") ?? undefined;
      (window.dataLayer = window.dataLayer || []).push({ event, ...rest, link_url });
      // Also straight to GA4 (Arun, 19 Dec 2026), so no GTM trigger is needed: cta_click,
      // contact_click (phone/WhatsApp) and payment_outbound, with their data-* details.
      gaEvent(event, { ...rest, link_url });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [id]);

  if (!id) return null;
  return (
    <Script id="gtm" strategy="afterInteractive">
      {`(function(w,d,s,l,i){w[l]=w[l]||[];w.gtag=w.gtag||function(){w[l].push(arguments);};w.gtag('js',new Date());w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(id)});`}
    </Script>
  );
}

/** GTM's fallback for visitors with JavaScript off. Goes first inside <body>. */
export function TagManagerNoScript({ id }: { id?: string }) {
  if (!id) return null;
  return (
    <noscript>
      <iframe src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(id)}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} title="Google Tag Manager" />
    </noscript>
  );
}
