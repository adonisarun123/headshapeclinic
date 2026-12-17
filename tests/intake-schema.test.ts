import { describe, expect, it } from "vitest";
import { requestSchema } from "@/lib/intake-schema";

const base = {
  babyName: "Aarav",
  countryCode: "+91",
  phone: "98450 12345",
  city: "Bengaluru",
  email: "priya@example.com",
  visitPreference: "in_person",
  consent: true,
  noticeVersion: "2026-12-08",
};

describe("requestSchema", () => {
  it("accepts a valid request and normalises the phone to E.164", () => {
    const r = requestSchema.safeParse(base);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.phoneE164).toBe("+919845012345");
      expect(r.data.cityIsListed).toBe(true);
      expect(r.data.email).toBe("priya@example.com");
    }
  });

  it.each([
    ["91", "9845860005"],
    ["0091", "9845860005"],
    [" +91 ", "98458 60005"],
    ["+91", "098458 60005"],
    ["+91", "+91 98458 60005"],
    ["91", "91 98458 60005"],
    ["+91", "+91-98458-60005"],
  ])("accepts country code %j with number %j", (countryCode, phone) => {
    const r = requestSchema.safeParse({ ...base, countryCode, phone });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.phoneE164).toBe("+919845860005");
  });

  it("accepts other countries", () => {
    const r = requestSchema.safeParse({ ...base, countryCode: "44", phone: "07400 123456" });
    expect(r.success && r.data.phoneE164).toBe("+447400123456");
  });

  it("rejects a country code with letters", () => {
    expect(requestSchema.safeParse({ ...base, countryCode: "IN" }).success).toBe(false);
  });

  it("rejects an invalid phone number", () => {
    const r = requestSchema.safeParse({ ...base, phone: "12345" });
    expect(r.success).toBe(false);
  });

  it("requires consent", () => {
    expect(requestSchema.safeParse({ ...base, consent: false }).success).toBe(false);
  });

  it("uses the typed city when Other is chosen", () => {
    const r = requestSchema.safeParse({ ...base, city: "Other", cityOther: "Mysuru" });
    expect(r.success && r.data.city).toBe("Mysuru");
    expect(r.success && r.data.cityIsListed).toBe(false);
  });

  it("requires a city when Other is chosen", () => {
    expect(requestSchema.safeParse({ ...base, city: "Other", cityOther: "" }).success).toBe(false);
  });

  it("rejects names with markup", () => {
    expect(requestSchema.safeParse({ ...base, babyName: "<script>" }).success).toBe(false);
  });

  it("requires an email address", () => {
    expect(requestSchema.safeParse({ ...base, email: "" }).success).toBe(false);
    expect(requestSchema.safeParse({ ...base, email: undefined }).success).toBe(false);
    expect(requestSchema.safeParse({ ...base, email: "not-an-email" }).success).toBe(false);
  });

  it("requires the baby's name", () => {
    expect(requestSchema.safeParse({ ...base, babyName: "" }).success).toBe(false);
  });

  it("rejects a filled honeypot", () => {
    expect(requestSchema.safeParse({ ...base, website: "http://spam" }).success).toBe(false);
  });
});
