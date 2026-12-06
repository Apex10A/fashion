"use client";

import { useView } from "@/view";

export function ViewToggle() {
  const [view, setView] = useView();
  const next = view === "rail" ? "grid" : "rail";
  return (
    <button
      type="button"
      onClick={() => setView(next)}
      className="min-h-11 cursor-pointer rounded-full whitespace-nowrap border border-ink/25 px-4 text-sm font-semibold transition-colors hover:border-ink"
    >
      {next === "grid" ? "Grid view" : "Rail view"}
    </button>
  );
}
