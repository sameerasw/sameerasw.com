import type { Metadata } from "next";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = { ...pageMeta({
  title: "WiFi password",
  description: "Join the WiFi network.",
  path: "/wifi",
}), robots: { index: false, follow: false } };

export { default } from "./page";
