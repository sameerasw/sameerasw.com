import type { Metadata } from "next";
import "@/styles/essentials/essentials.css";
import { pageMeta } from "@/lib/pageMeta";

const title = "Open in Essentials";
const description = "This link opens a screen in the Essentials app for Android.";
export const metadata: Metadata = {
  ...pageMeta({ title, description, path: "/essentials/open", image: "/og/essentials.jpg" }),
  alternates: undefined,
  robots: { index: false, follow: false },
};

export default function EssentialsOpenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
