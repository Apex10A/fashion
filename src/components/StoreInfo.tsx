import { brand } from "@/brand";
import { SizeTable } from "./SizeTable";

/** The end of the page: how ordering works, the seller's terms and the size guide. */
export function StoreInfo() {
  const { ordering, sizeGuide } = brand;
  return (
    <div className="border-t border-ink/15 bg-wall-light px-5 py-12 md:px-10 md:py-16">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <section aria-labelledby="ordering">
          <h2
            id="ordering"
            className="font-display text-3xl leading-none uppercase md:text-4xl"
          >
            {ordering.title}
          </h2>
          <ol className="mt-6 grid gap-5 sm:grid-cols-3">
            {ordering.steps.map((step, index) => (
              <li key={step.title}>
                <p className="font-display text-2xl text-ink-soft tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <p className="mt-1 font-semibold">{step.title}</p>
                <p className="mt-1 text-sm text-ink-soft">{step.text}</p>
              </li>
            ))}
          </ol>
          <dl className="mt-8 grid gap-4 border-t border-ink/15 pt-6 text-sm sm:grid-cols-3">
            {ordering.terms.map((term) => (
              <div key={term.title}>
                <dt className="font-semibold">{term.title}</dt>
                <dd className="mt-1 text-ink-soft">{term.text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-ink-soft">{ordering.demoNote}</p>
        </section>

        <section aria-labelledby="size-guide" className="scroll-mt-4">
          <h2
            id="size-guide"
            className="font-display text-3xl leading-none uppercase md:text-4xl"
          >
            {sizeGuide.title}
          </h2>
          <div className="mt-6">
            <SizeTable />
          </div>
        </section>
      </div>
    </div>
  );
}
