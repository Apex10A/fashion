"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { formatPrice, shortlistMessage } from "@/brand";
import type { Outfit } from "@/data/types";
import { FLY_EVENT, type Flight } from "@/fly";
import { type Saved, useShortlist } from "@/shortlist";
import { WhatsAppIcon } from "./OrderButton";
import { useStore } from "./StoreContext";

const SHOWN_ON_HOOK = 3;

type Line = Outfit & Pick<Saved, "shirtSize" | "waist">;

/** The side hook: saved sets hang from it, and it opens the list of them. */
export function HookBar({ outfits }: { outfits: Outfit[] }) {
  const { items, remove } = useShortlist();
  const { whatsapp } = useStore();
  const saved = items.flatMap((item): Line[] => {
    const outfit = outfits.find((candidate) => candidate.slug === item.slug);
    return outfit ? [{ ...outfit, shirtSize: item.shirtSize, waist: item.waist }] : [];
  });
  const total = saved.reduce((sum, outfit) => sum + outfit.price, 0);

  const orderHref = (origin: string) =>
    `https://wa.me/${whatsapp}?text=${encodeURIComponent(
      shortlistMessage(
        saved.map((outfit) => ({
          outfit: outfit.name,
          price: outfit.price,
          shirtSize: outfit.shirtSize,
          waist: outfit.waist,
          url: `${origin}/outfits/${outfit.slug}`,
        })),
      ),
    )}`;
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const headerHook = useRef<HTMLButtonElement>(null);
  const floatingHook = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();

  // Once the header has scrolled away, a small copy of the hook stays in the corner.
  const [floating, setFloating] = useState(false);
  useEffect(() => {
    const hook = headerHook.current;
    if (!hook) return;
    const observer = new IntersectionObserver(([entry]) => setFloating(!entry.isIntersecting));
    observer.observe(hook);
    return () => observer.disconnect();
  }, []);

  // A set just went on: its shirt flies from the button into whichever hook is showing.
  const [flights, setFlights] = useState<(Flight & { id: number; to: { x: number; y: number } })[]>([]);
  const [bumps, setBumps] = useState(0);
  const [announced, setAnnounced] = useState("");
  useEffect(() => {
    let id = 0;
    const onFly = (event: Event) => {
      const flight = (event as CustomEvent<Flight>).detail;
      setAnnounced(`${flight.name} added to your shortlist`);
      const target = (floatingHook.current ?? headerHook.current)?.getBoundingClientRect();
      if (reduced || !target) return;
      const from = flight.from;
      setFlights((list) => [
        ...list,
        {
          ...flight,
          id: ++id,
          to: {
            x: target.left + target.width / 2 - (from.left + from.width / 2),
            y: target.top + target.height / 2 - (from.top + from.height / 2),
          },
        },
      ]);
    };
    window.addEventListener(FLY_EVENT, onFly);
    return () => window.removeEventListener(FLY_EVENT, onFly);
  }, [reduced]);

  const hookIcon = (
    <motion.svg
      key={bumps}
      viewBox="0 0 20 24"
      className="h-6 w-5 shrink-0 origin-top"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden
      initial={bumps && !reduced ? { rotate: -22, scale: 1.25 } : false}
      animate={{ rotate: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 7 }}
    >
      <path d="M10 22V9a3.5 3.5 0 1 0-3.5-3.5M3 22h14" />
    </motion.svg>
  );
  const label = `Shortlist, ${saved.length} ${saved.length === 1 ? "set" : "sets"}`;

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (
        event instanceof KeyboardEvent
          ? event.key === "Escape"
          : !root.current?.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", close);
    window.addEventListener("pointerdown", close);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("pointerdown", close);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        ref={headerHook}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={label}
        onClick={() => setOpen((value) => !value)}
        className="relative flex h-11 cursor-pointer items-start gap-0.5 rounded-full border border-ink/25 pt-1.5 pr-3 pl-2 transition-colors hover:border-ink"
      >
        {hookIcon}
        <span className="flex h-7 items-start -space-x-1.5" aria-hidden>
          <AnimatePresence initial={false}>
            {saved.slice(-SHOWN_ON_HOOK).map((outfit) => (
              <motion.span
                key={outfit.slug}
                className="block origin-top"
                initial={{ y: -14, opacity: 0, rotate: -12 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                exit={{ y: -10, opacity: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 12 }}
              >
                <Image
                  src={outfit.shirtFront.src}
                  width={20}
                  height={26}
                  alt=""
                  sizes="20px"
                  className="h-6.5 w-auto"
                />
              </motion.span>
            ))}
          </AnimatePresence>
        </span>
        <span className="self-center pl-1 text-sm font-semibold tabular-nums">{saved.length}</span>
      </button>

      <AnimatePresence>
        {floating && (
          <motion.button
            ref={floatingHook}
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={label}
            onClick={() => setOpen((value) => !value)}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed top-3 right-3 z-290 grid size-12 cursor-pointer place-items-center rounded-full border border-ink/20 bg-wall pb-0.5 shadow-lg transition-colors hover:border-ink"
          >
            {hookIcon}
            <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[11px] font-semibold text-wall tabular-nums">
              {saved.length}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <p className="sr-only" aria-live="polite">
        {announced}
      </p>

      {flights.map((flight) => {
        const { props } = getImageProps({ src: flight.src, width: 48, height: 64, alt: "", sizes: "48px" });
        const { from, to } = flight;
        return (
          <motion.img
            key={flight.id}
            src={props.src}
            srcSet={props.srcSet}
            sizes={props.sizes}
            alt=""
            aria-hidden
            className="pointer-events-none fixed z-310 h-16 w-auto drop-shadow-lg"
            style={{ left: from.left + from.width / 2 - 24, top: from.top + from.height / 2 - 32 }}
            initial={{ x: 0, y: 0, scale: 0.6, opacity: 0 }}
            animate={{
              x: [0, to.x * 0.25, to.x],
              y: [0, Math.min(to.y, 0) * 0.25 - 60, to.y],
              scale: [0.6, 1.15, 0.35],
              rotate: [0, -10, 6],
              opacity: [0, 1, 0.9],
            }}
            transition={{ duration: 0.7, times: [0, 0.3, 1], ease: "easeInOut" }}
            onAnimationComplete={() => {
              setFlights((list) => list.filter((other) => other.id !== flight.id));
              setBumps((value) => value + 1);
            }}
          />
        );
      })}

      {open && (
        <div
          id={panelId}
          className={`${floating ? "fixed top-17 right-3" : "absolute top-13 right-0"} z-300 w-[min(20rem,calc(100vw-1.5rem))] rounded-xl border border-ink/15 bg-wall p-4 shadow-xl`}
        >
          <p className="text-sm font-semibold">On the hook</p>
          {saved.length === 0 ? (
            <p className="mt-2 text-sm text-ink-soft">Nothing yet. Pull out a set and tap Shortlist.</p>
          ) : (
            <ul className="mt-3 grid gap-3">
              {saved.map((outfit) => (
                <li key={outfit.slug} className="flex items-center gap-3">
                  <Link
                    href={`/outfits/${outfit.slug}`}
                    onClick={() => setOpen(false)}
                    className="flex flex-1 items-center gap-3 rounded-md hover:bg-ink/5"
                  >
                    <Image
                      src={outfit.shirtFront.src}
                      width={36}
                      height={48}
                      alt=""
                      sizes="36px"
                      className="h-12 w-auto"
                    />
                    <span>
                      <span className="block font-serif text-lg leading-tight italic">{outfit.name}</span>
                      <span className="block text-sm tabular-nums">{formatPrice(outfit.price)}</span>
                      <span className="block text-xs text-ink-soft">
                        {outfit.shirtSize && outfit.waist
                          ? `Shirt ${outfit.shirtSize} · Waist ${outfit.waist}`
                          : "Sizes not chosen"}
                      </span>
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(outfit.slug)}
                    aria-label={`Take ${outfit.name} off the hook`}
                    className="grid size-11 cursor-pointer place-items-center rounded-full text-ink-soft hover:text-ink"
                  >
                    <svg
                      viewBox="0 0 16 16"
                      className="size-4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden
                    >
                      <path d="M3 3l10 10M13 3 3 13" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {saved.length > 0 && (
            <div className="mt-4 border-t border-ink/15 pt-3">
              <p className="flex justify-between text-sm">
                <span>
                  Total for {saved.length} {saved.length === 1 ? "set" : "sets"}
                </span>
                <span className="font-semibold tabular-nums">{formatPrice(total)}</span>
              </p>
              <a
                href={orderHref("")}
                target="_blank"
                rel="noopener noreferrer"
                // Built on click so the links in the message use the real site address.
                onClick={(event) => {
                  event.currentTarget.href = orderHref(window.location.origin);
                }}
                className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-wall transition-colors hover:bg-ink/85"
              >
                <WhatsAppIcon />
                Order all on WhatsApp
              </a>
              {saved.some((outfit) => !outfit.shirtSize || !outfit.waist) && (
                <p className="mt-2 text-xs text-ink-soft">
                  Sets without sizes go as &ldquo;sizes to confirm&rdquo;. Open one to choose.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
