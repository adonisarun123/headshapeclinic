import { describe, expect, it } from "vitest";
import { normalizeSiteUrl } from "@/lib/site";

describe("normalizeSiteUrl", () => {
  it("adds https:// to a bare host", () => {
    expect(normalizeSiteUrl("theheadshapeclinic.com")).toBe("https://theheadshapeclinic.com");
  });
  it("keeps a full URL and drops trailing slashes and paths", () => {
    expect(normalizeSiteUrl("https://headshapeclinic.vercel.app/")).toBe("https://headshapeclinic.vercel.app");
    expect(normalizeSiteUrl("http://localhost:3000")).toBe("http://localhost:3000");
  });
  it("falls back when empty or unusable", () => {
    expect(normalizeSiteUrl(undefined)).toBe("https://theheadshapeclinic.com");
    expect(normalizeSiteUrl("  ")).toBe("https://theheadshapeclinic.com");
    expect(normalizeSiteUrl("http://exa mple")).toBe("https://theheadshapeclinic.com");
  });
});
