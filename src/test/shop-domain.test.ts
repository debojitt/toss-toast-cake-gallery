import { describe, expect, it } from "vitest";

import { BIRTHDAY_RELATIONSHIPS, CAKE_WEIGHTS, buildCakeOrderHref, WHATSAPP_NUMBER } from "@/lib/shop-domain";

const base = { cakeReference: "abc12345", cakeLink: "https://example.com/?cake=abc", weight: "1 kg" };

describe("Toss & Toast shop details", () => {
  it("uses the WhatsApp contact supplied by the shop owner", () => {
    expect(WHATSAPP_NUMBER).toBe("919706050166");
    expect(buildCakeOrderHref(base)).toContain("https://wa.me/919706050166?");
  });

  it("offers a birthday surprise for each requested relationship", () => {
    expect(BIRTHDAY_RELATIONSHIPS).toEqual(["girlfriend", "best_friend", "friend", "sister", "brother"]);
  });

  it("offers weights in gm/kg plus custom instead of inches", () => {
    expect(CAKE_WEIGHTS).toContain("500 gm");
    expect(CAKE_WEIGHTS).toContain("1 kg");
    expect(CAKE_WEIGHTS).toContain("Custom");
  });

  it("includes the cake link, weight, flavour, date and cake text in the message", () => {
    const href = buildCakeOrderHref({ ...base, flavour: "Chocolate", date: "2026-11-20", cakeText: "Happy B'day Riya" });
    const message = new URL(href).searchParams.get("text") ?? "";
    expect(message).toContain("https://example.com/?cake=abc");
    expect(message).toContain("Weight: 1 kg");
    expect(message).toContain("Flavour: Chocolate");
    expect(message).toContain("20 November");
    expect(message).toContain("Happy B'day Riya");
  });
});
