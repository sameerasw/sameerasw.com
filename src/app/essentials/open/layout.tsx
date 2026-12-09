import type { Metadata } from "next";
import "@/styles/essentials/essentials.css";
import "@/styles/essentials/privacy.css";

export const metadata: Metadata = {
  title: "Open in Essentials",
  description: "This link opens a screen in the Essentials app for Android.",
  robots: { index: false, follow: false },
};

export default function EssentialsOpenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
