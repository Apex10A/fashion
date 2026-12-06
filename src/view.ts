"use client";

import { useCallback, useSyncExternalStore } from "react";

export type View = "rail" | "grid" | "try";

export const views: readonly View[] = ["rail", "grid", "try"];

const STORAGE_KEY = "view";
const CHANGE_EVENT = "viewchange";

/**
 * Runs before the page paints (see layout.tsx), so a device that gets the grid
 * never flashes the rail. A choice made with the view switch wins; otherwise
 * the grid is for reduced motion and low-end devices (CLAUDE.md, product rule 4).
 * Low-end means little memory AND few cores: many capable phones have 4 cores.
 */
export const chooseViewScript = `(() => {
  let view;
  try { view = localStorage.getItem(${JSON.stringify(STORAGE_KEY)}); } catch {}
  if (!${JSON.stringify(views)}.includes(view)) {
    const lowEnd = (navigator.deviceMemory ?? 8) <= 2 && (navigator.hardwareConcurrency ?? 8) <= 4;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    view = lowEnd || still ? "grid" : "rail";
  }
  document.documentElement.dataset.view = view;
})();`;

const read = (): View => {
  const view = document.documentElement.dataset.view as View;
  return views.includes(view) ? view : "rail";
};

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
};

/** The server cannot know the device, so it renders the rail. */
export function useView() {
  const view = useSyncExternalStore(subscribe, read, () => "rail" as const);
  const setView = useCallback((next: View) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private browsing can block storage; the switch still works for this visit.
    }
    document.documentElement.dataset.view = next;
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);
  return [view, setView] as const;
}
