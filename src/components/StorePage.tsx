import Link from "next/link";
import { brand } from "@/brand";
import type { Outfit } from "@/data/types";
import { Catalogue } from "./Catalogue";
import { ViewToggle } from "./ViewToggle";

/** The whole store. An outfit page is the same page with that outfit pulled out. */
export function StorePage({ outfits, openSlug }: { outfits: Outfit[]; openSlug?: string }) {
  return (
    <div className="room flex min-h-svh flex-col overflow-x-clip">
      <header className="flex items-center justify-between gap-4 px-5 pt-4 md:px-10 md:pt-6">
        <div className="md:flex md:items-baseline md:gap-6">
          <p className="font-display text-2xl leading-none md:text-3xl">
            <Link href="/">{brand.name}</Link>
          </p>
          <p className="mt-1 text-xs text-ink-soft md:mt-0 md:text-sm">{brand.season}</p>
        </div>
        <ViewToggle />
      </header>
      <main className="flex flex-1 flex-col">
        <h1 className="sr-only">
          {brand.name}: {brand.tagline}
        </h1>
        <Catalogue outfits={outfits} openSlug={openSlug} />
      </main>
      <footer className="px-5 pb-1 text-center text-xs text-ink-soft md:px-10 md:pb-3 md:text-right">
        {brand.imageNote}
      </footer>
    </div>
  );
}
