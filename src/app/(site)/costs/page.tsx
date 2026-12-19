import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { PageCta } from "@/components/PageCta";
import { BUMI_BUY_URL, DEFAULT_CTA } from "@/lib/cta";
import { formatFee, getSettings } from "@/lib/content";
import { breadcrumbNode, graph, webPageNode } from "@/lib/jsonld";
import { CLINIC_NAME, DEFAULT_OG_IMAGES } from "@/lib/site";

export const revalidate = 300;

const TITLE = `Costs and Payments | ${CLINIC_NAME}`;
const DESCRIPTION = "Consultation fees and typical costs of a SmartSoc head scan, helmet therapy, craniosynostosis surgery and Ear Well treatment, buying the BUMI pillow and paying online.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/costs" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/costs", images: DEFAULT_OG_IMAGES },
};

/**
 * Craniosynostosis and head shape costs, copied from Dr Vybhav's treatment costs page
 * (https://drvybhavderaje.com/treatment-costs, "Craniosynostosis and Head Shape", Dec 2026; Arun asked for this section only).
 * Keep in step with that page when it changes.
 */
/** In-clinic consultation fee, from the same page ("Consultations"); Arun asked for it on Dec 16. */
const IN_CLINIC_FEE = "₹1,200";
/** Second opinion with review of reports (Dr Vybhav, 18 Dec 2026). */
const SECOND_OPINION_FEE = "₹2,500";

/** unit: shown after the price, e.g. "per helmet". extra: a second charge shown under the main one, e.g. follow-up visits. */
type Cost = { name: string; href: string; price: string; unit?: string; extra?: { label: string; price: string; unit?: string }; note?: string };
type CostGroup = { id: string; title: string; intro: string; footnote?: string; items: Cost[] };

/** Same items and prices as Dr Vybhav's page (plus the SmartSoc scan he added on 19 Dec 2026), grouped so non-surgical care comes first (the site leads with it). */
const COST_GROUPS: CostGroup[] = [
  {
    // Dr Vybhav, 19 Dec 2026: "SmartSoc Anthropometric Scan - Rs 6000/-".
    id: "cost-scan",
    title: "Head shape scan",
    intro: "A scan that measures the shape of your baby's head, taken with the SmartSoc scanner.",
    items: [
      { name: "SmartSoc Anthropometric Scan", href: "/helmet-therapy", price: "₹6,000" },
    ],
  },
  {
    id: "cost-nonsurgical",
    title: "Without surgery",
    intro: "Helmet therapy for flat head syndrome, and Ear Well for a newborn's ear shape.",
    items: [
      { name: "Helmet therapy for flat head syndrome", href: "/helmet-therapy", price: "₹1,36,500 – ₹1,47,000", unit: "per helmet", extra: { label: "Follow-up visit, including helmet adjustments", price: "₹2,500", unit: "per visit" } },
      { name: "Ear Well infant ear correction", href: "/ear-well-system", price: "From ₹60,000" },
    ],
  },
  {
    id: "cost-surgery",
    title: "Craniosynostosis surgery",
    intro: "For babies whose skull bones have joined too early.",
    footnote: "Pre-operative tests and medicines after discharge are billed separately.",
    items: [
      { name: "Endoscope-assisted (keyhole) surgery", href: "/surgeries", price: "₹4,50,000 – ₹7,00,000" },
      { name: "Orthotic helmet therapy after keyhole surgery", href: "/helmet-therapy", price: "From ₹1,47,000", unit: "per helmet", extra: { label: "Follow-up visit, including helmet adjustments", price: "₹2,500", unit: "per visit" } },
      { name: "Open surgery: cranial vault remodelling", href: "/surgeries", price: "₹6,00,000 – ₹12,00,000" },
      { name: "Open surgery: fronto-orbital advancement and remodelling", href: "/surgeries", price: "₹6,00,000 – ₹12,00,000" },
      { name: "Syndromic or multisuture craniosynostosis, per stage", href: "/syndromes", price: "₹6,00,000 – ₹12,00,000", note: "Treatment is usually staged through childhood. This is the cost of one stage." },
    ],
  },
];

/** Keeps each figure of "₹a – ₹b" whole when a range wraps, and reads it as "a to b". */
function Price({ value, unit }: { value: string; unit?: string }) {
  const parts = value.split(" – ");
  return (
    <span className="cost-price">
      {parts.map((part, i) => (
        <span key={part + i} className="whitespace-nowrap">
          {i > 0 && <span aria-hidden="true"> – </span>}
          {i > 0 && <span className="sr-only"> to </span>}
          {part}
        </span>
      ))}
      {unit && <span className="cost-unit"> {unit}</span>}
    </span>
  );
}

/**
 * Costs page (Dr Vybhav, Dec 2026). Only prices the clinic has confirmed are shown:
 * the video consultation fee comes from site settings and appears only when verified.
 * Treatment costs come from Dr Vybhav's own costs page (COST_GROUPS above).
 */
export default async function CostsPage() {
  const settings = await getSettings();
  const v = settings.videoConsultation;
  const pay = settings.generalPayment;
  const crumbs = [{ href: "/", label: "Home" }, { href: "/costs", label: "Costs and payments" }];

  return (
    <div className="mx-auto max-w-site px-4 py-10 md:px-5 md:py-14">
      <JsonLd data={graph(webPageNode("/costs", "Costs and payments", DESCRIPTION), breadcrumbNode("/costs", crumbs))} />
      <Breadcrumbs items={crumbs} />

      <header className="max-w-[44rem]">
        <h1 className="text-[2.25rem] md:text-[3.25rem]">Costs and payments</h1>
        <p className="mt-4 text-xl">
          What a consultation costs, the typical cost of each treatment, and what you can pay for online.
        </p>
      </header>

      {/* Consultations come first: every family starts with one. */}
      <section aria-labelledby="cost-consult" className="mt-10">
        <h2 id="cost-consult" className="sr-only">Consultations</h2>
        <div className="cost-consult">
          <div className="cost-consult-item">
            <h3 className="cost-consult-name">In-clinic consultation</h3>
            <p className="cost-consult-fee">{IN_CLINIC_FEE}</p>
            <p className="cost-consult-text">Request a time and the clinic contacts you to confirm it.</p>
            <Link href="/contact-us#request" className="btn btn-outline mt-auto self-start">Request a consultation</Link>
          </div>
          <div className="cost-consult-item" id="cost-second-opinion">
            <h3 className="cost-consult-name">Second opinion with review of reports</h3>
            <p className="cost-consult-fee">{SECOND_OPINION_FEE}</p>
            <p className="cost-consult-text">A clinician reviews your child&apos;s existing reports and scans and gives a second opinion.</p>
            <Link href="/contact-us#request" className="btn btn-outline mt-auto self-start">Request a second opinion</Link>
          </div>
          <div className="cost-consult-item" id="cost-video">
            <h3 className="cost-consult-name">Video consultation</h3>
            {v.verified ? (
              <>
                <p className="cost-consult-fee">{formatFee(v.feeMinor, v.currency)}</p>
                <p className="cost-consult-text">{v.description} A payment receipt is not an appointment confirmation.</p>
                <p className="cost-consult-text">
                  <strong className="font-semibold">Outside India?</strong> Please <Link href="/contact-us?from=abroad#request">send an enquiry</Link> first. The clinic confirms whether a video consultation is possible from your country, and the fee, before you pay.
                </p>
                <div className="mt-auto flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <a href={v.paymentUrl} className="btn btn-dark" rel="noopener noreferrer" target="_blank" data-event="payment_outbound" data-cta="costs_video">
                    Pay for a video consultation<span className="sr-only"> (opens Razorpay in a new tab)</span>
                  </a>
                  <Link href="/contact-us#request" className="btn btn-outline">Request first, pay later</Link>
                </div>
              </>
            ) : (
              <>
                <p className="cost-consult-text">{v.description} The clinic will confirm the current fee when it contacts you.</p>
                <Link href="/contact-us#request" className="btn btn-dark mt-auto self-start">Request a video consultation</Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="cost-treatment" className="mt-14 md:mt-20">
        <div className="max-w-[44rem]">
          <h2 id="cost-treatment" className="text-3xl md:text-4xl">Treatment costs</h2>
          <p className="mt-3">
            Typical charges for an uncomplicated case, in Indian rupees. Your own estimate is confirmed after your child is assessed,
            and depends on the hospital, the length of stay and the complexity of the case.
          </p>
        </div>

        {COST_GROUPS.map((g) => (
          <section key={g.id} aria-labelledby={g.id} className="cost-group">
            <div>
              <h3 id={g.id} className="text-2xl">{g.title}</h3>
              <p className="mt-2 text-muted">{g.intro}</p>
            </div>
            <div>
              <ul className="cost-list">
                {g.items.map((t) => (
                  <li key={t.name} className="cost-row">
                    <Link href={t.href} className="cost-name">{t.name}</Link>
                    <Price value={t.price} unit={t.unit} />
                    {t.extra && (
                      <p className="cost-extra">
                        <span>{t.extra.label}</span>
                        <span className="cost-extra-price"><span className="whitespace-nowrap">{t.extra.price}</span>{t.extra.unit && <> {t.extra.unit}</>}</span>
                      </p>
                    )}
                    {t.note && <p className="cost-note">{t.note}</p>}
                  </li>
                ))}
              </ul>
              {g.footnote && <p className="mt-3 text-sm text-muted">{g.footnote}</p>}
            </div>
          </section>
        ))}

        <section aria-labelledby="cost-abroad" className="cost-group">
          <div>
            <h3 id="cost-abroad" className="text-2xl">If you live outside India</h3>
            <p className="mt-2 text-muted">Fees are charged in Indian rupees (INR).</p>
          </div>
          <div>
            <p>These prices are a guide. Before you pay or book travel, ask the clinic for a written estimate that confirms:</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              <li>what the price includes, and the expected hospital stay for surgery</li>
              <li>tests and medicines, which are billed separately</li>
              <li>for helmet therapy, how many helmets are included, and the cost of adjustments and any replacement</li>
              <li>deposits, refunds and whether your insurance can be used</li>
            </ul>
            <Link href="/international-families" className="tap mt-3 inline-flex items-center font-semibold text-forest underline underline-offset-4">Planning care from outside India</Link>
          </div>
        </section>

        <p className="cost-foundation">
          When a family chooses helmet therapy, part of the payment goes to{" "}
          <Link href="/contribute">Shishu Alamban Foundation</Link>, which helps fund care for children from disadvantaged families.
        </p>
      </section>

      <section aria-labelledby="cost-pay" className="mt-14 md:mt-20">
        <h2 id="cost-pay" className="text-3xl md:text-4xl">Pay online</h2>
        <p className="mt-3 max-w-[44rem]">Payments are handled by Razorpay and open in a new tab.</p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <section aria-labelledby="cost-pillow" className="cost-pay-item">
            <h3 id="cost-pillow" className="text-2xl">BUMI head shaping pillow</h3>
            <p className="mt-2">
              The price is shown on the Razorpay page before you pay.{" "}
              <Link href="/head-shaping-pillow">Read about the pillow and how to use it</Link>.
            </p>
            <a href={BUMI_BUY_URL} className="btn btn-dark mt-auto self-start" rel="noopener noreferrer" target="_blank" data-event="payment_outbound" data-cta="costs_pillow">
              Buy the BUMI pillow<span className="sr-only"> (opens Razorpay in a new tab)</span>
            </a>
          </section>

          {pay.verified && (
            <section aria-labelledby="cost-other" className="cost-pay-item">
              <h3 id="cost-other" className="text-2xl">An amount the clinic asked for</h3>
              <p className="mt-2">Ask the clinic for the exact amount before you pay, and keep the acknowledgement page.</p>
              <a href={pay.url} className="btn btn-outline mt-auto self-start" rel="noopener noreferrer" target="_blank" data-event="payment_outbound" data-cta="costs_other">
                {pay.label}<span className="sr-only"> (opens Razorpay in a new tab)</span>
              </a>
            </section>
          )}
        </div>
        <p className="mt-6 text-sm text-muted">
          Refunds and cancellations are covered in the clinic&apos;s <Link href="/policies">policies</Link>.
        </p>
      </section>

      <PageCta variant="band" className="mt-14 md:mt-20" contact={settings.contact} copy={{ ...DEFAULT_CTA, heading: "Questions about costs?", body: "Call or message the clinic and the team will explain the costs for your child." }} />
    </div>
  );
}
