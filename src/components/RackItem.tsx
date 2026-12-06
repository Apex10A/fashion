"use client";

import { AnimatePresence, motion, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import type { Outfit } from "@/data/types";
import { TrousersImage } from "./MatchedTrousers";

type Props = {
  outfit: Outfit;
  index: number;
  active: boolean;
  /** An outfit is off the rail, and whether it is this one. */
  open: boolean;
  pulled: boolean;
  turned: boolean;
  matched: boolean;
  /** Which outfit is at the front, as a fraction while the rail is moving. */
  position: MotionValue<number>;
  /** Sideways swing in degrees, shared by the whole rail. */
  swing: MotionValue<number>;
  pull: MotionValue<number>;
  turn: MotionValue<number>;
  drop: MotionValue<number>;
  onSelect: (index: number) => void;
  onMatchHover: (hovering: boolean) => void;
  onMatchToggle: () => void;
};

const MAX_TURN = 58;
const SIZES = "(max-width: 640px) 75vw, 480px";
const face = "h-full backface-hidden";

export function RackItem({
  outfit,
  index,
  active,
  open,
  pulled,
  turned,
  matched,
  position,
  swing,
  pull,
  turn,
  drop,
  onSelect,
  onMatchHover,
  onMatchToggle,
}: Props) {
  const transform = useTransform([position, swing, pull, drop], ([at, tilt, out, down]: number[]) => {
    const offset = index - at;
    const distance = Math.abs(offset);
    const side = Math.sign(offset);
    const near = Math.min(distance, 1) * side;
    const far = Math.max(distance - 1, 0) * side;
    const depth = -90 * Math.min(distance, 1) - 70 * Math.max(distance - 1, 0);
    // The front set's trousers peek out on its right, so shirts on that side
    // stand further off. Grows smoothly as a shirt reaches the front.
    const peek = Math.min(Math.max(offset, 0), 1);

    // The pulled shirt rises off the rod, then hangs lower and to the side.
    // The rest of the rack parts to make room.
    const lift = Math.sin(Math.PI * Math.min(Math.max(out, 0), 1)) * 28;
    const aside = pulled
      ? `var(--shirt-x) * ${out}`
      : `var(--shirt-h) * ${Math.sign(index - at || 1) * out * 0.9}`;
    const y = pulled ? `calc(var(--pull-drop) * ${out} + ${down - lift}px)` : "0px";
    const scale = pulled ? `scale(calc(1 - ${out} * (1 - var(--pull-scale))))` : "";

    // The origin sits on the rod, so hooks stay on it at every depth. Centring
    // comes before perspective() so both sides share one vanishing point.
    return [
      `translateX(-50%) translate(calc(${aside}), ${y}) ${scale}`,
      "perspective(1300px)",
      `translate3d(calc(var(--gap-near) * ${near} + var(--gap-far) * ${far} + var(--peek-gap) * ${peek}), 0, ${depth}px)`,
      `rotateY(${-near * MAX_TURN}deg)`,
      `rotateZ(${tilt}deg)`,
    ].join(" ");
  });
  const zIndex = useTransform([position, pull], ([at, out]: number[]) =>
    // Above the rod (200) once it is off the rail.
    pulled && out > 0.15 ? 210 : 100 - Math.round(Math.abs(index - at) * 10),
  );
  const filter = useTransform(
    position,
    (at) => `brightness(${1 - Math.min(Math.abs(index - at), 4) * 0.07})`,
  );
  const opacity = useTransform(pull, (out) => (pulled ? 1 : Math.min(1, Math.max(0, 1 - out * 1.2))));
  const turnTransform = useTransform(turn, (degrees) =>
    pulled ? `perspective(1400px) rotateY(${degrees}deg)` : "none",
  );

  const { shirtFront, shirtBack, patch, name, shirtColour, trouserPattern } = outfit;
  const out = open && pulled;
  const colour = shirtColour.toLowerCase();

  return (
    <motion.li
      inert={open && !pulled}
      className={`absolute left-1/2 h-(--shirt-h) origin-top ${out ? "touch-none" : ""}`}
      style={{
        top: "calc(var(--rod-y) - var(--shirt-h) * 0.012)",
        transform,
        zIndex,
        filter,
        opacity,
      }}
    >
      {/* The front set's trousers hang just behind its shirt, so a first-time
          visitor sees a set rather than a lone shirt. Pulling out slides them clear. */}
      <AnimatePresence>
        {active && !open && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute top-[1.5%] left-[var(--peek-left)] h-[93%] brightness-[0.93]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <TrousersImage outfit={outfit} alt="" className="h-full w-auto max-w-none select-none" />
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div className="relative h-full transform-3d" style={{ transform: turnTransform }}>
        <div className={face} inert={out && turned}>
          <button
            type="button"
            data-outfit={index}
            tabIndex={active && !open ? 0 : -1}
            aria-current={active || undefined}
            aria-disabled={out || undefined}
            onClick={() => {
              if (!open) onSelect(index);
            }}
            className="block h-full cursor-grab active:cursor-grabbing"
          >
            <Image
              src={shirtFront.src}
              width={shirtFront.width}
              height={shirtFront.height}
              alt={`${name}: ${colour} shirt with a ${trouserPattern} Ankara pocket patch`}
              sizes={SIZES}
              loading={index < 2 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "auto"}
              draggable={false}
              className="h-full w-auto max-w-none select-none"
            />
          </button>
          {out && (
            <button
              type="button"
              aria-label="Show which trousers match this pocket"
              aria-pressed={matched}
              onPointerEnter={(event) => event.pointerType === "mouse" && onMatchHover(true)}
              onPointerLeave={(event) => event.pointerType === "mouse" && onMatchHover(false)}
              onClick={onMatchToggle}
              className={`absolute cursor-pointer rounded-sm ring-2 ring-offset-2 ring-offset-ink transition-shadow ${
                matched ? "ring-white" : "ring-white/0 ring-offset-transparent"
              }`}
              style={{
                left: `${patch.x * 100}%`,
                top: `${patch.y * 100}%`,
                width: `${patch.width * 100}%`,
                height: `${patch.height * 100}%`,
              }}
            />
          )}
        </div>

        {pulled && (
          <div
            aria-hidden={!turned}
            className={`absolute top-0 left-1/2 ${face}`}
            style={{ transform: "translateX(-50%) rotateY(180deg)" }}
          >
            {shirtBack ? (
              <Image
                src={shirtBack.src}
                width={shirtBack.width}
                height={shirtBack.height}
                alt={`${name}: back of the ${colour} shirt`}
                sizes={SIZES}
                loading={open ? "eager" : "lazy"}
                draggable={false}
                className="h-full w-auto max-w-none select-none"
              />
            ) : (
              <DetailSide outfit={outfit} />
            )}
          </div>
        )}
      </motion.div>
    </motion.li>
  );
}

/** Stands in for the back photo when a seller has not supplied one. */
function DetailSide({ outfit }: { outfit: Outfit }) {
  return (
    <div className="flex h-full w-[calc(var(--shirt-h)*0.66)] flex-col justify-center gap-4 bg-wall p-8 text-base shadow-xl">
      <p className="font-serif text-2xl italic">{outfit.name}</p>
      <p>{outfit.fabric}</p>
      <p>{outfit.fit} fit</p>
      <p>
        Shirt {outfit.shirtSizes.join(", ")}
        <br />
        Waist {outfit.waistSizes.join(", ")}
      </p>
    </div>
  );
}
