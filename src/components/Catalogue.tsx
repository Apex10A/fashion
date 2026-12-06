"use client";

import { useCallback, useState } from "react";
import type { Outfit } from "@/data/types";
import { useView } from "@/view";
import { GridFallback } from "./GridFallback";
import { Rail } from "./Rail";
import { TryOn } from "./TryOn";

export function Catalogue({ outfits, openSlug }: { outfits: Outfit[]; openSlug?: string }) {
  const [view] = useView();
  // Kept here so switching views keeps the same outfit open.
  const [openIndex, setOpenIndex] = useState(() => {
    const index = outfits.findIndex((outfit) => outfit.slug === openSlug);
    return index < 0 ? null : index;
  });

  // The address follows the open outfit, so it can be shared or reloaded.
  const onOpenChange = useCallback(
    (index: number | null) => {
      setOpenIndex(index);
      const path = index === null ? "/" : `/outfits/${outfits[index].slug}`;
      if (window.location.pathname !== path) window.history.replaceState(null, "", path);
    },
    [outfits],
  );

  // The pre-paint script may have picked the grid before React caught up;
  // CSS keeps the server-rendered rail hidden until it does.
  const View = { rail: Rail, grid: GridFallback, try: TryOn }[view];
  return <View outfits={outfits} initialOpen={openIndex} onOpenChange={onOpenChange} />;
}
