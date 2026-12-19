/**
 * Sends a GA4 event through gtag. In production the Google tag inside Tag Manager (GTM-ND5RT952)
 * loads the gtag runtime for G-2Z4BZJ4B2B on the shared dataLayer, so these events reach GA4 with no
 * extra script and no second page_view. Where Tag Manager is off (previews, local) the command only
 * sits in the dataLayer and nothing is sent. Never pass form contents or personal details.
 */
export function gaEvent(name: string, params: Record<string, string | undefined> = {}): void {
  if (typeof window === "undefined") return;
  const w = window as Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
  w.dataLayer = w.dataLayer || [];
  // gtag must push the arguments object itself, not an array copy.
  w.gtag =
    w.gtag ||
    function gtag() {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(params)) if (v) clean[toSnake(k)] = v.slice(0, 100);
  w.gtag("event", name, clean);
}

/** data-* keys arrive camelCased from dataset; GA4 parameter names are snake_case. */
export function toSnake(key: string): string {
  return key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
}
