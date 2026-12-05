import { Newsreader, Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";

const display = Sofia_Sans_Extra_Condensed({
  variable: "--brand-display",
  weight: "800",
  subsets: ["latin"],
});

const serif = Newsreader({
  variable: "--brand-serif",
  style: "italic",
  subsets: ["latin"],
});

const ui = Sofia_Sans({
  variable: "--brand-ui",
  subsets: ["latin"],
});

export const fontVariables = [display, serif, ui].map((font) => font.variable).join(" ");
