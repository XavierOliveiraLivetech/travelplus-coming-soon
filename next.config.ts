import type { NextConfig } from "next";

const rawBasePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").trim();
const basePath = rawBasePath.replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  // Let a phone on the LAN (or Tailscale) load dev assets; without this the
  // page arrives without JS, so animations and client components never run.
  allowedDevOrigins: ["192.168.*.*", "100.*.*.*"],
  experimental: {
    inlineCss: true,
  },
  ...(basePath
    ? {
        basePath,
        assetPrefix: basePath,
      }
    : {}),
};

export default nextConfig;
