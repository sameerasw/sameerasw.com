"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import Navbar from "@/components/Navbar";
import ListenBrainzWidget from "@/components/ListenBrainzWidget";
import SocialsChips from "@/components/SocialsChips";
import { GitHubCalendar } from "react-github-calendar";
import GitHubChips from "@/components/GitHubChips";
import ContactForm from "@/components/ContactForm";
import SupportBottomSheet from "@/components/SupportBottomSheet";

import PhotographyCarousel, { PhotoItem } from "@/components/PhotographyCarousel";

import "@/styles/index/photos-switcher.css";
import "@/styles/index/highlights.css";
import "@/styles/index/form.css";
import "@/styles/index/listenbrainz.css";
import "@/styles/index/github-stats.css";

interface Activity {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface HomeClientProps {
  updatesSection: React.ReactNode;
  wallpaperData?: any;
  photosData?: PhotoItem[];
}

export default function HomeClient({
  updatesSection,
  wallpaperData: initialWallpaperData,
  photosData: initialPhotosData = [],
}: HomeClientProps) {
  const [wallpaperData, setWallpaperData] = useState(initialWallpaperData);
  const [photosData, setPhotosData] = useState(initialPhotosData);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [isSupportSheetOpen, setIsSupportSheetOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [tick, setTick] = useState(0);
  const calendarRef = useRef<HTMLDivElement>(null);
  const bgImageRef = useRef<HTMLDivElement>(null);

  const [bgUrl, setBgUrl] = useState("");
  const [bgLoaded, setBgLoaded] = useState(false);
  const [projectDetails, setProjectDetails] = useState<Record<string, { stars: number; downloads: number; latestReleaseAt: string }> | null>(null);

  useEffect(() => {
    fetch("/unsplash-today.json", { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.url && data.url !== initialWallpaperData?.url) setWallpaperData(data);
      })
      .catch(() => {});
    fetch("/photos.json", { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setPhotosData(data);
      })
      .catch(() => {});
  }, [initialWallpaperData?.url]);

  useEffect(() => {
    fetch("/project-details.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setProjectDetails(data);
      })
      .catch(() => {});
  }, []);

  const formatCount = (count: number) => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}k`;
    }
    return count.toString();
  };

  const timeAgo = (dateStr: string) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    const diffMonths = Math.floor(diffDays / 30);
    const diffYears = Math.floor(diffDays / 365);

    if (diffMins < 1) return "now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 30) return `${diffDays}d ago`;
    if (diffMonths < 12) return `${diffMonths}mo ago`;
    return `${diffYears}y ago`;
  };

  const renderProjectStats = (key: string) => {
    if (!projectDetails || !projectDetails[key]) return null;
    const detail = projectDetails[key];
    if (detail.stars === 0 && detail.downloads === 0 && !detail.latestReleaseAt) return null;

    return (
      <div className="highlight-stats">
        {detail.stars > 0 && (
          <span className="highlight-stat-badge" title={`${detail.stars} stars`}>
            <span className="material-symbols-rounded">star</span>
            <span>{formatCount(detail.stars)}</span>
          </span>
        )}
        {detail.downloads > 0 && (
          <span className="highlight-stat-badge" title={`${detail.downloads} downloads`}>
            <span className="material-symbols-rounded">download</span>
            <span>{formatCount(detail.downloads)}</span>
          </span>
        )}
        {detail.latestReleaseAt && (
          <span className="highlight-stat-badge" title={`Last release: ${new Date(detail.latestReleaseAt).toLocaleString()}`}>
            <span className="material-symbols-rounded">schedule</span>
            <span>{timeAgo(detail.latestReleaseAt)}</span>
          </span>
        )}
      </div>
    );
  };

  // Helper to get lower quality/size Unsplash URL for performance
  const getOptimizedUrl = (url: string, width: number, quality: number) => {
    if (!url) return "";
    return url
      .replace(/&w=\d+/, `&w=${width}`)
      .replace(/&q=\d+/, `&q=${quality}`);
  };

  useEffect(() => {
    if (!wallpaperData) return;

    const rawUrl = wallpaperData.url;
    if (!rawUrl) return;

    let cancelled = false;
    let raf1 = 0;
    let raf2 = 0;

    const isMobile = window.innerWidth < 768;
    // Optimize background image size & quality for performance
    const targetWidth = isMobile ? 800 : 1280;
    const optimizedUrl = getOptimizedUrl(rawUrl, targetWidth, 70);

    setBgLoaded(false);
    setBgUrl(optimizedUrl);

    const reveal = () => {
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          if (!cancelled) {
            setBgLoaded(true);
          }
        });
      });
    };

    const img = new Image();
    img.src = optimizedUrl;
    if (img.complete) {
      reveal();
    } else {
      img.onload = reveal;
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [wallpaperData]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTick((t) => t + 1);
    }, 50);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const items = document.querySelectorAll(".item") as NodeListOf<HTMLElement>;
    let i = 0;

    const animate = () => {
      if (i < items.length) {
        items[i].style.opacity = "1";
        items[i].style.transform = "translateY(0)";
        i++;
        setTimeout(animate, 150);
      }
    };

    const scrollToEnd = () => {
      if (calendarRef.current) {
        calendarRef.current.scrollLeft = calendarRef.current.scrollWidth;
        const inner = calendarRef.current.querySelector("div");
        if (inner) {
          inner.scrollLeft = inner.scrollWidth;
        }
      }
    };

    const observer = new ResizeObserver(() => {
      scrollToEnd();
    });

    if (calendarRef.current) {
      observer.observe(calendarRef.current);
    }

    // small delay to let mount finish
    setTimeout(() => {
      animate();
      scrollToEnd();
    }, 100);

    setTimeout(scrollToEnd, 1000);
    setTimeout(scrollToEnd, 3000);

    const handleScroll = () => {
      const scroll = window.scrollY;
      setIsScrolled(scroll > 100);

      items.forEach((item) => {
        if (item.id === "logo") return; // Skip logo, handled by state
        const position = item.getBoundingClientRect();
        if (position.top > window.innerHeight - 10 || position.bottom < 20) {
          item.style.scale = "0.85";
        } else {
          item.style.scale = "1";
        }
      });
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Initial check

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const MAX_BG_BLUR_PX = 32;
    const MAX_BG_EXTRA_SCALE = 0.15;
    let rafId: number | null = null;
    let lastProgress = -1;

    const updateBgBlur = () => {
      rafId = null;
      const bgEl = bgImageRef.current;
      if (!bgEl) return;

      const photoSection = document.getElementById("photography");
      const viewportHeight = window.innerHeight;
      let progress = 0;

      if (photoSection) {
        const rect = photoSection.getBoundingClientRect();
        const startTop = viewportHeight * 0.95;
        const range = Math.max(1, startTop);
        progress = Math.min(1, Math.max(0, (startTop - rect.top) / range));
      } else {
        const maxScroll = document.documentElement.scrollHeight - viewportHeight;
        if (maxScroll > 0) {
          const distanceToBottom = maxScroll - window.scrollY;
          progress = Math.min(
            1,
            Math.max(0, 1 - distanceToBottom / (viewportHeight * 0.6)),
          );
        }
      }

      if (progress === lastProgress) return;
      lastProgress = progress;

      const eased = progress * progress * (3 - 2 * progress);
      const bgBlurPx = ((1 - eased) * MAX_BG_BLUR_PX).toFixed(2);
      const uiBlurPx = (eased * MAX_BG_BLUR_PX).toFixed(2);
      const bgScale = (1 + (1 - eased) * MAX_BG_EXTRA_SCALE).toFixed(4);
      bgEl.style.setProperty("--bg-blur", `${bgBlurPx}px`);
      bgEl.style.setProperty("--bg-scale", bgScale);
      document.documentElement.style.setProperty("--blur", `${uiBlurPx}px`);
    };

    const scheduleUpdate = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateBgBlur);
      }
    };

    const handleResize = () => {
      lastProgress = -1;
      scheduleUpdate();
    };

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    updateBgBlur();

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", handleResize);
      document.documentElement.style.removeProperty("--blur");
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [showAllProjects, wallpaperData, photosData]);

  const transformData = (data: Array<Activity>) => {
    if (!isMounted || data.length === 0) return data;

    const rows = 7;
    const firstDate = new Date(data[0].date);
    const firstDayOffset = (firstDate.getUTCDay() + 6) % 7;

    const CYCLE_TICKS = 100; // 10s cycle
    const currentTick = tick % CYCLE_TICKS;
    const SWEEP_DURATION_TICKS = 75; // 3s

    const activitiesWithPos = data.map((activity) => {
      const date = new Date(activity.date);
      const diffInDays = Math.round(
        (date.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24),
      );
      const correctedIndex = diffInDays + firstDayOffset;
      return {
        ...activity,
        x: Math.floor(correctedIndex / rows),
        y: correctedIndex % rows,
      };
    });

    const maxCol = activitiesWithPos[activitiesWithPos.length - 1].x;

    if (isInitialLoading) {
      const fadeStartTick = 30;
      const fadeDurationTicks = 10;
      let alpha = 1;

      if (tick > fadeStartTick) {
        alpha = Math.max(0, 1 - (tick - fadeStartTick) / fadeDurationTicks);
      }

      return activitiesWithPos.map((activity) => {
        const { x, y } = activity;
        const dx = maxCol - x;
        const dy = y - rows / 2;
        const distance = Math.sqrt(dx * dx + dy * dy);

        const rippleValue = Math.sin(distance * 0.5 - tick * 0.3);
        const rippleLevel = Math.floor(((rippleValue + 1) / 2) * 5);
        const realLevel = activity.level;
        const blendedLevel = Math.round(
          rippleLevel * alpha + realLevel * (1 - alpha),
        );

        return {
          date: activity.date,
          count: activity.count,
          level: Math.min(4, Math.max(0, blendedLevel)) as 0 | 1 | 2 | 3 | 4,
        };
      });
    }

    // Recurring Radar Sweep
    if (currentTick < SWEEP_DURATION_TICKS) {
      const progress = currentTick / SWEEP_DURATION_TICKS;
      const sweepX = maxCol - progress * (maxCol + 10);

      return activitiesWithPos.map((activity) => {
        const { x } = activity;
        const realLevel = activity.level;

        const distance = Math.abs(x - sweepX);
        const intensity = Math.max(0, 1 - distance / 3);
        const boost = Math.round(intensity * 2);
        const newLevel = Math.min(4, realLevel + boost);

        return {
          date: activity.date,
          count: activity.count,
          level: newLevel as 0 | 1 | 2 | 3 | 4,
        };
      });
    }

    return data;
  };

  const handleScrollToTop = (e: React.MouseEvent) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const themeColors = wallpaperData?.themeColors || {
    light: "hsl(165, 50%, 27%)",
    dark: "hsl(165, 100%, 65%)",
  };

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
          :root {
            --primary-color: ${themeColors.light} !important;
          }
          @media (prefers-color-scheme: dark) {
            :root {
              --primary-color: ${themeColors.dark} !important;
            }
          }
        `,
        }}
      />
      <div
        id="bg-image"
        ref={bgImageRef}
        className={bgLoaded ? "show-image" : ""}
        style={{ backgroundImage: bgUrl ? `url(${bgUrl})` : "none" }}
      />
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none" }}
      >
        <defs>
          <clipPath id="m3-flower-12" clipPathUnits="objectBoundingBox">
            <path
              id="m3-flower-12-path"
              d="M 0.5000 0.0000 L 0.5259 0.0052 L 0.5505 0.0191 L 0.5733 0.0369 L 0.5950 0.0531 L 0.6171 0.0630 L 0.6412 0.0654 L 0.6680 0.0623 L 0.6967 0.0583 L 0.7249 0.0585 L 0.7500 0.0670 L 0.7698 0.0845 L 0.7842 0.1088 L 0.7950 0.1356 L 0.8057 0.1604 L 0.8199 0.1801 L 0.8396 0.1943 L 0.8644 0.2050 L 0.8912 0.2158 L 0.9155 0.2302 L 0.9330 0.2500 L 0.9415 0.2751 L 0.9417 0.3033 L 0.9377 0.3320 L 0.9346 0.3588 L 0.9370 0.3829 L 0.9469 0.4050 L 0.9631 0.4267 L 0.9809 0.4495 L 0.9948 0.4741 L 1.0000 0.5000 L 0.9948 0.5259 L 0.9809 0.5505 L 0.9631 0.5733 L 0.9469 0.5950 L 0.9370 0.6171 L 0.9346 0.6412 L 0.9377 0.6680 L 0.9417 0.6967 L 0.9415 0.7249 L 0.9330 0.7500 L 0.9155 0.7698 L 0.8912 0.7842 L 0.8644 0.7950 L 0.8396 0.8057 L 0.8199 0.8199 L 0.8057 0.8396 L 0.7950 0.8644 L 0.7842 0.8912 L 0.7698 0.9155 L 0.7500 0.9330 L 0.7249 0.9415 L 0.6967 0.9417 L 0.6680 0.9377 L 0.6412 0.9346 L 0.6171 0.9370 L 0.5950 0.9469 L 0.5733 0.9631 L 0.5505 0.9809 L 0.5259 0.9948 L 0.5000 1.0000 L 0.4741 0.9948 L 0.4495 0.9809 L 0.4267 0.9631 L 0.4050 0.9469 L 0.3829 0.9370 L 0.3588 0.9346 L 0.3320 0.9377 L 0.3033 0.9417 L 0.2751 0.9415 L 0.2500 0.9330 L 0.2302 0.9155 L 0.2158 0.8912 L 0.2050 0.8644 L 0.1943 0.8396 L 0.1801 0.8199 L 0.1604 0.8057 L 0.1356 0.7950 L 0.1088 0.7842 L 0.0845 0.7698 L 0.0670 0.7500 L 0.0585 0.7249 L 0.0583 0.6967 L 0.0623 0.6680 L 0.0654 0.6412 L 0.0630 0.6171 L 0.0531 0.5950 L 0.0369 0.5733 L 0.0191 0.5505 L 0.0052 0.5259 L 0.0000 0.5000 L 0.0052 0.4741 L 0.0191 0.4495 L 0.0369 0.4267 L 0.0531 0.4050 L 0.0630 0.3829 L 0.0654 0.3588 L 0.0623 0.3320 L 0.0583 0.3033 L 0.0585 0.2751 L 0.0670 0.2500 L 0.0845 0.2302 L 0.1088 0.2158 L 0.1356 0.2050 L 0.1604 0.1943 L 0.1801 0.1801 L 0.1943 0.1604 L 0.2050 0.1356 L 0.2158 0.1088 L 0.2302 0.0845 L 0.2500 0.0670 L 0.2751 0.0585 L 0.3033 0.0583 L 0.3320 0.0623 L 0.3588 0.0654 L 0.3829 0.0630 L 0.4050 0.0531 L 0.4267 0.0369 L 0.4495 0.0191 L 0.4741 0.0052 L 0.5000 0.0000 Z"
              style={{
                transformOrigin: "0.5px 0.5px",
                animation: isScrolled
                  ? "none"
                  : "spinFlowerPath 30s linear infinite",
              }}
            />
          </clipPath>
        </defs>
      </svg>
      <Navbar onSupportClick={() => setIsSupportSheetOpen(true)} />
      <div className="container">
        <section id="intro">
          <div className="heading">
            <a href="#" onClick={handleScrollToTop} aria-label="Back to top">
              <div
                id="logo"
                className={`home-logo item ${isScrolled ? "scrolled" : ""}`}
              ></div>
            </a>

            <div className="container-mini">
              <h1 id="title" className="item">
                <span className="name-primary">Sameera</span>
                <br />
                <span className="name-secondary">Wijerathna</span>
              </h1>
              <SocialsChips />
              <div className="item github-calendar" ref={calendarRef}>
                {isMounted && (
                  <GitHubCalendar
                    username="sameerasw"
                    blockMargin={2}
                    blockRadius={10}
                    showColorLegend={false}
                    showMonthLabels={false}
                    showTotalCount={false}
                    weekStart={1}
                    blockSize={10}
                    transformData={transformData}
                    theme={{
                      light: ["#ffffff", themeColors.light],
                      dark: ["#000000", themeColors.dark],
                    }}
                  />
                )}
              </div>
              <GitHubChips />
              <ListenBrainzWidget />
            </div>
          </div>
        </section>

        {updatesSection}

        <section id="projects">
          <div className="heading item">
            <h2>Showcase</h2>
          </div>
          <div className="container">
            <div id="highlights">
              <a
                id="airsync"
                className="highlight-item item"
                href="/airsync"
                data-title="/assets/img/articles/airsync/airsync-preview.jpeg"
              >
                <div className="highlight-thumbnail"></div>
                <div className="highlight-content">
                  <h3>AirSync</h3>
                  <p className="highlight-description">
                    Seamless continuity between Android & macOS — notifications,
                    clipboard, media, mirroring and more, all over your secure
                    network
                  </p>
                  {renderProjectStats("airsync-mac")}
                </div>
              </a>
              <a
                id="essentials"
                className="highlight-item item"
                href="/essentials"
                data-title="/assets/img/articles/essentials-preview.jpeg"
              >
                <div className="highlight-thumbnail"></div>
                <div className="highlight-content">
                  <h3>Essentials</h3>
                  <p className="highlight-description">
                    Tools for Android nerds. Customize your Android experience
                    with visual, functional and utility tools
                  </p>
                  {renderProjectStats("essentials")}
                </div>
              </a>
              <a
                id="medrop"
                className="highlight-item item"
                href="https://github.com/sameerasw/MeDrop"
                data-title="https://github.com/sameerasw/MeDrop"
              >
                <div className="highlight-thumbnail"></div>
                <div className="highlight-content">
                  <h3>MeDrop</h3>
                  <p className="highlight-description">
                    NameDrop for Android — share contacts effortlessly via NFC or QR code
                  </p>
                  {renderProjectStats("medrop")}
                </div>
              </a>
              <a
                id="overcast"
                className="highlight-item item"
                href="https://github.com/sameerasw/Overcast"
                data-title="https://github.com/sameerasw/Overcast"
              >
                <div className="highlight-thumbnail"></div>
                <div className="highlight-content">
                  <h3>Overcast</h3>
                  <p className="highlight-description">
                    A clean, expressive weather app for Android
                  </p>
                  {renderProjectStats("overcast")}
                </div>
              </a>
              <a
                id="zen-t"
                className="highlight-item item"
                href="/zen"
                data-title="/assets/img/articles/zen-t-preview.jpeg"
              >
                <div className="highlight-thumbnail"></div>
                <div className="highlight-content">
                  <h3>ZenZero</h3>
                  <p className="highlight-description">
                    Transparent minimal Zen Browser setup for a distraction free
                    browsing experience
                  </p>
                  {renderProjectStats("my-internet")}
                </div>
              </a>
              {/* <a
                id="helium"
                className="highlight-item item"
                href="/helium"
                data-title="/assets/img/articles/helium-preview.jpeg"
              >
                <div className="highlight-thumbnail"></div>
                <div className="highlight-content">
                  <h3>Helium Setup</h3>
                  <p className="highlight-description">
                    A minimal but functional daily Helium browser setup
                  </p>
                </div>
              </a> */}
              <a
                id="macos"
                className="highlight-item item"
                href="/macos"
                data-title="/assets/img/articles/macos/web-preview-macos.jpeg"
              >
                <div className="highlight-thumbnail"></div>
                <div className="highlight-content">
                  <h3>My MacBook Setup</h3>
                  <p className="highlight-description">What's on my mac?</p>
                </div>
              </a>
              <a
                id="daily"
                className="highlight-item item"
                href="https://github.com/sameerasw/Daily"
                data-title="/assets/img/articles/daily-preview.jpeg"
              >
                <div className="highlight-thumbnail"></div>
                <div className="highlight-content">
                  <h3>Daily</h3>
                  <p className="highlight-description">
                    Daily curated hand picked unsplash wallapers for your mac
                  </p>
                  {renderProjectStats("daily")}
                </div>
              </a>
              <a
                id="canvas"
                className="highlight-item item"
                href="https://github.com/sameerasw/Canvas"
                data-title="/assets/img/articles/canvas-preview.jpeg"
              >
                <div className="highlight-thumbnail"></div>
                <div className="highlight-content">
                  <h3>Canvas</h3>
                  <p className="highlight-description">
                    Draw on Android with a minimal free and open source Jetpack
                    Compose app
                  </p>
                  {renderProjectStats("canvas")}
                </div>
              </a>
              <a
                id="tasks"
                className="highlight-item item"
                href="https://github.com/sameerasw/tasks"
                data-title="/assets/img/articles/tasks-preview.jpeg"
              >
                <div className="highlight-thumbnail"></div>
                <div className="highlight-content">
                  <h3>Tasks</h3>
                  <p className="highlight-description">
                    Google tasks for macOS unofficial native app with SwiftUI
                  </p>
                  {renderProjectStats("tasks")}
                </div>
              </a>

              {/* ── collapsible extras ── */}
              <div
                className={`highlight-extras ${showAllProjects ? "expanded" : ""}`}
              >
                <div className="highlight-extras-inner">
                  <a
                    id="pixel"
                    className="highlight-item"
                    href="/pixel"
                    data-title="/assets/img/articles/pixel/web-preview-pixel.jpeg"
                  >
                    <div className="highlight-thumbnail"></div>
                    <div className="highlight-content">
                      <h3>Pixel Notes</h3>
                      <p className="highlight-description">
                        Guide on setting up voLTE in unsupported regions
                      </p>
                    </div>
                  </a>
                  <a
                    id="edc"
                    className="highlight-item"
                    href="/edc-setup"
                    data-title="/assets/img/articles/edc-preview.jpeg"
                  >
                    <div className="highlight-thumbnail"></div>
                    <div className="highlight-content">
                      <h3>Every Day Carry</h3>
                      <p className="highlight-description">
                        Essentials I use and comes with me when travelling
                      </p>
                    </div>
                  </a>
                  <a
                    id="zero"
                    className="highlight-item"
                    href="https://github.com/sameerasw/browser"
                    data-title="/assets/img/articles/zero-preview.jpeg"
                  >
                    <div className="highlight-thumbnail"></div>
                    <div className="highlight-content">
                      <h3>Zero</h3>
                      <p className="highlight-description">
                        Minimal liquid glass browser with SwiftUI
                      </p>
                      {renderProjectStats("Browser")}
                    </div>
                  </a>
                  <a
                    id="watchfaces"
                    className="highlight-item"
                    href="https://github.com/sameerasw/watchfaces"
                    data-title="/assets/img/articles/watchfaces-preview.jpeg"
                  >
                    <div className="highlight-thumbnail"></div>
                    <div className="highlight-content">
                      <h3>Watchfaces</h3>
                      <p className="highlight-description">
                        Custom watchfaces for WearOS
                      </p>
                      {renderProjectStats("watchfaces")}
                    </div>
                  </a>
                  <a
                    id="foldericons"
                    className="highlight-item"
                    href="/icons/categories.html"
                    data-title="/assets/img/articles/folder-icons-preview.jpeg"
                  >
                    <div className="highlight-thumbnail"></div>
                    <div className="highlight-content">
                      <h3>Folder Icons</h3>
                      <p className="highlight-description">
                        Custom folder icons for Windows and macOS
                      </p>
                      {renderProjectStats("folder-icons")}
                    </div>
                  </a>
                  <a
                    id="macro"
                    className="highlight-item"
                    href="https://github.com/sameerasw/REDRAGON-FIZZ-K617-macro"
                    data-title="/assets/img/articles/keeb-preview.jpeg"
                  >
                    <div className="highlight-thumbnail"></div>
                    <div className="highlight-content">
                      <h3>Keymappings</h3>
                      <p className="highlight-description">
                        Custom keyboard macros and remapping for my REDRAGON
                        FIZZ K617
                      </p>
                      {renderProjectStats("macro")}
                    </div>
                  </a>
                  <a
                    id="more-github"
                    className="highlight-item"
                    href="https://github.com/sameerasw/"
                    data-title="Visit my profile"
                  >
                    <div className="highlight-thumbnail"></div>
                    <div className="highlight-content">
                      <h3>More on GitHub</h3>
                      <p className="highlight-description">
                        Explore all my projects
                      </p>
                    </div>
                  </a>
                </div>
              </div>

              {/* ── toggle button ── */}
              <button
                className="highlight-toggle item"
                onClick={() => setShowAllProjects((p) => !p)}
                aria-label={
                  showAllProjects ? "Show less projects" : "Show more projects"
                }
              >
                <span
                  className={`material-symbols-rounded highlight-toggle-icon ${showAllProjects ? "rotated" : ""}`}
                >
                  expand_more
                </span>
                <span>{showAllProjects ? "Show less" : "Show more"}</span>
              </button>
            </div>
          </div>
        </section>

        <section id="about-me">
          <div className="heading item">
            <h2>About Me</h2>
            <div id="photo"></div>
          </div>
          <div className="content">
            <p className="item">
              A passionate developer, designer and a student from Sri Lanka who
              is always ready to learn new things. Outside work, will be mostly
              dealing with either an app, a browser, or watching F1 or a TV
              show.
            </p>
            <div className="details-pills">
              <div className="pill item">
                <span className="material-symbols-rounded">person</span>
                <span>Sameera Wijerathna</span>
              </div>
              <div className="pill item">
                <span className="material-symbols-rounded">cake</span>
                <span>25</span>
              </div>
              <div className="pill item">
                <span className="material-symbols-rounded">location_on</span>
                <span>Balangoda/ Colombo, Sri Lanka</span>
              </div>
              <div className="pill item">
                <span className="material-symbols-rounded">school</span>
                <span>Undergraduate at University of Westminster via IIT</span>
              </div>
              <div className="pill item">
                <span className="material-symbols-rounded">work</span>
                <span>Trainee Associate UI Engineer at Zone24x7 Pvt. LTD</span>
              </div>
              <div className="pill item">
                <span className="material-symbols-rounded">code</span>
                <a
                  href="https://github.com/sameerasw"
                  aria-label="Sameera's github link"
                  className="skill-icon-container"
                >
                  <img
                    className=" skill-icons"
                    src="https://skillicons.dev/icons?i=swift&theme=light"
                    alt="My skills"
                  />
                  <img
                    className=" skill-icons"
                    src="https://skillicons.dev/icons?i=kotlin&theme=light"
                    alt="My skills"
                  />
                  <img
                    className=" skill-icons"
                    src="https://skillicons.dev/icons?i=html&theme=light"
                    alt="My skills"
                  />
                  <img
                    className=" skill-icons"
                    src="https://skillicons.dev/icons?i=css&theme=light"
                    alt="My skills"
                  />
                  <img
                    className=" skill-icons"
                    src="https://skillicons.dev/icons?i=js&theme=light"
                    alt="My skills"
                  />
                  <img
                    className=" skill-icons"
                    src="https://skillicons.dev/icons?i=ts&theme=light"
                    alt="My skills"
                  />
                  <img
                    className=" skill-icons"
                    src="https://skillicons.dev/icons?i=react&theme=light"
                    alt="My skills"
                  />
                  <img
                    className=" skill-icons"
                    src="https://skillicons.dev/icons?i=mui&theme=light"
                    alt="My skills"
                  />
                  <img
                    className=" skill-icons"
                    src="https://skillicons.dev/icons?i=figma&theme=light"
                    alt="My skills"
                  />
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="contact">
          <div className="heading item">
            <h2>Contact</h2>
          </div>
          <div className="content">
            <div className="social-banners item">
              <a
                href="https://www.reddit.com/r/MadebySameerasw"
                target="_blank"
                rel="noopener noreferrer"
                className="social-banner-link"
                aria-label="Join my Reddit community"
              >
                <img
                  src="/assets/img/reddit-banner.png"
                  alt="Reddit community — r/MadebySameerasw"
                  className="social-banner-img"
                />
              </a>
              <a
                href="https://t.me/tidwib"
                target="_blank"
                rel="noopener noreferrer"
                className="social-banner-link"
                aria-label="Join my Telegram channel"
              >
                <img
                  src="/assets/img/telegram-banner.png"
                  alt="Telegram channel — tidwib"
                  className="social-banner-img"
                />
              </a>
            </div>
            <p className="item">
              If you have any questions or want to work with me, feel free to
              contact me via email or any of my social media profiles.
            </p>
            <div id="contact-form">
              <ContactForm />
              <div id="highlights" style={{ marginTop: "1em" }}>
                <a
                  href="/assets/resume.pdf"
                  target="_blank"
                  id="resume"
                  aria-label="Download my resume"
                  className="highlight-item item"
                >
                  <span className="material-symbols-rounded">description</span>
                  <h3>View My Resume</h3>
                </a>
                <a
                  href="mailto:mail@sameerasw.com"
                  id="email-btn"
                  aria-label="Email me"
                  className="highlight-item item"
                >
                  <span className="material-symbols-rounded">email</span>
                  <h3>Business? Send an email</h3>
                </a>
              </div>
              <button
                type="button"
                id="love-btn"
                aria-label="Show some love and support the projects"
                className="item"
                onClick={() => setIsSupportSheetOpen(true)}
              >
                <span className="love-btn-kaomoji" aria-hidden="true">(‘∀’●)♡</span>
                <div className="love-btn-text">
                  <h3>Show some love</h3>
                  <span className="love-btn-subtitle">And support the projects</span>
                </div>
              </button>
            </div>
          </div>
        </section>

        {/* Photography & Wallpaper Showcase Carousel */}
        <PhotographyCarousel
          wallpaperData={wallpaperData}
          photos={photosData}
        />
      </div>
      <SupportBottomSheet
        isOpen={isSupportSheetOpen}
        onClose={() => setIsSupportSheetOpen(false)}
      />
    </>
  );
}
