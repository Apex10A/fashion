export type ProductImage = { src: string; width: number; height: number };

export type Outfit = {
  slug: string;
  name: string;
  /** Short place name painted on the wall behind the rail. */
  place: string;
  price: number;
  shirtColour: string;
  trouserPattern: string;
  fabric: string;
  fit: string;
  madeIn: string;
  shirtSizes: string[];
  waistSizes: string[];
  shirtFront: ProductImage;
  /** Without one, turning the shirt around shows a details card. */
  shirtBack?: ProductImage;
  trousers: ProductImage;
  /** The store's model wearing this set, framed exactly like brand.model (Try it on). */
  model?: ProductImage;
  /** Pocket patch position on the front photo, as fractions of its size. */
  patch: { x: number; y: number; width: number; height: number };
};
