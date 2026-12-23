import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Lets a phone on the local network load the dev server (hot reload, scripts) from this PC's address.
  allowedDevOrigins: ["192.168.1.2"],
  // Film frames are requested with a ?v=<content hash> query, so a cached copy is never stale.
  async headers() {
    return [
      {
        source: "/media/film/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ik.imagekit.io",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
