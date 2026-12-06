import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand, formatPrice } from "@/brand";
import { StorePage } from "@/components/StorePage";
import { getOutfits, getStore } from "@/data/outfits";

export async function generateStaticParams() {
  const outfits = await getOutfits();
  return outfits.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/outfits/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const outfit = (await getOutfits()).find((item) => item.slug === slug);
  if (!outfit) return {};
  const title = `${outfit.name} · ${formatPrice(outfit.price)}`;
  const description = `${outfit.shirtColour} shirt with ${outfit.trouserPattern} Ankara trousers, sold as a set. ${brand.name}.`;
  return {
    title: `${title} · ${brand.name}`,
    description,
    alternates: { canonical: `/outfits/${slug}` },
    openGraph: { title, description, type: "website", siteName: brand.name },
  };
}

export default async function OutfitPage({ params }: PageProps<"/outfits/[slug]">) {
  const { slug } = await params;
  const store = await getStore();
  if (!store.outfits.some((outfit) => outfit.slug === slug)) notFound();
  return <StorePage store={store} openSlug={slug} />;
}
