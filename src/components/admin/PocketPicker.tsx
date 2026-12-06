"use client";

import { useRef, useState, type PointerEvent } from "react";
import type { Outfit } from "@/data/types";

type Patch = Outfit["patch"];

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Drag a box over the pocket patch on the shirt-front photo. */
export function PocketPicker({ src, patch, onChange }: { src: string; patch: Patch | null; onChange: (patch: Patch) => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const [start, setStart] = useState<{ x: number; y: number } | null>(null);

  const point = (event: PointerEvent) => {
    const box = frame.current!.getBoundingClientRect();
    return { x: clamp((event.clientX - box.left) / box.width), y: clamp((event.clientY - box.top) / box.height) };
  };

  const draw = (from: { x: number; y: number }, to: { x: number; y: number }) =>
    onChange({
      x: Math.min(from.x, to.x),
      y: Math.min(from.y, to.y),
      width: Math.abs(to.x - from.x),
      height: Math.abs(to.y - from.y),
    });

  return (
    <div className="grid gap-2">
      <p className="text-sm text-ink-soft">
        Drag a box around the Ankara patch on the pocket. The store draws the match line from it.
      </p>
      <div
        ref={frame}
        data-testid="pocket-picker"
        className="relative w-full max-w-xs cursor-crosshair touch-none select-none"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          const at = point(event);
          setStart(at);
          draw(at, at);
        }}
        onPointerMove={(event) => start && draw(start, point(event))}
        onPointerUp={() => setStart(null)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- a local preview before upload */}
        <img src={src} alt="Shirt front" draggable={false} className="block h-auto w-full" />
        {patch && patch.width > 0 && (
          <div
            className="pointer-events-none absolute border-2 border-[#d4462a] bg-[#d4462a]/15"
            style={{
              left: `${patch.x * 100}%`,
              top: `${patch.y * 100}%`,
              width: `${patch.width * 100}%`,
              height: `${patch.height * 100}%`,
            }}
          />
        )}
      </div>
    </div>
  );
}
