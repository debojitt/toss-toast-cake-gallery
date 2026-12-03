export const WHATSAPP_NUMBER = "919706050166";

export const BIRTHDAY_RELATIONSHIPS = ["girlfriend", "best_friend", "friend", "sister", "brother"] as const;
export type BirthdayRelationship = (typeof BIRTHDAY_RELATIONSHIPS)[number];

export const CAKE_WEIGHTS = ["500 gm", "1 kg", "1.5 kg", "2 kg", "Custom"] as const;
export const CAKE_FLAVOURS = ["Chocolate", "Vanilla", "Red velvet", "Butterscotch", "Pineapple", "Black forest", "Ask me"] as const;

export function buildCakePhotoHref(origin: string, cakeId: string): string {
  return new URL(`/photo/${cakeId.slice(0, 8)}`, origin).toString();
}

export function buildCakeOrderHref(input: {
  cakeLink: string;
  weight: string;
  flavour?: string;
  date?: string;
  cakeText?: string;
}): string {
  const lines = [
    "Hi Toss & Toast! 🎂 I’d love a custom cake like this one.",
    "",
    `• Cake photo: ${input.cakeLink}`,
    `• Weight: ${input.weight}`,
  ];
  if (input.flavour) lines.push(`• Flavour: ${input.flavour}`);
  if (input.date) {
    lines.push(`• Needed on: ${new Date(`${input.date}T12:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}`);
  }
  if (input.cakeText?.trim()) lines.push(`• Message on cake: “${input.cakeText.trim()}”`);
  lines.push("", "Could you share the price and details? Thank you!");
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}
