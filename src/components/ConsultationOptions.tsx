import Link from "next/link";
import { formatFee, type SiteSettings } from "@/lib/content";

/** In-person and video options together; a fee and pay action only when the fee is verified (PRD HOME 04, AT-08). */
export function ConsultationOptions({ settings }: { settings: SiteSettings }) {
  const v = settings.videoConsultation;
  return (
    <div className="mt-8 grid gap-6 md:grid-cols-2">
      <div className="rounded-md border border-line bg-white p-6">
        <h3 className="text-2xl">In person</h3>
        <ol className="mt-3 list-decimal space-y-1 pl-5">
          <li>Send a request with your contact details and city.</li>
          <li>The clinic calls you to agree a time and venue.</li>
          <li>Your appointment is confirmed only when the clinic agrees it with you.</li>
        </ol>
        <Link href="/contact-us#request" className="btn btn-dark mt-5">Request an appointment</Link>
      </div>
      <div id="video" className="rounded-md border border-line bg-white p-6">
        <h3 className="text-2xl">Video consultation</h3>
        <p className="mt-3">{v.description}</p>
        {v.verified ? (
          <>
            <p className="mt-3 text-lg font-semibold">Fee: {formatFee(v.feeMinor, v.currency)}</p>
            <p className="mt-1 text-sm text-muted">Payment is handled by Razorpay. After payment, the clinic contacts you to arrange a time. A payment receipt is not an appointment confirmation.</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <a href={v.paymentUrl} className="btn btn-dark" rel="noopener noreferrer" data-event="payment_outbound">Pay for a video consultation</a>
              <Link href="/contact-us#request" className="btn btn-outline">Request first, pay later</Link>
            </div>
          </>
        ) : (
          <>
            <p className="mt-3 text-sm text-muted">The clinic will confirm the current fee when it contacts you. You will not be asked to pay before then.</p>
            <Link href="/contact-us#request" className="btn btn-dark mt-5">Request a video consultation</Link>
          </>
        )}
      </div>
    </div>
  );
}
