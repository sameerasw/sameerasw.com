import type { Metadata } from "next";
import { pageMeta } from "@/lib/pageMeta";

export const metadata: Metadata = { ...pageMeta({
  title: "MeDrop Contact",
  description: "Save a contact shared via MeDrop.",
  path: "/medrop-card",
}), robots: { index: false, follow: false } };

export { default } from "./page";
