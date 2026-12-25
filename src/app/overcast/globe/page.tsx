import type { Metadata } from "next";
import SceneGlobe from "@/components/overcast/SceneGlobe";
import "@/styles/overcast/globe.css";
import { pageMeta } from "@/lib/pageMeta";

const title = "Scene Globe - Overcast";
const description = "Explore the places with their own landscape in Overcast, the weather app for Android.";

export const metadata: Metadata = pageMeta({
  title: title,
  description: description,
  path: "/overcast/globe",
});

export default function OvercastGlobe() {
  return <SceneGlobe />;
}
