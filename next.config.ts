import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Plain <img> tags are used (product/banner images are data URLs from
  // admin uploads), so no next/image remote-pattern config is needed.
  reactStrictMode: true,
  // Clean URLs (no #): storefront routes render the same app shell and
  // the client router reads the pathname.
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ] }];
  },
  async rewrites() {
    return ["home", "shop", "cart", "fav", "designer", "track", "account", "help", "policies", "links", "events"].map(
      (p) => ({ source: `/${p}`, destination: "/" }),
    ).concat([{ source: "/product/:id", destination: "/" }]);
  },
};

export default nextConfig;
