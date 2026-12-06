"use client";

import { useCallback, useState } from "react";
import type { Outfit } from "@/data/types";
import { useView } from "@/view";
import { GridFallback } from "./GridFallback";
import { Rail, type OpenRequest } from "./Rail";
import { SeeItOn } from "./SeeItOn";

export function Catalogue({
  outfits,
  openSlug,
}: {
  outfits: Outfit[];
  openSlug?: string;
}) {
  const [view] = useView();
  // Kept here so switching views keeps the same outfit open.
  const [openIndex, setOpenIndex] = useState(() => {
    const index = outfits.findIndex((outfit) => outfit.slug === openSlug);
    return index < 0 ? null : index;
  });
  // The set "See it on" shows: the front of the rail, or the last one opened.
  const [featured, setFeatured] = useState(openIndex ?? 0);
  const [request, setRequest] = useState<OpenRequest | null>(null);

  // The address follows the open outfit, so it can be shared or reloaded.
  const onOpenChange = useCallback(
    (index: number | null) => {
      setOpenIndex(index);
      if (index !== null) setFeatured(index);
      const path = index === null ? "/" : `/outfits/${outfits[index].slug}`;
      if (window.location.pathname !== path)
        window.history.replaceState(null, "", path);
    },
    [outfits],
  );

  /** From "See it on": open the set above, where its sizes are chosen. */
  const onOrder = useCallback((index: number) => {
    setRequest((current) => ({ index, seq: (current?.seq ?? 0) + 1 }));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
  }, []);

  return (
    <>
      {/* The pre-paint script may have picked the grid before React caught up;
          CSS keeps the server-rendered rail hidden until it does. */}
      {/* Slides up under the header so header and rail share one room, exactly a screen tall. */}
      <div className="room -mt-(--header-h) flex min-h-svh flex-col pt-(--header-h)">
        {view === "grid" ? (
          <GridFallback
            outfits={outfits}
            initialOpen={openIndex}
            onOpenChange={onOpenChange}
            request={request}
          />
        ) : (
          <Rail
            outfits={outfits}
            initialOpen={openIndex}
            onOpenChange={onOpenChange}
            featured={featured}
            onFeature={setFeatured}
            request={request}
          />
        )}
      </div>
      <SeeItOn
        outfits={outfits}
        featured={featured}
        onFeature={setFeatured}
        onOrder={onOrder}
      />
    </>
  );
}
