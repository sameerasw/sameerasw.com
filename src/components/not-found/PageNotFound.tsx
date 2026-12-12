"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import "@/styles/common/not-found.css";

const FLOWER = `M${Array.from({ length: 240 }, (_, i) => {
  const angle = (i / 240) * Math.PI * 2;
  const radius = 93 + 7 * Math.cos(12 * angle);
  return `${(100 + radius * Math.cos(angle)).toFixed(1)} ${(100 + radius * Math.sin(angle)).toFixed(1)}`;
}).join("L")}Z`;

export default function PageNotFound() {
  const [path, setPath] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPath(window.location.pathname);
  }, []);

  return (
    <main className="nf-page">
      <div className="nf-code">
        <span aria-hidden="true">4</span>
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <clipPath id="nf-flower">
            <path d={FLOWER} />
          </clipPath>
          <g clipPath="url(#nf-flower)">
            <rect width="200" height="200" />
            <image href="/assets/img/notion.png" x="-4" y="0" width="208" height="208" />
            <path d={FLOWER} className="nf-rim" />
          </g>
        </svg>
        <span aria-hidden="true">4</span>
      </div>

      <h1>This page wandered off</h1>
      <p className="nf-path">
        There&apos;s nothing at <code>{path || "this address"}</code>
      </p>
      <div className="nf-actions">
        <Link href="/" className="nf-btn nf-btn-primary">
          <span className="material-symbols-rounded" aria-hidden="true">home</span>
          Take me home
        </Link>
      </div>
      <p className="nf-links">
        These pages still exist: <Link href="/essentials">Essentials</Link>, <Link href="/airsync">AirSync</Link>
      </p>
    </main>
  );
}
