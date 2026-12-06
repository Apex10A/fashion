import { brand } from "@/brand";
import { Catalogue } from "@/components/Catalogue";
import { ViewToggle } from "@/components/ViewToggle";
import { seedOutfits as outfits } from "@/data/seed";

export default function Home() {
  return (
    <div className="room flex min-h-svh flex-col overflow-x-clip">
      <header className="flex items-center justify-between gap-4 px-5 pt-4 md:px-10 md:pt-6">
        <div className="md:flex md:items-baseline md:gap-6">
          <h1 className="font-display text-2xl leading-none md:text-3xl">{brand.name}</h1>
          <p className="mt-1 text-xs text-ink-soft md:mt-0 md:text-sm">{brand.season}</p>
        </div>
        <ViewToggle />
      </header>
      <main className="flex flex-1 flex-col">
        <Catalogue outfits={outfits} />
      </main>
      <footer className="px-5 pb-1 text-center md:pb-3 text-xs text-ink-soft md:px-10 md:text-right">
        {brand.imageNote}
      </footer>
    </div>
  );
}
