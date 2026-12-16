import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { PageCta } from "@/components/PageCta";
import { BUMI_BUY_URL, DEFAULT_CTA } from "@/lib/cta";
import { formatFee, getSettings } from "@/lib/content";
import { breadcrumbNode, graph, webPageNode } from "@/lib/jsonld";
import { CLINIC_NAME } from "@/lib/site";

export const revalidate = 300;

const TITLE = `Costs and Payments | ${CLINIC_NAME}`;
const DESCRIPTION = "Consultation fees and typical costs of helmet therapy, craniosynostosis surgery and Ear Well treatment, buying the BUMI pillow and paying online.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/costs" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/costs" },
};

/**
 * Craniosynostosis and head shape costs, copied from Dr Vybhav's treatment costs page
 * (https://drvybhavderaje.com/treatment-costs, "Craniosynostosis and Head Shape", Dec 2026; Arun asked for this section only).
 * Keep in step with that page when it changes.
 */
/** In-clinic consultation fee, from the same page ("Consultations"); Arun asked for it on Dec 16. */
const IN_CLINIC_FEE = "₹1,200";

const TREATMENT_COSTS: { name: string; href: string; price: string; note?: string }[] = [
  { name: "Endoscope-assisted (keyhole) craniosynostosis surgery", href: "/surgeries", price: "₹4,50,000 – ₹7,00,000", note: "Pre-operative tests and medicines after discharge are billed separately." },
  { name: "Orthotic helmet therapy after keyhole surgery", href: "/helmet-therapy", price: "From ₹1,47,000", note: "Pre-operative tests and medicines after discharge are billed separately." },
  { name: "Open surgery: cranial vault remodelling", href: "/surgeries", price: "₹6,00,000 – ₹12,00,000", note: "Pre-operative tests and medicines after discharge are billed separately." },
  { name: "Open surgery: fronto-orbital advancement and remodelling", href: "/surgeries", price: "₹6,00,000 – ₹12,00,000", note: "Pre-operative tests and medicines after discharge are billed separately." },
  { name: "Syndromic or multisuture craniosynostosis (per stage)", href: "/syndromes", price: "₹6,00,000 – ₹12,00,000", note: "Treatment is usually staged through childhood; this is the cost of one stage. Pre-operative tests and medicines after discharge are billed separately." },
  { name: "Helmet therapy for flat head syndrome", href: "/helmet-therapy", price: "₹1,36,500 – ₹1,47,000", note: "Follow-up visits and helmet adjustments are charged at ₹2,500 per visit." },
  { name: "Ear Well infant ear correction", href: "/ear-well-system", price: "From ₹60,000" },
];

/**
 * Costs page (Dr Vybhav, Dec 2026). Only prices the clinic has confirmed are shown:
 * the video consultation fee comes from site settings and appears only when verified.
 * Treatment costs come from Dr Vybhav's own costs page (TREATMENT_COSTS above).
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
      <h1 className="text-[2.25rem] md:text-[3.25rem]">Costs and payments</h1>
      <p className="mt-4 max-w-[60ch] text-xl">
        Typical treatment costs, and what you can pay for online. All online payments are handled by Razorpay.
      </p>

      <section aria-labelledby="cost-consult" className="mt-10">
        <h2 id="cost-consult" className="text-3xl">Consultations</h2>
        <ul className="mt-6 divide-y divide-line rounded-md border border-line bg-white">
          <li className="grid gap-1 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-8">
            <Link href="/contact-us#request" className="font-semibold underline-offset-4 hover:underline">In-clinic consultation</Link>
            <p className="m-0 text-lg font-semibold sm:text-right">{IN_CLINIC_FEE}</p>
          </li>
          {v.verified && (
            <li className="grid gap-1 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-8">
              <a href="#cost-video" className="font-semibold underline-offset-4 hover:underline">Video consultation</a>
              <p className="m-0 text-lg font-semibold sm:text-right">{formatFee(v.feeMinor, v.currency)}</p>
            </li>
          )}
        </ul>
      </section>

      <section aria-labelledby="cost-treatment" className="mt-12">
        <h2 id="cost-treatment" className="text-3xl">Craniosynostosis and head shape</h2>
        <p className="mt-3 max-w-[65ch]">
          Typical charges for an uncomplicated case. Your own estimate is confirmed after your child is assessed, and depends on the
          hospital, the length of stay and the complexity of the case.
        </p>
        <ul className="mt-6 divide-y divide-line rounded-md border border-line bg-white">
          {TREATMENT_COSTS.map((t) => (
            <li key={t.name} className="grid gap-1 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-8">
              <Link href={t.href} className="font-semibold underline-offset-4 hover:underline">{t.name}</Link>
              <p className="m-0 text-lg font-semibold sm:row-span-2 sm:text-right">{t.price}</p>
              {t.note && <p className="m-0 text-sm text-muted">{t.note}</p>}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          Bills are in Indian rupees. When a family chooses helmet therapy, part of the payment goes to{" "}
          <Link href="/contribute">Shishu Alamban Foundation</Link>, which helps fund care for children from disadvantaged families.
        </p>
      </section>

      <h2 className="mt-14 text-3xl">Pay online</h2>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section aria-labelledby="cost-video" className="rounded-md border border-line bg-white p-6">
          <h3 id="cost-video" className="text-2xl">Video consultation</h3>
          <p className="mt-3">{v.description}</p>
          {v.verified ? (
            <>
              <p className="mt-3 text-lg font-semibold">Fee: {formatFee(v.feeMinor, v.currency)}</p>
              <p className="mt-1 text-sm text-muted">After payment, the clinic contacts you to arrange a time. A payment receipt is not an appointment confirmation.</p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <a href={v.paymentUrl} className="btn btn-dark" rel="noopener noreferrer" target="_blank" data-event="payment_outbound" data-cta="costs_video">
                  Pay for a video consultation<span className="sr-only"> (opens Razorpay in a new tab)</span>
                </a>
                <Link href="/contact-us#request" className="btn btn-outline">Request first, pay later</Link>
              </div>
            </>
          ) : (
            <>
              <p className="mt-3 text-sm text-muted">The clinic will confirm the current fee when it contacts you.</p>
              <Link href="/contact-us#request" className="btn btn-dark mt-5">Request a video consultation</Link>
            </>
          )}
        </section>

        <section aria-labelledby="cost-pillow" className="rounded-md border border-line bg-white p-6">
          <h3 id="cost-pillow" className="text-2xl">BUMI head shaping pillow</h3>
          <p className="mt-3">
            You can buy the BUMI pillow online. The price is shown on the Razorpay page before you pay.{" "}
            <Link href="/head-shaping-pillow">Read about the pillow and how to use it</Link>.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <a href={BUMI_BUY_URL} className="btn btn-dark" rel="noopener noreferrer" target="_blank" data-event="payment_outbound" data-cta="costs_pillow">
              Buy the BUMI pillow<span className="sr-only"> (opens Razorpay in a new tab)</span>
            </a>
          </div>
        </section>

        {pay.verified && (
          <section aria-labelledby="cost-other" className="rounded-md border border-line bg-white p-6">
            <h3 id="cost-other" className="text-2xl">Other payments</h3>
            <p className="mt-3">If the clinic has asked you to pay an amount, use the clinic&apos;s Razorpay payment page. Ask the clinic for the exact amount before you pay, and keep the acknowledgement page.</p>
            <a href={pay.url} className="btn btn-outline mt-5" rel="noopener noreferrer" target="_blank" data-event="payment_outbound" data-cta="costs_other">
              {pay.label}<span className="sr-only"> (opens Razorpay in a new tab)</span>
            </a>
          </section>
        )}
      </div>

      <p className="mt-8 text-sm text-muted">
        Refunds and cancellations are covered in the clinic&apos;s <Link href="/policies">policies</Link>.
      </p>

      <PageCta variant="band" className="mt-12" contact={settings.contact} copy={{ ...DEFAULT_CTA, heading: "Questions about costs?", body: "Call or message the clinic and the team will explain the costs for your child." }} />
    </div>
  );
}
