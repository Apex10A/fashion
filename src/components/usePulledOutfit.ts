"use client";

import { animate, useMotionValue, useReducedMotion, type MotionValue } from "motion/react";
import { useCallback, useState } from "react";

const PULL = { type: "spring", stiffness: 190, damping: 25 } as const;
const TURN = { type: "spring", stiffness: 90, damping: 16 } as const;

/**
 * State of the outfit that is off the rail: pulled out, turned, pushed back.
 * Starts with `initialOpen` already out, for an outfit's own page.
 */
export function usePulledOutfit(initialOpen: number | null) {
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(initialOpen !== null);
  /** The outfit last pulled out. Kept while it travels back to its slot. */
  const [pulledIndex, setPulledIndex] = useState(initialOpen ?? 0);
  const [turned, setTurned] = useState(false);

  /** 0 on the rail, 1 pulled out. */
  const pull = useMotionValue(initialOpen === null ? 0 : 1);
  /** Degrees the shirt is turned; any multiple of 360 shows the front. */
  const turn = useMotionValue(0);
  /** Pixels the shirt is dragged down. */
  const drop = useMotionValue(0);

  const move = useCallback(
    (value: MotionValue<number>, to: number, spring: typeof PULL | typeof TURN = PULL) => {
      if (reducedMotion) value.jump(to);
      else animate(value, to, spring);
    },
    [reducedMotion],
  );

  const pullOut = useCallback(
    (index: number) => {
      if (index !== pulledIndex) pull.jump(0);
      turn.jump(0);
      drop.jump(0);
      setPulledIndex(index);
      setTurned(false);
      setOpen(true);
      move(pull, 1);
    },
    [drop, move, pull, pulledIndex, turn],
  );

  const pushBack = useCallback(() => {
    setOpen(false);
    setTurned(false);
    move(pull, 0);
    move(drop, 0);
    move(turn, Math.round(turn.get() / 360) * 360);
  }, [drop, move, pull, turn]);

  /** Settle on the nearest face to the given angle. */
  const settleTurn = useCallback(
    (degrees: number) => {
      const halfTurns = Math.round(degrees / 180);
      setTurned(halfTurns % 2 !== 0);
      move(turn, halfTurns * 180, TURN);
    },
    [move, turn],
  );

  const turnAround = useCallback(
    () => settleTurn((turned ? 0 : 180) + Math.floor(turn.get() / 360) * 360),
    [settleTurn, turn, turned],
  );

  const cancelDrop = useCallback(() => move(drop, 0), [drop, move]);

  return {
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
  };
}
