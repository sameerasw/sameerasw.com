import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getAllReleaseNotes } from "@/lib/releaseNotes";
import ReleaseFeed from "@/components/ReleaseFeed";
import Navbar from "@/components/Navbar";
import EssentialsClient from "@/components/essentials/EssentialsClient";
import EssentialsSplash from "@/components/essentials/EssentialsSplash";
import InstallSplitButton from "@/components/essentials/InstallSplitButton";
import ScreenshotsCarousel from "@/components/essentials/ScreenshotsCarousel";
import FeatureChips from "@/components/essentials/FeatureChips";
import MadeByChip from "@/components/MadeByChip";
import "@/styles/essentials/essentials.css";

export const metadata: Metadata = {
  title: "Essentials - Tools for Android Nerds",
  description: "Customize your Android experience with visual, functional, and utility tools. Built for power users and Android enthusiasts.",
  openGraph: {
    title: "Essentials - Tools for Android Nerds",
    description: "The ultimate Android utility suite for power users.",
    url: "https://sameerasw.com/essentials",
    images: [
      {
        url: "/assets/img/articles/essentials/essentials-web-preview.jpeg",
        width: 1200,
        height: 630,
        alt: "Essentials Web Preview",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Essentials - Tools for Android Nerds",
    description: "The ultimate Android utility suite for power users.",
    images: ["/assets/img/articles/essentials/essentials-web-preview.jpeg"],
  },
  icons: {
    icon: [
      {
        url: "/assets/img/articles/essentials/essentials-fav.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/assets/img/articles/essentials/essentials-fav-light.png",
        media: "(prefers-color-scheme: light)",
      },
    ],
  },
};

export default async function Essentials() {
  const allNotes = await getAllReleaseNotes();
  const notes = allNotes.filter(n => n.app === "essentials");
  const latestStable = notes.find(n => !/beta|alpha|rc/i.test(n.version));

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
        {/* ── HERO ── */}
        <section className="es-hero" id="intro">
          <div className="es-hero-logo-wrap item">
            <img
              src="/assets/img/project-logos/essentials-logo.svg"
              alt="Essentials Logo"
              className="es-hero-logo"
            />
          </div>

          <h1 className="es-hero-title">Essentials</h1>
          <MadeByChip />

          <p className="es-hero-tagline">
            Tools for Android nerds. Customize your Android experience with
            visual, functional and utility tools, all in one place.
          </p>

          <div className="es-hero-actions">
            {latestStable && (
              <InstallSplitButton
                version={latestStable.version}
                noteSlug={latestStable.slug}
                releaseUrl={latestStable.link}
              />
            )}
            <div className="es-btn-group">
              <a
                href="https://reddit.com/r/MadebySameerasw"
                target="_blank"
                rel="noopener noreferrer"
                className="es-btn-group-item"
              >
                <span className="material-symbols-rounded">group</span>
                Join Community
              </a>
              <a
                href="https://t.me/tidwib"
                target="_blank"
                rel="noopener noreferrer"
                className="es-btn-group-item"
              >
                <span className="material-symbols-rounded">chat</span>
                Join Chat
              </a>
            </div>
          </div>
        </section>

        {/* ── FEATURES ── */}
        <section className="es-features-section item" id="features">
          <div className="es-wrap" style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <span className="es-section-label">
              <span className="material-symbols-rounded">auto_awesome</span>
              Features
            </span>
          </div>
          <FeatureChips 
            features={[
              "Google Maps power saving mode",
              "Button remap",
              "Your Android",
              "App freezing",
              "App updater",
              "Statusbar icon customization",
              "Animation and scale customization",
              "Notifcation & Edge lighting",
              "Custom quick settings tiles",
              "Material 3 Expressive UI",
              "Are we there yet?",
              "Camera watermark",
              "Battery widget",
              "Sound mode tile",
              "Music glance",
              "Call accept, decline vibrations",
              "App lock",
              "Flashlight pulse",
              "Link Actions",
              "Keyboard",
              "Empty screen off widget",
              "Caffeinate",
              "Dynamic night light",
              "WearOS calendar sync",
              "Private DNS QS tile",
              "DIY - Automations"
            ]} 
          />
        </section>
        {/* ── UPDATES ── */}
        {notes.length > 0 && (
          <section className="es-section es-observe" id="updates">
            <div className="es-wrap">
              <span className="es-section-label">
                <span className="material-symbols-rounded">history</span>
                Updates
              </span>
              <p className="es-section-desc">
                Latest improvements and features added to Essentials.
              </p>
            </div>
            <div style={{ marginTop: "2rem" }}>
              <Suspense fallback={null}>
                <ReleaseFeed
                  notes={notes}
                  filter="essentials"
                  hideGradient={true}
                />
              </Suspense>
            </div>
          </section>
        )}

        {/* ── SCREENSHOTS ── */}
        <section id="showcase">
          <ScreenshotsCarousel />
        </section>

        {/* ── CONFIGS AND RETURN HOME ── */}
        <section
          className="es-wrap es-observe"
          style={{ paddingBottom: "2rem" }}
        >
          <Link href="/essentials/configs" className="es-back-card">
            <span className="material-symbols-rounded es-back-arrow">palette</span>
            <div className="es-back-content">
              <span className="es-back-title">Community configs</span>
              <span className="es-back-subtitle">
                Island, Duo and status bar setups you can import
              </span>
            </div>
            <span className="material-symbols-rounded es-back-arrow">
              arrow_forward
            </span>
          </Link>
          <a href="/" className="es-back-card">
            <img
              src="/assets/img/logo-mini.png"
              alt="sameerasw.com"
              className="es-back-avatar"
            />
            <div className="es-back-content">
              <span className="es-back-title">More Made by sameerasw.com</span>
              <span className="es-back-subtitle">
                Explore other apps and projects
              </span>
            </div>
            <span className="material-symbols-rounded es-back-arrow">
              arrow_forward
            </span>
          </a>
        </section>

        {/* ── FOOTER ── */}
        <footer className="es-footer es-observe">
          <div className="es-wrap">
            <div className="es-footer-inner">
              <a href="/" className="es-footer-brand">
                <img
                  src="/assets/img/project-logos/essentials-logo.svg"
                  alt="Essentials"
                />
                <span className="es-footer-brand-name">Essentials</span>
              </a>

              <div className="es-footer-links" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                <Link href="/essentials-privacy" className="es-footer-link" style={{ fontSize: '0.85rem', color: 'var(--es-text-soft)', textDecoration: 'none' }}>
                  Privacy Policy
                </Link>
                <span className="es-footer-copy">
                  &copy; {new Date().getFullYear()} sameerasw.com
                </span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </EssentialsClient>
  );
}
