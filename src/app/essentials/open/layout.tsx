import type { Metadata } from "next";
import "@/styles/essentials/essentials.css";

const title = "Open in Essentials";
const description = "This link opens a screen in the Essentials app for Android.";
const images = ["/assets/img/articles/essentials/essentials-web-preview.jpeg"];

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, images, type: "website" },
  twitter: { card: "summary_large_image", title, description, images },
  robots: { index: false, follow: false },
};

export default function EssentialsOpenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
