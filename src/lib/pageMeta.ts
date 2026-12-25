import type { Metadata } from "next";
import { CARD_SIZE } from "@/lib/essentialsFeatures";

type Page = { title: string; description: string; path: string; image?: string };

/** Title, description and link preview for one page. The image defaults to its generated card. */
export function pageMeta({ title, description, path, image = `/og${path}.jpg` }: Page): Metadata {
  const images = [image.startsWith("/og/") ? { url: image, ...CARD_SIZE, alt: title } : { url: image, alt: title }];
  return {
    title,
    description,
    alternates: { canonical: `https://sameerasw.com${path}` },
    openGraph: { title, description, url: `https://sameerasw.com${path}`, images, type: "website" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
