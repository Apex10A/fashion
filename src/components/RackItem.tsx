"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import type { Outfit } from "@/data/outfits";

type Props = {
  outfit: Outfit;
  index: number;
  active: boolean;
  /** Which outfit is at the front, as a fraction while the rail is moving. */
  position: MotionValue<number>;
  /** Sideways swing in degrees, shared by the whole rail. */
  swing: MotionValue<number>;
  onSelect: (index: number) => void;
};

const MAX_TURN = 58;

export function RackItem({ outfit, index, active, position, swing, onSelect }: Props) {
  const transform = useTransform([position, swing], ([at, tilt]: number[]) => {
    const offset = index - at;
    const distance = Math.abs(offset);
    const side = Math.sign(offset);
    const near = Math.min(distance, 1) * side;
    const far = Math.max(distance - 1, 0) * side;
    const depth = -90 * Math.min(distance, 1) - 70 * Math.max(distance - 1, 0);

    // The origin sits on the rod, so hooks stay on it at every depth. Centring
    // comes before perspective() so both sides share one vanishing point.
    return [
      "translateX(-50%)",
      "perspective(1300px)",
      `translate3d(calc(var(--gap-near) * ${near} + var(--gap-far) * ${far}), 0, ${depth}px)`,
      `rotateY(${-near * MAX_TURN}deg)`,
      `rotateZ(${tilt}deg)`,
    ].join(" ");
  });
  const zIndex = useTransform(position, (at) => 100 - Math.round(Math.abs(index - at) * 10));
  const filter = useTransform(
    position,
    (at) => `brightness(${1 - Math.min(Math.abs(index - at), 4) * 0.07})`,
  );

  const { shirtFront, name, shirtColour, trouserPattern } = outfit;

  return (
    <motion.li
      className="absolute left-1/2 h-(--shirt-h) origin-top"
      style={{ top: "calc(var(--rod-y) - var(--shirt-h) * 0.012)", transform, zIndex, filter }}
    >
      <button
        type="button"
        data-outfit={index}
        tabIndex={active ? 0 : -1}
        aria-current={active || undefined}
        onClick={() => onSelect(index)}
        className="block h-full cursor-grab active:cursor-grabbing"
      >
        <Image
          src={shirtFront.src}
          width={shirtFront.width}
          height={shirtFront.height}
          alt={`${name}: ${shirtColour.toLowerCase()} shirt with a ${trouserPattern} Ankara pocket patch`}
          sizes="(max-width: 640px) 75vw, 480px"
          loading={index < 2 ? "eager" : "lazy"}
          fetchPriority={index === 0 ? "high" : "auto"}
          draggable={false}
          className="h-full w-auto max-w-none select-none"
        />
      </button>
    </motion.li>
  );
}
