import type { Metadata } from "next";
import SceneGlobe from "@/components/overcast/SceneGlobe";
import "@/styles/overcast/globe.css";

const title = "Scene Globe - Overcast";
const description = "Explore the places with their own landscape in Overcast, the weather app for Android.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/overcast/globe" },
  openGraph: { title, description, url: "/overcast/globe", type: "website" },
  twitter: { card: "summary", title, description },
};

export default function OvercastGlobe() {
  return <SceneGlobe />;
}
