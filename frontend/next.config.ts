import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "moitier-darren-nonpromiscuously.ngrok-free.dev",
    "*.ngrok-free.dev",
  ],
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/api/:path*",
          destination: "http://127.0.0.1:3000/api/:path*",
        },
      ],
    };
  },
};

export default nextConfig;
