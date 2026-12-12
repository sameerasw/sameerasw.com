import type { Metadata } from "next";
import EssentialsConfigNotFound from "../not-found";

const title = "Config not found - Essentials Configs";
const description = "This config may have been removed, or the link has a typo.";
const images = ["/essentials/configs/card.jpg"];

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false },
  openGraph: { title, description, images, type: "website" },
  twitter: { card: "summary_large_image", title, description, images },
};

// Cloudflare serves the exported 404.html for every missing address under /essentials/configs
export default EssentialsConfigNotFound;
