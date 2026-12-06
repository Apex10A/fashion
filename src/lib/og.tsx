import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import { brand } from "@/brand";
import type { Outfit, ProductImage } from "@/data/types";
import { previewPathFor } from "@/lib/photo-paths";

/** Smaller than the usual 1200x630 so the PNG stays under WhatsApp's ~300 KB preview limit. */
export const ogSize = { width: 720, height: 378 };

const { wall, ink, inkSoft, rod } = brand.palette;

// The preview font has no naira sign, so prices show the currency code.
const price = new Intl.NumberFormat(brand.locale, {
  style: "currency",
  currency: brand.currency,
  currencyDisplay: "code",
  maximumFractionDigits: 0,
});

/**
 * Link previews cannot read WebP, so each photo has a JPEG copy: in public/og
 * for the demo photos (scripts/og-images.py), and next to the photo in Storage
 * for uploads (made in the browser by /admin). A photo without one is left out.
 */
async function copyFor(image: ProductImage, height: number) {
  "use cache";
  cacheLife("max");
  try {
    let file: Buffer;
    if (/^https?:/.test(image.src)) {
      const response = await fetch(previewPathFor(image.src));
      if (!response.ok) return null;
      file = Buffer.from(await response.arrayBuffer());
    } else {
      const name = path.basename(image.src).replace(/\.\w+$/, ".jpg");
      file = await readFile(path.join(process.cwd(), "public", "og", name));
    }
    return {
      src: `data:image/jpeg;base64,${file.toString("base64")}`,
      width: Math.round((height * image.width) / image.height),
      height,
    };
  } catch {
    return null;
  }
}

type Picture = Awaited<ReturnType<typeof copyFor>>;

/** Garments hanging from the rod. The rod is drawn last so it sits over the hooks. */
function Rack({ pictures }: { pictures: Picture[] }) {
  return (
    <>
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 12,
          position: "absolute",
          top: 20,
          left: 32,
        }}
      >
        {pictures.map((picture, index) =>
          // eslint-disable-next-line @next/next/no-img-element -- drawn into a PNG, not served as HTML
          picture ? <img key={index} {...picture} alt="" /> : null,
        )}
      </div>
      <div style={{ position: "absolute", top: 23, left: 0, right: 0, height: 7, background: rod }} />
    </>
  );
}

const textColumn = {
  position: "absolute",
  right: 30,
  width: 236,
  display: "flex",
  flexDirection: "column",
  color: ink,
} as const;

/** Shirt and trousers hanging from the rod, with the name and price. */
export async function outfitPreview(outfit: Outfit) {
  const pictures = await Promise.all([copyFor(outfit.shirtFront, 315), copyFor(outfit.trousers, 315)]);
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: wall, position: "relative" }}>
      <Rack pictures={pictures} />
      <div style={{ ...textColumn, top: 108 }}>
        <div style={{ fontSize: 16, color: inkSoft }}>{brand.name}</div>
        <div style={{ fontSize: 36, lineHeight: 1.05, marginTop: 7 }}>{outfit.name}</div>
        <div style={{ fontSize: 16, color: inkSoft, marginTop: 11 }}>
          {`${outfit.shirtColour} shirt, ${outfit.trouserPattern} trousers`}
        </div>
        <div style={{ fontSize: 27, marginTop: 14 }}>{price.format(outfit.price)}</div>
      </div>
    </div>,
    ogSize,
  );
}

/** Front-page preview: the first set on the rod and the store name. */
export async function storePreview(outfits: Outfit[]) {
  const [first] = outfits;
  const pictures = await Promise.all([copyFor(first.shirtFront, 315), copyFor(first.trousers, 315)]);
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: wall, position: "relative" }}>
      <Rack pictures={pictures} />
      <div style={{ ...textColumn, top: 135 }}>
        <div style={{ fontSize: 42, fontWeight: 700, lineHeight: 1 }}>{brand.name}</div>
        <div style={{ fontSize: 18, color: inkSoft, marginTop: 11 }}>{brand.tagline}</div>
      </div>
    </div>,
    ogSize,
  );
}
