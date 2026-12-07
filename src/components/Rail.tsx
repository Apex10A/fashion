"use client";

import {
  AnimatePresence,
  MotionConfig,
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
import { brand, formatPrice } from "@/brand";
import type { Outfit } from "@/data/types";
import { Counter } from "./Counter";
import { DetailsPanel } from "./DetailsPanel";
import { HintLine } from "./HintLine";
import type { OpenRequest } from "./OpenSet";
import { MatchedTrousers, TrousersImage } from "./MatchedTrousers";
import { ModelPhoto } from "./ModelPhoto";
import { RackItem } from "./RackItem";
import { usePulledOutfit } from "./usePulledOutfit";

const SETTLE = { type: "spring", stiffness: 210, damping: 27 } as const;
/** Pixels of movement before a press counts as a drag instead of a click. */
const DRAG_THRESHOLD = 6;
/** Wheel travel that moves the rail by one outfit, and the pause before the next. */
const WHEEL_STEP = 50;
const WHEEL_PAUSE_MS = 280;

/** Longest sideways drag needed for a half turn, so big shirts still turn with a short swipe. */
const MAX_TURN_PX = 200;
/** Dragging a pulled-out shirt down this far, or this fast, pushes it back. */
const PUSH_BACK_PX = 90;
const PUSH_BACK_SPEED = 500;

type Drag = {
  pointerId: number;
  startX: number;
  startY: number;
  /** Height of a shirt on the rail, which sets how far a drag goes. */
  shirtHeight: number;
  /** Decided once the pointer passes the threshold. */
  mode: "browse" | "turn" | "drop" | null;
  /** Value of whatever is being dragged when the drag began. */
  from: number;
};

type Props = {
  outfits: Outfit[];
  /** Outfit to show pulled out on arrival, or null for the plain rail. */
  initialOpen: number | null;
  onOpenChange: (index: number | null) => void;
  /** The set at the front, shared with "See it on" below; changing it there moves the rail. */
  featured: number;
  onFeature: (index: number) => void;
  /** Pull this set out, or push the open one back (from the header's "All sets"). */
  request: OpenRequest | null;
};

export function Rail({ outfits, initialOpen, onOpenChange, featured, onFeature, request }: Props) {
  const last = outfits.length - 1;
  const reducedMotion = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const target = useRef(initialOpen ?? 0);

  const [active, setActive] = useState(initialOpen ?? 0);
  const position = useMotionValue(initialOpen ?? 0);
  const velocity = useVelocity(position);
  const push = useTransform(velocity, [-6, 0, 6], [-2, 0, 2]);
  const swing = useSpring(push, { stiffness: 140, damping: 9 });

  const {
    open,
    pulledIndex,
    turned,
    pull,
    turn,
    drop,
    pullOut,
    pushBack,
    settleTurn,
    turnAround,
    cancelDrop,
  } = usePulledOutfit(initialOpen);
  const [matchHovered, setMatchHovered] = useState(false);
  const [matchPinned, setMatchPinned] = useState(false);
  // The set shown on the model instead of the hanger; remembered per set, so opening another starts on the hanger.
  const [modelFor, setModelFor] = useState<number | null>(null);
  const modelImage = open ? outfits[pulledIndex].model : undefined;
  const onModel = Boolean(modelImage) && modelFor === pulledIndex;
  const matched = open && !turned && !onModel && (matchHovered || matchPinned);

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
      // Report where the rail is going, not each shirt it passes on the way.
      onFeature(next);

      // Keep keyboard focus on the shirt at the front.
      if (document.activeElement?.closest("[data-outfit]")) {
        stage.current?.querySelector<HTMLElement>(`[data-outfit="${next}"]`)?.focus({ preventScroll: true });
      }
    },
    [last, onFeature, position, reducedMotion],
  );

  const select = useCallback(
    (index: number) => {
      setMatchHovered(false);
      setMatchPinned(false);
      setModelFor(null);
      goTo(index);
      pullOut(index);
    },
    [goTo, pullOut],
  );

  useEffect(() => onOpenChange(open ? pulledIndex : null), [onOpenChange, open, pulledIndex]);

  // Picking a set in "See it on" brings it to the front here too.
  useEffect(() => {
    if (!open && featured !== target.current) goTo(featured);
  }, [featured, goTo, open]);

  const handled = useRef<number | null>(null);
  useEffect(() => {
    if (!request || handled.current === request.seq) return;
    handled.current = request.seq;
    if (request.index === null) pushBack();
    else select(request.index);
  }, [request, select, pushBack]);

  // Opening moves focus to the details, so closing hands it back to the shirt.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) {
      stage.current
        ?.querySelector<HTMLElement>(`[data-outfit="${pulledIndex}"]`)
        ?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
  }, [open, pulledIndex]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      // Esc in the size guide closes the guide, not the set.
      if ((event.target as HTMLElement).closest("dialog")) return;
      if (open) {
        if (event.key === "Escape") pushBack();
        return;
      }
      if ((event.target as HTMLElement).closest("input, textarea, select")) return;
      if (event.key === "Enter" && event.target === document.body) {
        select(target.current);
        return;
      }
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
  }, [goTo, last, open, pushBack, select]);

  // React's onWheel is passive, so it cannot stop the page from scrolling.
  useEffect(() => {
    const element = stage.current;
    if (!element || open) return;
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
  }, [goTo, last, open]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      shirtHeight: event.currentTarget.querySelector("li")?.offsetHeight ?? 480,
      mode: null,
      from: 0,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;

    if (!current.mode) {
      if (Math.max(Math.abs(dx), open ? dy : 0) < DRAG_THRESHOLD) return;
      current.mode = !open ? "browse" : Math.abs(dx) > dy ? "turn" : "drop";
      suppressClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      const value = { browse: position, turn, drop }[current.mode];
      value.stop();
      current.from = value.get();
      current.startX = event.clientX;
      current.startY = event.clientY;
      return;
    }

    if (current.mode === "browse") {
      const at = current.from - dx / (current.shirtHeight * 0.5);
      // Pushing past either end of the rail meets resistance.
      const overshoot = at < 0 ? at : at > last ? at - last : 0;
      position.set(at - overshoot * 0.75);
    } else if (current.mode === "turn") {
      turn.set(current.from + (dx / Math.min(current.shirtHeight * 0.6, MAX_TURN_PX)) * 180);
    } else {
      drop.set(Math.max(0, current.from + dy));
    }
  };

  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    drag.current = null;
    if (!current.mode) return;
    if (current.mode === "browse") {
      goTo(Math.round(position.get() + position.getVelocity() * 0.12));
    } else if (current.mode === "turn") {
      // At most one half turn per drag, however hard the flick.
      const flick = turn.get() + turn.getVelocity() * 0.15;
      settleTurn(Math.min(current.from + 180, Math.max(current.from - 180, flick)));
    } else if (drop.get() > PUSH_BACK_PX || drop.getVelocity() > PUSH_BACK_SPEED) {
      pushBack();
    } else {
      cancelDrop();
    }
    // The click that ends a mouse drag arrives first; later clicks are real.
    setTimeout(() => {
      suppressClick.current = false;
    });
  };

  const outfit = outfits[active];
  const fade = { duration: 0.25 };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Outfits on the rail"
        className={`relative flex flex-1 flex-col ${open ? "lg:grid" : "justify-between"}`}
      >
        <div
          ref={stage}
          className={`relative isolate cursor-grab touch-pan-y select-none active:cursor-grabbing ${open ? "lg:[grid-area:1/1]" : "flex-1"}`}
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
          <div className="rail relative mt-2" data-open={open} data-model={onModel}>
            <AnimatePresence initial={false}>
              <motion.p
                key={outfit.slug}
                aria-hidden
                initial={{ opacity: 0 }}
                animate={{ opacity: open ? 0 : 1 }}
                exit={{ opacity: 0 }}
                transition={fade}
                className="pointer-events-none absolute inset-x-0 top-[46%] -translate-y-1/2 text-center font-display text-[29vw] leading-none whitespace-nowrap text-lettering uppercase"
              >
                {outfit.place}
              </motion.p>
            </AnimatePresence>

            <div aria-hidden className="absolute inset-x-[8%] bottom-0 h-8 rounded-[50%] bg-ink/20 blur-xl" />

            {/* Faded, not removed, while the model stands in front: switching back is instant. */}
            <div className={`transition-opacity duration-300 ${onModel ? "pointer-events-none opacity-0" : ""}`}>
            <ul>
              {outfits.map((item, index) => (
                <RackItem
                  key={item.slug}
                  outfit={item}
                  index={index}
                  active={index === active}
                  position={position}
                  swing={swing}
                  open={open}
                  pulled={index === pulledIndex}
                  turned={turned}
                  matched={matched}
                  pull={pull}
                  turn={turn}
                  drop={drop}
                  onSelect={select}
                  onMatchHover={setMatchHovered}
                  onMatchToggle={() => setMatchPinned((pinned) => !pinned)}
                />
              ))}
            </ul>

            {/* Fetched ahead, so the trousers are ready to slide out on the first click. */}
            <div aria-hidden className="pointer-events-none absolute size-0 overflow-hidden">
              <TrousersImage outfit={outfit} alt="" />
            </div>

            <AnimatePresence>
              {open && <MatchedTrousers key={pulledIndex} outfit={outfits[pulledIndex]} matched={matched} />}
            </AnimatePresence>

            {/* In front of the hooks, so they read as looped over the rod. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-(--rod-y) z-200 h-2 bg-rod shadow-[0_5px_8px_-2px_rgb(0_0_0/0.25)] md:h-2.5"
            />
            </div>

            <AnimatePresence>
              {onModel && modelImage && (
                <motion.div
                  key={pulledIndex}
                  className="absolute inset-0 z-250 lg:pr-[23.75rem]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  // Dragging here should not move the rail behind him.
                  onPointerDown={(event) => event.stopPropagation()}
                >
                  <ModelPhoto
                    outfit={outfits[pulledIndex]}
                    image={modelImage}
                    sizes="(max-width: 1024px) 80vw, 560px"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {open ? (
          <DetailsPanel
            key={pulledIndex}
            className="px-5 pt-1 pb-4 md:mx-auto md:w-full md:max-w-lg lg:relative lg:mx-0 lg:mt-20 lg:mr-10 lg:w-85 lg:justify-self-end lg:p-0 lg:pb-6 lg:[grid-area:1/1]"
            outfit={outfits[pulledIndex]}
            turned={turned}
            onTurn={turnAround}
            onModel={onModel}
            onToggleModel={() => setModelFor(onModel ? null : pulledIndex)}
          />
        ) : (
          <div className="grid justify-items-center gap-3 px-5 pt-1 pb-2 md:pb-4 md:grid-cols-3 md:items-end md:px-10">
            <div aria-live="polite" className="text-center md:justify-self-start md:text-left">
              <h2 className="font-serif text-3xl leading-tight italic md:text-4xl">{outfit.name}</h2>
              <p className="mt-1 text-sm text-ink-soft">
                {outfit.shirtColour} shirt, {outfit.trouserPattern} trousers
              </p>
              <p className="text-base font-semibold tabular-nums md:mt-1">
                {formatPrice(outfit.price)}{" "}
                <span className="text-sm font-normal text-ink-soft">{brand.priceNote}</span>
              </p>
            </div>
            <div className="order-last md:order-none">
              <HintLine />
            </div>
            <div className="md:justify-self-end">
              <Counter index={active} total={outfits.length} onStep={(step) => goTo(target.current + step)} />
            </div>
          </div>
        )}
      </section>
    </MotionConfig>
  );
}
