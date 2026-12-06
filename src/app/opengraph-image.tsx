import { brand } from "@/brand";
import { getOutfits } from "@/data/outfits";
import { ogSize, storePreview } from "@/lib/og";

export const alt = `${brand.name}: ${brand.tagline}`;
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  return storePreview(await getOutfits());
}
