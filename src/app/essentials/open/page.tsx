"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import EssentialsClient from "@/components/essentials/EssentialsClient";
import EssentialsSplash from "@/components/essentials/EssentialsSplash";
import { configIdFor, islandPathFor } from "@/lib/crossAppLink";
import { OPEN_PREFIX, RELEASES_URL, appLink } from "@/lib/essentialsLink";
import { ISLAND_FEATURES, islandConfigLink, islandLink } from "@/lib/islandLink";

function destination(pathname: string) {
  const rest = pathname.startsWith(OPEN_PREFIX) ? pathname.slice(OPEN_PREFIX.length) : "";
  const parts = rest.split("/").filter(Boolean).map((p) => {
    try {
      return decodeURIComponent(p);
    } catch {
      return p;
    }
  });
  return parts.length ? parts : ["Home"];
}

/** Island can only import the configs made for Island or Duo, so look the feature up. */
async function islandConfig(id: string) {
  const index = await fetch("/essentials/configs/data/index.json").then((r) => r.json());
  const config = index.configs.find((c: { id: string }) => c.id === id);
  return config && ISLAND_FEATURES.includes(config.feature) ? islandConfigLink(id) : null;
}

export default function EssentialsOpen() {
  const [href, setHref] = useState("essentials://open");
  const [parts, setParts] = useState<string[] | null>(null);
  const [islandHref, setIslandHref] = useState<string | null>(null);

  useEffect(() => {
    const { pathname } = window.location;
    const isAndroid = /android/i.test(navigator.userAgent);
    setHref(appLink(pathname, isAndroid));
    setParts(destination(pathname));

    const configId = configIdFor(pathname);
    const islandPath = islandPathFor(pathname);
    if (islandPath) setIslandHref(islandLink(islandPath, isAndroid));
    else if (configId && isAndroid) islandConfig(configId).then(setIslandHref, () => {});
  }, []);

  return (
    <EssentialsClient>
      <EssentialsSplash />
      <div className="essentials-page">
        <svg className="es-bg-flower" viewBox="-2 -2 204 204" fill="none" aria-hidden="true">
          <path stroke="currentColor" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        </svg>
        <svg className="es-bg-flower es-bg-cookie" viewBox="-2 -2 204 204" fill="none" aria-hidden="true">
          <path stroke="currentColor" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        </svg>
        <svg className="es-bg-flower es-bg-burst" viewBox="-2 -2 204 204" fill="none" aria-hidden="true">
          <path stroke="currentColor" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        </svg>

        <section className="es-hero" id="intro">
          <Link href="/essentials" className="es-hero-logo-wrap item" aria-label="Essentials page">
            <img src="/assets/img/project-logos/essentials-logo.svg" alt="Essentials Logo" className="es-hero-logo" />
          </Link>

          <h1 className="es-hero-title">Open in Essentials</h1>

          <p className="es-hero-tagline">
            This link opens a screen or setting inside the Essentials app on Android.
          </p>

          <code className="es-open-path" aria-label="Destination in the app">
            <span className="material-symbols-rounded">folder_open</span>
            <span>Essentials</span>
            {(parts ?? []).map((p, i) => (
              <span key={i}>
                <span className="es-open-path-sep">/</span>
                {p}
              </span>
            ))}
          </code>

          <div className="es-hero-actions">
            <a href={href} className="es-btn es-btn-primary">
              <span className="material-symbols-rounded">open_in_new</span>
              Open in Essentials
            </a>
            {islandHref && (
              <a href={islandHref} className="es-btn es-btn-ghost">
                <span className="material-symbols-rounded">open_in_new</span>
                Open in Island
              </a>
            )}
            <a href={RELEASES_URL} target="_blank" rel="noopener noreferrer" className="es-btn es-btn-ghost">
              <span className="material-symbols-rounded">download</span>
              Get Essentials
            </a>
          </div>

          <p className="es-open-hint">
            Nothing happened? Make sure Essentials is installed and up to date, then try again.
            {" "}<Link href="/essentials">About Essentials</Link>
          </p>
        </section>
      </div>
    </EssentialsClient>
  );
}
