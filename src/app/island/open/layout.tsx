import type { Metadata } from "next";
import "@/styles/essentials/essentials.css";
import "@/styles/island/plugins.css";

const title = "Open in Island";
const description = "This link opens a screen in the Island app for Android.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
  twitter: { card: "summary", title, description },
  robots: { index: false, follow: false },
};

export default function IslandOpenLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
