import type { Metadata } from "next";
import ConfigGallery from "@/components/essentials/configs/ConfigGallery";
import ConfigShell from "@/components/essentials/configs/ConfigShell";
import { getConfigs } from "@/lib/essentialsConfigs";
import { CARD_SIZE, SHARE_CONFIG_URL } from "@/lib/essentialsFeatures";

const title = "Essentials Configs";
const description = "Island, Duo and status bar configs shared by the Essentials community.";
const images = [{ url: "/essentials/configs/card.jpg", ...CARD_SIZE, alt: title }];

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/essentials/configs" },
  openGraph: { title, description, url: "/essentials/configs", images, type: "website" },
  twitter: { card: "summary_large_image", title, description, images },
};

export default function EssentialsConfigs() {
  return (
    <ConfigShell back={{ href: "/essentials", label: "Essentials" }}>
      <header className="ec-header">
        <div>
          <h1>Configs</h1>
          <p>{description}</p>
        </div>
        <a href={SHARE_CONFIG_URL} target="_blank" rel="noopener noreferrer" className="es-btn es-btn-primary">
          <span className="material-symbols-rounded" aria-hidden="true">add</span>
          Share yours
        </a>
      </header>
      <ConfigGallery configs={getConfigs()} />
    </ConfigShell>
  );
}
