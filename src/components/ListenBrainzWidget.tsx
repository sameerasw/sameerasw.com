"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const LB_USER = "sameerasw.com";
const API = "https://api.listenbrainz.org/1";
const POLL_MS = 30_000;

type Tab = "now" | "recent" | "top";
type Range = "week" | "month" | "all_time";

interface Track {
  key: string;
  name: string;
  artist: string;
  album?: string;
  art?: string;
  listenedAt?: number;
}

interface TopItem {
  name: string;
  sub?: string;
  count: number;
}

interface Stats {
  total?: number;
  artists: TopItem[];
  tracks: TopItem[];
}

const RANGES: { id: Range; label: string }[] = [
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "all_time", label: "All time" },
];

/* eslint-disable @typescript-eslint/no-explicit-any */
function parseListen(l: any): Track {
  const m = l.track_metadata ?? {};
  const info = m.additional_info ?? {};
  const map = m.mbid_mapping ?? {};
  const caaRelease = map.caa_release_mbid ?? info.release_mbid ?? info.lastfm_release_mbid;
  const art =
    map.caa_id && map.caa_release_mbid
      ? `https://archive.org/download/mbid-${map.caa_release_mbid}/mbid-${map.caa_release_mbid}-${map.caa_id}_thumb250.jpg`
      : caaRelease
        ? `https://coverartarchive.org/release/${caaRelease}/front-250`
        : undefined;
  return {
    key: `${l.listened_at ?? "now"}-${m.track_name}`,
    name: m.track_name,
    artist: m.artist_name,
    album: m.release_name,
    art,
    listenedAt: l.listened_at,
  };
}

const trackId = (t: Track) => `${t.artist}|${t.name}`.toLowerCase();

function sampleAccent(src: string): Promise<{ light: string; dark: string } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onerror = () => resolve(null);
    img.onload = () => {
      try {
        const size = 32;
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);
        const buckets = Array.from({ length: 12 }, () => ({ w: 0, h: 0, s: 0 }));
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 128) continue;
          const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
          const max = Math.max(r, g, b), min = Math.min(r, g, b);
          const l = (max + min) / 2, d = max - min;
          if (d === 0) continue;
          const sat = d / (1 - Math.abs(2 * l - 1));
          let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
          h = (h * 60 + 360) % 360;
          const w = sat * (1 - Math.abs(2 * l - 1)) ** 2;
          const bk = buckets[Math.floor(h / 30)];
          bk.w += w;
          bk.h += w * h;
          bk.s += w * sat;
        }
        const best = buckets.reduce((a, c) => (c.w > a.w ? c : a));
        if (best.w < 0.5) return resolve({ light: "hsl(0 0% 30%)", dark: "hsl(0 0% 78%)" });
        const h = Math.round(best.h / best.w);
        const sat = Math.round(Math.min(0.85, Math.max(0.5, best.s / best.w)) * 100);
        resolve({ light: `hsl(${h} ${sat}% 30%)`, dark: `hsl(${h} ${sat}% 68%)` });
      } catch {
        resolve(null);
      }
    };
    img.src = src;
  });
}

const itunesArt = new Map<string, Promise<string | null>>();

function lookupArt(t: Track): Promise<string | null> {
  const id = trackId(t);
  let hit = itunesArt.get(id);
  if (!hit) {
    const term = encodeURIComponent(`${t.artist} ${t.name}`);
    hit = fetch(`https://itunes.apple.com/search?term=${term}&entity=song&limit=5`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const results: any[] = d?.results ?? [];
        const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9]/g, "");
        const artist = norm(t.artist);
        const best =
          results.find(
            (r) => norm(r.trackName ?? "") === norm(t.name) && norm(r.artistName ?? "").includes(artist.slice(0, 5)),
          ) ?? results.find((r) => norm(r.artistName ?? "").includes(artist.slice(0, 5)));
        return best?.artworkUrl100?.replace("100x100bb", "300x300bb") ?? null;
      })
      .catch(() => null);
    itunesArt.set(id, hit);
  }
  return hit;
}

async function getJson(path: string): Promise<any | null | undefined> {
  try {
    const res = await fetch(`${API}${path}`);
    if (res.status === 204) return null;
    if (!res.ok) return undefined;
    return (await res.json())?.payload ?? null;
  } catch {
    return undefined;
  }
}

function timeAgo(ts?: number) {
  if (!ts) return "";
  const s = Math.max(0, Math.floor(Date.now() / 1000 - ts));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function IslandArt({ src }: { src?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className="lb-island-art lb-island-art-empty">
        <span className="material-symbols-rounded">music_note</span>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="lb-island-art" src={src} alt="" onError={() => setFailed(true)} />
  );
}

function Art({ src, size }: { src?: string; size: number }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const style = { width: size, height: size };
  if (!src || failed) {
    return (
      <div className="lb-art lb-art-empty" style={style}>
        <span className="material-symbols-rounded">music_note</span>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`lb-art lb-art-img${loaded ? " loaded" : ""}`}
      style={style}
      src={src}
      alt=""
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
    />
  );
}

export default function ListenBrainzWidget() {
  const [tab, setTab] = useState<Tab>("now");
  const [range, setRange] = useState<Range>("week");
  const [playing, setPlaying] = useState<Track | null>(null);
  const [recent, setRecent] = useState<Track[]>([]);
  const [stats, setStats] = useState<Record<Range, Stats | null>>({
    week: null,
    month: null,
    all_time: null,
  });
  const [ready, setReady] = useState(false);
  const [past, setPast] = useState(false);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const islandRef = useRef<HTMLDivElement>(null);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [sampled, setSampled] = useState<{ light: string; dark: string } | null>(null);
  const [fallbackArt, setFallbackArt] = useState<Record<string, string>>({});
  const [bodyHeight, setBodyHeight] = useState<number | undefined>();
  const bodyRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const wrap = tabsRef.current;
    if (!wrap) return;
    const measure = () => {
      const el = wrap.querySelector<HTMLElement>("button.active");
      if (el) setIndicator({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [tab]);

  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    setBodyHeight(el.offsetHeight);
    const ro = new ResizeObserver(() => setBodyHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const retry = useRef<ReturnType<typeof setTimeout>>(undefined);

  const refresh = useCallback(async function refresh(): Promise<void> {
    try {
      const [now, listens] = await Promise.all([
        getJson(`/user/${LB_USER}/playing-now`),
        getJson(`/user/${LB_USER}/listens?count=40`),
      ]);
      if (now === undefined || listens === undefined) {
        retry.current = setTimeout(refresh, 5000);
        return;
      }
      const parsed: Track[] = (listens?.listens ?? []).map(parseListen);
      const artByTrack = new Map<string, string>();
      for (const t of parsed) {
        if (t.art && !artByTrack.has(trackId(t))) artByTrack.set(trackId(t), t.art);
      }
      const withArt = (t: Track): Track => ({ ...t, art: t.art ?? artByTrack.get(trackId(t)) });
      const nowListen = now?.listens?.[0];
      setPlaying(nowListen ? withArt(parseListen(nowListen)) : null);
      setRecent(
        parsed
          .map(withArt)
          .filter((t, i, arr) => i === 0 || trackId(t) !== trackId(arr[i - 1]))
          .slice(0, 8),
      );
      setReady(true);
    } catch {
      retry.current = setTimeout(refresh, 5000);
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const poll = setInterval(refresh, POLL_MS);
    return () => {
      clearTimeout(first);
      clearTimeout(retry.current);
      clearInterval(poll);
    };
  }, [refresh]);

  useEffect(() => {
    if (tab !== "top" || stats[range]) return;
    let cancelled = false;
    (async () => {
      try {
        const [artists, tracks, count] = await Promise.all([
          getJson(`/stats/user/${LB_USER}/artists?range=${range}&count=5`),
          getJson(`/stats/user/${LB_USER}/recordings?range=${range}&count=5`),
          getJson(`/user/${LB_USER}/listen-count`),
        ]);
        if (cancelled || artists === undefined || tracks === undefined) return;
        setStats((s) => ({
          ...s,
          [range]: {
            total: count?.count,
            artists: (artists?.artists ?? []).map((a: any) => ({
              name: a.artist_name,
              count: a.listen_count,
            })),
            tracks: (tracks?.recordings ?? []).map((t: any) => ({
              name: t.track_name,
              sub: t.artist_name,
              count: t.listen_count,
            })),
          },
        }));
      } catch (err) {
        console.error("ListenBrainz stats error", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [tab, range, stats]);

  useEffect(() => {
    const missing = [playing, ...recent].filter(
      (t): t is Track => !!t && !t.art && !(trackId(t) in fallbackArt),
    );
    const unique = [...new Map(missing.map((t) => [trackId(t), t])).values()];
    unique.forEach((t) =>
      lookupArt(t).then((url) => {
        if (url) setFallbackArt((a) => ({ ...a, [trackId(t)]: url }));
      }),
    );
  }, [playing, recent, fallbackArt]);

  const artOf = (t: Track) => t.art ?? fallbackArt[trackId(t)];
  const current = playing ?? recent[0] ?? null;
  const isLive = !!playing;
  const glowArt = current ? artOf(current) : undefined;
  const showIsland = past && isLive;

  const activateIsland = () => {
    const canHover = window.matchMedia("(hover: hover)").matches;
    if (!canHover && !open) {
      setOpen(true);
      return;
    }
    setOpen(false);
    wrapRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      const passed = !e.isIntersecting && e.boundingClientRect.bottom < 0;
      setPast(passed);
      if (!passed) setOpen(false);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (showIsland) root.dataset.lbIsland = "on";
    else delete root.dataset.lbIsland;
    return () => {
      delete root.dataset.lbIsland;
    };
  }, [showIsland]);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!islandRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  useEffect(() => {
    if (!glowArt) return;
    let cancelled = false;
    sampleAccent(glowArt).then((a) => {
      if (!cancelled) setSampled(a);
    });
    return () => {
      cancelled = true;
    };
  }, [glowArt]);
  const accent = glowArt ? sampled : null;
  const topStats = stats[range];

  const renderTop = (title: string, items: TopItem[]) => {
    const max = Math.max(1, ...items.map((i) => i.count));
    return (
      <div className="lb-top-block">
        <h4>{title}</h4>
        {items.length === 0 && <p className="lb-empty">No data yet</p>}
        {items.map((item, i) => (
          <div className="lb-top-row" key={`${item.name}-${i}`}>
            <div
              className="lb-top-fill"
              style={{ width: `${(item.count / max) * 100}%` }}
            />
            <span className="lb-top-rank">{i + 1}</span>
            <span className="lb-top-name">
              {item.name}
              {item.sub && <em> · {item.sub}</em>}
            </span>
            <span className="lb-top-count">{item.count}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
    <div
      id="listenbrainz"
      className="item"
      ref={wrapRef}
      style={
        bodyHeight != null
          ? ({ "--lb-collapsed-h": `${bodyHeight + 20}px` } as React.CSSProperties)
          : undefined
      }
    >
      <div
        id="lb-card"
        style={
          accent
            ? ({ "--primary-color": `light-dark(${accent.light}, ${accent.dark})` } as React.CSSProperties)
            : undefined
        }
      >
        <div className="lb-glow" key={glowArt ?? "accent"} aria-hidden>
        </div>
        <div className="lb-head">
          <div className="lb-head-inner">
            <div className="lb-head-row">
                <div className="lb-tabs" role="tablist" ref={tabsRef}>
                  {indicator && (
                    <span
                      className="lb-indicator"
                      style={{ transform: `translateX(${indicator.x}px)`, width: indicator.w }}
                    />
                  )}
                  {(
                    [
                      ["now", "Now", "graphic_eq"],
                      ["recent", "Recent", "history"],
                      ["top", "Top", "leaderboard"],
                    ] as const
                  ).map(([id, label, icon]) => (
                    <button
                      key={id}
                      role="tab"
                      aria-selected={tab === id}
                      className={tab === id ? "active" : ""}
                      onClick={() => setTab(id)}
                    >
                      <span className="material-symbols-rounded">{icon}</span>
                      {label}
                    </button>
                  ))}
                </div>
                <a
                  className="lb-link"
                  href={`https://listenbrainz.org/user/${LB_USER}/`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open ListenBrainz profile"
                >
                  <span className="material-symbols-rounded">open_in_new</span>
                </a>
            </div>
          </div>
        </div>

        <div
          className="lb-body"
          style={bodyHeight != null ? { height: bodyHeight } : undefined}
        >
          <div className="lb-body-inner" ref={bodyRef}>
<div className="lb-panel" key={`${tab}-${ready}`}>
        {tab === "now" && (
          <div className="lb-now">
            {!ready ? (
              <>
                <div className="lb-art lb-art-empty lb-art-loading" style={{ width: 120, height: 120 }}>
                  <span className="lb-bars lb-bars-lg">
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
                <div className="lb-meta lb-skeleton">
                  <span className="lb-skel" style={{ width: "42%" }} />
                  <span className="lb-skel lb-skel-lg" style={{ width: "78%" }} />
                  <span className="lb-skel" style={{ width: "55%" }} />
                  <span className="lb-skel" style={{ width: "35%" }} />
                </div>
              </>
            ) : current ? (
              <>
                <Art src={artOf(current)} size={120} />
                <div className="lb-meta">
                  <span className={`lb-status ${isLive ? "live" : ""}`}>
                    {isLive ? (
                      <span className="lb-bars">
                        <i />
                        <i />
                        <i />
                      </span>
                    ) : null}
                    {isLive ? "Listening now" : `Last played ${timeAgo(current.listenedAt)}`}
                  </span>
                  <strong title={current.name}>{current.name}</strong>
                  <span title={current.artist}>{current.artist}</span>
                  {current.album && <span className="lb-album">{current.album}</span>}
                </div>
              </>
            ) : (
              <p className="lb-empty">Nothing played yet</p>
            )}
          </div>
        )}

        {tab === "recent" && (
          <ul className="lb-recent">
            {!ready &&
              [0, 1, 2, 3].map((n) => (
                <li key={n}>
                  <div className="lb-art lb-art-empty lb-art-loading" style={{ width: 48, height: 48 }} />
                  <div className="lb-meta lb-skeleton">
                    <span className="lb-skel" style={{ width: `${60 - n * 8}%` }} />
                    <span className="lb-skel" style={{ width: `${38 + n * 5}%` }} />
                  </div>
                </li>
              ))}
            {ready && recent.length === 0 && <li className="lb-empty">No listens yet</li>}
            {recent.slice(0, 6).map((t) => (
              <li key={t.key}>
                <Art src={artOf(t)} size={48} />
                <div className="lb-meta">
                  <strong title={t.name}>{t.name}</strong>
                  <span title={t.artist}>{t.artist}</span>
                </div>
                <time>{timeAgo(t.listenedAt)}</time>
              </li>
            ))}
          </ul>
        )}

        {tab === "top" && (
          <div className="lb-top">
            <div className="lb-ranges">
              {RANGES.map((r) => (
                <button
                  key={r.id}
                  className={range === r.id ? "active" : ""}
                  onClick={() => setRange(r.id)}
                >
                  {r.label}
                </button>
              ))}
              {topStats?.total != null && (
                <span className="lb-total">
                  {topStats.total.toLocaleString()} listens
                </span>
              )}
            </div>
            {topStats ? (
              <>
                {renderTop("Artists", topStats.artists)}
                {renderTop("Tracks", topStats.tracks)}
              </>
            ) : (
              <p className="lb-empty">Loading…</p>
            )}
          </div>
        )}
</div>
          </div>
        </div>
      </div>
    </div>
    {mounted &&
      createPortal(
        <div
          ref={islandRef}
          className={`lb-island${showIsland ? " on" : ""}${open ? " open" : ""}`}
          style={accent ? ({ "--lb-island-accent": accent.dark } as React.CSSProperties) : undefined}
          role="button"
          tabIndex={showIsland ? 0 : -1}
          aria-expanded={open}
          aria-label="Now playing"
          onClick={activateIsland}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              activateIsland();
            }
          }}
        >
          <IslandArt src={current ? artOf(current) : undefined} />
          <span className="lb-island-bars">
            <i />
            <i />
            <i />
          </span>
          <div className="lb-island-text">
            <strong>{current?.name}</strong>
            <span>{current?.artist}</span>
            {current?.album && <em>{current.album}</em>}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
