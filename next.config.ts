import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Plain <img> tags are used (product/banner images are data URLs from
  // admin uploads), so no next/image remote-pattern config is needed.
  reactStrictMode: true,
  // Clean URLs (no #): storefront routes render the same app shell and
  // the client router reads the pathname.
  async rewrites() {
    return ["shop", "cart", "fav", "designer", "track", "account", "help", "policies", "links", "events"].map(
      (p) => ({ source: `/${p}`, destination: "/" }),
    ).concat([{ source: "/product/:id", destination: "/" }]);
  },
};

export default nextConfig;
