"use client";

import { useRef } from "react";
import { brand } from "@/brand";
import { SizeTable } from "./SizeTable";

/** "Size guide" beside the size pickers: the same table as the page, in a dialog, so the buyer keeps their place. */
export function SizeGuideButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="min-h-11 cursor-pointer text-sm underline underline-offset-4 hover:text-ink-soft"
      >
        {brand.sizeGuide.title}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="size-guide-dialog"
        // A click on the dimmed backdrop lands on the dialog itself.
        onClick={(event) =>
          event.target === event.currentTarget && event.currentTarget.close()
        }
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-xl bg-wall p-0 text-ink shadow-2xl backdrop:bg-ink/40"
      >
        <div className="grid gap-4 p-5">
          <div className="flex items-center justify-between">
            <h2 id="size-guide-dialog" className="text-lg font-semibold">
              {brand.sizeGuide.title}
            </h2>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="min-h-11 cursor-pointer rounded-full border border-ink/25 px-4 text-sm font-semibold hover:border-ink"
            >
              Close
            </button>
          </div>
          <SizeTable />
        </div>
      </dialog>
    </>
  );
}
