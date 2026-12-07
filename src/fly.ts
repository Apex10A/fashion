/** A set just went on the hook: HookBar flies its shirt up from the button that was tapped. */
export type Flight = { slug: string; name: string; src: string; from: DOMRect };

export const FLY_EVENT = "shortlist:fly";

export function flyToHook(outfit: { slug: string; name: string; shirtFront: { src: string } }, from: Element) {
  window.dispatchEvent(
    new CustomEvent<Flight>(FLY_EVENT, {
      detail: {
        slug: outfit.slug,
        name: outfit.name,
        src: outfit.shirtFront.src,
        from: from.getBoundingClientRect(),
      },
    }),
  );
}
