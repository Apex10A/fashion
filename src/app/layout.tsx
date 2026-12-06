import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { brand } from "@/brand";
import { fontVariables } from "@/fonts";
import { chooseViewScript } from "@/view";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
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
    // The script sets data-view on <html> before React loads.
    <html lang="en-NG" className={`${fontVariables} antialiased`} style={palette} suppressHydrationWarning>
      <body className="font-sans">
        <script dangerouslySetInnerHTML={{ __html: chooseViewScript }} />
        {children}
      </body>
    </html>
  );
}
