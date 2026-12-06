import type { NextConfig } from "next";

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
