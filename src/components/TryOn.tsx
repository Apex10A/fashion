"use client";

import { AnimatePresence, motion } from "motion/react";
import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { brand, formatPrice } from "@/brand";
import type { Outfit, ProductImage } from "@/data/types";
import { DetailsPanel } from "./DetailsPanel";

type Props = {
  outfits: Outfit[];
  /** Set to show on him on arrival, or null for the base outfit. */
  initialOpen: number | null;
  onOpenChange: (index: number | null) => void;
};

/** One man in the middle of the room; pick a set and he is wearing it. */
export function TryOn({ outfits, initialOpen, onOpenChange }: Props) {
  const [openIndex, setOpenIndex] = useState(initialOpen);
  useEffect(() => onOpenChange(openIndex), [onOpenChange, openIndex]);
  const strip = useRef<HTMLUListElement>(null);
  const outfit = openIndex === null ? null : outfits[openIndex];

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || openIndex === null) return;
      strip.current?.querySelector<HTMLElement>(`[data-set="${openIndex}"]`)?.focus();
      setOpenIndex(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openIndex]);

  return (
    <section
      aria-label="Try it on"
      className="grid flex-1 grid-cols-[minmax(0,1fr)] gap-4 px-5 py-3 md:px-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-10"
    >
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] justify-items-center gap-4">
        <Figure outfit={outfit} />
        <div className="w-full max-w-2xl">
          <h2 className="mb-2 text-center text-sm text-ink-soft">{brand.tryOnHint}</h2>
          <ul ref={strip} className="flex snap-x gap-2 overflow-x-auto pb-2 md:justify-center">
            {outfits.map((item, index) => (
              <li key={item.slug} className="snap-start">
                <button
                  type="button"
                  data-set={index}
                  aria-pressed={index === openIndex}
                  onClick={() => setOpenIndex(index === openIndex ? null : index)}
                  onPointerEnter={() => preload(item.model)}
                  onFocus={() => preload(item.model)}
                  className="relative grid w-20 cursor-pointer justify-items-center gap-1 rounded-lg border border-transparent p-1.5 text-center transition-colors hover:bg-white/50 aria-pressed:border-ink/40 aria-pressed:bg-white/60"
                >
                  <Image
                    src={item.shirtFront.src}
                    width={item.shirtFront.width}
                    height={item.shirtFront.height}
                    alt=""
                    sizes="64px"
                    className="h-16 w-auto object-contain"
                  />
                  <span className="text-xs leading-tight">{item.place}</span>
                  <span className="sr-only">
                    {item.name}, {formatPrice(item.price)} {brand.priceNote}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {outfit && (
        <DetailsPanel
          key={openIndex}
          outfit={outfit}
          turned={false}
          backLabel="Take it off"
          hint={outfit.model ? brand.tryOnPanelHint : brand.matchHint}
          onBack={() => setOpenIndex(null)}
          className="pb-4 md:mx-auto md:w-full md:max-w-lg lg:w-85"
        />
      )}
    </section>
  );
}

// The box is 9:16 and the photo 3:4, so the photo is drawn a third wider than the box.
const MODEL_SIZES = "(max-width: 768px) 75vw, 400px";
const preloaded = new Set<string>();

/** Fetch a set's photo on hover or focus, so the swap is a fade rather than a blank. */
function preload(image?: ProductImage) {
  if (!image || preloaded.has(image.src)) return;
  preloaded.add(image.src);
  // Same srcset and sizes as the real <Image>, so the browser picks the same file.
  const { props } = getImageProps({ ...image, alt: "", sizes: MODEL_SIZES });
  const img = new window.Image();
  img.sizes = MODEL_SIZES;
  if (props.srcSet) img.srcset = props.srcSet;
  img.src = props.src;
}

/** The man, crossfading between outfits. Sets without a model photo show shirt and trousers instead. */
function Figure({ outfit }: { outfit: Outfit | null }) {
  const image = outfit ? outfit.model : brand.model;
  const key = outfit ? outfit.slug : "base";
  return (
    // Narrower than the 3:4 photos: their empty sides are cropped, so he fits a phone.
    <div className="relative grid aspect-9/16 h-[min(62svh,calc((100vw-2.5rem)*16/9))] place-items-center">
      {/* A soft shadow on the floor where he stands; not under the shirt-and-trousers fallback. */}
      {image && (
        <div className="absolute bottom-[1.5%] h-[3%] w-[38%] rounded-[50%] bg-ink/25 blur-md" aria-hidden="true" />
      )}
      <AnimatePresence initial={false}>
        <motion.div
          key={key}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
        >
          {image ? (
            <Image
              src={image.src}
              width={image.width}
              height={image.height}
              alt={
                outfit
                  ? `The model wearing ${outfit.name}: ${outfit.shirtColour.toLowerCase()} shirt and ${outfit.trouserPattern} Ankara trousers`
                  : "The model in a plain white T-shirt, before trying a set on"
              }
              sizes={MODEL_SIZES}
              priority
              className="h-full w-full object-cover"
            />
          ) : (
            outfit && <Pieces outfit={outfit} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Pieces({ outfit }: { outfit: Outfit }) {
  return (
    <div className="flex h-full items-center justify-center gap-[4%] px-[4%]">
      <Image
        src={outfit.shirtFront.src}
        width={outfit.shirtFront.width}
        height={outfit.shirtFront.height}
        alt={`${outfit.name}: ${outfit.shirtColour.toLowerCase()} shirt`}
        sizes="(max-width: 768px) 45vw, 240px"
        className="h-auto w-[52%]"
      />
      <Image
        src={outfit.trousers.src}
        width={outfit.trousers.width}
        height={outfit.trousers.height}
        alt={`${outfit.name}: ${outfit.trouserPattern} Ankara trousers`}
        sizes="(max-width: 768px) 35vw, 180px"
        className="h-auto max-h-full w-[40%] object-contain"
      />
    </div>
  );
}
