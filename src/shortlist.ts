"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Saved outfit slugs. Kept on this device only (CLAUDE.md: no accounts in v1). */
const STORAGE_KEY = "shortlist";
const CHANGE_EVENT = "shortlistchange";
const EMPTY: string[] = [];

// useSyncExternalStore needs the same array back until something changes.
let snapshot: string[] | null = null;

function read(): string[] {
  if (snapshot) return snapshot;
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    snapshot = Array.isArray(stored) ? stored.filter((item) => typeof item === "string") : EMPTY;
  } catch {
    snapshot = EMPTY;
  }
  return snapshot;
}

function write(slugs: string[]) {
  snapshot = slugs;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slugs));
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
  const slugs = useSyncExternalStore(subscribe, read, () => EMPTY);
  const toggle = useCallback((slug: string) => {
    const current = read();
    write(current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]);
  }, []);
  const remove = useCallback((slug: string) => write(read().filter((item) => item !== slug)), []);
  return { slugs, toggle, remove };
}
