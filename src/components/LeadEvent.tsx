"use client";

import { useEffect } from "react";
import { gaEvent } from "@/lib/ga-event";

/**
 * Fires GA4's recommended `generate_lead` event once when the thank-you page shows after a sent
 * consultation request. Keyed by the request reference so a refresh does not count twice.
 * Sends only the consultation mode and where the family is from, never the reference or form details.
 */
export function LeadEvent({ reference, mode, from }: { reference: string | null; mode: string | null; from: string | null }) {
  useEffect(() => {
    if (!reference) return;
    const key = `lead-sent:${reference}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Storage blocked: still count it once for this page view.
    }
    gaEvent("generate_lead", { form_name: "consultation_request", consultation_mode: mode ?? undefined, request_from: from ?? undefined });
  }, [reference, mode, from]);
  return null;
}
