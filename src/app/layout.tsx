import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { brand } from "@/brand";
import { fontVariables } from "@/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: `${brand.name} · ${brand.tagline}`,
  description: brand.description,
};

export const viewport: Viewport = { themeColor: brand.palette.wall };

const palette = {
  "--wall": brand.palette.wall,
  "--wall-light": brand.palette.wallLight,
  "--lettering": brand.palette.lettering,
  "--floor": brand.palette.floor,
  "--rod": brand.palette.rod,
  "--ink": brand.palette.ink,
  "--ink-soft": brand.palette.inkSoft,
} as CSSProperties;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-NG" className={`${fontVariables} antialiased`} style={palette}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
