import { beforeAll, describe, expect, it } from "vitest";
import { randomBytes } from "node:crypto";

beforeAll(() => {
  process.env.INTAKE_ENCRYPTION_KEY = randomBytes(32).toString("base64");
});

describe("crypto", () => {
  it("round-trips encrypted values and uses a fresh IV each time", async () => {
    const { encrypt, decrypt } = await import("@/lib/crypto");
    const a = encrypt("+919845012345");
    const b = encrypt("+919845012345");
    expect(a).not.toBe(b);
    expect(a.startsWith("v1.")).toBe(true);
    expect(decrypt(a)).toBe("+919845012345");
  });

  it("rejects tampered ciphertext", async () => {
    const { encrypt, decrypt } = await import("@/lib/crypto");
    const parts = encrypt("secret").split(".");
    const ct = Buffer.from(parts[3], "base64url");
    ct[0] ^= 1;
    parts[3] = ct.toString("base64url");
    expect(() => decrypt(parts.join("."))).toThrow();
  });

  it("hashes and verifies passwords", async () => {
    const { hashPassword, verifyPassword } = await import("@/lib/crypto");
    const h = hashPassword("correct horse battery staple");
    expect(verifyPassword("correct horse battery staple", h)).toBe(true);
    expect(verifyPassword("wrong", h)).toBe(false);
  });

  it("creates references in the HSC-XXXX-XXXX format", async () => {
    const { newReference } = await import("@/lib/crypto");
    expect(newReference()).toMatch(/^HSC-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  });
});
