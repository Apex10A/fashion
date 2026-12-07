"use client";

import { motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { brand, formatPrice } from "@/brand";
import type { Outfit } from "@/data/types";
import { flyToHook } from "@/fly";
import { useShortlist } from "@/shortlist";
import { OrderButton } from "./OrderButton";
import { SizeGuideButton } from "./SizeGuideButton";

type Props = {
  outfit: Outfit;
  turned: boolean;
  /** Left out where there is nothing to turn. Going back lives in the header ("All sets"). */
  onTurn?: () => void;
  /** Whether the set is shown on the model; the switch only appears when the set has a model photo. */
  onModel?: boolean;
  onToggleModel?: () => void;
  /** Line under the buttons; defaults to the pocket-match hint. */
  hint?: string;
  /** Where the panel sits; each view lays it out differently. */
  className: string;
};

const buttonClass =
  "min-h-11 flex-1 cursor-pointer rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors";

export function DetailsPanel({ outfit, turned, onTurn, onModel = false, onToggleModel, hint = brand.matchHint, className }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  // Unique, because Next keeps the previous page hidden in the DOM after a link.
  const headingId = useId();
  const section = useRef<HTMLElement>(null);
  const [shirtSize, setShirtSize] = useState<string | null>(null);
  const [waist, setWaist] = useState<string | null>(null);
  const [showMissing, setShowMissing] = useState(false);
  const { items, toggle, setSizes } = useShortlist();
  const savedEntry = items.find((item) => item.slug === outfit.slug);
  const saved = savedEntry !== undefined;

  // Reopening a saved set brings back the sizes chosen for it...
  const prefilled = useRef(false);
  useEffect(() => {
    if (prefilled.current || !savedEntry) return;
    prefilled.current = true;
    if (savedEntry.shirtSize) setShirtSize(savedEntry.shirtSize);
    if (savedEntry.waist) setWaist(savedEntry.waist);
  }, [savedEntry]);
  // ...and changing them updates the saved set, so "Order all" sends the latest.
  useEffect(() => {
    if (prefilled.current) setSizes(outfit.slug, { shirtSize, waist });
  }, [outfit.slug, setSizes, shirtSize, waist]);

  // Take the buyer to the first size still to choose.
  const onMissingSize = () => {
    setShowMissing(true);
    const picker = shirtSize === null ? "shirt-size" : "waist-size";
    section.current?.querySelector<HTMLInputElement>(`[data-size-picker="${picker}"] input`)?.focus();
  };

  // Move focus here so keyboard and screen reader users land on the details.
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  return (
    <motion.section
      ref={section}
      aria-labelledby={headingId}
      className={className}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
    >
      <h2
        ref={heading}
        data-outfit-name
        id={headingId}
        tabIndex={-1}
        className="font-serif text-3xl leading-tight italic outline-none md:text-4xl"
      >
        {outfit.name}
      </h2>
      <p className="mt-1 text-sm text-ink-soft">
        {outfit.shirtColour} shirt, {outfit.trouserPattern} trousers
      </p>
      <p className="mt-1 text-lg font-semibold tabular-nums">
        {formatPrice(outfit.price)}{" "}
        <span className="text-sm font-normal text-ink-soft">{brand.priceNote}</span>
      </p>

      {/* The switch comes first so it stays put when Turn around steps aside. */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        {onToggleModel && outfit.model && (
          <button
            type="button"
            role="switch"
            aria-checked={onModel}
            onClick={onToggleModel}
            className="group flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-semibold"
          >
            <span
              aria-hidden
              className="relative h-6 w-10 shrink-0 rounded-full bg-ink/20 transition-colors group-aria-checked:bg-ink"
            >
              <span className="absolute top-0.5 left-0.5 size-5 rounded-full bg-wall shadow transition-transform group-aria-checked:translate-x-4" />
            </span>
            {brand.onModelLabel}
          </button>
        )}
        {onTurn && !onModel && (
          <button
            type="button"
            onClick={onTurn}
            className={`${buttonClass} flex-none border-ink/30 hover:border-ink`}
          >
            {turned ? "Show the front" : "Turn around"}
          </button>
        )}
      </div>
      <p className="mt-3 text-sm text-ink-soft">{onModel ? brand.onModelHint : hint}</p>

      <div className="mt-5 grid gap-4">
        <SizePicker
          label="Shirt size"
          name="shirt-size"
          sizes={outfit.shirtSizes}
          value={shirtSize}
          onChange={setShirtSize}
          missing={showMissing && shirtSize === null}
        />
        <SizePicker
          label="Waist (inches)"
          name="waist-size"
          sizes={outfit.waistSizes}
          value={waist}
          onChange={setWaist}
          missing={showMissing && waist === null}
        />
      </div>
      <div className="mt-1">
        <SizeGuideButton />
      </div>

      <div className="mt-5 flex gap-2">
        <OrderButton outfit={outfit} shirtSize={shirtSize} waist={waist} onMissingSize={onMissingSize} />
        <button
          type="button"
          aria-pressed={saved}
          onClick={(event) => {
            prefilled.current = true;
            if (!saved) flyToHook(outfit, event.currentTarget);
            toggle(outfit.slug, { shirtSize, waist });
          }}
          className={`${buttonClass} flex-none border-ink/30 hover:border-ink ${saved ? "bg-ink/10" : ""}`}
        >
          {saved ? "On the hook" : "Shortlist"}
        </button>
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

type SizePickerProps = {
  label: string;
  name: string;
  sizes: string[];
  value: string | null;
  onChange: (size: string) => void;
  /** The buyer tried to order without choosing this one. */
  missing: boolean;
};

function SizePicker({ label, name, sizes, value, onChange, missing }: SizePickerProps) {
  const errorId = useId();
  return (
    <fieldset data-size-picker={name} aria-describedby={missing ? errorId : undefined}>
      <legend className="mb-2 text-sm font-semibold">{label}</legend>
      <div className="flex gap-2">
        {sizes.map((size) => (
          <label
            key={size}
            className={`grid h-11 min-w-11 flex-1 cursor-pointer place-items-center rounded-md border text-sm transition-colors hover:border-ink has-checked:border-ink has-checked:bg-ink has-checked:text-wall has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${
              missing ? "border-[#a3361f]" : "border-ink/25"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={size}
              checked={value === size}
              onChange={() => onChange(size)}
              className="sr-only"
            />
            {size}
          </label>
        ))}
      </div>
      {missing && (
        <p id={errorId} role="alert" className="mt-1.5 text-sm text-[#a3361f]">
          Choose a {label.toLowerCase().replace(" (inches)", "")} to order.
        </p>
      )}
    </fieldset>
  );
}
