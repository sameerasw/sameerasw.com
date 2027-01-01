"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  type LandRing,
  type PlaceScene,
  type Vec3,
  parseLand,
  projection,
  outwardAngle,
  traceLand,
  unit,
  wrapDegrees,
  wrapRadians,
} from "@/lib/globe";

const CONTRIBUTE_URL = "https://github.com/sameerasw/Overcast/issues/new?template=scene_contribution.yml";
const PLAY_URL = "https://play.google.com/store/apps/details?id=com.sameerasw.overcast";
const MIN_ZOOM = 0.8;
const MAX_ZOOM = 64;
const SPIN_MAX_ZOOM = 3;
const FOCUS_ZOOM = 2.4;
const MARKER_SIZE = 72;
const LANDMARK_SIZE = 64;
const LANDMARK_BASE = 62;

const PALETTES = {
  dark: { sky: "#0b0f17", ocean: "#1d3355", light: "#2f5388", land: "#8fa6c9", marker: "#cfe0ff", shade: "#060a12", glow: "120, 165, 255", star: "255, 255, 255" },
  light: { sky: "#edf2fc", ocean: "#a9c7f0", light: "#d3e4fc", land: "#6f8db8", marker: "#17355f", shade: "#27426b", glow: "80, 130, 220", star: "" },
};

type Marker = {
  scene: PlaceScene;
  point: Vec3;
  layers: { path: Path2D; alpha: number; rule: CanvasFillRule }[];
  x: number;
  y: number;
  tilt: number;
  depth: number;
  shown: boolean;
  pop: number;
  speed: number;
};

type Focus = { from: [number, number, number]; turn: number; to: [number, number]; start: number };

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

function makeStars(count: number): { point: Vec3; size: number }[] {
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({ length: count }, () => ({
    point: unit((Math.asin(random() * 2 - 1) * 180) / Math.PI, random() * 360 - 180),
    size: 0.4 + random() ** 4 * 1.3,
  }));
}

export default function SceneGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const markersRef = useRef<Marker[]>([]);
  const landRef = useRef<LandRing[]>([]);
  const selectedRef = useRef<string | null>(null);
  const viewRef = useRef({ latitude: 15, longitude: 60, zoom: 1 });
  const focusRef = useRef<Focus | null>(null);
  const [scenes, setScenes] = useState<PlaceScene[]>([]);
  const [failed, setFailed] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const [query, setQuery] = useState("");
  const selected = scenes.find((scene) => scene.id === selectedId) ?? null;
  const needle = plain(query.trim());
  const matches = scenes.filter((scene) => plain(`${scene.name} ${scene.country}`).includes(needle));

  const select = useCallback((id: string | null) => {
    selectedRef.current = id;
    setSelectedId(id);
    const marker = markersRef.current.find((m) => m.scene.id === id);
    const view = viewRef.current;
    focusRef.current = marker
      ? {
          from: [view.latitude, view.longitude, view.zoom],
          turn: wrapDegrees(marker.scene.longitude - view.longitude),
          to: [marker.scene.latitude, Math.max(view.zoom, FOCUS_ZOOM)],
          start: performance.now(),
        }
      : null;
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const load = async (url: string) => {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error(`${url}: ${response.status}`);
      return response;
    };
    Promise.all([
      load("/overcast/scenes.json")
        .then((r) => r.json())
        .then(async (index: { scenes: PlaceScene[]; packs?: { file: string }[] }) => {
          const packs: { scenes: PlaceScene[] }[] = await Promise.all(
            (index.packs ?? []).map((pack) => load(`/overcast/${pack.file}`).then((r) => r.json())),
          );
          return { scenes: [...index.scenes, ...packs.flatMap((pack) => pack.scenes)] };
        }),
      load("/overcast/land.csv").then((r) => r.text()),
    ])
      .then(([catalog, land]: [{ scenes: PlaceScene[] }, string]) => {
        landRef.current = parseLand(land);
        markersRef.current = catalog.scenes.map((scene) => ({
          scene,
          point: unit(scene.latitude, scene.longitude),
          layers: scene.landmark.map((layer) => ({
            path: new Path2D(layer.path),
            alpha: layer.alpha,
            rule: layer.evenOdd ? "evenodd" : "nonzero",
          })),
          x: 0,
          y: 0,
          tilt: 0,
          depth: -1,
          shown: false,
          pop: 0,
          speed: 0,
        }));
        setScenes([...catalog.scenes].sort((a, b) => a.name.localeCompare(b.name)));
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          console.error(error);
          setFailed(true);
        }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (selectedRef.current) select(null);
      else setListOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [select]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const view = viewRef.current;
    const stars = makeStars(900);
    const dark = window.matchMedia("(prefers-color-scheme: dark)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointers = new Map<number, { x: number; y: number }>();
    let width = 0;
    let height = 0;
    let center = 0.53;
    let spinX = 0;
    let spinY = 0;
    let idle = 10;
    let last = 0;
    let travelled = 0;
    let pinched = false;
    let samples: { x: number; y: number; time: number }[] = [];
    let raf = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const radius = () => Math.min(width * 0.42, height * 0.36) * view.zoom;
    const degrees = (pixels: number) => ((pixels / Math.max(radius(), 1)) * 180) / Math.PI;
    const shrink = () => Math.max(Math.cos((view.latitude * Math.PI) / 180), 0.35);
    const turn = (dx: number, dy: number) => {
      view.longitude = wrapDegrees(view.longitude - degrees(dx) / shrink());
      view.latitude = clamp(view.latitude + degrees(dy), -85, 85);
    };
    const zoomBy = (factor: number) => {
      view.zoom = clamp(view.zoom * factor, MIN_ZOOM, MAX_ZOOM);
    };

    const markerAt = (x: number, y: number) => {
      const markers = markersRef.current;
      const landmark = markers
        .filter((m) => {
          const dx = x - m.x;
          const dy = y - m.y;
          const along = dx * Math.sin(m.tilt) - dy * Math.cos(m.tilt);
          const across = dx * Math.cos(m.tilt) + dy * Math.sin(m.tilt);
          return m.shown && Math.abs(across) < MARKER_SIZE / 2 && along > -12 && along < MARKER_SIZE;
        })
        .sort((a, b) => b.depth - a.depth)[0];
      if (landmark) return landmark;
      return markers
        .filter((m) => m.depth > 0 && Math.hypot(x - m.x, y - m.y) < 22)
        .sort((a, b) => Math.hypot(x - a.x, y - a.y) - Math.hypot(x - b.x, y - b.y))[0];
    };

    const spread = () => {
      const [a, b] = [...pointers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
      if (pointers.size === 0) {
        travelled = 0;
        pinched = false;
        samples = [];
      }
      pointers.set(event.pointerId, { x: event.offsetX, y: event.offsetY });
      if (pointers.size > 1) pinched = true;
      spinX = 0;
      spinY = 0;
      focusRef.current = null;
    };

    const onMove = (event: PointerEvent) => {
      const previous = pointers.get(event.pointerId);
      if (!previous) return;
      const before = pointers.size > 1 ? spread() : 0;
      const dx = event.offsetX - previous.x;
      const dy = event.offsetY - previous.y;
      pointers.set(event.pointerId, { x: event.offsetX, y: event.offsetY });
      travelled += Math.hypot(dx, dy);
      if (before > 0) zoomBy(spread() / before);
      if (pinched || travelled > 6) turn(dx / pointers.size, dy / pointers.size);
      samples = [...samples.filter((s) => event.timeStamp - s.time < 90), { x: event.offsetX, y: event.offsetY, time: event.timeStamp }];
    };

    const onUp = (event: PointerEvent) => {
      if (!pointers.delete(event.pointerId) || pointers.size > 0) return;
      idle = 0;
      if (event.type === "pointercancel") return;
      if (!pinched && travelled <= 6) {
        const marker = markerAt(event.offsetX, event.offsetY);
        if (marker || selectedRef.current) select(marker?.scene.id ?? null);
        return;
      }
      const first = samples[0];
      const seconds = first ? (event.timeStamp - first.time) / 1000 : 0;
      if (!pinched && seconds > 0.01) {
        spinX = clamp(-degrees((event.offsetX - first.x) / seconds) / shrink(), -540, 540);
        spinY = clamp(degrees((event.offsetY - first.y) / seconds), -540, 540);
      }
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      focusRef.current = null;
      idle = 0;
      zoomBy(Math.exp(-clamp(event.deltaY, -120, 120) * (event.ctrlKey ? 0.01 : 0.002)));
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    const advance = (now: number, dt: number) => {
      const focus = focusRef.current;
      if (focus) {
        const t = still.matches ? 1 : clamp((now - focus.start) / 900, 0, 1);
        const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
        view.latitude = focus.from[0] + (focus.to[0] - focus.from[0]) * eased;
        view.longitude = wrapDegrees(focus.from[1] + focus.turn * eased);
        view.zoom = focus.from[2] + (focus.to[1] - focus.from[2]) * eased;
        if (t === 1) focusRef.current = null;
      } else if (pointers.size === 0) {
        idle += dt;
        view.longitude = wrapDegrees(view.longitude + spinX * dt);
        view.latitude = clamp(view.latitude + spinY * dt, -85, 85);
        spinX *= Math.exp(-2.4 * dt);
        spinY *= Math.exp(-2.4 * dt);
        if (!still.matches && !selectedRef.current && view.zoom <= SPIN_MAX_ZOOM) {
          view.longitude = wrapDegrees(view.longitude + (5 * clamp((idle - 2.5) / 2, 0, 1) * dt) / view.zoom);
        }
      }
      const target = selectedRef.current ? 0.42 : 0.53;
      center += (target - center) * (1 - Math.exp(-7 * dt));

      const project = projection(view.latitude, view.longitude);
      const scale = radius();
      const markers = markersRef.current;
      for (const marker of markers) {
        const [x, y, depth] = project(marker.point);
        marker.x = width / 2 + x * scale;
        marker.y = height * center - y * scale;
        const turnBy = wrapRadians(outwardAngle(x, y) - marker.tilt);
        marker.tilt += marker.pop < 0.01 || still.matches ? turnBy : turnBy * (1 - Math.exp(-8 * dt));
        marker.depth = depth;
      }
      // Landmarks already standing keep their spot, so crowded ones don't trade places while the globe turns.
      const rank = (m: Marker) => (m.scene.id === selectedRef.current ? 2 : m.shown ? 1 : 0);
      const standing: Marker[] = [];
      for (const marker of [...markers].sort((a, b) => rank(b) - rank(a))) {
        const space = marker.shown ? 46 : 54;
        marker.shown =
          marker.depth > (marker.shown ? 0.08 : 0.16) &&
          standing.every((m) => Math.hypot(m.x - marker.x, m.y - marker.y) >= space);
        if (marker.shown) standing.push(marker);
        const goal = marker.shown ? 1 : 0;
        if (still.matches) {
          marker.pop = goal;
        } else {
          marker.speed += (210 * (goal - marker.pop) - 15 * marker.speed) * dt;
          marker.pop = Math.max(0, marker.pop + marker.speed * dt);
        }
      }
      return project;
    };

    const draw = (project: ReturnType<typeof projection>) => {
      const colors = dark.matches ? PALETTES.dark : PALETTES.light;
      const cx = width / 2;
      const cy = height * center;
      const r = radius();
      context.globalAlpha = 1;
      context.fillStyle = colors.sky;
      context.fillRect(0, 0, width, height);

      if (colors.star) {
        const reach = Math.max(width, height) * 0.7;
        context.fillStyle = `rgba(${colors.star}, 0.6)`;
        for (const star of stars) {
          const [x, y, depth] = project(star.point);
          if (depth > -0.3) continue;
          context.fillRect(cx - (x / depth) * reach, cy + (y / depth) * reach, star.size, star.size);
        }
      }

      const disc = (size: number) => {
        context.beginPath();
        context.arc(cx, cy, size, 0, Math.PI * 2);
        context.fill();
      };
      const glow = context.createRadialGradient(cx, cy, r * 0.98, cx, cy, r * 1.18);
      glow.addColorStop(0, `rgba(${colors.glow}, 0.4)`);
      glow.addColorStop(0.45, `rgba(${colors.glow}, 0.12)`);
      glow.addColorStop(1, `rgba(${colors.glow}, 0)`);
      context.fillStyle = glow;
      disc(r * 1.18);
      const ocean = context.createRadialGradient(cx - r * 0.35, cy - r * 0.45, 0, cx - r * 0.35, cy - r * 0.45, r * 1.7);
      ocean.addColorStop(0, colors.light);
      ocean.addColorStop(1, colors.ocean);
      context.fillStyle = ocean;
      disc(r);
      traceLand(context, landRef.current, project, view, cx, cy, r);
      context.fillStyle = colors.land;
      context.globalAlpha = 0.75;
      context.fill("evenodd");
      context.globalAlpha = 0.35;
      const rim = context.createRadialGradient(cx, cy, r * 0.7, cx, cy, r);
      rim.addColorStop(0, `${colors.shade}00`);
      rim.addColorStop(1, colors.shade);
      context.fillStyle = rim;
      disc(r);

      for (const marker of [...markersRef.current].sort((a, b) => a.depth - b.depth)) {
        if (marker.depth <= 0) continue;
        const fade = clamp(marker.depth / 0.2, 0, 1);
        const dot = clamp(1 - marker.pop, 0, 1);
        if (dot > 0) {
          context.fillStyle = colors.marker;
          context.globalAlpha = fade;
          context.beginPath();
          context.arc(marker.x, marker.y, 4 * dot, 0, Math.PI * 2);
          context.fill();
        }
        if (marker.pop < 0.01) continue;
        const grow = marker.scene.id === selectedRef.current ? 1.25 : 1;
        const scale = (marker.pop * (0.75 + 0.25 * marker.depth) * grow * MARKER_SIZE) / LANDMARK_SIZE;
        context.fillStyle = colors.shade;
        context.globalAlpha = 0.35 * fade;
        context.beginPath();
        context.ellipse(marker.x, marker.y, 19 * scale, 5 * scale, marker.tilt, 0, Math.PI * 2);
        context.fill();
        context.save();
        context.translate(marker.x, marker.y);
        context.rotate(marker.tilt);
        context.scale(scale, scale);
        context.translate(-LANDMARK_SIZE / 2, -LANDMARK_BASE);
        context.fillStyle = colors.marker;
        for (const layer of marker.layers) {
          context.globalAlpha = layer.alpha * fade;
          context.fill(layer.path, layer.rule);
        }
        context.restore();
      }
    };

    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.032) : 0;
      last = now;
      draw(advance(now, dt));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("wheel", onWheel);
    };
  }, [select]);

  return (
    <main className="og-page">
      <canvas ref={canvasRef} className="og-canvas" aria-hidden="true" />

      <header className="og-header">
        <div className={`og-panel${listOpen ? " is-open" : ""}`}>
          <div className="og-panel-bar">
            <Link href="/" className="og-icon" aria-label="Home">
              <span className="material-symbols-rounded" aria-hidden="true">arrow_back</span>
            </Link>
            <h1>Scene globe</h1>
            <button
              type="button"
              className="og-icon og-toggle"
              aria-label={listOpen ? "Hide places" : "Show places"}
              aria-expanded={listOpen}
              aria-controls="og-list"
              onClick={() => setListOpen(!listOpen)}
            >
              <span className="material-symbols-rounded" aria-hidden="true">expand_more</span>
            </button>
          </div>
          <div id="og-list" className="og-list" inert={!listOpen}>
            <div className="og-list-inner">
              <label className="og-search">
                <span className="material-symbols-rounded" aria-hidden="true">search</span>
                <input
                  type="search"
                  value={query}
                  placeholder="Search places"
                  aria-label="Search places"
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
              <ul>
                {matches.map((scene) => (
                  <li key={scene.id}>
                    <button
                      type="button"
                      aria-pressed={scene.id === selectedId}
                      onClick={() => {
                        select(scene.id);
                        if (window.matchMedia("(max-width: 750px)").matches) setListOpen(false);
                      }}
                    >
                      <svg viewBox="0 0 64 64" aria-hidden="true">
                        {scene.landmark.map((layer, index) => (
                          <path key={index} d={layer.path} fillOpacity={layer.alpha} fillRule={layer.evenOdd ? "evenodd" : "nonzero"} />
                        ))}
                      </svg>
                      <span>
                        <strong>{scene.name}</strong>
                        <small>{scene.country}</small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {scenes.length > 0 && matches.length === 0 && <p>No places found</p>}
            </div>
          </div>
        </div>
        <a href={CONTRIBUTE_URL} target="_blank" rel="noopener noreferrer" className="og-contribute">
          <span className="material-symbols-rounded" aria-hidden="true">photo_camera</span>
          Contribute
        </a>
      </header>

      <div className="og-bottom">
        {failed && <p className="og-error">Couldn&apos;t load the scenes. Try again later.</p>}
        {selected && (
          <section key={selected.id} className="og-card" aria-label={selected.name}>
            <svg viewBox="0 0 360 140" aria-hidden="true">
              {selected.scene.map((layer, index) => (
                <path key={index} d={layer.path} fillOpacity={layer.alpha} fillRule={layer.evenOdd ? "evenodd" : "nonzero"} />
              ))}
            </svg>
            <div className="og-card-text">
              <div>
                <h2>{selected.name}</h2>
                <p>{[selected.country, selected.credit && `By ${selected.credit}`].filter(Boolean).join(" · ")}</p>
              </div>
              <button type="button" className="og-round" aria-label="Close" onClick={() => select(null)}>
                <span className="material-symbols-rounded" aria-hidden="true">close</span>
              </button>
            </div>
          </section>
        )}
        <footer className="og-footer">
          <span>Overcast</span>
          <a href={PLAY_URL} target="_blank" rel="noopener noreferrer">Google Play</a>
          <a href="https://github.com/sameerasw/Overcast" target="_blank" rel="noopener noreferrer">GitHub</a>
          <Link href="/overcast/privacy">Privacy policy</Link>
        </footer>
      </div>
    </main>
  );
}
