"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface NavLink {
  href: string;
  id: string;
  icon: string;
  caption: string;
  ariaLabel: string;
}

interface NavbarProps {
  isArticle?: boolean;
  extraLinks?: NavLink[];
  backHref?: string;
  onSupportClick?: () => void;
}

export default function Navbar({
  isArticle = false,
  extraLinks = [],
  backHref = "/",
  onSupportClick,
}: NavbarProps) {
  const [isMini, setIsMini] = useState(false);
  const [activeSegment, setActiveSegment] = useState("home");
  const linkKey = extraLinks.map((l) => l.href).join("|");

  useEffect(() => {
    let lastScrollTop = Math.max(window.scrollY, 0);
    let anchor = lastScrollTop;
    let direction = 0;
    const THRESHOLD = 48;

    const handleScroll = () => {
      const current = Math.max(window.scrollY || document.documentElement.scrollTop, 0);
      if (current <= 50) {
        setIsMini(false);
        anchor = current;
        direction = 0;
        lastScrollTop = current;
        return;
      }
      const dir = Math.sign(current - lastScrollTop);
      if (dir !== 0 && dir !== direction) {
        direction = dir;
        anchor = lastScrollTop;
      }
      lastScrollTop = current;
      if (direction > 0 && current - anchor > THRESHOLD) setIsMini(true);
      else if (direction < 0 && anchor - current > THRESHOLD) setIsMini(false);
    };

    const idsToObserve = isArticle
      ? extraLinks.map((l) => l.href.replace("#", ""))
      : ["intro", "updates", "projects", "about-me", "contact", "photography"];

    const updateActive = () => {
      const line = window.innerHeight * 0.35;
      let current = idsToObserve[0];
      idsToObserve.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      });
      if (!isArticle && current === "updates") {
        current = "projects";
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) current = idsToObserve[idsToObserve.length - 1];
      setActiveSegment(current);
    };

    let raf = 0;
    const onScroll = () => {
      handleScroll();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(updateActive);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateActive();

    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [isArticle, linkKey]);

  const renderLink = (link: NavLink | any, isNextLink = false) => {
    const Component = isNextLink ? Link : "a";
    const segmentId = link.href.replace("#", "");
    
    return (
      <li key={link.id}>
        <Component
          href={link.href}
          id={link.id}
          className={activeSegment === segmentId ? "active" : ""}
          aria-label={link.ariaLabel}
        >
          <span className="material-symbols-rounded">{link.icon}</span>
          <span className="caption">{link.caption}</span>
        </Component>
      </li>
    );
  };

  const sectionIds = isArticle
    ? extraLinks.map((l) => l.href.replace("#", ""))
    : ["intro", "projects", "about-me", "contact"];
  const sectionIndex = sectionIds.indexOf(activeSegment);
  const activeIndex = sectionIndex < 0 ? -1 : sectionIndex + (isArticle ? 1 : 0);

  const navElement = (
    <nav
      id="nav"
      className={isMini ? "mini" : ""}
      style={
        {
          "--i": activeIndex < 0 ? (activeSegment === "photography" ? sectionIds.length - 1 : 0) : activeIndex,
          "--blur": "2em",
          backdropFilter: "blur(2em)",
          WebkitBackdropFilter: "blur(2em)",
        } as React.CSSProperties
      }
    >
      <span className={`nav-indicator${activeIndex < 0 ? " hidden" : ""}`} aria-hidden="true" />
      <ul>
        {isArticle ? (
          <>
            <li>
              <Link href={backHref} id="home-nav" aria-label="Back">
                <span className="material-symbols-rounded">arrow_back</span>
                <span className="caption">Back</span>
              </Link>
            </li>
            {extraLinks.map((link) => renderLink(link))}
          </>
        ) : (
          <>
            <li>
              <a href="#" id="home-nav" className={activeSegment === "intro" ? "active" : ""} aria-label="Home">
                <span className="material-symbols-rounded">home</span>
                <span className="caption">Home</span>
              </a>
            </li>
            <li key="projects-nav">
              <a href="#projects" id="projects-nav" className={activeSegment === "projects" ? "active" : ""} aria-label="Projects">
                <span className="material-symbols-rounded">data_object</span>
                <span className="caption">Projects</span>
              </a>
            </li>
            <li key="about-nav">
              <a href="#about-me" id="about-nav" className={activeSegment === "about-me" ? "active" : ""} aria-label="About">
                <span className="material-symbols-rounded">face</span>
                <span className="caption">About</span>
              </a>
            </li>
            <li key="contact-nav">
              <a href="#contact" id="contact-nav" className={activeSegment === "contact" ? "active" : ""} aria-label="Contact">
                <span className="material-symbols-rounded">chat_bubble</span>
                <span className="caption">Contact</span>
              </a>
            </li>
          </>
        )}
      </ul>
    </nav>
  );

  if (!onSupportClick) {
    return navElement;
  }

  return (
    <div className={`nav-dock${isMini ? " mini" : ""}`}>
      {navElement}
      <button
        type="button"
        className="nav-fab"
        onClick={onSupportClick}
        aria-label="Show some love and support the projects"
        title="Show some love"
      >
        <svg
          className="nav-fab-heart"
          viewBox="0 0 24 24"
          width="26"
          height="26"
          aria-hidden="true"
        >
          <path
            className="nav-fab-heart-fill"
            d="M12 20.3c-.3 0-.6-.1-.8-.3C7.1 16.3 3.5 13.1 3.5 8.9 3.5 6.1 5.7 4 8.4 4c1.5 0 2.9.7 3.6 1.8C12.7 4.7 14.1 4 15.6 4c2.7 0 4.9 2.1 4.9 4.9 0 4.2-3.6 7.4-7.7 11.1-.2.2-.5.3-.8.3z"
          />
          <g className="nav-fab-sparkles">
            <line x1="12" y1="1.2" x2="12" y2="-0.6" />
            <line x1="19.6" y1="4.4" x2="20.9" y2="3.1" />
            <line x1="22.8" y1="12" x2="24.6" y2="12" />
            <line x1="19.6" y1="19.6" x2="20.9" y2="20.9" />
            <line x1="12" y1="22.8" x2="12" y2="24.6" />
            <line x1="4.4" y1="19.6" x2="3.1" y2="20.9" />
            <line x1="1.2" y1="12" x2="-0.6" y2="12" />
            <line x1="4.4" y1="4.4" x2="3.1" y2="3.1" />
          </g>
        </svg>
      </button>
    </div>
  );
}
