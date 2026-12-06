import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { brand } from "@/brand";
import { supabase } from "@/lib/supabase";
import type { Outfit, ProductImage } from "./types";

const image = z.object({
  kind: z.enum(["shirt_front", "shirt_back", "trousers", "model"]),
  url: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

const fraction = z.number().min(0).max(1);

const outfitRow = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  place: z.string().min(1),
  price: z.number().int().nonnegative(),
  shirt_colour: z.string(),
  trouser_pattern: z.string(),
  fabric: z.string(),
  fit: z.string(),
  made_in: z.string(),
  shirt_sizes: z.array(z.string()),
  waist_sizes: z.array(z.string()),
  patch: z.object({ x: fraction, y: fraction, width: fraction, height: fraction }),
  outfit_images: z.array(image),
});

const storeRow = z.object({ whatsapp: z.string(), outfits: z.array(outfitRow) });

export type Store = { whatsapp: string; outfits: Outfit[] };

type ImageRow = z.infer<typeof image>;

const toImage = ({ url, width, height }: ImageRow): ProductImage => ({ src: url, width, height });

/** An outfit needs its shirt front and trousers; without them it is left off the rail. */
function toOutfit(row: z.infer<typeof outfitRow>): Outfit | null {
  const find = (kind: ImageRow["kind"]) => row.outfit_images.find((item) => item.kind === kind);
  const front = find("shirt_front");
  const trousers = find("trousers");
  if (!front || !trousers) {
    console.warn(`Outfit "${row.slug}" is missing its shirt front or trousers photo, so it is hidden.`);
    return null;
  }
  const back = find("shirt_back");
  const model = find("model");
  return {
    slug: row.slug,
    name: row.name,
    place: row.place,
    price: row.price,
    shirtColour: row.shirt_colour,
    trouserPattern: row.trouser_pattern,
    fabric: row.fabric,
    fit: row.fit,
    madeIn: row.made_in,
    shirtSizes: row.shirt_sizes,
    waistSizes: row.waist_sizes,
    patch: row.patch,
    shirtFront: toImage(front),
    shirtBack: back && toImage(back),
    trousers: toImage(trousers),
    model: model && toImage(model),
  };
}

/** The store's order number and published outfits, in rail order. */
export async function getStore(): Promise<Store> {
  "use cache";
  cacheLife("hours");
  cacheTag("outfits");

  const { data, error } = await supabase
    .from("stores")
    .select(
      "whatsapp, outfits (slug, name, place, price, shirt_colour, trouser_pattern, fabric, fit, made_in, shirt_sizes, waist_sizes, patch, sort, outfit_images (kind, url, width, height))",
    )
    .eq("slug", brand.storeSlug)
    .order("sort", { referencedTable: "outfits" })
    .maybeSingle();

  if (error) throw new Error(`Could not load outfits from Supabase: ${error.message}`);
  if (!data) throw new Error(`No store with slug "${brand.storeSlug}" in Supabase. Run supabase/seed.sql.`);

  const store = storeRow.parse(data);
  return {
    // Digits only, as wa.me links need. The brand file is the fallback.
    whatsapp: store.whatsapp.replace(/\D/g, "") || brand.whatsapp,
    outfits: store.outfits.map(toOutfit).filter((outfit): outfit is Outfit => outfit !== null),
  };
}

export async function getOutfits(): Promise<Outfit[]> {
  return (await getStore()).outfits;
}
