"use client";

import type { ReactNode } from "react";
import { useView, type View } from "@/view";

const options: { view: View; label: string; icon: ReactNode }[] = [
  {
    view: "rail",
    label: "Rail",
    icon: (
      <path d="M3 5h18M7 5v2l-2 3v9h4v-9L7 7M17 5v2l-2 3v9h4v-9l-2-3M12 5v2l-2 3v9h4v-9l-2-3" />
    ),
  },
  { view: "grid", label: "Grid", icon: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /> },
  {
    view: "try",
    label: "Try on",
    icon: <path d="M12 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM8 21v-7l-2-1 1-4h10l1 4-2 1v7M12 14v7" />,
  },
];

/** Rail, grid or Try it on. Always visible; the choice is remembered on this device. */
export function ViewToggle() {
  const [current, setView] = useView();
  return (
    <div role="group" aria-label="View" className="order-last flex w-full rounded-full border border-ink/25 p-0.5 md:order-none md:w-auto">
      {options.map(({ view, label, icon }) => (
        <button
          key={view}
          type="button"
          aria-pressed={view === current}
          title={`${label} view`}
          onClick={() => setView(view)}
          className="relative flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold whitespace-nowrap transition-colors hover:bg-ink/8 aria-pressed:bg-ink aria-pressed:text-wall md:flex-none"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-4.5 fill-none stroke-current stroke-[1.6]"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {icon}
          </svg>
          {label}
          <span className="sr-only"> view</span>
        </button>
      ))}
    </div>
  );
}
