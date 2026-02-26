import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  /* eslint-disable @typescript-eslint/no-explicit-any */
  devIndicators: false as any,
};

export default nextConfig;
