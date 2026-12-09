import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  ...(isDev && {
    async rewrites() {
      return [{ source: "/essentials/open/:path+", destination: "/essentials/open" }];
    },
  }),
};

export default nextConfig;
