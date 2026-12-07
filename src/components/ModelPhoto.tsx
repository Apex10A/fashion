import Image from "next/image";
import type { Outfit, ProductImage } from "@/data/types";

/**
 * The man in one set, grounded with a soft floor shadow and a tight one under the shoes.
 * Fills its parent's height in a 9:16 box; the 3:4 photo is cropped at the sides.
 */
export function ModelPhoto({
  outfit,
  image,
  sizes,
  priority = false,
}: {
  outfit: Outfit;
  image: ProductImage;
  sizes: string;
  priority?: boolean;
}) {
  return (
    <div className="relative mx-auto aspect-9/16 h-full">
      <div aria-hidden className="absolute bottom-[0.5%] left-[12%] h-[7%] w-[76%] rounded-[50%] bg-ink/18 blur-2xl" />
      <div aria-hidden className="absolute bottom-[2.4%] left-[29%] h-[2%] w-[42%] rounded-[50%] bg-ink/45 blur-[6px]" />
      <Image
        src={image.src}
        width={image.width}
        height={image.height}
        alt={`The model wearing ${outfit.name}: ${outfit.shirtColour.toLowerCase()} shirt and ${outfit.trouserPattern} Ankara trousers`}
        sizes={sizes}
        priority={priority}
        className="relative h-full w-full object-cover"
      />
    </div>
  );
}
