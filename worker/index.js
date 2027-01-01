import handleTrial from "./trial.js";
import handleAssetLinks from "./assetlinks.js";
import withLinkPreview from "./configPreview.js";
import handleLinkCard from "./linkCard.jsx";
import handleGumroadPing from "./gumroadPing.js";
import { handleCoffeeWebhook, handleCoffeeEvents } from "./coffee.js";

const DATA_FILES = {
  "/unsplash-today.json": "unsplash-today.json",
  "/unsplash-next.json": "unsplash-next.json",
  "/unsplash-history.json": "unsplash-history.json",
  "/unsplash-mobile-history.json": "unsplash-mobile-history.json",
  "/photos.json": "photos.json",
  "/project-details.json": "project-details.json",
  "/github-stats.json": "github-stats.json",
  "/essentials-contributors.json": "essentials-contributors.json",
  "/essentials-update.json": "essentials-update.json",
  "/overcast/scenes.json": "overcast-scenes.json",
  "/api/github-stats": "github-stats.json",
  "/api/essentials-contributors": "essentials-contributors.json",
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname.replace(/\/$/, "") === "/.netlify/functions/trial") {
      return handleTrial(request, env);
    }

    if (url.pathname.replace(/\/$/, "") === "/api/gumroad/ping") {
      return handleGumroadPing(request, env);
    }

    if (url.pathname.replace(/\/$/, "") === "/api/coffee/webhook") {
      return handleCoffeeWebhook(request, env);
    }

    if (url.pathname.replace(/\/$/, "") === "/api/coffee/events") {
      return handleCoffeeEvents(request, env);
    }

    if (url.pathname === "/.well-known/assetlinks.json") {
      return handleAssetLinks();
    }

    if (url.pathname.startsWith("/og/link/")) {
      return handleLinkCard(request, env, ctx);
    }

    if (url.pathname.startsWith("/essentials/open/")) {
      const page = await env.ASSETS.fetch(new Request(new URL("/essentials/open", url), request));
      return withLinkPreview(page, url, env);
    }

    if (url.pathname.startsWith("/island/open/")) {
      const page = await env.ASSETS.fetch(new Request(new URL("/island/open", url), request));
      return withLinkPreview(page, url, env);
    }

    const pack = url.pathname.match(/^\/overcast\/(scenes-\d+-[0-9a-f]{8}\.json)$/)?.[1];
    if (pack) {
      const value = await env.DATA.get(pack, { cacheTtl: 300 });
      if (value === null) return env.ASSETS.fetch(request);
      return new Response(value, {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "public, max-age=31536000, immutable",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }

    const key = DATA_FILES[url.pathname.replace(/\/$/, "")];

    if (key) {
      const value = await env.DATA.get(key, { cacheTtl: 300 });
      const body = value ?? (await (await env.ASSETS.fetch(new URL(`/${key}`, url))).text());
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body));
      const etag = `"${[...new Uint8Array(digest)].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("")}"`;
      const headers = {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=300",
        "Access-Control-Allow-Origin": "*",
        ETag: etag,
      };
      // Cloudflare marks the tag as weak (W/) when it compresses the response.
      const known = (request.headers.get("If-None-Match") ?? "").split(",").map((tag) => tag.trim().replace(/^W\//, ""));
      if (known.includes(etag)) return new Response(null, { status: 304, headers });
      return new Response(body, { headers });
    }

    return env.ASSETS.fetch(request);
  },

  async scheduled(event, env, ctx) {
    if (!env.GH_DISPATCH_TOKEN) {
      console.error("GH_DISPATCH_TOKEN is not set in Worker environment variables / secrets.");
      return;
    }

    try {
      const res = await fetch(
        "https://api.github.com/repos/sameerasw/sameerasw.com/actions/workflows/daily-unsplash.yml/dispatches",
        {
          method: "POST",
          headers: {
            "Accept": "application/vnd.github.v3+json",
            "Authorization": `Bearer ${env.GH_DISPATCH_TOKEN}`,
            "User-Agent": "Cloudflare-Worker-Cron-Dispatcher",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ref: "main",
            inputs: { target: "both" },
          }),
        }
      );

      if (!res.ok) {
        const errText = await res.text();
        console.error(`Failed to dispatch daily-unsplash workflow: HTTP ${res.status} - ${errText}`);
      } else {
        console.log("Successfully triggered daily-unsplash workflow right on time.");
      }
    } catch (err) {
      console.error("Error dispatching daily-unsplash workflow:", err);
    }
  },
};
