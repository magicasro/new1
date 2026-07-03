import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["tesseract.js"],
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_VERCEL: process.env.VERCEL ?? "0",
  },
};

export default nextConfig;
