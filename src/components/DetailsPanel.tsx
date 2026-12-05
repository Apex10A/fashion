"use client";

import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { brand, formatPrice } from "@/brand";
import type { Outfit } from "@/data/outfits";

type Props = {
  outfit: Outfit;
  turned: boolean;
  onTurn: () => void;
  onBack: () => void;
};

const buttonClass =
  "min-h-11 flex-1 cursor-pointer rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors";

export function DetailsPanel({ outfit, turned, onTurn, onBack }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);

  // Move focus here so keyboard and screen reader users land on the details.
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  return (
    <motion.section
      aria-labelledby="outfit-name"
      className="px-5 pt-1 pb-4 md:mx-auto md:w-full md:max-w-lg lg:relative lg:mx-0 lg:mt-20 lg:mr-10 lg:w-85 lg:justify-self-end lg:p-0 lg:pb-6 lg:[grid-area:1/1]"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
    >
      <h2
        ref={heading}
        id="outfit-name"
        tabIndex={-1}
        className="font-serif text-3xl leading-tight italic outline-none md:text-4xl"
      >
        {outfit.name}
      </h2>
      <p className="mt-1 text-sm text-ink-soft">
        {outfit.shirtColour} shirt, {outfit.trouserPattern} trousers
      </p>
      <p className="mt-1 text-lg font-semibold tabular-nums">{formatPrice(outfit.price)}</p>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={onTurn}
          className={`${buttonClass} border-ink bg-ink text-wall hover:bg-ink/85`}
        >
          {turned ? "Show the front" : "Turn around"}
        </button>
        <button
          type="button"
          onClick={onBack}
          className={`${buttonClass} border-ink/30 hover:border-ink`}
        >
          Back to rail
        </button>
      </div>
      <p className="mt-3 text-sm text-ink-soft">{brand.matchHint}</p>

      <div className="mt-5 grid gap-4">
        <SizePicker label="Shirt size" name="shirt-size" sizes={outfit.shirtSizes} />
        <SizePicker label="Waist (inches)" name="waist-size" sizes={outfit.waistSizes} />
      </div>

      <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t border-ink/15 pt-4 text-sm">
        <dt className="text-ink-soft">Fabric</dt>
        <dd>{outfit.fabric}</dd>
        <dt className="text-ink-soft">Fit</dt>
        <dd>{outfit.fit}</dd>
        <dt className="text-ink-soft">Made in</dt>
        <dd>{outfit.madeIn}</dd>
      </dl>
    </motion.section>
  );
}

// Uncontrolled for now. The WhatsApp order in build step 6 will read the choice.
function SizePicker({ label, name, sizes }: { label: string; name: string; sizes: string[] }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{label}</legend>
      <div className="flex gap-2">
        {sizes.map((size) => (
          <label
            key={size}
            className="grid h-11 min-w-11 flex-1 cursor-pointer place-items-center rounded-md border border-ink/25 text-sm transition-colors hover:border-ink has-checked:border-ink has-checked:bg-ink has-checked:text-wall has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
          >
            <input type="radio" name={name} value={size} className="sr-only" />
            {size}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
