import { z } from "zod";
import { parsePhoneNumberFromString } from "libphonenumber-js/min";

/** Shared by the browser form and the server handler (REQ-01: validate on both sides). */
export const VISIT_PREFERENCES = [
  { value: "in_person", label: "In person" },
  { value: "video", label: "Video consultation" },
  { value: "help_me_choose", label: "Help me choose" },
] as const;

export const MESSAGES = {
  guardianName: "Enter the name of the adult we should contact.",
  phone: "Enter a valid mobile number, for example 98765 43210.",
  city: "Enter your city.",
  email: "Enter a valid email address, or leave this blank.",
  visitPreference: "Choose how you would like to be seen.",
  consent: "Tick the box to let the clinic contact you about this request.",
} as const;

const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}\s'’.\-]*$/u;

export const requestSchema = z
  .object({
    guardianName: z.string({ error: MESSAGES.guardianName }).transform((s) => s.trim().replace(/\s+/g, " ")).pipe(z.string().min(2, MESSAGES.guardianName).max(100, MESSAGES.guardianName).regex(NAME_RE, MESSAGES.guardianName)),
    countryCode: z.string().trim().regex(/^\+\d{1,4}$/, MESSAGES.phone).default("+91"),
    phone: z.string({ error: MESSAGES.phone }).trim().min(4, MESSAGES.phone).max(20, MESSAGES.phone),
    city: z.string({ error: MESSAGES.city }).trim().min(2, MESSAGES.city).max(100, MESSAGES.city),
    cityOther: z.string().trim().max(100).optional().default(""),
    email: z.string().trim().max(254).optional().default("").refine((v) => v === "" || z.email().safeParse(v).success, MESSAGES.email),
    visitPreference: z.enum(["in_person", "video", "help_me_choose"], { error: MESSAGES.visitPreference }),
    consent: z.literal(true, { error: MESSAGES.consent }),
    noticeVersion: z.string().trim().min(1).max(40),
    website: z.string().max(0).optional().default(""), // honeypot
  })
  .transform((v, ctx) => {
    const parsed = parsePhoneNumberFromString(`${v.countryCode}${v.phone.replace(/[^\d]/g, "")}`);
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
      guardianName: v.guardianName,
      phoneE164: parsed.number as string,
      city,
      cityIsListed: v.city !== "Other",
      email: v.email || null,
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
