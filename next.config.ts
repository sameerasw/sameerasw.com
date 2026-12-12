import fs from "node:fs";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants";
import fetchConfigs from "./src/lib/fetchConfigs";

export default function nextConfig(phase: string): NextConfig {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;
  // Build workers load this file too, so only the first process fetches
  if (phase === PHASE_PRODUCTION_BUILD && !process.env.CONFIGS_FETCHED) {
    fetchConfigs();
    process.env.CONFIGS_FETCHED = "1";
  } else if (isDev && !fs.existsSync("public/essentials/configs/data/index.json")) {
    fetchConfigs();
  }

  return {
    output: "export",
    images: { unoptimized: true },
    ...(isDev && {
      async rewrites() {
        return [{ source: "/essentials/open/:path+", destination: "/essentials/open" }];
      },
    }),
  };
}
