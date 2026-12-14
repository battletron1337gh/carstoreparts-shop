import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // output: 'export' removed to enable API routes and server-side logic for the parts finder.
  // Static export can be re-enabled later for Hostinger if needed.
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

export default nextConfig;
