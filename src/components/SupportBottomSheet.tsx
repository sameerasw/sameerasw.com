"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface SupportBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

const SUPPORT_OPTIONS = [
  {
    id: "airsync-plus",
    title: "Upgrade to AirSync+",
    href: "/airsync#airsync-plus",
    external: false,
    logoSrc: "/assets/img/project-logos/airsync-logo.svg",
  },
  {
    id: "overcast-play",
    title: "Install Overcast",
    href: "https://play.google.com/store/apps/details?id=com.sameerasw.overcast&pcampaignid=web_share",
    external: true,
    logoSrc: "/assets/img/project-logos/overcast-logo.svg",
  },
  {
    id: "github-sponsor",
    title: "Sponsor on GitHub",
    href: "https://github.com/sponsors/sameerasw",
    external: true,
    faIcon: "fa-brands fa-github",
  },
  {
    id: "buymeacoffee",
    title: "Buy Me a Coffee",
    href: "https://www.buymeacoffee.com/sameerasw",
    external: true,
    logoSrc: "/assets/img/project-logos/buy-me-coffee-icon.svg",
  },
];

export default function SupportBottomSheet({
  isOpen,
  onClose,
}: SupportBottomSheetProps) {
  const [rendered, setRendered] = useState(false);
  const [visible, setVisible] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const startYRef = useRef(0);
  const startTimeRef = useRef(0);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      setDragY(0);
      const id = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      return () => cancelAnimationFrame(id);
    } else {
      setVisible(false);
      const timer = setTimeout(() => {
        setRendered(false);
        setDragY(0);
      }, 320);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!rendered) return;
    const html = document.documentElement;
    const body = document.body;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      html.style.overflow = "";
      body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [rendered, onClose]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    startYRef.current = e.clientY;
    startTimeRef.current = Date.now();
    setIsDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const delta = e.clientY - startYRef.current;
    if (delta > 0) {
      setDragY(delta);
    } else {
      // Subtle resistance when pulling upward
      setDragY(delta * 0.15);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}

    const delta = e.clientY - startYRef.current;
    const elapsed = Math.max(1, Date.now() - startTimeRef.current);
    const velocity = delta / elapsed; // px/ms

    if (delta > 90 || (delta > 30 && velocity > 0.45)) {
      onClose();
    } else {
      setDragY(0);
    }
  };

  if (!rendered) return null;

  return createPortal(
    <div
      className={`support-sheet-backdrop ${visible ? "visible" : ""}`}
      style={{
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-sheet-title"
    >
      <div
        ref={sheetRef}
        className={`support-sheet ${visible ? "visible" : ""} ${isDragging ? "dragging" : ""}`}
        style={
          visible && dragY !== 0
            ? { transform: `translateY(${dragY}px)` }
            : undefined
        }
      >
        <div
          className="support-sheet-drag-zone"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div className="support-sheet-handle" aria-hidden="true" />
          <div className="support-sheet-header">
            <span className="support-sheet-kaomoji" aria-hidden="true">
              (‘∀’●)♡
            </span>
            <h2 id="support-sheet-title">Show some love</h2>
            <p>Choose a way to support my work and projects</p>
          </div>
        </div>

        <div className="support-sheet-list">
          {SUPPORT_OPTIONS.map((option) => (
            <a
              key={option.id}
              href={option.href}
              target={option.external ? "_blank" : undefined}
              rel={option.external ? "noopener noreferrer" : undefined}
              className="support-sheet-item"
              onClick={() => {
                if (!option.external) onClose();
              }}
            >
              <div className="support-sheet-item-icon">
                {option.logoSrc ? (
                  <img
                    src={option.logoSrc}
                    alt=""
                    className="support-sheet-logo-img"
                    aria-hidden="true"
                  />
                ) : (
                  <i className={option.faIcon} aria-hidden="true" />
                )}
              </div>
              <div className="support-sheet-item-text">
                <span className="support-sheet-item-title">{option.title}</span>
              </div>
              <span className="material-symbols-rounded support-sheet-item-arrow">
                {option.external ? "open_in_new" : "arrow_forward"}
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
