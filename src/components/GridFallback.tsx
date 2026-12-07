"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { brand, formatPrice } from "@/brand";
import type { Outfit } from "@/data/types";
import { DetailsPanel } from "./DetailsPanel";
import { ModelPhoto } from "./ModelPhoto";
import type { OpenRequest } from "./OpenSet";
import { TrousersImage } from "./MatchedTrousers";

/** The same outfits and details as the rail, without 3D or motion. */
type Props = {
  outfits: Outfit[];
  /** Outfit to show open on arrival, or null for the grid. */
  initialOpen: number | null;
  onOpenChange: (index: number | null) => void;
  /** Open this set, or close the open one (from the header's "All sets"). */
  request: OpenRequest | null;
};

export function GridFallback({ outfits, initialOpen, onOpenChange, request }: Props) {
  const [openIndex, setOpenIndex] = useState(initialOpen);
  useEffect(() => onOpenChange(openIndex), [onOpenChange, openIndex]);
  const [turned, setTurned] = useState(false);
  const [onModel, setOnModel] = useState(false);
  const lastOpened = useRef<number | null>(null);
  const list = useRef<HTMLUListElement>(null);

  const openOutfit = (index: number) => {
    lastOpened.current = index;
    setTurned(false);
    setOnModel(false);
    setOpenIndex(index);
    window.scrollTo({ top: 0 });
  };

  const handled = useRef<number | null>(null);
  useEffect(() => {
    if (!request || handled.current === request.seq) return;
    handled.current = request.seq;
    if (request.index !== null) lastOpened.current = request.index;
    setTurned(false);
    setOnModel(false);
    setOpenIndex(request.index);
  }, [request]);

  // Hand focus back to the card that was opened.
  useEffect(() => {
    if (openIndex !== null || lastOpened.current === null) return;
    list.current?.querySelector<HTMLElement>(`[data-card="${lastOpened.current}"]`)?.focus();
  }, [openIndex]);

  useEffect(() => {
    if (openIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      // Esc in the size guide closes the guide, not the set.
      if (event.key === "Escape" && !(event.target as HTMLElement).closest("dialog")) setOpenIndex(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openIndex]);

  if (openIndex !== null) {
    const outfit = outfits[openIndex];
    return (
      <section
        aria-label="Outfit"
        className="grid gap-2 py-4 lg:grid-cols-[1fr_auto] lg:items-start lg:gap-10 lg:px-10"
      >
        {onModel && outfit.model ? (
          <div className="h-[min(calc(100svh-var(--header-h)-2rem),calc((100vw-2.5rem)*16/9))] px-5">
            <ModelPhoto outfit={outfit} image={outfit.model} sizes="(max-width: 1024px) 80vw, 560px" />
          </div>
        ) : (
          <GridDetail outfit={outfit} turned={turned} />
        )}
        <DetailsPanel
          key={openIndex}
          outfit={outfit}
          turned={turned}
          onTurn={() => setTurned((value) => !value)}
          onModel={onModel && Boolean(outfit.model)}
          onToggleModel={() => setOnModel((value) => !value)}
          className="px-5 pb-4 md:mx-auto md:w-full md:max-w-lg lg:w-85 lg:px-0"
        />
      </section>
    );
  }

  return (
    <section aria-labelledby="grid-heading" className="px-5 py-4 md:px-10">
      <h2 id="grid-heading" className="mb-4 text-center text-sm text-ink-soft md:text-left">
        {brand.gridHint}
      </h2>
      <ul ref={list} className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:gap-x-8">
        {outfits.map((outfit, index) => (
          <li key={outfit.slug}>
            <button
              type="button"
              data-card={index}
              onClick={() => openOutfit(index)}
              className="group block w-full cursor-pointer text-left"
            >
              <div className="aspect-3/4 rounded-lg bg-wall-light p-3 transition-colors group-hover:bg-white/60">
                <Image
                  src={outfit.shirtFront.src}
                  width={outfit.shirtFront.width}
                  height={outfit.shirtFront.height}
                  alt={`${outfit.name}: ${outfit.shirtColour.toLowerCase()} shirt with a ${outfit.trouserPattern} Ankara pocket patch`}
                  sizes="(max-width: 768px) 45vw, 30vw"
                  loading={index < 2 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  className="h-full w-full object-contain"
                />
              </div>
              <p className="mt-2 font-serif text-xl leading-tight italic md:text-2xl">{outfit.name}</p>
              <p className="mt-0.5 text-sm font-semibold tabular-nums">
                {formatPrice(outfit.price)}{" "}
                <span className="font-normal text-ink-soft">{brand.priceNote}</span>
              </p>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Shirt beside its trousers. The pocket button rings the matching fabric. */
function GridDetail({ outfit, turned }: { outfit: Outfit; turned: boolean }) {
  const [matched, setMatched] = useState(false);
  const { shirtFront, shirtBack, patch, name, shirtColour } = outfit;
  const showBack = turned && shirtBack;

  return (
    <div className="flex items-start justify-center gap-3 px-3 md:gap-6">
      <div className="relative w-[56%] max-w-90">
        {showBack ? (
          <Image
            src={shirtBack.src}
            width={shirtBack.width}
            height={shirtBack.height}
            alt={`${name}: back of the ${shirtColour.toLowerCase()} shirt`}
            sizes="(max-width: 768px) 56vw, 360px"
            className="h-auto w-full"
          />
        ) : turned ? (
          <div className="grid aspect-3/4 place-content-center gap-3 rounded-lg bg-wall-light p-6 text-sm">
            <p>{outfit.fabric}</p>
            <p>{outfit.fit} fit</p>
            <p>
              Shirt {outfit.shirtSizes.join(", ")}
              <br />
              Waist {outfit.waistSizes.join(", ")}
            </p>
          </div>
        ) : (
          <>
            <Image
              src={shirtFront.src}
              width={shirtFront.width}
              height={shirtFront.height}
              alt={`${name}: ${shirtColour.toLowerCase()} shirt with a ${outfit.trouserPattern} Ankara pocket patch`}
              sizes="(max-width: 768px) 56vw, 360px"
              loading="eager"
              className="h-auto w-full"
            />
            <button
              type="button"
              aria-label="Show which trousers match this pocket"
              aria-pressed={matched}
              onClick={() => setMatched((value) => !value)}
              className={`absolute cursor-pointer rounded-sm ${matched ? "ring-2 ring-white ring-offset-2 ring-offset-ink" : ""}`}
              style={{
                left: `${patch.x * 100}%`,
                top: `${patch.y * 100}%`,
                width: `${patch.width * 100}%`,
                height: `${patch.height * 100}%`,
              }}
            />
          </>
        )}
      </div>
      <div className="relative w-[38%] max-w-60">
        <TrousersImage
          outfit={outfit}
          alt={`${name}: ${outfit.trouserPattern} Ankara trousers`}
          className="h-auto w-full"
        />
        {matched && !turned && (
          <div
            aria-hidden
            className="absolute top-[40%] left-[30%] aspect-square w-[45%] -translate-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_var(--ink),inset_0_0_0_1px_var(--ink)]"
          />
        )}
      </div>
    </div>
  );
}
