/**
 * Everything that changes when this store is re-skinned for another seller.
 * Fonts are chosen in src/fonts.ts, because next/font needs them at build time.
 */
export const brand = {
  name: "Sade Atelier",
  /** Which store to load from Supabase. */
  storeSlug: "sade-atelier",
  tagline: "Plain shirts, matched to Ankara trousers",
  description:
    "Nigerian menswear sold as sets. The patch on the shirt pocket shows you which Ankara trousers go with it.",
  season: "Harmattan 26 · Six sets, cut to match",
  hint: "Push the rail · Pull one out · Find its match",
  matchHint: "The pocket is cut from the trouser fabric. Touch it to see the match.",
  gridHint: "Pick a set to see the shirt with its trousers",
  imageNote: "Demo images (AI-generated)",
  /** After every price: the price is for shirt and trousers together. */
  priceNote: "for the set",
  tryOnHint: "Pick a set to see it on",
  tryOnPanelHint: "Same man, same pose: only the set changes.",
  /**
   * Try it on: the store's model before he puts a set on. Every set's model
   * photo must share this framing (same size, same crop) so they swap in place.
   */
  model: { src: "/products/00-model.webp", width: 864, height: 1152 },
  /** International format, digits only. Supabase stores.whatsapp wins when set. */
  whatsapp: "2348160862773",
  locale: "en-NG",
  currency: "NGN",
  palette: {
    wall: "#e6e1d6",
    wallLight: "#f1ede5",
    lettering: "#d5cebf",
    floor: "#d9d2c4",
    rod: "#1c1a18",
    ink: "#1f1c19",
    inkSoft: "#5c554b",
  },
} as const;

const price = new Intl.NumberFormat(brand.locale, {
  style: "currency",
  currency: brand.currency,
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0,
});

export const formatPrice = (amount: number) => price.format(amount);

type Order = { outfit: string; price: number; shirtSize: string; waist: string; url: string };

/** The WhatsApp message a buyer sends. Sellers can reword it here. */
export const orderMessage = ({ outfit, price, shirtSize, waist, url }: Order) =>
  [
    `Hello ${brand.name}, I would like to order ${outfit} (${formatPrice(price)}).`,
    `Shirt size: ${shirtSize}`,
    `Waist: ${waist} in`,
    url,
  ].join("\n");

type ShortlistLine = { outfit: string; price: number; shirtSize: string | null; waist: string | null; url: string };

/** One WhatsApp message for everything on the hook. Sets saved without sizes ask the seller to confirm them. */
export const shortlistMessage = (lines: ShortlistLine[]) =>
  [
    `Hello ${brand.name}, I would like to order these sets:`,
    ...lines.flatMap(({ outfit, price, shirtSize, waist, url }, index) => [
      `${index + 1}. ${outfit} (${formatPrice(price)}): ${
        shirtSize && waist ? `shirt ${shirtSize}, waist ${waist} in` : "sizes to confirm"
      }`,
      `   ${url}`,
    ]),
    `Total: ${formatPrice(lines.reduce((sum, line) => sum + line.price, 0))}`,
  ].join("\n");
