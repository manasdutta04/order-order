import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The whole app is static files, so any plain web host can serve it.
  output: "export",
  // GitHub Pages serves it from /order-order. Empty everywhere else.
  basePath: process.env.PAGES_BASE_PATH || undefined,
  reactCompiler: true,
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
