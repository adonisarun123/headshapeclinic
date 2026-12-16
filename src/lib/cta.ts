import { ARTICLE_TOPIC_MAP } from "../../content/pages.config";

/**
 * Page-specific call-to-action copy. Wording reuses what the site already says
 * (homepage "what you noticed" labels and page summaries): no new clinical claims,
 * prices or promises. A request is never described as a booking.
 */
export type CtaCopy = {
  heading: string;
  body: string;
  /** Label of the main button, which goes to the request form. */
  request: string;
  requestHref?: string;
  /** Greeting pre-filled in WhatsApp. */
  whatsapp: string;
  /** Optional direct purchase (an external Razorpay page). Shown as the main button when set. */
  buy?: { label: string; href: string };
};

/** BUMI pillow checkout: the "Buy Now" link on the previous site's pillow page (Razorpay). */
export const BUMI_BUY_URL = "https://rzp.io/rzp/Z3AVBSJ4";

export const DEFAULT_CTA: CtaCopy = {
  heading: "Talk to the clinic",
  body: "Not sure what your baby needs? A clinician can assess your baby and explain the options.",
  request: "Request a consultation",
  whatsapp: "Hello, I would like to ask about a consultation.",
};

const FLAT_HEAD: CtaCopy = {
  heading: "Noticed a flat spot on your baby's head?",
  body: "You do not need to know the medical name. A clinician can assess your baby's head shape and explain whether any treatment is needed.",
  request: "Request a head shape assessment",
  whatsapp: "Hello, I would like to ask about a flat spot on my baby's head.",
};

const CRANIO: CtaCopy = {
  heading: "Worried about your baby's head shape from birth?",
  body: "The craniofacial team can assess your baby and explain which options suit your child.",
  request: "Request a craniofacial consultation",
  whatsapp: "Hello, I would like to ask about craniosynostosis.",
};

const HELMET: CtaCopy = {
  heading: "Wondering if your baby needs a helmet?",
  body: "Every child is assessed first. The orthotic team can check whether helmet therapy suits your baby and where appointments are available.",
  request: "Request a helmet therapy assessment",
  whatsapp: "Hello, I would like to ask about helmet therapy for my baby.",
};

const EAR: CtaCopy = {
  heading: "Noticed a folded, pointed or prominent ear?",
  body: "Ear Well treatment works best when it starts in the first weeks of life, so it helps to ask the clinic early.",
  request: "Request an Ear Well consultation",
  whatsapp: "Hello, I would like to ask about the Ear Well System for my newborn.",
};

const BY_PATH: Record<string, CtaCopy> = {
  "/positional-plagiocephaly": FLAT_HEAD,
  "/positional-brachycephaly-1": {
    ...FLAT_HEAD,
    heading: "Is the back of your baby's head flat and wide?",
    whatsapp: "Hello, I would like to ask about a flat back of my baby's head.",
  },
  "/overview": CRANIO,
  "/metopic-synostosis": { ...CRANIO, heading: "Noticed a pointed or triangular forehead?", whatsapp: "Hello, I would like to ask about metopic synostosis." },
  "/unicoronal-synostosis": { ...CRANIO, heading: "Noticed one side of the forehead looks flatter?", whatsapp: "Hello, I would like to ask about unicoronal synostosis." },
  "/sagittal-synostosis": { ...CRANIO, heading: "Noticed your baby's head looks long and narrow?", whatsapp: "Hello, I would like to ask about sagittal synostosis." },
  "/bicoronal-synostosis": { ...CRANIO, heading: "Noticed a broad, flat forehead and a tall head?", whatsapp: "Hello, I would like to ask about bicoronal synostosis." },
  "/lambdoid-synostosis": {
    ...CRANIO,
    heading: "Flat at the back, with an ear set further back?",
    body: "Lambdoid synostosis can look similar to a positional flat spot. A clinician can assess your baby and explain the difference.",
    request: "Request a head shape assessment",
    whatsapp: "Hello, I would like to ask about lambdoid synostosis.",
  },
  "/syndromes": {
    ...CRANIO,
    heading: "Planning care for syndromic craniosynostosis?",
    body: "Care is planned over several stages. The craniofacial team can explain the options for your child.",
    whatsapp: "Hello, I would like to ask about syndromic craniosynostosis.",
  },
  "/helmet-therapy": HELMET,
  "/surgeries": {
    heading: "Discussing surgery for your child?",
    body: "The right choice depends on the child's age and condition. The craniofacial team can explain the options for your child.",
    request: "Request a surgical consultation",
    whatsapp: "Hello, I would like to ask about craniosynostosis surgery.",
  },
  "/ear-well-system": EAR,
  "/head-shaping-pillow": {
    ...FLAT_HEAD,
    heading: "Buy the BUMI pillow",
    body: "Order online through the clinic's secure Razorpay page. To ask a question first, or to have a clinician look at your baby's head shape, call or message the clinic.",
    request: "Request a call back",
    whatsapp: "Hello, I would like to ask about the BUMI head shaping pillow.",
    buy: { label: "Buy the BUMI pillow", href: BUMI_BUY_URL },
  },
  "/contribute": {
    heading: "Questions about contributing?",
    body: "Call or message the clinic and the team will point you to the right person.",
    request: "Contact the clinic",
    requestHref: "/contact-us",
    whatsapp: "Hello, I would like to ask about contributing to Shishu Alamban Foundation.",
  },
};

const BY_TOPIC: Record<string, CtaCopy> = {
  "flat-head": FLAT_HEAD,
  craniosynostosis: CRANIO,
  "helmet-therapy": HELMET,
  "ear-shape": EAR,
};

/** CTA copy for a content page or article path. */
export function ctaFor(path: string): CtaCopy {
  if (BY_PATH[path]) return BY_PATH[path];
  const slug = path.startsWith("/f/") ? path.slice(3) : null;
  const topic = slug ? ARTICLE_TOPIC_MAP[slug]?.[0] : undefined;
  return (topic && BY_TOPIC[topic]) || DEFAULT_CTA;
}

export function whatsappHref(number: string, text: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
