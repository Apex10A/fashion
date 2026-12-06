import type { NextConfig } from "next";

// Photos uploaded from /admin live in the "products" Storage bucket.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  // Link previews read these JPEGs from disk (src/lib/og.tsx).
  outputFileTracingIncludes: {
    "/opengraph-image": ["./public/og/**"],
    "/outfits/*/opengraph-image": ["./public/og/**"],
  },
  images: {
    remotePatterns: supabaseUrl ? [new URL(`${supabaseUrl}/storage/v1/object/public/products/**`)] : [],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
