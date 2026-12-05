import { brand } from "@/brand";
import { Rail } from "@/components/Rail";
import { outfits } from "@/data/outfits";

export default function Home() {
  return (
    <div className="room flex min-h-svh flex-col overflow-x-clip">
      <header className="flex items-baseline justify-between gap-4 px-5 pt-5 md:px-10 md:pt-7">
        <h1 className="font-display text-2xl leading-none md:text-3xl">{brand.name}</h1>
        <p className="text-right text-xs text-ink-soft md:text-sm">{brand.season}</p>
      </header>
      <main className="flex flex-1 flex-col">
        <Rail outfits={outfits} />
      </main>
      <footer className="px-5 pb-3 text-center text-xs text-ink-soft md:px-10 md:text-right">
        {brand.imageNote}
      </footer>
    </div>
  );
}
