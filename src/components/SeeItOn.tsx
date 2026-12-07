"use client";

import { AnimatePresence, motion } from "motion/react";
import Image, { getImageProps } from "next/image";
import { brand, formatPrice } from "@/brand";
import type { Outfit, ProductImage } from "@/data/types";
import { flyToHook } from "@/fly";
import { useShortlist } from "@/shortlist";

type Props = {
  outfits: Outfit[];
  /** The set at the front of the rail (or last opened in the grid). */
  featured: number;
  onFeature: (index: number) => void;
  /** Takes the buyer up to the set's details, where the sizes are chosen. */
  onOrder: (index: number) => void;
  /** A set is open above, with its own switch to the model: this section steps aside. */
  single: boolean;
};

/** The box is 9:16 and the photos 3:4, so a photo is drawn a third wider than the box. */
const MODEL_SIZES = "(max-width: 768px) 80vw, 640px";

/** Below the rail: one man, wearing the set at the front of it. */
export function SeeItOn({ outfits, featured, onFeature, onOrder, single }: Props) {
  const outfit = outfits[featured];
  const { items, toggle } = useShortlist();
  const saved = items.some((item) => item.slug === outfit.slug);
  if (single) return null;

  return (
    <section
      aria-labelledby="see-it-on"
      className="room-next px-5 pt-10 pb-12 md:px-10 lg:pt-8"
    >
      <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_24rem] lg:grid-rows-[1fr_auto_1fr] lg:gap-x-12">
        <div className="lg:col-start-2 lg:row-start-1 lg:self-end">
          <h2
            id="see-it-on"
            className="font-display text-4xl leading-none uppercase md:text-5xl"
          >
            {brand.tryOnTitle}
          </h2>
          <p className="mt-2 max-w-sm text-sm text-ink-soft">
            {brand.tryOnHint}
          </p>
        </div>

        <div className="lg:col-start-1 lg:row-span-3 lg:row-start-1">
          <Figure outfit={outfit} />
        </div>

        <div className="grid min-w-0 content-start gap-5 lg:col-start-2 lg:row-start-2">
          <ul className="flex snap-x gap-1 overflow-x-auto pb-1">
            {outfits.map((item, index) => (
              <li key={item.slug} className="snap-start">
                <button
                  type="button"
                  aria-pressed={index === featured}
                  onClick={() => onFeature(index)}
                  onPointerEnter={() => preload(item.model)}
                  onFocus={() => preload(item.model)}
                  className="relative grid w-15 cursor-pointer justify-items-center gap-1 rounded-lg border border-transparent p-1 text-center transition-colors hover:bg-white/50 aria-pressed:border-ink/40 aria-pressed:bg-white/60"
                >
                  <Image
                    src={item.shirtFront.src}
                    width={item.shirtFront.width}
                    height={item.shirtFront.height}
                    alt=""
                    sizes="56px"
                    className="h-14 w-auto object-contain"
                  />
                  <span className="text-[0.7rem] leading-tight">
                    {item.place}
                  </span>
                  <span className="sr-only">{item.name}</span>
                </button>
              </li>
            ))}
          </ul>

          <div aria-live="polite">
            <p className="font-serif text-3xl leading-tight italic">
              {outfit.name}
            </p>
            <p className="mt-1 text-sm text-ink-soft">
              {outfit.shirtColour} shirt, {outfit.trouserPattern} trousers
            </p>
            <p className="mt-1 text-lg font-semibold tabular-nums">
              {formatPrice(outfit.price)}{" "}
              <span className="text-sm font-normal text-ink-soft">
                {brand.priceNote}
              </span>
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onOrder(featured)}
              className="min-h-12 flex-1 cursor-pointer rounded-full bg-ink px-5 text-sm font-semibold whitespace-nowrap text-wall transition-colors hover:bg-ink/85"
            >
              Choose sizes and order
            </button>
            <button
              type="button"
              aria-pressed={saved}
              onClick={(event) => {
                if (!saved) flyToHook(outfit, event.currentTarget);
                toggle(outfit.slug, { shirtSize: null, waist: null });
              }}
              className={`min-h-12 cursor-pointer rounded-full border border-ink/30 px-4 text-sm font-semibold whitespace-nowrap transition-colors hover:border-ink ${saved ? "bg-ink/10" : ""}`}
            >
              {saved ? "On the hook" : "Shortlist"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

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

/** The man, large and grounded, crossfading between sets. A set without a model photo shows its two pieces. */
function Figure({ outfit }: { outfit: Outfit }) {
  const image = outfit.model;
  return (
    <div className="relative mx-auto aspect-9/16 h-[min(82svh,calc((100vw-2.5rem)*16/9))] lg:h-[min(88svh,1000px)]">
      {image && (
        <>
          {/* Wide, soft shadow on the floor, then a tight dark one where the shoes touch it. */}
          <div
            aria-hidden
            className="absolute bottom-[0.5%] left-[12%] h-[7%] w-[76%] rounded-[50%] bg-ink/18 blur-2xl"
          />
          <div
            aria-hidden
            className="absolute bottom-[2.4%] left-[29%] h-[2%] w-[42%] rounded-[50%] bg-ink/45 blur-[6px]"
          />
        </>
      )}
      <AnimatePresence initial={false}>
        <motion.div
          key={outfit.slug}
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
              alt={`The model wearing ${outfit.name}: ${outfit.shirtColour.toLowerCase()} shirt and ${outfit.trouserPattern} Ankara trousers`}
              sizes={MODEL_SIZES}
              className="h-full w-full object-cover"
            />
          ) : (
            <Pieces outfit={outfit} />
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
        sizes="(max-width: 768px) 45vw, 300px"
        className="h-auto w-[52%]"
      />
      <Image
        src={outfit.trousers.src}
        width={outfit.trousers.width}
        height={outfit.trousers.height}
        alt={`${outfit.name}: ${outfit.trouserPattern} Ankara trousers`}
        sizes="(max-width: 768px) 35vw, 220px"
        className="h-auto max-h-full w-[40%] object-contain"
      />
    </div>
  );
}
