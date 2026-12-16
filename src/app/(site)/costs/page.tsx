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
const DESCRIPTION = "Video consultation fee, buying the BUMI head shaping pillow, and how to pay The Head Shape Clinic online through Razorpay.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/costs" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/costs" },
};

/**
 * Costs page (Dr Vybhav, Dec 2026). Only prices the clinic has confirmed are shown:
 * the video consultation fee comes from site settings and appears only when verified.
 * Treatment costs are not published; families ask the clinic.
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
        What you can pay for online, and how to ask about the cost of treatment. All online payments are handled by Razorpay.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section aria-labelledby="cost-video" className="rounded-md border border-line bg-white p-6">
          <h2 id="cost-video" className="text-2xl">Video consultation</h2>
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
          <h2 id="cost-pillow" className="text-2xl">BUMI head shaping pillow</h2>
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

        <section aria-labelledby="cost-treatment" className="rounded-md border border-line bg-white p-6">
          <h2 id="cost-treatment" className="text-2xl">In-person consultations and treatment</h2>
          <p className="mt-3">
            The cost of an in-person consultation, <Link href="/helmet-therapy">helmet therapy</Link>, the{" "}
            <Link href="/ear-well-system">Ear Well System</Link> or <Link href="/surgeries">surgery</Link> depends on your child&apos;s
            assessment and the treatment they need. Call or message the clinic to ask.
          </p>
          <p className="mt-3 text-sm text-muted">
            When a family chooses helmet therapy, part of the payment goes to <Link href="/contribute">Shishu Alamban Foundation</Link>.
          </p>
        </section>

        {pay.verified && (
          <section aria-labelledby="cost-other" className="rounded-md border border-line bg-white p-6">
            <h2 id="cost-other" className="text-2xl">Other payments</h2>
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
