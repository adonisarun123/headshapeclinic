import { describe, expect, it, vi } from "vitest";

vi.mock("@/db", () => ({ intakeDb: {} }));
const { emailConfig } = await import("@/lib/notify");

describe("emailConfig", () => {
  it("is off without SMTP_HOST or a recipient", () => {
    expect(emailConfig({ ADMIN_EMAIL: "a@example.com" })).toBeNull();
    expect(emailConfig({ SMTP_HOST: "smtp.example.com" })).toBeNull();
  });
  it("falls back to ADMIN_EMAIL and SMTP_USER", () => {
    const c = emailConfig({ SMTP_HOST: "smtp.example.com", SMTP_PORT: "465", SMTP_USER: "u@example.com", SMTP_PASS: "x", ADMIN_EMAIL: "a@example.com" });
    expect(c).toMatchObject({ port: 465, secure: true, from: "u@example.com", to: ["a@example.com"] });
  });
  it("prefers NOTIFY_EMAIL_TO and FROM_EMAIL", () => {
    const c = emailConfig({ SMTP_HOST: "h", SMTP_USER: "u@x.com", FROM_EMAIL: "f@x.com", NOTIFY_EMAIL_TO: "a@x.com, b@x.com", ADMIN_EMAIL: "z@x.com" });
    expect(c).toMatchObject({ port: 587, secure: false, from: "f@x.com", to: ["a@x.com", "b@x.com"] });
  });
});

const { formatRequestEmail } = await import("@/lib/notify");

describe("formatRequestEmail", () => {
  const base = {
    reference: "HSC-KVNZ-PS9J",
    babyName: "Aarav <b>",
    phone: "+919845012345",
    email: "priya@example.com",
    city: "Bengaluru",
    cityIsListed: true,
    visitPreference: "video",
    createdAt: new Date("2026-12-18T09:03:00Z"),
    adminUrl: "https://theheadshapeclinic.com/admin/requests/abc",
    concern: "Flat spot at the back.\nAge 3 months.",
  };
  it("shows every detail and the staff link", () => {
    const m = formatRequestEmail(base);
    expect(m.subject).toBe("New consultation request: Aarav <b>, Bengaluru (HSC-KVNZ-PS9J)");
    for (const s of ["Baby's name: Aarav <b>", "Mobile: +919845012345", "Email: priya@example.com", "City: Bengaluru", "Video consultation", "Concern: Flat spot at the back.", "18 Dec 2026", "2:33", base.adminUrl]) {
      expect(m.text).toContain(s);
    }
    expect(m.html).toContain("Aarav &lt;b&gt;");
    expect(m.html).not.toContain("Aarav <b>");
    expect(m.html).toContain('href="tel:+919845012345"');
  });
  it("adds reply preferences for families abroad", () => {
    const m = formatRequestEmail({ ...base, preferences: { country: "UAE", contactMethod: "whatsapp", language: "Hindi", callbackTime: "Evening", timeZone: "Asia/Dubai" } });
    expect(m.text).toContain("Country: UAE");
    expect(m.text).toContain("Reply by: WhatsApp");
    expect(m.text).toContain("Their time zone: Asia/Dubai");
  });
});
