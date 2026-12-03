import { describe, expect, it } from "vitest";

import { BIRTHDAY_RELATIONSHIPS, CAKE_WEIGHTS, buildCakeOrderHref, buildCakePhotoHref, WHATSAPP_NUMBER } from "@/lib/shop-domain";

const base = { cakeLink: "https://example.com/cake-photo.jpg?token=abc", weight: "1 kg" };

describe("Toss & Toast shop details", () => {
  it("uses the WhatsApp contact supplied by the shop owner", () => {
    expect(WHATSAPP_NUMBER).toBe("919706050166");
    expect(buildCakeOrderHref(base)).toContain("https://wa.me/919706050166?");
  });

  it("creates a short cake-photo link using the cake serial", () => {
    expect(buildCakePhotoHref("https://shop.example", "12345678-abcd-efab-cdef-1234567890ab"))
      .toBe("https://shop.example/photo/12345678");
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
    expect(message).toContain("Cake photo: https://example.com/cake-photo.jpg?token=abc");
    expect(message).toContain("Weight: 1 kg");
    expect(message).toContain("Flavour: Chocolate");
    expect(message).toContain("20 November");
    expect(message).toContain("Happy B'day Riya");
  });

  it("does not include a reference code in the enquiry message", () => {
    const message = new URL(buildCakeOrderHref(base)).searchParams.get("text") ?? "";
    expect(message).not.toContain("Reference:");
    expect(message).not.toContain("abc12345");
  });
});
