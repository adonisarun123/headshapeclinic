import Link from "next/link";
import { UiIcon } from "./icons/UiIcon";
import { whatsappHref, type CtaCopy } from "@/lib/cta";
import type { SiteSettings } from "@/lib/content";

type Props = {
  copy: CtaCopy;
  contact: SiteSettings["contact"];
  /**
   * panel: dark sidebar card with all three actions.
   * band: dark full-width block, used inside or after page content.
   * buttons: just the request and call buttons, for under a page heading.
   */
  variant: "panel" | "band" | "buttons";
  className?: string;
};

function WhatsApp({ contact, text, className }: { contact: SiteSettings["contact"]; text: string; className: string }) {
  return (
    <a href={whatsappHref(contact.whatsapp, text)} className={className} rel="noopener noreferrer" target="_blank" data-event="contact_click" data-channel="whatsapp">
      <UiIcon name="whatsapp" className="size-5" />WhatsApp<span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function Buy({ buy, className, cta }: { buy: NonNullable<CtaCopy["buy"]>; className: string; cta: string }) {
  return (
    <a href={buy.href} className={className} rel="noopener noreferrer" target="_blank" data-event="payment_outbound" data-cta={cta}>
      {buy.label}<span className="sr-only"> (opens Razorpay in a new tab)</span>
    </a>
  );
}

/** Topic-matched next step: request a consultation, call or WhatsApp (PRD principle 3: one obvious next step). */
export function PageCta({ copy, contact, variant, className = "" }: Props) {
  const href = copy.requestHref ?? "/contact-us#request";

  if (variant === "buttons") {
    return (
      <div className={`no-print flex flex-col gap-3 sm:flex-row ${className}`}>
        {copy.buy && <Buy buy={copy.buy} className="btn btn-dark" cta="page_top" />}
        <Link href={href} className={copy.buy ? "btn btn-outline" : "btn btn-dark"} data-event="cta_click" data-cta="page_top">{copy.request}</Link>
        <a href={`tel:${contact.phoneE164}`} className="btn btn-outline" data-event="contact_click" data-channel="phone">
          <UiIcon name="phone" className="size-5" />Call {contact.phoneDisplay}
        </a>
      </div>
    );
  }

  if (variant === "panel") {
    return (
      <div className={`on-dark rounded-md bg-charcoal p-6 text-white ${className}`}>
        <h2 className="text-2xl">{copy.heading}</h2>
        <p className="mt-2 text-white/85">{copy.body}</p>
        <div className="mt-4 flex flex-col gap-3">
          {copy.buy && <Buy buy={copy.buy} className="btn btn-primary w-full" cta="sidebar" />}
          <Link href={href} className={copy.buy ? "btn btn-outline w-full" : "btn btn-primary w-full"} data-event="cta_click" data-cta="sidebar">{copy.request}</Link>
          <a href={`tel:${contact.phoneE164}`} className="btn btn-outline w-full" data-event="contact_click" data-channel="phone">
            <UiIcon name="phone" className="size-5" />Call {contact.phoneDisplay}
          </a>
          <WhatsApp contact={contact} text={copy.whatsapp} className="btn btn-outline w-full" />
        </div>
        <p className="mt-4 text-sm text-white/75">A request is not a booking. The clinic calls you to agree a time.</p>
      </div>
    );
  }

  return (
    <aside aria-label="Talk to the clinic" className={`cta-band no-print on-dark rounded-md bg-charcoal p-6 text-white md:p-8 ${className}`}>
      <p className="font-display text-2xl leading-snug md:text-3xl">{copy.heading}</p>
      <p className="mt-2 text-white/85">{copy.body}</p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {copy.buy && <Buy buy={copy.buy} className="btn btn-primary" cta="band" />}
        <Link href={href} className={copy.buy ? "btn btn-outline" : "btn btn-primary"} data-event="cta_click" data-cta="band">{copy.request}</Link>
        <a href={`tel:${contact.phoneE164}`} className="btn btn-outline" data-event="contact_click" data-channel="phone">
          <UiIcon name="phone" className="size-5" />Call the clinic
        </a>
        <WhatsApp contact={contact} text={copy.whatsapp} className="btn btn-outline" />
      </div>
    </aside>
  );
}
