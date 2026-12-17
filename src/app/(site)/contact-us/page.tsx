import Link from "next/link";
import type { Metadata } from "next";
import { VideoShelf } from "@/components/VideoShelf";
import { videosForPage } from "@/lib/videos";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ClinicMap } from "@/components/ClinicMap";
import { ConsultationForm } from "@/components/ConsultationForm";
import { ConsultationOptions } from "@/components/ConsultationOptions";
import { JsonLd } from "@/components/JsonLd";
import { Reviews } from "@/components/Reviews";
import { getApprovedCities, getClinicVenue, getSettings, getVenues } from "@/lib/content";
import { breadcrumbNode, clinicNode, graph, webPageNode } from "@/lib/jsonld";
import { CLINIC_ID, CLINIC_NAME, DEFAULT_OG_IMAGES } from "@/lib/site";

export const revalidate = 300;

const time = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`;
};
const dayRange = (days: string[]) => (days.length > 2 ? `${days[0]} to ${days[days.length - 1]}` : days.join(" and "));

const TITLE = `Request a Consultation | ${CLINIC_NAME}`;
const DESCRIPTION = "Request an in-person or video consultation for your baby's head shape. Call, message us on WhatsApp or send a request and the clinic will contact you to agree a time.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/contact-us" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/contact-us", images: DEFAULT_OG_IMAGES },
};

export default async function ContactPage() {
  const [settings, venue, venues, cities] = await Promise.all([getSettings(), getClinicVenue(), getVenues(), getApprovedCities()]);
  const crumbs = [{ href: "/", label: "Home" }, { href: "/contact-us", label: "Contact" }];
  const wa = `https://wa.me/${settings.contact.whatsapp}?text=${encodeURIComponent(settings.contact.whatsappGreeting)}`;
  const partners = venues.filter((v) => v.kind === "hospital_partner");
  const mapQuery = venue?.streetAddress ? encodeURIComponent(`${venue.streetAddress}, ${venue.locality} ${venue.postalCode ?? ""}`) : null;

  return (
    <div className="mx-auto max-w-site px-4 py-10 md:px-5 md:py-14">
      <JsonLd
        data={graph(
          webPageNode("/contact-us", "Contact The Head Shape Clinic", DESCRIPTION, "ContactPage", { about: { "@id": CLINIC_ID } }),
          {
            ...clinicNode(settings, venue),
            contactPoint: [{ "@type": "ContactPoint", telephone: settings.contact.phoneE164, contactType: "appointments", areaServed: "IN", availableLanguage: ["en", "hi", "kn"] }],
          },
          breadcrumbNode("/contact-us", crumbs),
        )}
      />
      <Breadcrumbs items={crumbs} />
      <h1 className="text-[2.25rem] md:text-[3.25rem]">Request a consultation</h1>
      <p className="mt-4 max-w-[60ch] text-xl">Send a request, call or message us. The clinic confirms every appointment with you directly.</p>
      <p className="mt-3 max-w-[60ch] text-pretty">
        <strong className="font-semibold">Outside India?</strong> Choose &ldquo;In another country&rdquo; in the form, and please do not pay or book travel until the team replies.{" "}
        <Link href="/international-families" className="text-forest underline">How it works for families abroad</Link>
      </p>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section id="request" aria-labelledby="request-h" className="scroll-mt-28">
          <h2 id="request-h" className="text-3xl">Send a request</h2>
          <div className="mt-6 max-w-xl">
            <ConsultationForm
              cities={cities}
              noticeVersion={settings.notice.version}
              noticePath={settings.notice.path}
              phoneE164={settings.contact.phoneE164}
              phoneDisplay={settings.contact.phoneDisplay}
            />
          </div>
        </section>

        <aside className="space-y-6" aria-label="Other ways to contact the clinic">
          <div className="on-dark rounded-md bg-charcoal p-6 text-white">
            <h2 className="text-2xl">Call or message</h2>
            <ul className="mt-4 space-y-3">
              <li><a href={`tel:${settings.contact.phoneE164}`} className="btn btn-primary w-full" data-event="contact_click" data-channel="phone">Call {settings.contact.phoneDisplay}</a></li>
              <li><a href={wa} className="btn btn-outline w-full" rel="noopener noreferrer" data-event="contact_click" data-channel="whatsapp">Message us on WhatsApp</a></li>
            </ul>
            <p className="mt-4 text-sm text-white/80">WhatsApp opens with a short greeting. Please do not send medical details or photos there.</p>
          </div>

          <div id="visit" className="rounded-md border border-line bg-white p-6">
            <h2 className="text-2xl">Visit the clinic</h2>
            <p className="mt-2">We love our babies and families. We are known for expert helmet therapy and advanced craniosynostosis treatment in India.</p>
            {venue?.streetAddress ? (
              <>
                <address className="mt-3 not-italic">{venue.name}<br />{venue.streetAddress}<br />{venue.locality}, {venue.region} {venue.postalCode}</address>
                {mapQuery && (
                  <a className="tap mt-2 text-forest underline" href="#map">See the map and directions</a>
                )}
              </>
            ) : (
              <p className="mt-3">Call the clinic for the address of your nearest venue.</p>
            )}
            <h3 className="mt-5 font-sans text-base font-bold">Hours</h3>
            {venue?.hours?.length ? (
              <ul className="mt-1">{venue.hours.map((h) => <li key={h.days.join()}>{dayRange(h.days)}: {time(h.opens)} to {time(h.closes)}</li>)}<li>Other days: closed</li></ul>
            ) : (
              <p className="mt-1">By appointment. Please call before visiting so we can confirm a time.</p>
            )}
          </div>

          {partners.length > 0 && (
            <div className="rounded-md border border-line bg-white p-6">
              <h2 className="text-2xl">Partner hospitals for surgery</h2>
              <p className="mt-2 text-sm text-muted">These are hospital partners, not clinic branches.</p>
              <ul className="mt-3 list-disc pl-5">{partners.map((p) => <li key={p.slug}>{p.name}, {p.locality}</li>)}</ul>
              <Link href="/surgeries" className="tap mt-2 text-forest underline">About surgery</Link>
            </div>
          )}
        </aside>
      </div>

      {venue?.streetAddress && (
        <section id="map" aria-labelledby="map-h" className="mt-16 scroll-mt-28">
          <h2 id="map-h" className="text-3xl">Find the clinic</h2>
          <p className="mt-2 text-muted">{venue.streetAddress}, {venue.locality} {venue.postalCode}</p>
          <div className="mt-6">
            <ClinicMap name={venue.name} lat={venue.lat} lng={venue.lng} query={`${venue.streetAddress}, ${venue.locality} ${venue.postalCode ?? ""}`} />
          </div>
        </section>
      )}

      {/* Website review (Dec 2026): the travel video comes before payment, with a short text summary. */}
      <section aria-labelledby="contact-videos-intro" className="mt-16 border-t border-line pt-16">
        <h2 id="contact-videos-intro" className="sr-only">Videos</h2>
        <p className="max-w-[60ch] text-pretty text-muted">
          Travelling from another city or country? The first video explains how the team supports families who travel for treatment, from a video consultation to the journey home.{" "}
          <Link href="/international-families" className="text-forest underline">Read the guide for families outside India</Link>.
        </p>
        <VideoShelf videos={videosForPage("/contact-us")} headingId="contact-videos" className="mt-6" />
      </section>

      <section aria-labelledby="options-h" className="mt-16">
        <h2 id="options-h" className="text-3xl">In person or by video</h2>
        <ConsultationOptions settings={settings} />
        {settings.generalPayment.verified && settings.generalPayment.purpose && (
          <p className="mt-6">
            {settings.generalPayment.purpose}{" "}
            <a href={settings.generalPayment.url} className="text-forest underline" rel="noopener noreferrer" data-event="payment_outbound">{settings.generalPayment.label}</a>
          </p>
        )}
      </section>
      <section aria-labelledby="reviews-h" className="mt-20 border-t border-line pt-16">
        <Reviews headingId="reviews-h" heading="What families say" />
      </section>
    </div>
  );
}
