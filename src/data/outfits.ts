export type ProductImage = { src: string; width: number; height: number };

export type Outfit = {
  slug: string;
  name: string;
  /** Short place name painted on the wall behind the rail. */
  place: string;
  price: number;
  shirtColour: string;
  trouserPattern: string;
  shirtFront: ProductImage;
};

// Seed data from CLAUDE.md. Moves to Supabase in build step 5.
export const outfits: Outfit[] = [
  {
    slug: "marina",
    name: "The Marina Set",
    place: "Marina",
    price: 78000,
    shirtColour: "White",
    trouserPattern: "orange and navy geometric",
    shirtFront: { src: "/products/01-shirt-front.webp", width: 679, height: 896 },
  },
  {
    slug: "ikoyi",
    name: "The Ikoyi Set",
    place: "Ikoyi",
    price: 85000,
    shirtColour: "Black",
    trouserPattern: "bold blue and yellow",
    shirtFront: { src: "/products/02-shirt-front.webp", width: 659, height: 924 },
  },
  {
    slug: "surulere",
    name: "The Surulere Set",
    place: "Surulere",
    price: 72000,
    shirtColour: "Cream",
    trouserPattern: "green and gold",
    shirtFront: { src: "/products/03-shirt-front.webp", width: 685, height: 941 },
  },
  {
    slug: "yaba",
    name: "The Yaba Set",
    place: "Yaba",
    price: 68000,
    shirtColour: "White",
    trouserPattern: "red and black",
    shirtFront: { src: "/products/04-shirt-front.webp", width: 637, height: 919 },
  },
  {
    slug: "ajah",
    name: "The Ajah Set",
    place: "Ajah",
    price: 74000,
    shirtColour: "Light blue",
    trouserPattern: "indigo and white",
    shirtFront: { src: "/products/05-shirt-front.webp", width: 664, height: 936 },
  },
  {
    slug: "lekki",
    name: "The Lekki Set",
    place: "Lekki",
    price: 92000,
    shirtColour: "Charcoal grey",
    trouserPattern: "burgundy and mustard",
    shirtFront: { src: "/products/06-shirt-front.webp", width: 666, height: 909 },
  },
];
