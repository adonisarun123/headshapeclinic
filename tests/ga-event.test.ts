import { afterEach, describe, expect, it } from "vitest";
import { gaEvent, toSnake } from "@/lib/ga-event";

type W = { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
const g = globalThis as unknown as { window?: W };

afterEach(() => {
  delete g.window;
});

describe("gaEvent", () => {
  it("does nothing on the server", () => {
    expect(() => gaEvent("cta_click", { cta: "band" })).not.toThrow();
  });

  it("queues a gtag event command with snake_case, non-empty params", () => {
    g.window = {};
    gaEvent("contact_click", { channel: "whatsapp", linkUrl: "https://wa.me/1", empty: undefined });
    const cmd = Array.from(g.window.dataLayer![0] as ArrayLike<unknown>);
    expect(cmd).toEqual(["event", "contact_click", { channel: "whatsapp", link_url: "https://wa.me/1" }]);
  });

  it("uses an existing gtag", () => {
    const calls: unknown[][] = [];
    g.window = { gtag: (...a: unknown[]) => calls.push(a) };
    gaEvent("generate_lead", { consultationMode: "video" });
    expect(calls).toEqual([["event", "generate_lead", { consultation_mode: "video" }]]);
  });

  it("toSnake converts dataset keys", () => {
    expect(toSnake("ctaPlace")).toBe("cta_place");
    expect(toSnake("cta")).toBe("cta");
  });
});
