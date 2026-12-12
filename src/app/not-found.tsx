import type { Metadata } from "next";
import PageNotFound from "@/components/not-found/PageNotFound";

export const metadata: Metadata = {
  title: "404 - This page wandered off",
  description: "There's nothing at this address.",
};

export default function NotFound() {
  return <PageNotFound />;
}
