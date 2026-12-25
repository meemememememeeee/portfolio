import type { NextConfig } from "next";

// Static export: `next build` writes plain files to out/. GitHub Pages serves the site under /<repo>/, so the
// deploy workflow passes that path in PAGES_BASE_PATH.
const nextConfig: NextConfig = {
  output: "export",
  devIndicators: false,
  basePath: process.env.PAGES_BASE_PATH ?? "",
  images: { unoptimized: true },
  turbopack: { root: __dirname },
};

export default nextConfig;
