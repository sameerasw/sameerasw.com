"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const REPO = "sameerasw/essentials";

type Props = {
  version: string;
  noteSlug: string;
  releaseUrl: string;
};

export default function InstallSplitButton({ version, noteSlug, releaseUrl }: Props) {
  const [open, setOpen] = useState(false);
  const [betaUrl, setBetaUrl] = useState(`https://github.com/${REPO}/releases`);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [host, setHost] = useState<Element | null>(null);

  // Rendered at page level so no parent can clip the menu
  useEffect(() => {
    setHost(rootRef.current?.closest(".essentials-page") ?? document.body);
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const menu = menuRef.current;
    if (!open || !root || !menu) return;

    const place = () => {
      const gap = 8;
      const edge = 12;
      const anchor = root.getBoundingClientRect();
      const { clientWidth, clientHeight } = document.documentElement;
      menu.style.maxHeight = `${clientHeight - edge * 2}px`;
      const width = menu.offsetWidth;
      const height = menu.offsetHeight;

      const below = anchor.bottom + gap;
      const above = anchor.top - gap - height;
      const fitsBelow = below + height <= clientHeight - edge;
      const top = fitsBelow ? below : above >= edge ? above : clientHeight - edge - height;
      const left = Math.min(anchor.right - width, clientWidth - edge - width);

      menu.style.top = `${Math.max(edge, Math.min(top, clientHeight - edge - height))}px`;
      menu.style.left = `${Math.max(edge, left)}px`;
      menu.style.transformOrigin = fitsBelow ? "top right" : "bottom right";
    };

    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  useEffect(() => {
    fetch(`https://api.github.com/repos/${REPO}/releases?per_page=1`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.[0]?.html_url && setBetaUrl(d[0].html_url))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!rootRef.current?.contains(target) && !menuRef.current?.contains(target)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const openNote = () => {
    setOpen(false);
    window.dispatchEvent(new CustomEvent("open-release-note", { detail: noteSlug }));
  };

  return (
    <div className="es-split" ref={rootRef}>
      <a
        href={`https://github.com/${REPO}/releases/latest/download/app-release.apk`}
        target="_blank"
        rel="noopener noreferrer"
        className="es-split-main"
      >
        <span className="material-symbols-rounded">download</span>
        Install
        <span className="es-split-version">{version}</span>
      </a>
      <button
        type="button"
        className={`es-split-toggle${open ? " is-open" : ""}`}
        aria-label="More install options"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="material-symbols-rounded">keyboard_arrow_down</span>
      </button>

      {host && createPortal(
        <div ref={menuRef} className={`es-menu${open ? " is-open" : ""}`} role="menu">
          <button type="button" role="menuitem" className="es-menu-item" onClick={openNote}>
            <span className="material-symbols-rounded">description</span>
            View release note
          </button>
          <a role="menuitem" className="es-menu-item" href={releaseUrl} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
            <span className="material-symbols-rounded">code</span>
            View on GitHub
          </a>
          <a role="menuitem" className="es-menu-item" href={betaUrl} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
            <span className="material-symbols-rounded">science</span>
            Help testing Beta
          </a>
        </div>,
        host
      )}
    </div>
  );
}
