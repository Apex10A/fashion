/**
 * Demo data for the seed script (scripts/make-seed.ts). The app itself reads
 * from Supabase; see getOutfits.ts.
 */
import { brand } from "../brand.ts";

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
  /** Pocket patch position on the front photo, as fractions of its size. */
  patch: { x: number; y: number; width: number; height: number };
};

const shared = {
  fabric: "Cotton shirt, Ankara wax-print cotton trousers",
  fit: "Relaxed straight",
  madeIn: "Nigeria (demo)",
  // Placeholder sizes until a real seller supplies them.
  shirtSizes: ["S", "M", "L", "XL"],
  waistSizes: ["30", "32", "34", "36", "38"],
};

export const demoStore = {
  slug: brand.storeSlug,
  name: brand.name,
  whatsapp: brand.whatsapp,
  currency: brand.currency,
};

// Seed data from CLAUDE.md.
export const seedOutfits: Outfit[] = [
  {
    ...shared,
    slug: "marina",
    name: "The Marina Set",
    place: "Marina",
    price: 78000,
    shirtColour: "White",
    trouserPattern: "orange and navy geometric",
    shirtFront: { src: "/products/01-shirt-front.webp", width: 679, height: 896 },
    shirtBack: { src: "/products/01-shirt-back.webp", width: 679, height: 901 },
    trousers: { src: "/products/01-trousers.webp", width: 479, height: 952 },
    patch: { x: 0.576, y: 0.404, width: 0.163, height: 0.143 },
  },
  {
    ...shared,
    slug: "ikoyi",
    name: "The Ikoyi Set",
    place: "Ikoyi",
    price: 85000,
    shirtColour: "Black",
    trouserPattern: "bold blue and yellow",
    shirtFront: { src: "/products/02-shirt-front.webp", width: 659, height: 924 },
    shirtBack: { src: "/products/02-shirt-back.webp", width: 700, height: 939 },
    trousers: { src: "/products/02-trousers.webp", width: 486, height: 985 },
    patch: { x: 0.566, y: 0.392, width: 0.187, height: 0.144 },
  },
  {
    ...shared,
    slug: "surulere",
    name: "The Surulere Set",
    place: "Surulere",
    price: 72000,
    shirtColour: "Cream",
    trouserPattern: "green and gold",
    shirtFront: { src: "/products/03-shirt-front.webp", width: 685, height: 941 },
    shirtBack: { src: "/products/03-shirt-back.webp", width: 712, height: 1000 },
    trousers: { src: "/products/03-trousers.webp", width: 493, height: 1012 },
    patch: { x: 0.569, y: 0.406, width: 0.172, height: 0.139 },
  },
  {
    ...shared,
    slug: "yaba",
    name: "The Yaba Set",
    place: "Yaba",
    price: 68000,
    shirtColour: "White",
    trouserPattern: "red and black",
    shirtFront: { src: "/products/04-shirt-front.webp", width: 637, height: 919 },
    shirtBack: { src: "/products/04-shirt-back.webp", width: 708, height: 939 },
    trousers: { src: "/products/04-trousers.webp", width: 478, height: 979 },
    patch: { x: 0.568, y: 0.4, width: 0.185, height: 0.149 },
  },
  {
    ...shared,
    slug: "ajah",
    name: "The Ajah Set",
    place: "Ajah",
    price: 74000,
    shirtColour: "Light blue",
    trouserPattern: "indigo and white",
    shirtFront: { src: "/products/05-shirt-front.webp", width: 664, height: 936 },
    shirtBack: { src: "/products/05-shirt-back.webp", width: 668, height: 946 },
    trousers: { src: "/products/05-trousers.webp", width: 452, height: 983 },
    patch: { x: 0.566, y: 0.404, width: 0.183, height: 0.15 },
  },
  {
    ...shared,
    slug: "lekki",
    name: "The Lekki Set",
    place: "Lekki",
    price: 92000,
    shirtColour: "Charcoal grey",
    trouserPattern: "burgundy and mustard",
    shirtFront: { src: "/products/06-shirt-front.webp", width: 666, height: 909 },
    shirtBack: { src: "/products/06-shirt-back.webp", width: 662, height: 912 },
    trousers: { src: "/products/06-trousers.webp", width: 498, height: 979 },
    patch: { x: 0.563, y: 0.403, width: 0.183, height: 0.152 },
  },
];
