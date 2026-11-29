import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: process.env.NODE_ENV === "production" ? "/treat" : "",
  typescript: { ignoreBuildErrors: true },
  allowedDevOrigins: ["*.trycloudflare.com"],
  turbopack: {
    rules: {
      "**/app/globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
