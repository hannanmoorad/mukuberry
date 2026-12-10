import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Plain <img> tags are used (product/banner images are data URLs from
  // admin uploads), so no next/image remote-pattern config is needed.
  reactStrictMode: true,
};

export default nextConfig;
