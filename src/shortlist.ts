"use client";

import { useCallback, useSyncExternalStore } from "react";

/** A saved set, with the sizes chosen when it was saved, if any. */
export type Saved = { slug: string; shirtSize: string | null; waist: string | null };
type Sizes = Pick<Saved, "shirtSize" | "waist">;

/** Kept on this device only (CLAUDE.md: no accounts in v1). */
const STORAGE_KEY = "shortlist";
const CHANGE_EVENT = "shortlistchange";
const EMPTY: Saved[] = [];

const text = (value: unknown) => (typeof value === "string" ? value : null);

// useSyncExternalStore needs the same array back until something changes.
let snapshot: Saved[] | null = null;

function read(): Saved[] {
  if (snapshot) return snapshot;
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    snapshot = Array.isArray(stored)
      ? stored.flatMap((item): Saved[] => {
          // Lists saved before sizes were kept are plain slugs.
          if (typeof item === "string") return [{ slug: item, shirtSize: null, waist: null }];
          if (item && typeof item === "object" && typeof item.slug === "string") {
            return [{ slug: item.slug, shirtSize: text(item.shirtSize), waist: text(item.waist) }];
          }
          return [];
        })
      : EMPTY;
  } catch {
    snapshot = EMPTY;
  }
  return snapshot;
}

function write(items: Saved[]) {
  snapshot = items;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage can be blocked; the shortlist still works until the page closes.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  const refresh = () => {
    snapshot = null;
    onChange();
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  // Another tab changed it.
  window.addEventListener("storage", refresh);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", refresh);
  };
}

export function useShortlist() {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);
  const toggle = useCallback((slug: string, sizes: Sizes) => {
    const current = read();
    write(
      current.some((item) => item.slug === slug)
        ? current.filter((item) => item.slug !== slug)
        : [...current, { slug, ...sizes }],
    );
  }, []);
  /** Keeps a saved set's sizes in step with the size pickers. */
  const setSizes = useCallback((slug: string, sizes: Sizes) => {
    const current = read();
    const saved = current.find((item) => item.slug === slug);
    if (!saved || (saved.shirtSize === sizes.shirtSize && saved.waist === sizes.waist)) return;
    write(current.map((item) => (item.slug === slug ? { slug, ...sizes } : item)));
  }, []);
  const remove = useCallback((slug: string) => write(read().filter((item) => item.slug !== slug)), []);
  return { items, toggle, setSizes, remove };
}
