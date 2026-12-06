import { brand } from "@/brand";

/** Shirt sizes by body measurement, from brand.ts. Used on the page and in the size dialog. */
export function SizeTable() {
  const { intro, shirts, waistNote } = brand.sizeGuide;
  return (
    <div className="grid gap-3 text-sm">
      <p className="text-ink-soft">{intro}</p>
      <table className="w-full border-collapse text-left tabular-nums">
        <caption className="sr-only">
          Shirt sizes by body measurement, in inches
        </caption>
        <thead>
          <tr className="border-b border-ink/20 text-ink-soft">
            <th scope="col" className="py-2 pr-4 font-normal">
              Shirt size
            </th>
            <th scope="col" className="py-2 pr-4 font-normal">
              Chest (in)
            </th>
            <th scope="col" className="py-2 font-normal">
              Neck (in)
            </th>
          </tr>
        </thead>
        <tbody>
          {shirts.map(({ size, chest, neck }) => (
            <tr key={size} className="border-b border-ink/10">
              <th scope="row" className="py-2 pr-4 font-semibold">
                {size}
              </th>
              <td className="py-2 pr-4">{chest}</td>
              <td className="py-2">{neck}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-ink-soft">{waistNote}</p>
    </div>
  );
}
