import { z } from "zod";
import { parsePhoneNumberFromString } from "libphonenumber-js/min";

/** Shared by the browser form and the server handler (REQ-01: validate on both sides). */
export const VISIT_PREFERENCES = [
  { value: "in_person", label: "In person" },
  { value: "video", label: "Video consultation" },
  { value: "help_me_choose", label: "Help me choose" },
] as const;

export const MESSAGES = {
  babyName: "Enter your baby's name.",
  phone: "Enter a valid mobile number, for example 98765 43210.",
  city: "Enter your city.",
  email: "Enter a valid email address, for example name@example.com.",
  visitPreference: "Choose how you would like to be seen.",
  consent: "Tick the box to let the clinic contact you about this request.",
} as const;

const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}\s'’.\-]*$/u;

/**
 * Parse the number the way parents actually type it: "98450 12345", "098450 12345",
 * "+91 98450 12345" or "91 98450 12345" with the country code box also filled in.
 */
export function parsePhone(countryCode: string, phone: string) {
  const raw = phone.trim();
  const digits = raw.replace(/[^\d]/g, "");
  const cc = countryCode.replace(/[^\d]/g, "");
  const candidates: string[] = [];
  if (/^(\+|00)/.test(raw)) candidates.push(`+${digits.replace(/^00/, "")}`);
  candidates.push(`+${cc}${digits}`);
  if (digits.startsWith("0")) candidates.push(`+${cc}${digits.replace(/^0+/, "")}`);
  if (cc && digits.startsWith(cc)) candidates.push(`+${digits}`);
  for (const c of candidates) {
    const parsed = parsePhoneNumberFromString(c);
    if (parsed?.isValid()) return parsed;
  }
  return undefined;
}

export const requestSchema = z
  .object({
    babyName: z.string({ error: MESSAGES.babyName }).transform((s) => s.trim().replace(/\s+/g, " ")).pipe(z.string().min(2, MESSAGES.babyName).max(100, MESSAGES.babyName).regex(NAME_RE, MESSAGES.babyName)),
    // Browser autofill often fills "91" without the plus, so accept "+91", "91" or "0091".
    countryCode: z
      .string()
      .trim()
      .transform((s) => s.replace(/[\s()-]/g, "").replace(/^(\+|00)/, ""))
      .pipe(z.string().regex(/^\d{1,4}$/, MESSAGES.phone))
      .transform((d) => `+${d}`)
      .default("+91"),
    phone: z.string({ error: MESSAGES.phone }).trim().min(4, MESSAGES.phone).max(20, MESSAGES.phone),
    city: z.string({ error: MESSAGES.city }).trim().min(2, MESSAGES.city).max(100, MESSAGES.city),
    cityOther: z.string().trim().max(100).optional().default(""),
    email: z.string({ error: MESSAGES.email }).trim().max(254, MESSAGES.email).refine((v) => z.email().safeParse(v).success, MESSAGES.email),
    visitPreference: z.enum(["in_person", "video", "help_me_choose"], { error: MESSAGES.visitPreference }),
    consent: z.literal(true, { error: MESSAGES.consent }),
    noticeVersion: z.string().trim().min(1).max(40),
    website: z.string().max(0).optional().default(""), // honeypot
  })
  .transform((v, ctx) => {
    const parsed = parsePhone(v.countryCode, v.phone);
    if (!parsed || !parsed.isValid()) {
      ctx.addIssue({ code: "custom", path: ["phone"], message: MESSAGES.phone });
      return z.NEVER;
    }
    const city = v.city === "Other" ? v.cityOther : v.city;
    if (!city || city.length < 2) {
      ctx.addIssue({ code: "custom", path: [v.city === "Other" ? "cityOther" : "city"], message: MESSAGES.city });
      return z.NEVER;
    }
    return {
      babyName: v.babyName,
      phoneE164: parsed.number as string,
      city,
      cityIsListed: v.city !== "Other",
      email: v.email,
      visitPreference: v.visitPreference,
      noticeVersion: v.noticeVersion,
      honeypot: v.website,
    };
  });

export type RequestInput = z.input<typeof requestSchema>;
export type ValidRequest = z.output<typeof requestSchema>;

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
