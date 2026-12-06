import Link from "next/link";
import { brand } from "@/brand";
import type { Store } from "@/data/outfits";
import { Catalogue } from "./Catalogue";
import { HookBar } from "./HookBar";
import { StoreProvider } from "./StoreContext";
import { ViewToggle } from "./ViewToggle";

/** The whole store. An outfit page is the same page with that outfit pulled out. */
export function StorePage({ store, openSlug }: { store: Store; openSlug?: string }) {
  const { outfits, whatsapp } = store;
  return (
    <StoreProvider whatsapp={whatsapp}>
      <div className="room flex min-h-svh flex-col overflow-x-clip">
        <header className="flex items-center justify-between gap-4 px-5 pt-4 md:px-10 md:pt-6">
          <div className="md:flex md:items-baseline md:gap-6">
            <p className="font-display text-2xl leading-none md:text-3xl">
              <Link href="/">{brand.name}</Link>
            </p>
            {/* Left out on phones: no room beside the hook and view switch. */}
          <p className="mt-1 hidden text-xs text-ink-soft sm:block md:mt-0 md:text-sm">{brand.season}</p>
          </div>
          <div className="flex items-center gap-2">
            <HookBar outfits={outfits} />
            <ViewToggle />
          </div>
        </header>
        <main className="flex flex-1 flex-col">
          <h1 className="sr-only">
            {brand.name}: {brand.tagline}
          </h1>
          {/* Keyed so following a link to another outfit opens that one. */}
          <Catalogue key={openSlug ?? ""} outfits={outfits} openSlug={openSlug} />
        </main>
        <footer className="px-5 pb-1 text-center text-xs text-ink-soft md:px-10 md:pb-3 md:text-right">
          {brand.imageNote}
        </footer>
      </div>
    </StoreProvider>
  );
}
