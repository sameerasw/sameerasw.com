"use client";

import Link from "next/link";
import { useState } from "react";
import ConfigPreview from "@/components/essentials/configs/ConfigPreview";
import { FEATURES, deviceName, formatDate } from "@/lib/essentialsFeatures";
import type { EssentialsConfig } from "@/lib/essentialsConfigs";

export default function ConfigGallery({ configs }: { configs: EssentialsConfig[] }) {
  const [feature, setFeature] = useState<string | null>(null);
  const available = Object.keys(FEATURES).filter((f) => configs.some((c) => c.feature === f));
  const shown = feature ? configs.filter((c) => c.feature === feature) : configs;

  if (!configs.length) return <p className="ec-empty">No configs yet. Share yours to be the first.</p>;

  return (
    <>
      <div className="ec-filters" role="group" aria-label="Filter by feature">
        {[null, ...available].map((f) => (
          <button
            key={f ?? "all"}
            type="button"
            className={`es-feature-chip ec-filter${feature === f ? " is-selected" : ""}`}
            aria-pressed={feature === f}
            onClick={() => setFeature(f)}
          >
            {f ? FEATURES[f].label : "All"}
          </button>
        ))}
      </div>
      <ul className="ec-grid">
        {shown.map((config) => (
          <li key={config.id}>
            <Link href={`/essentials/configs/${config.id}`} className="ec-card">
              <ConfigPreview config={config} />
              <div className="ec-card-body">
                <h2>{config.title}</h2>
                <p>{config.description}</p>
                <span className="ec-card-meta">
                  {[FEATURES[config.feature].label, deviceName(config.device), config.author.login].filter(Boolean).join(" · ")}
                  <span>
                    {formatDate(config.addedAt)} · {config.settings} settings
                  </span>
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
