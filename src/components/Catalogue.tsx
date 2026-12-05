"use client";

import type { Outfit } from "@/data/outfits";
import { useView } from "@/view";
import { GridFallback } from "./GridFallback";
import { Rail } from "./Rail";

export function Catalogue({ outfits }: { outfits: Outfit[] }) {
  const [view] = useView();
  // The pre-paint script may have picked the grid before React caught up;
  // CSS keeps the server-rendered rail hidden until it does.
  return view === "grid" ? <GridFallback outfits={outfits} /> : <Rail outfits={outfits} />;
}
