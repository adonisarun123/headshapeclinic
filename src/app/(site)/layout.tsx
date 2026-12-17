import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MobileActionBar } from "@/components/MobileActionBar";
import { CityTicker } from "@/components/CityTicker";
import { getClinicVenue, getCoverage, getSettings, listPublishedPages } from "@/lib/content";
import { NAV_LEFT, NAV_RIGHT, isGroup, type NavItem } from "@/lib/nav";

/** Drop menu links to pages that are not published (NAV-02: no dead menu links). */
function filterNav(items: NavItem[], published: Set<string>): NavItem[] {
  const always = new Set(["/the-team", "/contact-us", "/blog", "/costs", "/international-families", "/"]);
  const ok = (href: string) => always.has(href) || published.has(href);
  return items
    .map((i) => (isGroup(i) ? { ...i, children: i.children.filter((c) => ok(c.href)) } : i))
    .filter((i) => (isGroup(i) ? i.children.length > 0 : ok(i.href)));
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, venue, pages, helmetCoverage] = await Promise.all([
    getSettings(),
    getClinicVenue().catch(() => null),
    listPublishedPages().catch(() => []),
    getCoverage("helmet-therapy").catch(() => []),
  ]);
  const helmetCities = helmetCoverage.filter((c) => c.mode === "in_person").map((c) => c.city);
  const published = new Set(pages.map((p) => p.path));

  return (
    <div className="flex min-h-dvh flex-col pb-[calc(72px+env(safe-area-inset-bottom))] md:pb-0">
        <a href="#main" className="skip-link">Skip to main content</a>
        <SiteHeader
          left={filterNav(NAV_LEFT, published)}
          right={filterNav(NAV_RIGHT, published)}
          phoneE164={settings.contact.phoneE164}
          phoneDisplay={settings.contact.phoneDisplay}
        />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
        <CityTicker cities={helmetCities} variant="light" />
        <SiteFooter settings={settings} venue={venue} />
        <MobileActionBar phoneE164={settings.contact.phoneE164} />
    </div>
  );
}
