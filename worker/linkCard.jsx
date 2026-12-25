import text from "../src/assets/fonts/GoogleSansFlex-Medium.ttf";
import wide from "../src/assets/fonts/GoogleSansFlex-Wide.ttf";
import { BRANDS } from "../src/lib/brands";
import cardLayout from "../src/lib/cardLayout";
import { CARD_SIZE } from "../src/lib/essentialsFeatures";
import { describeDeepLink } from "./deeplinkPreview.js";

async function logo(app, url, env) {
  const file = await env.ASSETS.fetch(new URL(`/assets/img/${BRANDS[app].logo}`, url));
  const svg = (await file.text()).replace(/<style>[^<]*<\/style>/, "<style>.logo-path{fill:#48FEBD}</style>");
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** Draws the preview image for a deep link the first time it is asked for. */
export default async function handleLinkCard(request, env, ctx) {
  const url = new URL(request.url);
  const cached = await caches.default.match(url.href);
  if (cached) return cached;

  const link = url.pathname.replace(/^\/og\/link\/(essentials|island)\//, "/$1/open/").replace(/\.png$/, "");
  const preview = await describeDeepLink(link);
  if (!preview) return new Response("Not found", { status: 404 });

  // Loaded here because the renderer fetches as soon as it loads, which Workers only allow in a request
  const { ImageResponse } = await import("next/dist/compiled/@vercel/og/index.edge.js");
  const image = new ImageResponse(cardLayout(preview.card, await logo(preview.card.app, url, env)), {
    ...CARD_SIZE,
    fonts: [
      { name: "Text", data: text },
      { name: "Wide", data: wide },
    ],
  });
  const response = new Response(await image.arrayBuffer(), {
    headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" },
  });
  ctx.waitUntil(caches.default.put(url.href, response.clone()));
  return response;
}
