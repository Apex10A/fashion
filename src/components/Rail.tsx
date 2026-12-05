"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { formatPrice } from "@/brand";
import type { Outfit } from "@/data/outfits";
import { Counter } from "./Counter";
import { HintLine } from "./HintLine";
import { RackItem } from "./RackItem";

const SETTLE = { type: "spring", stiffness: 210, damping: 27 } as const;
/** Pixels of movement before a press counts as a drag instead of a click. */
const DRAG_THRESHOLD = 6;
/** Wheel travel that moves the rail by one outfit, and the pause before the next. */
const WHEEL_STEP = 50;
const WHEEL_PAUSE_MS = 280;

type Drag = { pointerId: number; startX: number; startAt: number; pxPerItem: number; moved: boolean };

export function Rail({ outfits }: { outfits: Outfit[] }) {
  const last = outfits.length - 1;
  const reducedMotion = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const target = useRef(0);

  const [active, setActive] = useState(0);
  const position = useMotionValue(0);
  const velocity = useVelocity(position);
  const push = useTransform(velocity, [-6, 0, 6], [-2, 0, 2]);
  const swing = useSpring(push, { stiffness: 140, damping: 9 });

  useMotionValueEvent(position, "change", (at) => {
    setActive(Math.min(last, Math.max(0, Math.round(at))));
  });

  const goTo = useCallback(
    (index: number) => {
      const next = Math.min(last, Math.max(0, index));
      target.current = next;
      if (reducedMotion) position.jump(next);
      else animate(position, next, SETTLE);
      // jump() may not emit a change event, so keep the caption in step here.
      if (reducedMotion) setActive(next);

      // Keep keyboard focus on the shirt at the front.
      if (document.activeElement?.closest("[data-outfit]")) {
        stage.current
          ?.querySelector<HTMLElement>(`[data-outfit="${next}"]`)
          ?.focus({ preventScroll: true });
      }
    },
    [last, position, reducedMotion],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if ((event.target as HTMLElement).closest("input, textarea, select")) return;
      const destination = {
        ArrowLeft: target.current - 1,
        ArrowRight: target.current + 1,
        Home: 0,
        End: last,
      }[event.key];
      if (destination === undefined) return;
      event.preventDefault();
      goTo(destination);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goTo, last]);

  // React's onWheel is passive, so it cannot stop the page from scrolling.
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    let travelled = 0;
    let lastEvent = 0;
    let lastStep = 0;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      const raw = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const delta = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? raw * 32 : raw;
      const direction = Math.sign(delta);
      const next = target.current + direction;
      // At either end, let the page scroll as normal.
      if (direction === 0 || next < 0 || next > last) return;
      event.preventDefault();

      const now = performance.now();
      if (now - lastEvent > 200 || Math.sign(travelled) !== direction) travelled = 0;
      lastEvent = now;
      if (now - lastStep < WHEEL_PAUSE_MS) return;
      travelled += delta;
      if (Math.abs(travelled) < WHEEL_STEP) return;
      travelled = 0;
      lastStep = now;
      goTo(next);
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [goTo, last]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    const shirt = event.currentTarget.querySelector("li");
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startAt: position.get(),
      pxPerItem: (shirt?.offsetHeight ?? 480) * 0.5,
      moved: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.startX;
    if (!current.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      current.moved = true;
      suppressClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      position.stop();
      current.startAt = position.get();
      current.startX = event.clientX;
      return;
    }
    const at = current.startAt - dx / current.pxPerItem;
    // Pushing past either end of the rail meets resistance.
    const overshoot = at < 0 ? at : at > last ? at - last : 0;
    position.set(at - overshoot * 0.75);
  };

  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    drag.current = null;
    if (!current.moved) return;
    goTo(Math.round(position.get() + position.getVelocity() * 0.12));
    // The click that ends a mouse drag arrives first; later clicks are real.
    setTimeout(() => {
      suppressClick.current = false;
    });
  };

  const outfit = outfits[active];
  const fade = { duration: 0.25 };

  return (
    <section aria-label="Outfits on the rail" className="flex flex-1 flex-col justify-between">
      <div
        ref={stage}
        className="relative flex-1 cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={(event) => {
          if (!suppressClick.current) return;
          suppressClick.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <div className="rail relative mt-2">
          <AnimatePresence initial={false}>
            <motion.p
              key={outfit.slug}
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fade}
              className="pointer-events-none absolute inset-x-0 top-[46%] -translate-y-1/2 text-center font-display text-[29vw] leading-none whitespace-nowrap text-lettering uppercase"
            >
              {outfit.place}
            </motion.p>
          </AnimatePresence>

          <div
            aria-hidden
            className="absolute inset-x-[8%] bottom-0 h-8 rounded-[50%] bg-ink/20 blur-xl"
          />

          <ul>
            {outfits.map((item, index) => (
              <RackItem
                key={item.slug}
                outfit={item}
                index={index}
                active={index === active}
                position={position}
                swing={swing}
                onSelect={goTo}
              />
            ))}
          </ul>

          {/* In front of the hooks, so they read as looped over the rod. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-(--rod-y) z-200 h-2 bg-rod shadow-[0_5px_8px_-2px_rgb(0_0_0/0.25)] md:h-2.5"
          />
        </div>
      </div>

      <div className="grid justify-items-center gap-3 px-5 pt-1 pb-2 md:pb-4 md:grid-cols-3 md:items-end md:px-10">
        <div aria-live="polite" className="text-center md:justify-self-start md:text-left">
          <h2 className="font-serif text-3xl leading-tight italic md:text-4xl">{outfit.name}</h2>
          <p className="mt-1 text-sm text-ink-soft">
            {outfit.shirtColour} shirt, {outfit.trouserPattern} trousers
          </p>
          <p className="text-base md:mt-1 font-semibold tabular-nums">{formatPrice(outfit.price)}</p>
        </div>
        <div className="order-last md:order-none">
          <HintLine />
        </div>
        <div className="md:justify-self-end">
          <Counter index={active} total={outfits.length} onStep={(step) => goTo(target.current + step)} />
        </div>
      </div>
    </section>
  );
}
