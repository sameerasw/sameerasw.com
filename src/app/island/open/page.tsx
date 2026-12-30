"use client";

import { useSyncExternalStore } from "react";
import BackgroundShapes from "@/components/essentials/BackgroundShapes";
import EssentialsClient from "@/components/essentials/EssentialsClient";
import { essentialsPathFor } from "@/lib/crossAppLink";
import { appLink } from "@/lib/essentialsLink";
import { OPEN_PREFIX, STORE_URL, islandLink } from "@/lib/islandLink";

const subscribe = () => () => {};

const label = (part: string) => {
  const words = part.replace(/[_-]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

function destination(pathname: string) {
  const rest = pathname.startsWith(OPEN_PREFIX) ? pathname.slice(OPEN_PREFIX.length) : "";
  const parts = rest.split("/").filter(Boolean).map(label);
  return parts.length ? parts : ["Home"];
}

export default function IslandOpen() {
  const pathname = useSyncExternalStore(subscribe, () => window.location.pathname, () => OPEN_PREFIX);
  const isAndroid = useSyncExternalStore(subscribe, () => /android/i.test(navigator.userAgent), () => false);
  const href = islandLink(pathname, isAndroid);
  const parts = destination(pathname);
  const essentialsPath = essentialsPathFor(pathname);

  return (
    <EssentialsClient>
      <div className="essentials-page ip-page">
        <BackgroundShapes />
        <section className="es-hero" id="intro">
          <span className="es-hero-logo-wrap">
            <img src="/assets/img/project-logos/island-logo.svg" alt="Island logo" className="es-hero-logo" />
          </span>

          <h1 className="es-hero-title">Open in Island</h1>

          <p className="es-hero-tagline">This link opens a screen or setting inside the Island app on Android.</p>

          <code className="es-open-path" aria-label="Destination in the app">
            <span className="material-symbols-rounded">folder_open</span>
            <span>Island</span>
            {parts.map((part, i) => (
              <span key={i}>
                <span className="es-open-path-sep">/</span>
                {part}
              </span>
            ))}
          </code>

          <div className="es-hero-actions">
            <a href={href} className="es-btn es-btn-primary">
              <span className="material-symbols-rounded">open_in_new</span>
              Open in Island
            </a>
            {essentialsPath && (
              <a href={appLink(essentialsPath, isAndroid)} className="es-btn es-btn-ghost">
                <span className="material-symbols-rounded">open_in_new</span>
                Open in Essentials
              </a>
            )}
            <a href={STORE_URL} target="_blank" rel="noopener noreferrer" className="es-btn es-btn-ghost">
              <span className="material-symbols-rounded">download</span>
              Get Island
            </a>
          </div>

          <p className="es-open-hint">
            Nothing happened? Make sure Island is installed and up to date, then try again.
          </p>
        </section>
      </div>
    </EssentialsClient>
  );
}
