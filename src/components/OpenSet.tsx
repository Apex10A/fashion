"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

/** A request to open a set (or close it, with index null); `seq` makes asking twice count. */
export type OpenRequest = { index: number | null; seq: number };

type OpenSet = {
  /** Whether a set is pulled out: the page then reads as that set's page. */
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  request: OpenRequest | null;
  ask: (index: number | null) => void;
};

const OpenSetContext = createContext<OpenSet | null>(null);

/** Shared by the header (back button, view switch) and the catalogue below it. */
export function OpenSetProvider({ initiallyOpen, children }: { initiallyOpen: boolean; children: ReactNode }) {
  const [isOpen, setOpen] = useState(initiallyOpen);
  const [request, setRequest] = useState<OpenRequest | null>(null);
  const ask = useCallback(
    (index: number | null) => setRequest((current) => ({ index, seq: (current?.seq ?? 0) + 1 })),
    [],
  );
  return <OpenSetContext value={{ isOpen, setOpen, request, ask }}>{children}</OpenSetContext>;
}

export function useOpenSet() {
  const value = useContext(OpenSetContext);
  if (!value) throw new Error("useOpenSet needs OpenSetProvider");
  return value;
}

/** In the header while a set is open, where the view switch was. */
export function BackToSets() {
  const { isOpen, ask } = useOpenSet();
  if (!isOpen) return null;
  return (
    <div className="order-last w-full md:order-first md:w-auto">
      <button
        type="button"
        onClick={() => ask(null)}
        className="flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-ink/30 pr-4 pl-3 text-sm font-semibold transition-colors hover:border-ink hover:bg-ink/5"
      >
        <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M10 3 5 8l5 5" />
        </svg>
        All sets
      </button>
    </div>
  );
}
