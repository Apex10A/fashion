"use client";

import { motion } from "motion/react";
import Image from "next/image";
import type { CSSProperties } from "react";
import type { Outfit } from "@/data/types";

/** Hangs level with the pulled-out shirt; the same sums place the match line. */
const TOP = "calc(var(--rod-y) - var(--shirt-h) * 0.012 + var(--pull-drop))";
const HEIGHT = "calc(var(--shirt-h) * var(--pull-scale))";

const SLIDE = { type: "spring", stiffness: 170, damping: 24 } as const;

export function MatchedTrousers({ outfit, matched }: { outfit: Outfit; matched: boolean }) {
  const { shirtFront, patch } = outfit;
  const aspect = shirtFront.width / shirtFront.height;
  const patchRight = (patch.x + patch.width - 0.5) * aspect;
  const patchMiddle = patch.y + patch.height / 2;

  const line = {
    "--h": HEIGHT,
    "--from": `calc(var(--shirt-x) + var(--h) * ${patchRight.toFixed(4)})`,
    "--ring": "calc(var(--h) * 0.2)",
    // Centre the ring on the left leg, where the pattern is unbroken.
    "--to": "calc(var(--trousers-x) - var(--h) * 0.13)",
    left: "calc(50% + var(--from))",
    top: `calc(${TOP} + var(--h) * ${patchMiddle.toFixed(4)})`,
    width: "calc(var(--to) - var(--from) - var(--ring) / 2)",
  } as CSSProperties;

  return (
    <>
      {/* Starts behind the shirt and slides out from under it. */}
      <motion.div
        className="pointer-events-none absolute left-1/2 z-205 origin-top"
        style={{ top: TOP, height: HEIGHT }}
        initial={{ x: "calc(-50% + var(--shirt-x))", opacity: 0, rotate: 3 }}
        animate={{ x: "calc(-50% + var(--trousers-x))", opacity: 1, rotate: 0 }}
        exit={{ x: "calc(-50% + var(--shirt-x))", opacity: 0, transition: { duration: 0.2 } }}
        transition={{ ...SLIDE, opacity: { duration: 0.2 } }}
      >
        <TrousersImage
          outfit={outfit}
          alt={`${outfit.name}: ${outfit.trouserPattern} Ankara trousers`}
          className={`h-full w-auto max-w-none transition-[filter] duration-300 select-none ${
            matched ? "brightness-110 saturate-125" : ""
          }`}
        />
      </motion.div>

      <motion.div
        aria-hidden
        className="pointer-events-none absolute z-215 h-0.5 origin-left bg-white shadow-[0_0_0_1px_var(--ink)]"
        style={line}
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: matched ? 1 : 0, opacity: matched ? 1 : 0 }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute z-215 size-(--ring) rounded-full border-2 border-white shadow-[0_0_0_1px_var(--ink),inset_0_0_0_1px_var(--ink)]"
        style={{
          ...line,
          left: "calc(50% + var(--to) - var(--ring) / 2)",
          width: "var(--ring)",
          marginTop: "calc(var(--ring) / -2)",
        }}
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: matched ? 1 : 0.6, opacity: matched ? 1 : 0 }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
        transition={{ duration: 0.2, delay: matched ? 0.18 : 0 }}
      />
    </>
  );
}

/** Shared with the preload in Rail, so both ask for the same file. */
export function TrousersImage({
  outfit,
  alt,
  className,
}: {
  outfit: Outfit;
  alt: string;
  className?: string;
}) {
  const { src, width, height } = outfit.trousers;
  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt={alt}
      sizes="(max-width: 640px) 45vw, 320px"
      loading="eager"
      draggable={false}
      className={className}
    />
  );
}
