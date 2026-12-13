"use client";

import { useState } from "react";
import FeaturedBadge from "@/components/essentials/configs/FeaturedBadge";
import { FEATURES } from "@/lib/essentialsFeatures";
import type { EssentialsConfig } from "@/lib/essentialsConfigs";

type Props = { config: EssentialsConfig; large?: boolean };

export default function ConfigPreview({ config, large = false }: Props) {
  const src = `/essentials/configs/data/${config.id}.webp`;
  const wide = !large && config.preview && config.preview.width / config.preview.height > 1.6;
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`ec-preview${large ? " ec-preview-large" : ""}${wide ? " ec-preview-wide" : ""}${loaded ? " is-loaded" : ""}`}>
      {wide && <img src={src} alt="" aria-hidden="true" className="ec-preview-fill" loading="lazy" decoding="async" />}
      {config.preview ? (
        <img
          ref={(img) => {
            if (img?.complete) setLoaded(true);
          }}
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
          src={src}
          width={config.preview.width}
          height={config.preview.height}
          alt={large ? `Preview of ${config.title}` : ""}
          loading={large ? "eager" : "lazy"}
          decoding="async"
        />
      ) : (
        <span className="material-symbols-rounded" aria-hidden="true">
          {FEATURES[config.feature].icon}
        </span>
      )}
      {config.featured && !large && <FeaturedBadge />}
    </div>
  );
}
