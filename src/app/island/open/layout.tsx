import type { Metadata } from "next";
import "@/styles/essentials/essentials.css";
import "@/styles/island/plugins.css";
import { pageMeta } from "@/lib/pageMeta";

const title = "Open in Island";
const description = "This link opens a screen in the Island app for Android.";

export const metadata: Metadata = {
  ...pageMeta({ title, description, path: "/island/open", image: "/og/island.jpg" }),
  alternates: undefined,
  robots: { index: false, follow: false },
};

export default function IslandOpenLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
