import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "img.vietqr.io" },
      { protocol: "https", hostname: "**" },
    ],
  },
  serverExternalPackages: ["sharp", "bcryptjs"],
};

export default nextConfig;
