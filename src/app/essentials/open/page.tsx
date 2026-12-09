"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const PACKAGE = "com.sameerasw.essentials";
const RELEASES_URL = "https://github.com/sameerasw/essentials/releases/latest";
const PREFIX = "/essentials/open";

function appLink(pathname: string, isAndroid: boolean) {
  const rest = pathname.startsWith(PREFIX) ? pathname.slice(PREFIX.length) : "";
  const path = `open${rest.replace(/\/+$/, "")}`;
  if (!isAndroid) return `essentials://${path}`;
  const fallback = encodeURIComponent(RELEASES_URL);
  return `intent://${path}#Intent;scheme=essentials;package=${PACKAGE};S.browser_fallback_url=${fallback};end`;
}

export default function EssentialsOpen() {
  const [href, setHref] = useState("essentials://open");

  useEffect(() => {
    setHref(appLink(window.location.pathname, /android/i.test(navigator.userAgent)));
  }, []);

  return (
    <>
      <nav id="nav">
        <ul>
          <li>
            <Link href="/essentials" id="home-nav" aria-label="Essentials page">
              <span className="material-symbols-rounded">arrow_back</span>
            </Link>
          </li>
        </ul>
      </nav>

      <div className="container essentials-privacy">
        <section id="intro" className="hero-section">
          <div style={{ marginBottom: "2rem" }}>
            <img src="/assets/img/project-logos/essentials-logo.svg" alt="Essentials" width="80" height="80" />
          </div>
          <h1>Open in <strong>Essentials</strong></h1>
          <p className="subtitle">This link opens a screen or setting inside the Essentials app on Android.</p>

          <div className="es-hero-actions" style={{ marginTop: "2rem" }}>
            <a href={href} className="es-btn es-btn-primary">
              <span className="material-symbols-rounded">open_in_new</span>
              Open in Essentials
            </a>
            <a href={RELEASES_URL} target="_blank" rel="noopener noreferrer" className="es-btn es-btn-ghost">
              <span className="material-symbols-rounded">download</span>
              Get Essentials
            </a>
          </div>

          <p style={{ marginTop: "2rem" }}>
            Nothing happened? Make sure Essentials is installed and up to date, then try again.
          </p>
        </section>
      </div>
    </>
  );
}
