import { describe, expect, it } from "vitest";
import { requestSchema } from "@/lib/intake-schema";

const base = {
  guardianName: "Priya Sharma",
  countryCode: "+91",
  phone: "98450 12345",
  city: "Bengaluru",
  email: "",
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
      expect(r.data.email).toBeNull();
    }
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
    expect(requestSchema.safeParse({ ...base, guardianName: "<script>" }).success).toBe(false);
  });

  it("rejects a filled honeypot", () => {
    expect(requestSchema.safeParse({ ...base, website: "http://spam" }).success).toBe(false);
  });
});
