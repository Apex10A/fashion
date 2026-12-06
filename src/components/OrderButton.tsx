"use client";

import type { MouseEvent } from "react";
import { orderMessage } from "@/brand";
import type { Outfit } from "@/data/types";
import { useStore } from "./StoreContext";

type Props = {
  outfit: Outfit;
  shirtSize: string | null;
  waist: string | null;
  /** Called instead of opening WhatsApp when a size is still missing. */
  onMissingSize: () => void;
};

/** Opens WhatsApp with the set, both sizes, price and link filled in. */
export function OrderButton({ outfit, shirtSize, waist, onMissingSize }: Props) {
  const { whatsapp } = useStore();
  const ready = shirtSize !== null && waist !== null;

  const href = (url: string) =>
    `https://wa.me/${whatsapp}?text=${encodeURIComponent(
      orderMessage({
        outfit: outfit.name,
        price: outfit.price,
        shirtSize: shirtSize ?? "",
        waist: waist ?? "",
        url,
      }),
    )}`;

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!ready) {
      event.preventDefault();
      onMissingSize();
      return;
    }
    // Built on click so the link in the message uses the real site address.
    event.currentTarget.href = href(`${window.location.origin}/outfits/${outfit.slug}`);
  };

  return (
    <a
      href={href(`/outfits/${outfit.slug}`)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-wall transition-colors hover:bg-ink/85"
    >
      <WhatsAppIcon />
      Order on WhatsApp
    </a>
  );
}

export function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.2-.2-.5-.3Z" />
    </svg>
  );
}
