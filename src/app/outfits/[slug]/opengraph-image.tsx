import { notFound } from "next/navigation";
import { brand } from "@/brand";
import { getOutfits } from "@/data/outfits";
import { ogSize, outfitPreview } from "@/lib/og";

export const alt = `An outfit from ${brand.name}`;
export const size = ogSize;
export const contentType = "image/png";

export async function generateStaticParams() {
  const outfits = await getOutfits();
  return outfits.map(({ slug }) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const outfit = (await getOutfits()).find((item) => item.slug === slug);
  if (!outfit) notFound();
  return outfitPreview(outfit);
}
