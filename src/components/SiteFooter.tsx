import Image from "next/image";
import Link from "next/link";
import { FOOTER_LINKS } from "@/lib/nav";
import type { SiteSettings } from "@/lib/content";

type Venue = { name: string; streetAddress: string | null; locality: string; postalCode: string | null } | null;

export function SiteFooter({ settings, venue }: { settings: SiteSettings; venue: Venue }) {
  const wa = `https://wa.me/${settings.contact.whatsapp}?text=${encodeURIComponent(settings.contact.whatsappGreeting)}`;
  return (
    <footer className="on-dark bg-ink text-white">
      <div className="mx-auto grid max-w-site gap-10 px-4 py-14 md:grid-cols-3 md:px-5 [&>div]:min-w-0">
        <div>
          <Image src="/brand/logo-white-480.png" alt="The Head Shape Clinic" width={480} height={427} className="h-20 w-auto" />
          <p className="mt-4 max-w-xs text-white/80">Assessment and care for babies with head shape concerns.</p>
        </div>
        <div>
          <h2 className="font-sans text-base font-bold uppercase tracking-wider text-mint">Contact</h2>
          <ul className="mt-3 space-y-2">
            <li><a className="underline" href={`tel:${settings.contact.phoneE164}`}>{settings.contact.phoneDisplay}</a></li>
            <li><a className="underline" href={wa} rel="noopener noreferrer">Message us on WhatsApp</a></li>
            {venue?.streetAddress && (
              <li className="text-white/80">
                <address className="not-italic">{venue.streetAddress}, {venue.locality} {venue.postalCode}</address>
              </li>
            )}
            <li><Link className="underline" href="/contact-us">Request a consultation</Link></li>
          </ul>
          <p className="mt-4 text-sm text-white/70">This website is not for emergencies. If your child is unwell, contact your doctor or go to the nearest hospital.</p>
        </div>
        <div>
          <h2 className="font-sans text-base font-bold uppercase tracking-wider text-mint">Explore</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 md:grid-cols-1">
            {FOOTER_LINKS.map((l) => <li key={l.href}><Link className="underline-offset-4 hover:underline" href={l.href}>{l.label}</Link></li>)}
          </ul>
          {settings.social.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
              {settings.social.map((s) => <li key={s.url} className="min-w-0"><a className="underline [overflow-wrap:anywhere]" href={s.url} rel="noopener noreferrer">{s.label}</a></li>)}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-site flex-col gap-1 px-4 py-5 md:flex-row md:items-center md:justify-between md:px-5">
          <p className="text-sm text-white/70">
            © {new Date().getFullYear()} The Head Shape Clinic{settings.owner.verified ? `, operated by ${settings.owner.legalName}` : ""}. All rights reserved.
          </p>
          <p className="text-sm text-white/60">
            Website developed &amp; maintained by{" "}
            <a href="https://www.monkmantra.com" className="py-3 underline underline-offset-2 hover:text-white" rel="noopener" target="_blank">
              Monk Mantra<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
