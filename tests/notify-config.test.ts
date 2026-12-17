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
