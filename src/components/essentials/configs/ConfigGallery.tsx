"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import ConfigPreview from "@/components/essentials/configs/ConfigPreview";
import { FEATURES, deviceName, formatDate } from "@/lib/essentialsFeatures";
import type { EssentialsConfig } from "@/lib/essentialsConfigs";

export default function ConfigGallery({ configs }: { configs: EssentialsConfig[] }) {
  const [feature, setFeature] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const available = Object.keys(FEATURES).filter((f) => f === feature || configs.some((c) => c.feature === f));
  const shown = feature ? configs.filter((c) => c.feature === feature) : configs;

  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("feature");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (wanted && Object.hasOwn(FEATURES, wanted)) setFeature(wanted);
    setReady(true);
  }, []);

  const select = (next: string | null) => {
    setFeature(next);
    const query = next ? `?${new URLSearchParams({ feature: next })}` : "";
    window.history.replaceState(null, "", window.location.pathname + query);
  };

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
            onClick={() => select(f)}
          >
            {f ? FEATURES[f].label : "All"}
          </button>
        ))}
      </div>
      {!shown.length && feature && (
        <p className="ec-empty">No {FEATURES[feature].label} configs yet. Share yours to be the first.</p>
      )}
      <ul key={feature ?? "all"} className={`ec-grid${ready ? " is-ready" : ""}`}>
        {shown.map((config, index) => (
          <li key={config.id} style={{ "--i": Math.min(index, 11) } as CSSProperties}>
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
