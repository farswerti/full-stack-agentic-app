import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  ...(process.env.NODE_ENV === "production" ? { output: "export" as const } : {}),
};

export default nextConfig;
