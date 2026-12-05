import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Lets a production build/test run in a separate folder (NEXT_DIST_DIR=.next-verify)
  // without overwriting the .next folder used by a running `npm run dev`.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // No Next.js badge in the corner while developing (it covered the bottom of pinned screens on phones)
  devIndicators: false,
  // Experience and Education now live on the About page: old links land on that part of it
  async redirects() {
    return [{ source: "/experience", destination: "/about#experience", permanent: true }];
  },
  // Only bundle the Phosphor icons the site actually imports
  experimental: {
    optimizePackageImports: ["@phosphor-icons/react"],
  },
};

export default nextConfig;
